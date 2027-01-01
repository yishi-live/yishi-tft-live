#!/usr/bin/env node
/** 弈势 · 云顶之弈实时数据 PWA 的零框架 Node 服务端。 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { SERVER, DAYS_OPTIONS, RANK_OPTIONS, filterKey } from './config.mjs';
import { createStore } from './store.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const APP_VERSION = '1.2.4';
const MAX_SSE_CLIENTS = 80;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const TEXT_EXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt']);
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
  "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://api.github.com; font-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'self'",
};

function jsonBuffer(value) {
  return Buffer.from(JSON.stringify(value));
}

function acceptsGzip(req) {
  return /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
}

function send(req, res, status, body, headers = {}) {
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''));
  const outHeaders = { ...SECURITY_HEADERS, ...headers };
  if (buf.length > 1024 && acceptsGzip(req) && !outHeaders['Content-Encoding'] && /text|json|javascript|svg|manifest/.test(outHeaders['Content-Type'] || '')) {
    buf = zlib.gzipSync(buf, { level: 6 });
    outHeaders['Content-Encoding'] = 'gzip';
    outHeaders.Vary = 'Accept-Encoding';
  }
  outHeaders['Content-Length'] = buf.length;
  res.writeHead(status, outHeaders);
  if (req.method === 'HEAD') res.end();
  else res.end(buf);
}

function sendJson(req, res, status, value, headers = {}) {
  send(req, res, status, jsonBuffer(value), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
}

function lanInfo(port) {
  const virtualRe = /vmware|virtualbox|vbox|hyper-v|vethernet|wsl|docker|loopback|tailscale|zerotier|hamachi|tap|tun/i;
  const list = [];
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    for (const addr of addrs || []) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      if (addr.address.startsWith('169.254.')) continue;
      list.push({ interface: name, address: addr.address, virtual: virtualRe.test(name) || /^192\.168\.56\.1$/.test(addr.address) });
    }
  }
  list.sort((a, b) => Number(a.virtual) - Number(b.virtual) || a.interface.localeCompare(b.interface));
  const recommended = list.find((x) => !x.virtual) || list[0] || null;
  return list.map((x) => ({ ...x, url: `http://${x.address}:${port}/`, recommended: recommended ? x.address === recommended.address : false }));
}

function isPrivateHostname(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname);
}

async function qrSvg(text) {
  try {
    return await QRCode.toString(text, {
      type: 'svg',
      margin: 1,
      width: 220,
      errorCorrectionLevel: 'M',
      color: { dark: '#07100b', light: '#ffffff' },
    });
  } catch {
    return null;
  }
}

export function createApp({ store, port = SERVER.port } = {}) {
  const ownStore = !store;
  const metaStore = store || createStore();
  const sseClients = new Set();
  const catalogBuf = jsonBuffer(metaStore.catalog);
  const catalogEtag = `"cat-${crypto.createHash('sha1').update(catalogBuf).digest('hex').slice(0, 16)}"`;
  const staticGzipCache = new Map();
  let networkCache = null;
  let networkCacheAt = 0;
  let networkCacheShareMtime = -1;

  const unsubscribe = metaStore.subscribe((event) => {
    const payload = `event: meta\ndata: ${JSON.stringify(event)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(payload);
      } catch {
        sseClients.delete(client);
      }
    }
  });

  async function handleApi(req, res, url) {
    const pathname = url.pathname;
    const origin = `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers['x-forwarded-host'] || req.headers.host || `localhost:${port}`}`;

    if (pathname === '/api/status' && req.method === 'GET') {
      const status = metaStore.getStatus();
      return sendJson(req, res, 200, {
        ...status,
        appVersion: APP_VERSION,
        defaults: { days: SERVER.defaultDays, rank: SERVER.defaultRank },
      });
    }

    // 首屏合并接口：一次往返拿到目录 + 状态 + 当前快照，降低高延迟移动网络上的请求瀑布
    if (pathname === '/api/bootstrap' && req.method === 'GET') {
      const days = Number(url.searchParams.get('days') || SERVER.defaultDays);
      const rank = String(url.searchParams.get('rank') || SERVER.defaultRank).toLowerCase();
      if (!DAYS_OPTIONS.some((d) => d.id === days) || !RANK_OPTIONS.some((r) => r.id === rank)) {
        return sendJson(req, res, 400, { error: '筛选参数无效' });
      }
      try {
        const meta = await metaStore.getMeta(days, rank);
        return sendJson(req, res, 200, { catalog: metaStore.catalog, status: metaStore.getStatus(), meta });
      } catch (err) {
        return sendJson(req, res, 503, { error: '实时数据暂时不可用，请稍后重试', detail: err.message });
      }
    }

    if (pathname === '/api/catalog' && req.method === 'GET') {
      if (req.headers['if-none-match'] === catalogEtag) {
        res.writeHead(304, { ...SECURITY_HEADERS, ETag: catalogEtag, 'Cache-Control': 'no-cache' });
        return res.end();
      }
      return send(req, res, 200, catalogBuf, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
        ETag: catalogEtag,
      });
    }

    if (pathname === '/api/network' && req.method === 'GET') {
      const t = Date.now();
      const shareFile = path.join(ROOT, 'data', 'share-url.json');
      let shareMtime = 0;
      try {
        shareMtime = fs.statSync(shareFile).mtimeMs;
      } catch {
        shareMtime = 0;
      }
      if (!networkCache || t - networkCacheAt > 10 * 60 * 1000 || shareMtime !== networkCacheShareMtime) {
        const urls = lanInfo(port).map((x) => ({ ...x }));
        await Promise.all(
          urls.map(async (x) => {
            x.qrSvg = await qrSvg(x.url);
          }),
        );
        const currentHost = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${port}`);
        const currentUrl = origin + '/';
        networkCache = {
          lanUrls: urls,
          currentUrl,
          currentHost,
          isLocalhost: isPrivateHostname(currentHost.split(':')[0]),
          currentQrSvg: await qrSvg(currentUrl),
        };
        try {
          const share = JSON.parse(fs.readFileSync(shareFile, 'utf8'));
          if (share?.url && /^https:\/\//.test(share.url) && t - Number(share.startedAt || 0) < 12 * 60 * 60 * 1000) {
            networkCache.publicUrl = share.url;
            networkCache.publicStartedAt = share.startedAt;
            networkCache.publicQrSvg = await qrSvg(share.url);
          }
        } catch {
          /* 没有正在运行的公网分享 */
        }
        networkCacheAt = t;
        networkCacheShareMtime = shareMtime;
      }
      return sendJson(req, res, 200, networkCache);
    }

    if (pathname === '/api/meta' && req.method === 'GET') {
      const days = Number(url.searchParams.get('days') || SERVER.defaultDays);
      const rank = String(url.searchParams.get('rank') || SERVER.defaultRank).toLowerCase();
      try {
        const snapshot = await metaStore.getMeta(days, rank);
        return sendJson(req, res, 200, snapshot);
      } catch (err) {
        const status = err.code === 'BAD_FILTER' ? 400 : 503;
        return sendJson(req, res, status, {
          error: err.code === 'BAD_FILTER' ? err.message : '实时数据暂时不可用，请稍后再试',
          detail: err.message,
          retryable: true,
        });
      }
    }

    if (pathname === '/api/refresh' && req.method === 'POST') {
      const days = Number(url.searchParams.get('days') || SERVER.defaultDays);
      const rank = String(url.searchParams.get('rank') || SERVER.defaultRank).toLowerCase();
      if (!DAYS_OPTIONS.some((d) => d.id === days) || !RANK_OPTIONS.some((r) => r.id === rank)) {
        return sendJson(req, res, 400, { error: '筛选参数无效' });
      }
      try {
        const snapshot = await metaStore.getMeta(days, rank, { force: true, reason: 'manual' });
        return sendJson(req, res, 200, snapshot);
      } catch (err) {
        return sendJson(req, res, 503, { error: '刷新失败，请检查网络后重试', detail: err.message });
      }
    }

    if (pathname === '/api/history' && req.method === 'GET') {
      const days = Number(url.searchParams.get('days') || SERVER.defaultDays);
      const rank = String(url.searchParams.get('rank') || SERVER.defaultRank).toLowerCase();
      const unit = String(url.searchParams.get('unit') || '');
      if (!DAYS_OPTIONS.some((d) => d.id === days) || !RANK_OPTIONS.some((r) => r.id === rank) || !metaStore.indexes.championById.has(unit)) {
        return sendJson(req, res, 400, { error: '参数无效' });
      }
      return sendJson(req, res, 200, {
        unit,
        filter: { days, rank },
        points: metaStore.getUnitHistory(days, rank, unit),
        note: '这是弈势服务端实际观察到的快照序列；积累 2 个以上快照后展示。',
      });
    }

    if (pathname === '/api/unit-detail' && req.method === 'GET') {
      const days = Number(url.searchParams.get('days') || SERVER.defaultDays);
      const rank = String(url.searchParams.get('rank') || SERVER.defaultRank).toLowerCase();
      const unit = String(url.searchParams.get('unit') || '');
      if (!metaStore.indexes.championById.has(unit)) return sendJson(req, res, 400, { error: '未找到这位英雄' });
      try {
        const detail = await metaStore.getUnitDetail(days, rank, unit);
        return sendJson(req, res, 200, detail);
      } catch (err) {
        const status = err.code === 'BAD_FILTER' || err.code === 'BAD_UNIT' ? 400 : 503;
        return sendJson(req, res, status, {
          error: status === 400 ? err.message : '单英雄增强数据暂时不可用',
          detail: err.message,
        });
      }
    }

    if (pathname === '/api/events' && req.method === 'GET') {
      if (sseClients.size >= MAX_SSE_CLIENTS) {
        res.writeHead(503, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('too many connections');
      }
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write(`retry: 5000\n`);
      res.write(`event: hello\ndata: ${JSON.stringify({ serverTime: Date.now(), version: APP_VERSION })}\n\n`);
      sseClients.add(res);
      const heartbeat = setInterval(() => {
        try {
          res.write(`: ping ${Date.now()}\n\n`);
        } catch {
          clearInterval(heartbeat);
        }
      }, 25000);
      if (typeof heartbeat.unref === 'function') heartbeat.unref();
      const cleanup = () => {
        clearInterval(heartbeat);
        sseClients.delete(res);
      };
      req.on('close', cleanup);
      req.on('error', cleanup);
      return undefined;
    }

    return sendJson(req, res, 404, { error: '接口不存在' });
  }

  function serveStatic(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(req, res, 405, 'Method Not Allowed', { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
    }
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return send(req, res, 400, 'Bad Request', { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    if (pathname === '/') pathname = '/index.html';
    const candidate = path.resolve(PUBLIC_DIR, `.${pathname}`);
    const inside = candidate === PUBLIC_DIR || candidate.startsWith(PUBLIC_DIR + path.sep);
    if (!inside) return send(req, res, 403, 'Forbidden', { 'Content-Type': 'text/plain; charset=utf-8' });
    let file = candidate;
    let stat = null;
    try {
      stat = fs.statSync(file);
      if (stat.isDirectory()) {
        file = path.join(file, 'index.html');
        stat = fs.statSync(file);
      }
    } catch {
      stat = null;
    }
    if (!stat) {
      // 非静态资源、无扩展名的 GET 请求交给单页应用（hash 路由兜底）
      if (!path.extname(pathname) && String(req.headers.accept || '').includes('text/html')) {
        file = path.join(PUBLIC_DIR, 'index.html');
        try {
          stat = fs.statSync(file);
        } catch {
          stat = null;
        }
      }
      if (!stat) return send(req, res, 404, 'Not Found', { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    const ext = path.extname(file).toLowerCase();
    const etag = `"${crypto.createHash('sha1').update(`${stat.size}-${stat.mtimeMs}`).digest('hex').slice(0, 16)}"`;
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { ...SECURITY_HEADERS, ETag: etag });
      return res.end();
    }
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      ETag: etag,
      'Cache-Control': /^\/(?:assets|icons)\//.test(pathname) ? 'public, max-age=2592000, immutable' : 'no-cache',
    };
    if (ext === '.webmanifest') headers['Content-Type'] = MIME['.webmanifest'];
    if (pathname === '/sw.js') {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
      headers['Service-Worker-Allowed'] = '/';
    }
    const useGzip = TEXT_EXT.has(ext) && acceptsGzip(req) && stat.size > 1024;
    if (useGzip) {
      const cacheKey = `${file}:${stat.mtimeMs}:${stat.size}`;
      let buf = staticGzipCache.get(cacheKey);
      if (!buf) {
        buf = zlib.gzipSync(fs.readFileSync(file), { level: 6 });
        if (staticGzipCache.size > 160) staticGzipCache.clear();
        staticGzipCache.set(cacheKey, buf);
      }
      headers['Content-Encoding'] = 'gzip';
      headers.Vary = 'Accept-Encoding';
      headers['Content-Length'] = buf.length;
      res.writeHead(200, { ...SECURITY_HEADERS, ...headers });
      if (req.method === 'HEAD') res.end();
      else res.end(buf);
      return undefined;
    }
    headers['Content-Length'] = stat.size;
    res.writeHead(200, { ...SECURITY_HEADERS, ...headers });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(file).pipe(res);
  }

  function serveApkDownload(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(req, res, 405, 'Method Not Allowed', { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
    }
    let file = null;
    try {
      const distDir = path.join(ROOT, 'dist');
      const apk = fs.readdirSync(distDir).filter((f) => /^yishi-tft-android-v.+\.apk$/.test(f)).sort().pop();
      if (apk) file = path.join(distDir, apk);
    } catch {
      file = null;
    }
    if (!file) return send(req, res, 404, 'APK 尚未构建，请先运行 pnpm run build:apk', { 'Content-Type': 'text/plain; charset=utf-8' });
    const stat = fs.statSync(file);
    const name = path.basename(file);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': stat.size,
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(file).pipe(res);
  }

  const server = http.createServer(async (req, res) => {
    const started = Date.now();
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        await handleApi(req, res, url);
      } else if (url.pathname === '/download/yishi.apk' || url.pathname === '/download/yishi') {
        serveApkDownload(req, res);
      } else {
        serveStatic(req, res, url);
      }
    } catch (err) {
      console.error('[http]', err);
      if (!res.headersSent) sendJson(req, res, 500, { error: '服务器内部错误' });
      else res.end();
    } finally {
      if (process.env.LOG_REQUESTS === '1') {
        res.on('finish', () => console.log(`${req.method} ${req.url} → ${res.statusCode} ${Date.now() - started}ms`));
      }
    }
  });
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 70000;

  server.on('close', () => {
    unsubscribe();
    for (const client of sseClients) {
      try {
        client.end();
      } catch {
        /* noop */
      }
    }
    sseClients.clear();
    if (ownStore) metaStore.stopScheduler();
  });

  return { server, store: metaStore, sseClients, stop: () => new Promise((resolve) => server.close(() => resolve())) };
}

export async function startServer({ port = SERVER.port, host = SERVER.host } = {}) {
  const store = createStore();
  const { server, stop } = createApp({ store, port });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });
  store.startScheduler();
  // 启动后立即在后台尝试更新默认筛选，拿到最新版本数据
  store
    .refreshKey(SERVER.defaultDays, SERVER.defaultRank, 'startup')
    .catch((err) => console.warn(`[startup] 默认数据刷新失败，使用本地快照兜底：${err.message}`));

  const localUrl = `http://localhost:${port}/`;
  const lan = lanInfo(port).filter((x) => x.recommended || !x.virtual).slice(0, 4);
  console.log('\n  弈势 · 云顶之弈实时数据');
  console.log(`  本机访问   ${localUrl}`);
  for (const item of lan) console.log(`  手机访问   ${item.url}  (${item.interface})`);
  console.log('  提示：手机与电脑连接同一 Wi-Fi 后打开上面的局域网地址，再「添加到主屏幕」。\n');
  return { server, store, port, host, stop };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  try {
    const running = await startServer();
    const shutdown = async () => {
      console.log('\n正在关闭服务…');
      running.store.stopScheduler();
      await running.stop();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`端口 ${SERVER.port} 已被占用。请关闭占用该端口的程序，或用环境变量 PORT 指定其他端口，例如：PORT=8790 npm start`);
    } else {
      console.error('启动失败：', err.message);
    }
    process.exit(1);
  }
}
