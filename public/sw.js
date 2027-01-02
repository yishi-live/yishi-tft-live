/* 弈势 Service Worker：离线应用壳、静态资源缓存与 API 快照兜底。 */
const VERSION = '1.2.7';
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

function timeoutSignal(ms) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
  // 旧版 WebView / Chrome（<103）没有 AbortSignal.timeout：必须降级，否则会抛 TypeError 导致预缓存永远失败
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

async function cacheWithTimeout(cache, url, timeoutMs = 9000) {
  try {
    const res = await fetch(new Request(url, { cache: 'reload' }), { signal: timeoutSignal(timeoutMs) });
    if (res && res.ok) {
      await cache.put(url, res);
      return true;
    }
  } catch {
    /* 返回 false 交给调用方决定是否允许激活 */
  }
  return false;
}

const CORE_SHELL = ['/index.html', '/styles.css', '/app.js'];

async function shellIsUsable(cache) {
  const matches = await Promise.all(CORE_SHELL.map((url) => cache.match(url)));
  return matches.every(Boolean);
}

async function precacheShell() {
  const cache = await caches.open(SHELL_CACHE);
  // 关键三件套（HTML / CSS / JS）必须全部落缓存后才允许激活。
  // 旧实现容忍单个文件超时，在高延迟隧道上可能“HTML 有了但 CSS/JS 没有”，
  // 用户断网/隧道失效后会看到一张没有样式的空白页——这里必须原子化。
  const coreOk = await Promise.all(
    CORE_SHELL.map(async (url) => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (await cacheWithTimeout(cache, url, 18000)) return true;
      }
      return false;
    }),
  );
  if (coreOk.some((ok) => !ok)) {
    throw new Error('core shell precache incomplete; keep the old Service Worker active');
  }
  // 字体、图标、manifest 属于增强项：失败不阻塞激活，缺失时由 fetch 处理按需补缓存。
  const optional = SHELL.filter((url) => !CORE_SHELL.includes(url));
  await Promise.allSettled(optional.map((url) => cacheWithTimeout(cache, url, 12000)));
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
  const usable = cached ? await shellIsUsable(cache) : false;
  const networkPromise = (async () => {
    try {
      const res = await fetch(request);
      if (res && res.ok) await cache.put('/index.html', res.clone());
      return res;
    } catch {
      return null;
    }
  })();
  if (cached && usable) {
    event.waitUntil(networkPromise);
    return cached;
  }
  const fresh = await networkPromise;
  if (fresh) return fresh;
  // 不完整/不可用的壳绝不拿来渲染：给用户一张自带样式的离线修复页，联网打开一次即可自动补齐壳。
  return new Response(
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#070b12"><title>弈势 · 需要联网修复</title><style>html,body{margin:0;background:#070b12;color:#eef3fa;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}main{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}.card{width:100%;max-width:360px;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:24px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.025))}.badge{display:inline-block;font-size:11px;letter-spacing:.14em;color:#d5ff52;border:1px solid rgba(213,255,82,.28);border-radius:99px;padding:5px 9px;margin-bottom:14px}h1{font-size:22px;margin:0 0 10px;line-height:1.2}p{font-size:14px;line-height:1.75;color:#aab5c5;margin:0 0 18px}button,a{display:block;text-align:center;text-decoration:none;font-size:15px;font-weight:700;border-radius:14px;padding:13px 16px;border:0;cursor:pointer}button{width:100%;background:#d5ff52;color:#07101a}button:active{opacity:.8}a{margin-top:10px;color:#83edf5;font-size:13px}.hint{font-size:12px;line-height:1.65;color:#78879b;margin-top:16px}</style></head><body><main><div class="card"><div class="badge">YISHI · OFFLINE</div><h1>应用界面还没有缓存完整</h1><p>当前处于离线状态，而且上一次安装没有完整保存样式或脚本。弈势没有加载一张空白页，也不会清掉你的收藏。</p><a href="/" role="button" style="background:#d5ff52;color:#07101a;display:block;font-weight:700">联网后点击这里重新打开</a><div class="hint">请在网络可用时打开一次弈势，应用会重新缓存完整的界面；之后离线也可以查看已经保存过的快照。<br><br>想完全不依赖网络和电脑？请安装 Android APK：它把页面、素材与离线种子全部内置在安装包里。</div></div></main></body></html>',
    {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    },
  );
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
