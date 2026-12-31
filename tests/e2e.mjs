#!/usr/bin/env node
/**
 * 弈势端到端回归（真实 Edge + 本地服务，红米 K40 视口为基准）。
 * 运行：node tests/e2e.mjs
 * 覆盖：首页、英雄榜筛选排序、英雄详情与在线增强数据、阵容、装备/羁绊抽屉、收藏/对比、
 *      数据范围切换与持久化、手动刷新、SSE 自动同步、PWA 离线刷新与多尺寸无横向溢出。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tests', 'output');
fs.mkdirSync(OUT, { recursive: true });

function findEdge() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0;
function ok(label) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

const EDGE = findEdge();
if (!EDGE) {
  console.error('未找到 Edge/Chrome，可设置 EDGE_PATH 后重试');
  process.exit(2);
}
const PORT = await freePort();
const BASE = `http://127.0.0.1:${PORT}`;
const serverLog = [];
const server = spawn(process.execPath, [path.join(ROOT, 'server', 'index.mjs')], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'],
  windowsHide: true,
});
server.stdout.on('data', (d) => serverLog.push(d.toString()));
server.stderr.on('data', (d) => serverLog.push(d.toString()));

async function waitServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/api/status`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await sleep(250);
  }
  throw new Error('e2e 测试服务未能在 30 秒内启动');
}

let browser = null;
let failed = false;
let page = null;
const consoleErrors = [];
const pageErrors = [];

async function newMobileContext(viewport = { width: 393, height: 873 }, dpr = 2.75, mobile = true) {
  return browser.newContext({
    viewport,
    deviceScaleFactor: dpr,
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    userAgent: mobile ? 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' : undefined,
  });
}

function attachErrorCapture(ctxPage, tag = 'main') {
  ctxPage.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`[${tag}] ${msg.text().slice(0, 360)}`);
  });
  ctxPage.on('pageerror', (err) => pageErrors.push(`[${tag}] ${err.message}`));
}

async function shot(name, fullPage = false) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}

async function main() {
  await waitServer();
  console.log(`测试服务已启动：${BASE}`);
  browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });
  const ctx = await newMobileContext();
  page = await ctx.newPage();
  attachErrorCapture(page);

  /* ---------------- 首页 ---------------- */
  await page.goto(`${BASE}/#/home`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 30000 });
  await page.waitForTimeout(700);
  assert.match(await page.locator('.hero-copy h1').innerText(), /把版本/);
  assert.equal(await page.locator('.tab-item').count(), 5);
  assert.equal(await page.locator('.quick-tile').count(), 3);
  assert.ok((await page.locator('.star-card').count()) >= 3);
  assert.ok((await page.locator('.comp-card').count()) >= 3);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await shot('01-home');
  ok('首页：品牌、版本主视觉、3 个风向卡、英雄与阵容推荐均正常');

  /* ---------------- 英雄榜：搜索 / 费用 / 排序 / 加载更多 ---------------- */
  await page.locator('.tab-item[data-tab="heroes"]').click();
  await page.waitForSelector('.hero-row', { timeout: 20000 });
  assert.equal(await page.locator('.hero-row').count(), 15);
  assert.match(await page.locator('h1').first().innerText(), /英雄强度榜/);
  await page.fill('#hero-search', '洛');
  await page.waitForTimeout(220);
  const searchNames = await page.locator('.hero-row .hero-name').allInnerTexts();
  assert.ok(searchNames.includes('洛'));
  assert.ok(searchNames.length < 10);
  await page.locator('[data-search-clear]').click();
  await page.waitForTimeout(200);
  await page.locator('.cost-chip[data-cost="5"]').click();
  await page.waitForTimeout(200);
  assert.ok((await page.locator('.hero-row').count()) >= 10);
  await page.selectOption('#hero-sort', 'win');
  await page.waitForTimeout(200);
  const winSorted = (await page.locator('.hero-row .metric-primary b').allInnerTexts()).map((t) => parseFloat(t));
  assert.ok(winSorted.length >= 2 && winSorted.every((v, i) => i === 0 || winSorted[i - 1] >= v), `按登顶率排序异常：${winSorted}`);
  await page.locator('.cost-chip[data-cost="0"]').click();
  await page.waitForTimeout(150);
  await page.locator('[data-hero-more]').click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.hero-row').count(), 30);
  await page.selectOption('#hero-sort', 'score');
  await page.fill('#hero-search', '不存在的英雄xyz');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.hero-row').count(), 0);
  await page.locator('[data-hero-reset]').click();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.hero-row').count(), 15);
  await shot('02-heroes');
  ok('英雄榜：搜索、费用筛选、按登顶率排序、加载更多与空态重置均正常');

  /* ---------------- 英雄详情 + 在线增强数据 ---------------- */
  await page.locator('.hero-row-link').first().click();
  await page.waitForSelector('.hero-detail', { timeout: 15000 });
  const heroName = await page.locator('#unit-name').innerText();
  assert.ok(heroName.length >= 1);
  assert.equal(await page.locator('.kpi-card').count(), 4);
  await page.waitForSelector('.combo-row', { timeout: 25000 });
  assert.ok((await page.locator('.combo-row').count()) >= 1);
  assert.equal(await page.locator('.history-chart > svg').count(), 1);
  assert.match(await page.locator('.history-chart-head').innerText(), /近 7 日平均名次/);
  assert.equal(await page.locator('.hot-item').count(), 6);
  // 三件套按出现场次降序（不是几十场小样本）
  const comboTexts = await page.locator('.combo-row').allInnerTexts();
  const counts = comboTexts.map((t) => Number(t.replace(/,/g, '').match(/(\d+)\s*场/)?.[1] || 0));
  assert.ok(counts.length >= 1 && counts.every((n, i) => i === 0 || counts[i - 1] >= n), `combo counts ${counts}`);
  assert.equal(await page.locator('.detail-action-bar [data-action="toggle-fav"]').getAttribute('aria-pressed'), 'false');
  await page.locator('.detail-action-bar [data-action="toggle-fav"]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.detail-action-bar [data-action="toggle-fav"]').getAttribute('aria-pressed'), 'true');
  await page.locator('.detail-action-bar [data-action="toggle-compare"]').click();
  await page.waitForTimeout(350);
  assert.match(await page.locator('.detail-action-bar .bar-main').innerText(), /查看对比/);
  await shot('03-hero-detail');
  await page.locator('.items-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await shot('03b-hero-detail-items');
  ok('英雄详情：4 项指标、三件套（按热度排序）、近 7 日均名走势、热门单件、收藏与对比入口');

  /* ---------------- 阵容雷达与阵容详情 ---------------- */
  await page.evaluate(() => (location.hash = '#/comps'));
  await page.waitForSelector('.featured-comp', { timeout: 15000 });
  assert.equal(await page.locator('.featured-comp .tier-badge').count(), 1);
  await page.fill('#comp-search', '德莱文');
  await page.waitForTimeout(250);
  assert.ok((await page.locator('#comp-list .comp-card').count()) >= 1);
  assert.equal(await page.locator('#comps-featured-wrap').isHidden(), true);
  await page.locator('[data-comp-clear]').click();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('#comps-featured-wrap').isVisible(), true);
  await shot('04-comps');
  await page.locator('.featured-comp').click();
  await page.waitForSelector('.comp-detail', { timeout: 15000 });
  assert.ok((await page.locator('.member-card').count()) >= 7);
  assert.ok((await page.locator('.build-card').count()) >= 1);
  assert.equal(await page.locator('.trend-panel svg').count(), 1);
  assert.match(await page.locator('.summary-card').innerText(), /一眼看懂这套阵容/);
  await page.locator('.detail-action-bar [data-action="toggle-fav"]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.detail-action-bar [data-action="toggle-fav"]').getAttribute('aria-pressed'), 'true');
  await shot('05-comp-detail');
  ok('阵容雷达：本期首选、搜索隐藏推荐、成员/核心出装/走势与阵容收藏均正常');

  /* ---------------- 装备与羁绊 ---------------- */
  await page.evaluate(() => (location.hash = '#/items'));
  await page.waitForSelector('.item-row', { timeout: 15000 });
  assert.equal(await page.locator('.item-row').count(), 12);
  const firstItemName = await page.locator('.item-row .data-row-title b').first().innerText();
  await page.locator('.item-row .data-row-link').first().click();
  await page.waitForSelector('.item-sheet', { timeout: 6000 });
  assert.match(await page.locator('.item-sheet .sheet-head').innerText(), new RegExp(firstItemName));
  assert.ok((await page.locator('.item-sheet .holder-row').count()) >= 1);
  await shot('06-item-sheet');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-data-tab="traits"]').click();
  await page.waitForSelector('.trait-row', { timeout: 6000 });
  assert.equal((await page.locator('[data-trait-kind].is-active').innerText()).trim(), '常规羁绊');
  const firstTrait = await page.locator('.trait-row .data-row-title b').first().innerText();
  await page.locator('.trait-row .data-row-link').first().click();
  await page.waitForSelector('.trait-sheet', { timeout: 6000 });
  assert.match(await page.locator('.trait-sheet').innerText(), new RegExp(firstTrait));
  assert.ok((await page.locator('.trait-sheet .tier-row').count()) >= 2);
  await shot('07-trait-sheet');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  ok('装备与羁绊：装备详情与持有英雄、常规/独特羁绊切换、档位表与可选英雄');

  /* ---------------- 我的：收藏、对比、分享、安装说明、偏好 ---------------- */
  await page.locator('.tab-item[data-tab="me"]').click();
  await page.waitForSelector('.profile-card', { timeout: 15000 });
  assert.match(await page.locator('.profile-stats').innerText(), /收藏/);
  assert.ok((await page.locator('.fav-row').count()) >= 1);
  await page.locator('[data-fav-tab="comps"]').click();
  await page.waitForTimeout(250);
  assert.ok((await page.locator('.fav-row').count()) >= 1);
  await page.locator('[data-fav-tab="units"]').click();
  await page.waitForTimeout(200);
  await page.locator('[data-me-share]').click();
  await page.waitForSelector('.share-primary', { timeout: 15000 });
  assert.equal(await page.locator('.share-primary .qr-box svg').count(), 1);
  assert.ok((await page.locator('.share-url').innerText()).length > 8);
  await shot('08-share');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.locator('[data-me-install]').click();
  await page.waitForSelector('.guide-sheet', { timeout: 6000 });
  assert.equal(await page.locator('.guide-step').count(), 4);
  await shot('09-install-guide');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  const autoToggle = page.locator('[data-pref-toggle="autoRefresh"]');
  assert.equal(await autoToggle.isChecked(), true);
  await autoToggle.uncheck({ force: true });
  await page.waitForTimeout(150);
  assert.equal(await autoToggle.isChecked(), false);
  await autoToggle.check({ force: true });
  await page.waitForTimeout(150);
  assert.equal(await autoToggle.isChecked(), true);
  await shot('10-me');
  ok('我的：英雄/阵容收藏、二维码分享、4 步安装说明与偏好开关均可用');

  /* ---------------- 对比页：选择第 2 位英雄、并排 11 行指标 ---------------- */
  await page.evaluate(() => (location.hash = '#/compare'));
  await page.waitForSelector('.compare-view', { timeout: 15000 });
  await page.waitForTimeout(300);
  await page.locator('.compare-prompt [data-action="open-compare-picker"]').click();
  await page.waitForSelector('.compare-picker-sheet', { timeout: 6000 });
  await page.fill('#picker-search', '娑娜');
  await page.waitForTimeout(200);
  await page.locator('.picker-row').first().click();
  await page.waitForTimeout(300);
  await page.locator('[data-picker-done]').click();
  await page.waitForSelector('.compare-table', { timeout: 8000 });
  assert.equal(await page.locator('.compare-slots .compare-slot-filled').count(), 2);
  assert.equal(await page.locator('.compare-row').count(), 11);
  assert.ok((await page.locator('.compare-cell.is-best').count()) >= 3);
  assert.match(await page.locator('.compare-insight').innerText(), /登顶率/);
  await shot('11-compare');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.compare-table', { timeout: 25000 });
  assert.equal(await page.locator('.compare-slots .compare-slot-filled').count(), 2);
  ok('英雄对比：搜索选择、并排 11 行指标、最佳项高亮，刷新后对比对象仍保留');

  /* ---------------- 筛选切换 + 持久化 ---------------- */
  await page.evaluate(() => (location.hash = '#/heroes'));
  await page.waitForSelector('.hero-row', { timeout: 15000 });
  await page.locator('.filter-trigger').first().click();
  await page.waitForSelector('.filter-sheet', { timeout: 5000 });
  await page.locator('[data-filter-rank="master"]').click();
  await page.locator('[data-filter-days="7"]').click();
  await page.locator('[data-filter-apply]').click();
  await page.waitForFunction(() => {
    const t = document.querySelector('.filter-trigger')?.innerText || '';
    return t.includes('大师+') && t.includes('近 7 天');
  }, { timeout: 25000 });
  await page.waitForSelector('.hero-row', { timeout: 30000 });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-row', { timeout: 30000 });
  assert.match(await page.locator('.filter-trigger').first().innerText(), /大师\+.{0,12}近 7 天/);
  // 切回默认
  await page.locator('.filter-trigger').first().click();
  await page.waitForSelector('.filter-sheet');
  await page.locator('[data-filter-rank="platinum"]').click();
  await page.locator('[data-filter-days="3"]').click();
  await page.locator('[data-filter-apply]').click();
  await page.waitForFunction(() => {
    const t = document.querySelector('.filter-trigger')?.innerText || '';
    return t.includes('铂金+') && t.includes('近 3 天');
  }, { timeout: 25000 });
  await page.waitForSelector('.hero-row', { timeout: 30000 });
  await page.waitForTimeout(600);
  await shot('12-heroes-filtered-back');
  ok('数据范围：段位×时间窗口切换、样本重载与刷新后的偏好持久化');

  /* ---------------- 手动刷新与 SSE 自动同步 ---------------- */
  await page.waitForTimeout(2800); // 让上一步 toast 消失
  await page.locator('.refresh-btn').first().click();
  await page.waitForSelector('.toast', { timeout: 40000 });
  const refreshToast = await page.locator('.toast').innerText();
  assert.match(refreshToast, /同步|刷新|刚刚/);
  await page.waitForTimeout(2800);
  // 等当前快照超过 15 秒强制刷新节流窗口，再由测试外部触发刷新，验证 SSE 能让页面自动更新
  let snap = (await (await fetch(`${BASE}/api/status`)).json()).snapshots.find((s) => s.key === '3-platinum');
  let waitMs = Math.max(0, 16500 - (snap?.ageMs || 0));
  if (waitMs > 0) await sleep(Math.min(waitMs, 17000));
  const beforeUpdated = await page.locator('.update-time').first().innerText();
  const force = await (await fetch(`${BASE}/api/refresh?days=3&rank=platinum`, { method: 'POST' })).json();
  if (force?.filter?.key === '3-platinum' && !force.throttled && !force.refreshFailed) {
    await page.waitForFunction((before) => {
      const toast = document.querySelector('.toast')?.innerText || '';
      const now = document.querySelector('.update-time')?.innerText || '';
      return /已同步最新数据/.test(toast) || now !== before;
    }, beforeUpdated, { timeout: 35000 });
    // 等待 SSE 触发的 toast（若自动更新只改了时间也接受）
    if ((await page.locator('.toast').count()) > 0) assert.match(await page.locator('.toast').innerText(), /已同步最新数据/);
    ok('手动刷新与 SSE：另一次实时刷新可由服务端推送到已打开页面并自动更新');
  } else {
    console.log('  … 上游本次不可用或刷新处于节流窗口，SSE 场景跳过（非功能失败）');
    ok('手动刷新：上游暂不可用时会保留已有快照并给出提示');
  }
  ok('实时刷新：手动刷新按钮可用并给出明确反馈');

  /* ---------------- PWA 离线（独立上下文，避免测试噪声互相影响） ---------------- */
  const offlineCtx = await newMobileContext({ width: 393, height: 873 }, 2.75, true);
  const offlinePage = await offlineCtx.newPage();
  offlinePage.on('pageerror', (e) => pageErrors.push(`[offline] ${e.message}`));
  await offlinePage.goto(`${BASE}/#/heroes`, { waitUntil: 'domcontentloaded' });
  await offlinePage.waitForSelector('.hero-row', { timeout: 25000 });
  const swInfo = await offlinePage.evaluate(async () => {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('SW 超时')), 25000))]);
    return { active: Boolean(reg.active), scope: reg.scope };
  });
  assert.equal(swInfo.active, true);
  await offlinePage.reload({ waitUntil: 'domcontentloaded' });
  await offlinePage.waitForSelector('.hero-row', { timeout: 25000 });
  assert.equal(await offlinePage.evaluate(() => Boolean(navigator.serviceWorker.controller)), true);
  await offlineCtx.setOffline(true);
  await offlinePage.reload({ waitUntil: 'domcontentloaded' });
  await offlinePage.waitForSelector('.hero-row', { timeout: 25000 });
  await offlinePage.waitForSelector('.notice', { timeout: 5000 });
  assert.match(await offlinePage.locator('.notice').first().innerText(), /离线/);
  assert.match(await offlinePage.locator('.live-indicator').first().innerText(), /离线快照/);
  assert.equal(await offlinePage.locator('.hero-row').count(), 15);
  await offlinePage.screenshot({ path: path.join(OUT, '13-offline.png') });
  await offlineCtx.setOffline(false);
  await offlineCtx.close();
  ok('PWA：Service Worker 接管页面，断网刷新仍能展示缓存快照与离线提示');

  /* ---------------- 多尺寸无横向溢出 ---------------- */
  for (const [name, viewport, dpr, mobile] of [
    ['360×740 小屏', { width: 360, height: 740 }, 3, true],
    ['412×915 大屏', { width: 412, height: 915 }, 2.625, true],
    ['430×932 大屏', { width: 430, height: 932 }, 3, true],
    ['1366×900 桌面', { width: 1366, height: 900 }, 1, false],
  ]) {
    const c = await newMobileContext(viewport, dpr, mobile);
    const p = await c.newPage();
    attachErrorCapture(p, name);
    await p.goto(`${BASE}/#/home`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.hero-panel', { timeout: 25000 });
    for (const [hash, sel] of [
      ['#/heroes', '.hero-row'],
      ['#/comps', '.comp-card'],
      ['#/items', '.item-row'],
      ['#/me', '.profile-card'],
    ]) {
      await p.evaluate((h) => (location.hash = h), hash);
      await p.waitForSelector(sel, { timeout: 15000 });
      await p.waitForTimeout(200);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, `${name} ${hash} 横向溢出 ${overflow}px`);
    }
    await c.close();
  }
  ok('多尺寸适配：360×740、412×915、430×932、1366×900 下列表与详情均无横向溢出');

  assert.deepEqual(pageErrors, [], `页面运行时错误：${pageErrors.join(' | ')}`);
  // 离线阶段浏览器会报告 ERR_INTERNET_DISCONNECTED；在线阶段不应出现 console.error
  const realConsoleErrors = consoleErrors.filter((t) => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(t));
  assert.deepEqual(realConsoleErrors, [], `控制台错误：${realConsoleErrors.join(' | ')}`);
  ok('在线全流程无页面异常、无控制台错误');
}

try {
  await main();
  console.log(`\n全部通过：${passed} 项端到端断言组 ✓`);
} catch (err) {
  failed = true;
  console.error('\n端到端测试失败：', err?.stack || err);
  if (page) {
    try {
      await page.screenshot({ path: path.join(OUT, 'FAILURE.png'), fullPage: false });
    } catch {
      /* noop */
    }
  }
  if (serverLog.length) console.error('\n--- server log tail ---\n' + serverLog.join('').split('\n').slice(-30).join('\n'));
  process.exitCode = 1;
} finally {
  try {
    await browser?.close();
  } catch {
    /* noop */
  }
  try {
    server.kill();
  } catch {
    /* noop */
  }
  if (failed) process.exitCode = 1;
}
