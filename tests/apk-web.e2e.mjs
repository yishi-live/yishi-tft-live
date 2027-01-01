#!/usr/bin/env node
/**
 * 在没有真机的情况下验证 APK 内置 Web 包（android/assets/www + apk-data）：
 * - 本地静态服务模拟 Android 的 appassets 资源拦截
 * - Playwright 路由转发模拟 MainActivity 的 MetaTFT 代理与 CORS 头
 * - 覆盖：离线种子首屏、后台实时刷新、手动刷新/筛选、单英雄直连数据、Android 分享面板、下游失败降级
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'android', 'assets');
const WWW = path.join(ASSETS, 'www');
const APK_DATA = path.join(ASSETS, 'apk-data');
const OUT = path.join(ROOT, 'tests', 'output');
fs.mkdirSync(OUT, { recursive: true });
const EDGE = [process.env.EDGE_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find((p) => fs.existsSync(p));
if (!EDGE) {
  console.error('未找到 Edge，可设置 EDGE_PATH');
  process.exit(2);
}
assert.ok(fs.existsSync(path.join(WWW, 'apk.js')), '请先运行 node scripts/build-apk-web.mjs');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    let rel = decodeURIComponent(url.pathname);
    let file;
    if (rel.startsWith('/apk-data/')) file = path.join(APK_DATA, rel.slice('/apk-data/'.length));
    else {
      if (rel === '/') rel = '/index.html';
      file = path.join(WWW, rel.slice(1));
    }
    const resolved = path.resolve(file);
    const base = rel.startsWith('/apk-data/') ? APK_DATA : WWW;
    if (!resolved.startsWith(base + path.sep) && resolved !== base) {
      res.writeHead(403);
      return res.end('forbidden');
    }
    if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(resolved).pipe(res);
  } catch {
    res.writeHead(500);
    res.end('error');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const PORT = server.address().port;
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
let failed = false;
let passed = 0;
const ok = (s) => {
  passed += 1;
  console.log('  ✓ ' + s);
};

async function main() {
  browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: 2.75,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  });
  let blockUpstream = false;
  let upstreamCalls = 0;
  const corsHeaders = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': '*',
    'cache-control': 'no-store',
  };
  async function proxy(route) {
    const req = route.request();
    if (blockUpstream) {
      return route.fulfill({ status: 503, headers: { ...corsHeaders, 'content-type': 'application/json' }, body: JSON.stringify({ error: 'simulated offline upstream' }) });
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders, body: '' });
    upstreamCalls += 1;
    try {
      const resp = await route.fetch({
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
          Origin: 'https://www.metatft.com',
          Referer: 'https://www.metatft.com/',
          Accept: 'application/json',
        },
        timeout: 30000,
      });
      const body = await resp.body();
      const headers = { ...corsHeaders, 'content-type': resp.headers()['content-type'] || 'application/json' };
      return route.fulfill({ status: resp.status(), headers, body });
    } catch (err) {
      return route.fulfill({ status: 502, headers: { ...corsHeaders, 'content-type': 'application/json' }, body: JSON.stringify({ error: String(err?.message || err) }) });
    }
  }
  // 模拟 MainActivity.shouldInterceptRequest：转发允许的 MetaTFT 主机并补 CORS 头
  await ctx.route(/^https:\/\/api-hc\.metatft\.com\//, proxy);
  await ctx.route(/^https:\/\/api-hc2\.metatft\.com\//, proxy);
  await ctx.route(/^https:\/\/api\.metatft\.com\//, proxy);
  let githubUpdateCalls = 0;
  await ctx.route('https://api.github.com/repos/yishi-live/yishi-tft-live/releases/latest', async (route) => {
    githubUpdateCalls += 1;
    const mockRelease = {
      tag_name: 'v9.9.9',
      name: '弈势 v9.9.9（E2E 模拟）',
      body: '## 更新内容\n- 新增检查更新\n- 提升 Android 启动稳定性\n\n完整说明见 Release 页面。',
      html_url: 'https://github.com/yishi-live/yishi-tft-live/releases/tag/v9.9.9',
      published_at: '2027-01-01T00:00:00Z',
      assets: [
        {
          name: 'yishi-tft-android-v9.9.9.apk',
          size: 5242880,
          browser_download_url: 'https://github.com/yishi-live/yishi-tft-live/releases/download/v9.9.9/yishi-tft-android-v9.9.9.apk',
        },
      ],
    };
    await route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(mockRelease) });
  });

  const page = await ctx.newPage();
  // 种子可能刚刚被生产服务刷新而仍处于 5 分钟新鲜期内；测试里把两个目标范围的种子时间调旧，
  // 让“过期 → 后台直连刷新 → 本地事件”的链路在几十秒内可确定地发生，而不是等待真实 TTL。
  for (const key of ['3-platinum', '7-diamond']) {
    await page.route(`**/apk-data/snapshots/${key}.json`, async (route) => {
      const resp = await route.fetch();
      const data = await resp.json();
      data.fetchedAt = Date.now() - 60 * 60 * 1000;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) });
    });
  }
  const errors = [];
  const pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.addInitScript(() => {
    window.__localUpdates = [];
    window.addEventListener('yishi-local-updated', (e) => window.__localUpdates.push(e.detail));
  });

  const t0 = Date.now();
  await page.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 15000 });
  const bootMs = Date.now() - t0;
  assert.equal(await page.evaluate(() => window.__YISHI_LOCAL_MODE__), true);
  assert.equal(await page.evaluate(() => window.__YISHI_BOOTED__), true);
  assert.equal(await page.locator('.hero-copy h1').innerText().then((t) => /把版本/.test(t)), true);
  assert.ok((await page.locator('.quick-tile').count()) === 3);
  assert.equal(await page.evaluate(() => navigator.serviceWorker === undefined || !navigator.serviceWorker.controller), true);
  ok(`Android 资源包离线种子首屏：${bootMs}ms 内渲染，进入本地数据模式，不依赖 Service Worker`);

  // 等后台实时刷新完成（事件 + UI 同步）
  await page.waitForFunction(() => window.__localUpdates && window.__localUpdates.length > 0, null, { timeout: 70000 });
  await page.waitForTimeout(1200);
  const updates = await page.evaluate(() => window.__localUpdates);
  assert.ok(updates.some((u) => u.key === '3-platinum'));
  assert.ok(upstreamCalls > 0);
  ok(`后台直连实时刷新成功：触发 ${upstreamCalls} 次 MetaTFT 请求并广播本地更新事件（${updates.length} 次）`);

  // 英雄榜 + 筛选（切换到一个种子存在但尚未实时刷新的范围）
  await page.locator('.tab-item[data-tab="heroes"]').click();
  await page.waitForSelector('.hero-row', { timeout: 15000 });
  assert.equal(await page.locator('.hero-row').count(), 15);
  await page.fill('#hero-search', '洛');
  await page.waitForTimeout(200);
  assert.ok((await page.locator('.hero-row .hero-name').allInnerTexts()).includes('洛'));
  await page.locator('[data-search-clear]').click();
  await page.waitForTimeout(200);
  await page.locator('.filter-trigger').first().click();
  await page.waitForSelector('.filter-sheet');
  await page.locator('[data-filter-rank="diamond"]').click();
  await page.locator('[data-filter-days="7"]').click();
  await page.locator('[data-filter-apply]').click();
  await page.waitForFunction(() => {
    const t = document.querySelector('.filter-trigger')?.innerText || '';
    return t.includes('钻石+') && t.includes('近 7 天');
  }, { timeout: 15000 });
  await page.waitForSelector('.hero-row', { timeout: 15000 });
  await page.waitForFunction(() => window.__localUpdates.some((u) => u.key === '7-diamond'), null, { timeout: 45000 });
  await page.waitForTimeout(900);
  ok('安装版内筛选切换：立即读取种子快照，并在后台完成 7 天 × 钻石+ 的实时刷新');

  // 单英雄详情：三件套 + 7 日走势（直连两个单英雄端点）
  await page.locator('.hero-row-link').first().click();
  await page.waitForSelector('.hero-detail', { timeout: 15000 });
  await page.waitForSelector('.combo-row', { timeout: 45000 });
  assert.ok((await page.locator('.combo-row').count()) >= 1);
  assert.equal(await page.locator('.history-chart > svg').count(), 1);
  assert.equal(await page.locator('.kpi-card').count(), 4);
  ok('安装版英雄详情：三件套与近 7 日走势通过本地代理直连上游并正确渲染');

  // 手动刷新（已经刚刷新过会触发 15 秒节流；切回默认筛选后验证错误降级逻辑）
  await page.evaluate(() => (location.hash = '#/heroes'));
  await page.waitForSelector('.hero-row', { timeout: 15000 });

  // 模拟上游不可用：切到有种子但未缓存的 1-all 范围，应展示种子且不崩溃
  blockUpstream = true;
  await page.locator('.filter-trigger').first().click();
  await page.waitForSelector('.filter-sheet');
  await page.locator('[data-filter-rank="all"]').click();
  await page.locator('[data-filter-days="1"]').click();
  await page.locator('[data-filter-apply]').click();
  await page.waitForSelector('.hero-row', { timeout: 20000 });
  await page.waitForTimeout(800);
  assert.ok((await page.locator('.hero-row').count()) >= 10);
  // 手动刷新应返回旧快照并提示失败，而不是白屏/崩溃
  await page.locator('.refresh-btn').first().click();
  await page.waitForSelector('.toast', { timeout: 20000 });
  const failToast = await page.locator('.toast').innerText();
  assert.match(failToast, /刷新失败|繁忙|重试/);
  assert.ok((await page.locator('.hero-row').count()) >= 10);
  blockUpstream = false;
  ok('上游不可用降级：使用内置种子继续展示，手动刷新失败时保留数据并给出明确提示');

  // Android 分享面板 & 应用模式
  await page.evaluate(() => (location.hash = '#/me'));
  await page.waitForSelector('.profile-card', { timeout: 15000 });
  assert.match(await page.locator('.profile-info').innerText(), /已作为应用运行/);
  // 新增的“检查更新”项目：通过真实 GitHub API 形状的 mock 验证新版本提示与下载链接
  assert.equal(await page.locator('[data-me-update]').count(), 1);
  await page.locator('[data-me-update]').click();
  await page.waitForSelector('.update-sheet .update-state.is-new', { timeout: 12000 });
  const updateText = await page.locator('.update-sheet .sheet-body').innerText();
  assert.match(updateText, /发现新版本/);
  assert.match(updateText, /v9\.9\.9/);
  assert.match(updateText, /下载新版本 v9\.9\.9/);
  assert.match(updateText, /127\.0\.0\.1:47870/);
  assert.match(updateText, /若端口 47870 被其他应用占用/);
  assert.doesNotMatch(updateText, /覆盖安装会保留收藏与偏好/);
  assert.equal(await page.locator('.update-sheet a.btn-primary').getAttribute('href'), 'https://github.com/yishi-live/yishi-tft-live/releases/download/v9.9.9/yishi-tft-android-v9.9.9.apk');
  assert.equal(githubUpdateCalls, 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-me-share]').click();
  await page.waitForSelector('.apk-share-card', { timeout: 8000 });
  assert.equal(await page.locator('.apk-share-card').count(), 1);
  assert.match(await page.locator('.apk-share-card').innerText(), /独立 APK/);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.locator('[data-me-install]').click();
  assert.match(await page.locator('.toast').innerText(), /已经在应用模式/);
  await sleep(400);
  ok('安装版“我的”：显示应用运行模式，分享抽屉为 APK 专属说明，不出现无效二维码');
  ok(`新增“检查更新”：点击后请求 GitHub Releases，展示新版本 v9.9.9、更新说明与 APK 下载链接（调用 ${githubUpdateCalls} 次）`);

  // 安装版阵容工坊：离线可用、添加英雄、实时羁绊、本机保存
  await page.evaluate(() => (location.hash = '#/planner'));
  await page.waitForSelector('.planner-view', { timeout: 15000 });
  assert.equal(await page.locator('.hex-cell').count(), 28);
  await page.locator('[data-planner-cell="3"]').click();
  await page.waitForSelector('.planner-pick-sheet', { timeout: 10000 });
  await page.fill('#planner-champ-search', '德莱文');
  await page.waitForTimeout(200);
  await page.locator('#planner-champ-list .planner-pick-row:not([disabled])').first().click();
  await page.waitForSelector('.planner-pick-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(250);
  assert.match(await page.locator('[data-planner-cell="3"]').getAttribute('aria-label'), /德莱文/);
  assert.ok((await page.locator('.planner-trait-row').count()) >= 1);
  await page.locator('[data-planner-save]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.planner-saved-card').count(), 1);
  const apkPlannerStore = await page.evaluate(() => JSON.parse(localStorage.getItem('yishi:v1:planner') || '{}'));
  assert.equal(apkPlannerStore.boards?.length, 1);
  ok('安装版阵容工坊：4×7 棋盘、搜索上阵、实时羁绊与本机保存均离线可用');

  assert.deepEqual(pageErrors, [], `页面异常：${pageErrors.join(' | ')}`);
  const realErrors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|simulated offline upstream|503/.test(e));
  assert.deepEqual(realErrors, [], `控制台错误：${realErrors.join(' | ')}`);
  ok('安装版 Web 包全流程无页面异常、无阻断性控制台错误');
}

try {
  await main();
  console.log(`\nAPK Web 包验证全部通过：${passed} 项 ✓`);
} catch (err) {
  failed = true;
  console.error('\nAPK Web 包验证失败：', err?.stack || err);
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  await new Promise((resolve) => server.close(resolve));
}
if (failed) process.exitCode = 1;
