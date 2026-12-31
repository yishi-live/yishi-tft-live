/* 弈势 Service Worker：离线应用壳、静态资源缓存与 API 快照兜底。 */
const VERSION = '1.0.6';
const SHELL_CACHE = `yishi-shell-${VERSION}`;
const ASSET_CACHE = `yishi-assets-${VERSION}`;
const API_CACHE = `yishi-api-${VERSION}`;
const KEEP = new Set([SHELL_CACHE, ASSET_CACHE, API_CACHE]);

const SHELL = [
  '/',
  '/index.html',
  '/styles.css',
  '/manifest.webmanifest',
  '/app.js',
  '/assets/fonts/barlow-condensed-500.woff2',
  '/assets/fonts/barlow-condensed-600.woff2',
  '/assets/fonts/barlow-condensed-700.woff2',
  '/assets/fonts/barlow-condensed-800.woff2',
  '/icons/favicon.svg',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
];

async function cacheWithTimeout(cache, url, timeoutMs = 9000) {
  try {
    const res = await fetch(new Request(url, { cache: 'reload' }), { signal: AbortSignal.timeout(timeoutMs) });
    if (res && res.ok) await cache.put(url, res);
  } catch {
    /* 单个壳文件超时不应阻塞整个 Service Worker 安装；下次访问会按需补缓存 */
  }
}

async function precacheShell() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(SHELL.map((url) => cacheWithTimeout(cache, url, 9000)));
}

/** 首次安装时顺便缓存当前赛季全部英雄 / 羁绊 / 装备图片，确保离线也能完整浏览。 */
async function precacheGameArt() {
  try {
    const res = await fetch('/api/catalog', { cache: 'no-store' });
    if (!res.ok) return;
    const catalog = await res.json();
    const urls = new Set();
    for (const c of catalog.champions || []) {
      if (c.asset) urls.add(c.asset);
      if (c.splash) urls.add(c.splash);
    }
    for (const t of catalog.traits || []) if (t.icon) urls.add(t.icon);
    for (const it of catalog.items || []) if (it.icon) urls.add(it.icon);
    const cache = await caches.open(ASSET_CACHE);
    const list = [...urls];
    for (let i = 0; i < list.length; i += 12) {
      await Promise.all(list.slice(i, i + 12).map((url) => cacheWithTimeout(cache, url, 15000)));
    }
  } catch {
    /* 离线安装时忽略；之后访问图片仍会按需缓存 */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await precacheShell();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith('yishi-') && !KEEP.has(key)).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'CLEAR_API_CACHE') event.waitUntil(caches.delete(API_CACHE));
  if (event.data?.type === 'PRECACHE_ART') event.waitUntil(precacheGameArt());
});

function isCacheableApi(url) {
  if (url.pathname === '/api/catalog') return true;
  if (url.pathname === '/api/bootstrap') return true;
  if (url.pathname === '/api/meta') return true;
  if (url.pathname === '/api/unit-detail') return true;
  return false;
}

async function networkFirst(request, cacheName, fallbackUrl = null) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      cache.put(request, res.clone()).catch(() => {});
    }
    return res;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return new Response(JSON.stringify({ error: '当前处于离线状态，暂无可用缓存', offline: true }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
  return res;
}

/**
 * 导航文档采用 stale-while-revalidate：已安装/回访用户立即拿到应用壳，同时在后台用网络更新 HTML。
 * 版本更新通过 VERSION 变更清理旧缓存来保证一致性。
 */
async function handleNavigation(event, request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match('/index.html');
  const networkPromise = (async () => {
    try {
      const res = await fetch(request);
      if (res && res.ok) await cache.put('/index.html', res.clone());
      return res;
    } catch {
      return null;
    }
  })();
  if (cached) {
    event.waitUntil(networkPromise);
    return cached;
  }
  const fresh = await networkPromise;
  if (fresh) return fresh;
  return new Response('<!doctype html><meta charset="utf-8"><title>弈势 · 离线</title><p>当前处于离线状态，而且设备上还没有缓存应用壳。请恢复网络后重试。</p>', {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.headers.has('range')) return;

  if (url.pathname.startsWith('/api/')) {
    if (isCacheableApi(url)) {
      event.respondWith(networkFirst(request, API_CACHE));
    }
    return;
  }

  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(handleNavigation(event, request));
    return;
  }

  // 字体已预缓存在应用壳里：离线、在线都直接用壳缓存，避免走图片缓存再回退的绕路
  if (url.pathname.startsWith('/assets/fonts/')) {
    event.respondWith(cacheFirst(request, SHELL_CACHE).catch(() => fetch(request)));
    return;
  }

  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      cacheFirst(request, ASSET_CACHE).catch(async () => {
        const shell = await caches.open(SHELL_CACHE);
        return (await shell.match(request)) || new Response('', { status: 404 });
      }),
    );
    return;
  }

  if (SHELL.includes(url.pathname) || url.pathname === '/sw.js') {
    // 代码与样式采用缓存优先：以 VERSION 作为发布版本号，升级时同时提升 VERSION 即可原子切换新壳。
    // 这样已安装的 PWA 再次打开不必等隧道/网络重新下载 150KB 的 JS 与字体，启动更快、离线也可直接用。
    if (url.pathname === '/sw.js') return;
    if (url.pathname === '/manifest.webmanifest') {
      event.respondWith(networkFirst(request, SHELL_CACHE));
    } else {
      event.respondWith(cacheFirst(request, SHELL_CACHE).catch(() => fetch(request)));
    }
  }
});
