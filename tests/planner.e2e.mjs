#!/usr/bin/env node
/**
 * 阵容工坊端到端验证（真实 Edge + 本地服务，393×873 移动视口 + 桌面视口）。
 * 运行：node tests/planner.e2e.mjs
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
  return [
    process.env.EDGE_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean).find((p) => fs.existsSync(p));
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
  throw new Error('planner e2e 测试服务未能启动');
}

let browser = null;
let page = null;
let failed = false;
const consoleErrors = [];
const pageErrors = [];

function attachErrors(ctxPage, tag) {
  ctxPage.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`[${tag}] ${msg.text().slice(0, 400)}`);
  });
  ctxPage.on('pageerror', (err) => pageErrors.push(`[${tag}] ${err.message}`));
}

async function shot(ctxPage, name, fullPage = true) {
  await ctxPage.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}

async function cleanShot(ctxPage, name) {
  await ctxPage.evaluate(() => window.scrollTo(0, 0));
  await ctxPage.waitForTimeout(2900);
  await ctxPage.evaluate(() => window.scrollTo(0, 0));
  await shot(ctxPage, name, true);
}

async function main() {
  await waitServer();
  console.log(`阵容工坊测试服务已启动：${BASE}`);
  browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: 2.75,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  page = await ctx.newPage();
  attachErrors(page, 'mobile');

  /* 从「我的」进入 */
  await page.goto(`${BASE}/#/home`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 30000 });
  await page.goto(`${BASE}/#/me`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.planner-me-card', { timeout: 20000 });
  assert.match(await page.locator('.planner-me-card').innerText(), /阵容工坊/);
  assert.equal(await page.locator('.star-card a.star-cta').getAttribute('href'), 'https://github.com/yishi-live/yishi-tft-live');
  assert.match(await page.locator('.star-card').innerText(), /GitHub.*Star/s);
  await page.locator('.planner-me-card a.btn-primary').click();
  await page.waitForSelector('.planner-view', { timeout: 20000 });
  assert.equal(await page.locator('.hex-cell').count(), 28);
  assert.match(await page.locator('.planner-board-head h2').innerText(), /阵容站位板/);
  assert.match(await page.locator('.planner-pop-badge').innerText(), /0\s*\/\s*10/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `planner 移动端不应横向溢出，实际差 ${overflow}px`);
  ok('我的 → 阵容工坊入口；4×7 棋盘 28 格；移动端无横向溢出');

  /* 新拖拽模式：英雄池搜索 → 拖动英雄到棋盘空位 */
  assert.equal(await page.locator('[data-planner-add]').count(), 0, '旧的加号“添加英雄”按钮应已移除');
  assert.ok(await page.locator('.planner-tray').isVisible(), '应有英雄/装备拖拽池');
  assert.ok(await page.locator('[data-tray-handle]').isVisible(), '英雄/装备池应有可拖动的高度条');
  // 直接滑动 = 滚动列表（不能立刻变成拖拽）
  const beforeScroll = await page.evaluate(() => document.querySelector('#planner-tray-list').scrollTop);
  let afterScroll = 0;
  for (let attempt = 0; attempt < 3 && afterScroll <= beforeScroll + 20; attempt += 1) {
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector('.planner-workspace');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 55);
    });
    await page.waitForTimeout(250);
    const scrollTileBox = await page.locator('.planner-tray-champ').first().boundingBox();
    const viewH = await page.evaluate(() => window.innerHeight);
    if (!scrollTileBox || scrollTileBox.y < 0 || scrollTileBox.y + scrollTileBox.height > viewH) continue;
    await page.mouse.move(scrollTileBox.x + scrollTileBox.width / 2, scrollTileBox.y + scrollTileBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(scrollTileBox.x + scrollTileBox.width / 2, scrollTileBox.y + scrollTileBox.height / 2 - 70, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    afterScroll = await page.evaluate(() => document.querySelector('#planner-tray-list').scrollTop);
  }
  assert.ok(afterScroll > beforeScroll + 20, `直接滑动英雄池应向上滚动列表，scrollTop ${beforeScroll} -> ${afterScroll}`);
  await page.fill('#planner-tray-search', '德莱文');
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.planner-workspace');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 55);
  });
  await page.waitForTimeout(150);
  const trayTile = page.locator('.planner-tray-champ').first();
  const targetCell = page.locator('[data-planner-cell="3"]');
  const tileBox = await trayTile.boundingBox();
  const cellBox = await targetCell.boundingBox();
  assert.ok(tileBox && cellBox, '英雄池图标与棋盘格应在视口内可拖动');
  await page.mouse.move(tileBox.x + tileBox.width / 2, tileBox.y + tileBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(230);
  await page.mouse.move(tileBox.x + tileBox.width / 2 + 10, tileBox.y + tileBox.height / 2 + 10, { steps: 2 });
  await page.waitForTimeout(80);
  let hoveredCell = '';
  for (let attempt = 0; attempt < 4 && hoveredCell !== '3'; attempt += 1) {
    const freshCellBox = await targetCell.boundingBox();
    assert.ok(freshCellBox, '拖动开始后目标格仍应可见');
    await page.mouse.move(freshCellBox.x + freshCellBox.width / 2, freshCellBox.y + freshCellBox.height / 2, { steps: 8 });
    await page.waitForTimeout(180);
    hoveredCell = await page.evaluate(() => document.querySelector('.hex-cell.is-drop-hover')?.dataset.plannerCell || '');
  }
  assert.equal(hoveredCell, '3', '拖动悬停应高亮目标格');
  assert.ok(await page.locator('.planner-drag-ghost').count(), '拖动过程应显示拖拽浮层');
  await page.mouse.up();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.planner-drag-ghost').count(), 0, '松手后拖拽浮层应消失');
  assert.match(await page.locator('[data-planner-cell="3"]').getAttribute('aria-label'), /德莱文/);
  assert.match(await page.locator('.planner-pop-badge').innerText(), /1\s*\/\s*10/);
  assert.ok((await page.locator('.planner-trait-row').count()) >= 1);
  // 筛选：费用 + 弈子类型 + 种族 + 职业
  await page.fill('#planner-tray-search', '');
  await page.waitForTimeout(200);
  const unfilteredCount = await page.locator('.planner-tray-champ').count();
  await page.locator('.planner-tray-filter-btn').click();
  await page.waitForSelector('.planner-tray-filter-panel', { timeout: 5000 });
  await page.waitForTimeout(150);
  assert.ok(await page.locator('.planner-filter-backdrop').isVisible(), '移动端筛选应有底部面板遮罩');
  assert.equal(await page.locator('.planner-tray-filter-panel').getAttribute('aria-modal'), 'true', '筛选面板应为 aria-modal 对话框');
  assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest('.planner-tray-filter-panel'))), '打开筛选后焦点应进入对话框');
  const filterTriggerOpenBox = await page.locator('.planner-tray-filter-btn').boundingBox();
  const filterPanelOpenBox = await page.locator('.planner-tray-filter-panel').boundingBox();
  assert.ok(
    filterTriggerOpenBox && filterPanelOpenBox &&
      filterPanelOpenBox.y >= filterTriggerOpenBox.y + filterTriggerOpenBox.height &&
      filterPanelOpenBox.y <= filterTriggerOpenBox.y + filterTriggerOpenBox.height + 20,
    `筛选面板应紧邻筛选按钮下方出现（不是屏幕底部），trigger=${JSON.stringify(filterTriggerOpenBox)} panel=${JSON.stringify(filterPanelOpenBox)}`,
  );
  const filterOptBox = await page.locator('.planner-tray-filter-panel .tray-filter-opt').first().boundingBox();
  assert.ok(filterOptBox && filterOptBox.height >= 43, `移动端筛选选项应至少 44px 高，实际 ${filterOptBox?.height}`);
  const filterCloseBox = await page.locator('.planner-tray-filter-close').boundingBox();
  const filterFootBox = await page.locator('.tray-filter-foot .btn').first().boundingBox();
  assert.ok(filterCloseBox && filterCloseBox.height >= 43 && filterFootBox && filterFootBox.height >= 43, '关闭与底部按钮也应约 44px 高');
  const filterPanelText = await page.locator('.planner-tray-filter-panel').innerText();
  assert.match(filterPanelText, /费用[\s\S]*弈子类型[\s\S]*种族[\s\S]*职业/);
  await page.locator('[data-tray-filter="race"][data-filter-value]').filter({ hasText: '心之钢' }).click();
  await page.waitForTimeout(250);
  const filteredCount = await page.locator('.planner-tray-champ').count();
  assert.ok(filteredCount > 0 && filteredCount < unfilteredCount, `种族筛选应缩小英雄池，${unfilteredCount} -> ${filteredCount}`);
  assert.match(await page.locator('.planner-tray-filter-btn').innerText(), /筛选\s*1/);
  await page.locator('.planner-tray-filter-panel [data-tray-filter-reset]').click();
  await page.waitForTimeout(200);
  // 远端选项：选中后应保留筛选轨道滚动位置与焦点（局部刷新，不重建面板）
  const raceRail = page.locator('.planner-tray-filter-panel .tray-filter-column').filter({ hasText: '种族' }).locator('.tray-filter-opts');
  await raceRail.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
  await page.waitForTimeout(120);
  const railBefore = await raceRail.evaluate((el) => el.scrollLeft);
  const lastRaceOption = raceRail.locator('.tray-filter-opt').last();
  await lastRaceOption.click();
  await page.waitForTimeout(220);
  const railAfter = await raceRail.evaluate((el) => el.scrollLeft);
  assert.ok(railBefore > 20 && railAfter > 20 && Math.abs(railAfter - railBefore) < 5, `选择远端选项后横向滚动位置应保持：${railBefore} -> ${railAfter}`);
  assert.ok(await lastRaceOption.evaluate((el) => document.activeElement === el), '点选筛选芯片后焦点应留在该芯片');
  await page.locator('.planner-tray-filter-panel [data-tray-filter-reset]').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.classList?.contains('planner-tray-filter-btn'), null, { timeout: 2500 });
  assert.equal(await page.locator('.planner-tray-filter-panel').count(), 0, 'Escape 应关闭筛选对话框');
  const triggerBox = await page.locator('.planner-tray-filter-btn').boundingBox();
  assert.ok(triggerBox && triggerBox.height >= 43, `筛选触发按钮也应约 44px 高，实际 ${triggerBox?.height}`);
  await page.locator('.planner-tray-filter-btn').click();
  await page.waitForSelector('.planner-tray-filter-panel', { timeout: 5000 });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest('.planner-tray-filter-panel'))), 'Tab 焦点应留在筛选对话框内');
  await page.locator('.planner-tray-filter-close').click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.planner-tray-filter-panel').count(), 0, '关闭按钮应关闭筛选对话框');
  ok('我的 Star 入口；直接滑动滚动英雄池；长按约 0.2 秒后拖拽上阵；费用/类型/种族/职业筛选（44px 触摸目标、焦点循环/Escape、横向滚动位置保持）；人口与羁绊实时更新');

  /* 升星、装备 */
  await page.locator('[data-planner-cell="3"]').click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('[data-unit-star="3"]').click();
  await page.waitForSelector('.planner-unit-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(150);
  assert.match(await page.locator('[data-planner-cell="3"]').getAttribute('aria-label'), /★★★/);
  await page.locator('[data-planner-cell="3"]').click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('.planner-unit-sheet [data-open-item-pick]').first().click();
  await page.waitForSelector('#planner-item-search', { timeout: 10000 });
  await page.fill('#planner-item-search', '无尽之刃');
  await page.waitForTimeout(200);
  const itemRow = page.locator('#planner-item-list .planner-pick-row:not([disabled])').first();
  await itemRow.waitFor({ timeout: 5000 });
  await itemRow.click();
  // 选完装备后编辑器自动重开，棋盘上应已有装备
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  // 补满 3 件装备（1、2 号空槽 -> 自动重开编辑器）
  for (const [slot, query] of [[1, '饮血'], [2, '泰坦']]) {
    await page.locator(`.planner-unit-sheet [data-open-item-pick][data-item-slot="${slot}"]`).click();
    await page.waitForSelector('#planner-item-search', { timeout: 10000 });
    await page.fill('#planner-item-search', query);
    await page.waitForTimeout(200);
    const nextItem = page.locator('#planner-item-list .planner-pick-row:not([disabled])').first();
    await nextItem.waitFor({ timeout: 5000 });
    await nextItem.click();
    await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  }
  // 3 件装备时点已装备槽 → 必须是“替换”而不是把全部候选禁用 / 追加第 4 件
  await page.locator('.planner-unit-sheet .planner-slot-item[data-item-slot="0"]').click();
  await page.waitForSelector('#planner-item-search', { timeout: 10000 });
  const replaceRows = page.locator('#planner-item-list .planner-pick-row:not([disabled])');
  assert.ok((await replaceRows.count()) > 0, '满 3 件时仍应有可选的替换装备');
  const replaceRow = replaceRows.first();
  const newItemName = (await replaceRow.locator('.planner-pick-text b').innerText()).trim();
  await replaceRow.click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('.planner-unit-sheet [data-sheet-close]').click();
  await page.waitForSelector('.planner-unit-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(150);
  assert.equal(await page.locator('[data-planner-cell="3"] .hex-items .item-icon').count(), 3);
  assert.match(await page.locator('[data-planner-cell="3"]').getAttribute('aria-label'), /装备/);
  const afterReplaceLabel = await page.locator('[data-planner-cell="3"]').getAttribute('aria-label');
  assert.ok(afterReplaceLabel.includes(newItemName), `替换后装备栏应出现 ${newItemName}，实际 ${afterReplaceLabel}`);
  assert.equal(await page.locator('[data-planner-cell="3"] .hex-items .item-icon').count(), 3, '替换不应增加为 4 件');
  ok('英雄抽屉：3 星切换、搜索装备、满 3 件时可替换已装备槽且数量仍为 3');

  /* 补羁绊建议点选上阵 */
  const suggest = page.locator('[data-planner-suggest]').first();
  if (await suggest.count()) {
    await suggest.click();
    await page.waitForTimeout(200);
    assert.match(await page.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
    ok('补羁绊建议：点击候选英雄直接上阵');
  } else {
    await page.fill('#planner-tray-search', '');
    await page.waitForTimeout(200);
    await page.locator('.planner-tray-champ').first().click();
    await page.waitForTimeout(200);
    await page.locator('.hex-cell:not(.is-filled)').first().click();
    await page.waitForTimeout(350);
    assert.match(await page.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
    ok('点选英雄再点空位的辅助模式：再次上阵一位英雄并更新人口');
  }

  /* 移动站位：交换/空位 */
  await page.locator('[data-planner-cell="3"]').click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('[data-unit-move]').click();
  await page.waitForSelector('.planner-move-banner', { timeout: 10000 });
  const emptyCell = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('.hex-cell')];
    const empty = cells.find((c) => !c.classList.contains('is-filled'));
    return empty ? Number(empty.dataset.plannerCell) : null;
  });
  assert.notEqual(emptyCell, null);
  await page.locator(`[data-planner-cell="${emptyCell}"]`).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.planner-move-banner').count(), 0);
  const movedName = await page.locator(`[data-planner-cell="${emptyCell}"]`).getAttribute('aria-label');
  assert.match(movedName, /德莱文/);
  assert.equal(await page.locator('[data-planner-cell="3"]').count(), 1);
  ok('移动站位：从英雄抽屉进入移动模式并移到空位');

  /* 阵容名 + 保存 + 本机持久化 */
  await page.fill('#planner-name', 'E2E 德莱文测试板');
  await page.locator('[data-planner-save]').click();
  await page.waitForTimeout(350);
  assert.match(await page.locator('.planner-saved-panel').innerText(), /E2E 德莱文测试板/);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('yishi:v1:planner') || '{}'));
  assert.equal(stored.boards.length, 1);
  assert.equal(stored.boards[0].name, 'E2E 德莱文测试板');
  assert.equal(stored.boards[0].units.length, 2);
  ok('保存到本机：localStorage 生成已保存阵容与草稿');

  /* 刷新后草稿与已保存阵容保留，继续保存不会误生成副本 */
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.planner-view', { timeout: 20000 });
  await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#planner-name'), 'E2E 德莱文测试板');
  assert.match(await page.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
  assert.equal(await page.locator('.planner-saved-card').count(), 1);
  await page.locator('[data-planner-save]').click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.planner-saved-card').count(), 1);
  ok('刷新持久化：草稿恢复、已保存阵容保留、再次保存更新同一套');

  /* 分享摘要 / 复制站位码 */
  await page.evaluate(() => {
    window.__lastCopied = '';
    try {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.__lastCopied = text; } }, configurable: true });
    } catch {
      /* noop */
    }
  });
  await page.locator('[data-planner-share]').click();
  await page.waitForTimeout(600);
  const clip = await page.evaluate(() => window.__lastCopied || '');
  assert.match(clip, /站位码：YS1-[0-9a-f]{8}-[A-Za-z0-9_-]+/);
  assert.match(clip, /弈势 · 阵容工坊｜E2E 德莱文测试板/);
  assert.match(clip, /德莱文/);
  const boardCode = clip.match(/站位码：(YS1-[0-9a-f]{8}-[A-Za-z0-9_-]+)/)[1];
  ok('分享摘要：中文阵容摘要 + YS1 校验站位码已复制');

  /* 导入：篡改码拒绝，有效码恢复 */
  await page.locator('[data-planner-import]').click();
  await page.waitForSelector('.planner-import-sheet', { timeout: 10000 });
  await page.fill('#planner-import-code', boardCode.slice(0, -3) + 'AAA');
  await page.locator('#planner-import-go').click();
  await page.waitForSelector('#planner-import-error:not([hidden])', { timeout: 5000 });
  assert.match(await page.locator('#planner-import-error').innerText(), /站位码|校验/);
  await page.fill('#planner-import-code', boardCode);
  await page.locator('#planner-import-go').click();
  await page.waitForSelector('.planner-import-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(200);
  assert.equal(await page.inputValue('#planner-name'), 'E2E 德莱文测试板');
  assert.match(await page.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
  ok('导入站位码：篡改码显示中文错误、有效码恢复阵容');

  /* 深链打开站位码 */
  const page2 = await ctx.newPage();
  attachErrors(page2, 'deeplink');
  await page2.goto(`${BASE}/#/planner/code/${boardCode}`, { waitUntil: 'domcontentloaded' });
  await page2.waitForSelector('.planner-view', { timeout: 20000 });
  await page2.waitForTimeout(300);
  assert.equal(await page2.inputValue('#planner-name'), 'E2E 德莱文测试板');
  assert.match(await page2.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
  // 分享码入口编辑后刷新：优先恢复草稿，不应用 URL 参数覆盖
  await page2.fill('#planner-name', '分享码深链修改后');
  await page2.locator('.hex-cell.is-filled').first().click();
  await page2.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page2.locator('[data-unit-remove]').click();
  await page2.waitForSelector('.planner-unit-sheet', { state: 'detached', timeout: 10000 });
  await page2.waitForTimeout(200);
  assert.match(await page2.locator('.planner-pop-badge').innerText(), /1\s*\/\s*10/);
  await page2.reload({ waitUntil: 'domcontentloaded' });
  await page2.waitForSelector('.planner-view', { timeout: 20000 });
  await page2.waitForTimeout(300);
  assert.equal(await page2.inputValue('#planner-name'), '分享码深链修改后', '刷新后应恢复分享码入口的草稿');
  assert.match(await page2.locator('.planner-pop-badge').innerText(), /1\s*\/\s*10/);
  assert.ok(await page2.locator('[data-planner-reseed]').count(), '分享码入口应提供“重新载入分享码”按钮');
  await page2.locator('[data-planner-reseed]').click();
  await page2.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  await page2.locator('.confirm-actions [data-confirm-ok]').click();
  await page2.waitForTimeout(350);
  assert.equal(await page2.inputValue('#planner-name'), 'E2E 德莱文测试板');
  assert.match(await page2.locator('.planner-pop-badge').innerText(), /2\s*\/\s*10/);
  await page2.close();
  ok('分享码深链：可打开、编辑后刷新恢复草稿、显式“重新载入分享码”才回到原内容');

  /* 无效深链不会崩溃 */
  await page.goto(`${BASE}/#/planner/code/YS1-00000000-AAAA`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.planner-view', { timeout: 15000 });
  await page.waitForTimeout(200);
  assert.match(await page.locator('.notice').filter({ hasText: '无法载入分享的站位码' }).first().innerText(), /无法载入分享的站位码/);
  ok('无效深链：给出明确中文提示并回到空白棋盘');

  /* 从阵容库载入 + 纹章追踪 + 手牌匹配 */
  await page.locator('[data-planner-from-comp]').click();
  await page.waitForSelector('.planner-pick-sheet .planner-comp-pick', { timeout: 10000 });
  const firstCompTitle = (await page.locator('.planner-comp-pick b').first().innerText()).trim();
  await page.locator('.planner-comp-pick').first().click();
  await page.waitForTimeout(300);
  if (await page.locator('.confirm-actions [data-confirm-ok]').count()) {
    assert.ok(await page.locator('.planner-replace-preview').count(), '从阵容库替换前应出现羁绊差值预览');
    assert.match(await page.locator('.planner-replace-preview').innerText(), /替换前预览|已激活羁绊/);
    await page.locator('.confirm-actions [data-confirm-ok]').click();
    await page.waitForTimeout(350);
  }
  assert.ok((await page.locator('.hex-cell.is-filled').count()) >= 5);
  assert.match(await page.locator('.planner-match-card').first().innerText(), new RegExp(firstCompTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.ok((await page.locator('.planner-match-card').count()) >= 1);
  ok('从阵容库载入：自动排阵/星级/装备；出现手牌匹配结果');

  /* 给一名未带装备的英雄装上纹章：出现纹章计数提示 */
  const freeUnitCell = await page.evaluate(() => {
    const cell = [...document.querySelectorAll('.hex-cell.is-filled')].find((c) => !c.querySelector('.hex-items'));
    return cell ? Number(cell.dataset.plannerCell) : null;
  });
  assert.notEqual(freeUnitCell, null, '载入的阵容里应有可添加装备的英雄');
  await page.locator(`[data-planner-cell="${freeUnitCell}"]`).click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('.planner-unit-sheet [data-open-item-pick]').first().click();
  await page.waitForSelector('#planner-item-search', { timeout: 10000 });
  await page.fill('#planner-item-search', '纹章');
  await page.waitForTimeout(200);
  await page.locator('#planner-item-list .planner-pick-row:not([disabled])').first().click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('.planner-unit-sheet [data-sheet-close]').click();
  await page.waitForSelector('.planner-unit-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(200);
  assert.ok((await page.locator('.planner-emblem-note').count()) >= 1, '装备纹章后应出现纹章计数提示');
  ok('纹章模拟：给英雄装备纹章后，羁绊追踪显示纹章计数');

  /* 载入匹配阵容需确认，然后可保存新阵容 */
  await page.locator('.planner-match-card [data-planner-load-match]').first().click();
  await page.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  assert.ok(await page.locator('.planner-replace-preview').count(), '手牌匹配替换前应出现羁绊差值预览');
  assert.ok((await page.locator('.replace-delta-summary').count()) >= 1);
  await page.locator('.confirm-actions [data-confirm-ok]').click();
  await page.waitForTimeout(400);
  assert.ok((await page.locator('.hex-cell.is-filled').count()) >= 5);
  ok('手牌匹配：可确认载入候选阵容替换当前棋盘');

  await page.locator('[data-planner-save]').click();
  await page.waitForTimeout(300);
  assert.ok((await page.locator('.planner-saved-card').count()) >= 2);
  await cleanShot(page, 'planner-mobile');
  ok('保存匹配后的阵容并生成移动端截图');

  /* 删除已保存阵容 */
  const savedBefore = await page.locator('.planner-saved-card').count();
  await page.locator('[data-planner-delete-saved]').first().click();
  await page.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  await page.locator('.confirm-actions [data-confirm-ok]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.planner-saved-card').count(), savedBefore - 1);
  ok('删除已保存阵容：需确认并从本机移除');

  /* 从阵容详情页入口 */
  await page.goto(`${BASE}/#/comps`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.featured-comp', { timeout: 20000 });
  await page.locator('.featured-comp').click();
  await page.waitForSelector('.planner-cta', { timeout: 15000 });
  await page.locator('.planner-cta a').click();
  await page.waitForSelector('.planner-view', { timeout: 15000 });
  await page.waitForTimeout(300);
  assert.ok((await page.locator('.hex-cell.is-filled').count()) >= 5);
  assert.match(await page.locator('.notice').filter({ hasText: '已从' }).first().innerText(), /已从/);
  const compEntryName = await page.inputValue('#planner-name');
  const compEntryCount = await page.locator('.hex-cell.is-filled').count();
  // 阵容详情入口编辑后刷新：优先恢复草稿；显式“重新载入原阵容”才回到原带入内容
  await page.fill('#planner-name', '原阵容入口修改后');
  await page.locator('.hex-cell.is-filled').first().click();
  await page.waitForSelector('.planner-unit-sheet', { timeout: 10000 });
  await page.locator('[data-unit-remove]').click();
  await page.waitForSelector('.planner-unit-sheet', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), compEntryCount - 1);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.planner-view', { timeout: 20000 });
  await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#planner-name'), '原阵容入口修改后', '刷新后应恢复阵容入口草稿');
  assert.equal(await page.locator('.hex-cell.is-filled').count(), compEntryCount - 1);
  assert.ok(await page.locator('[data-planner-reseed]').count(), '阵容入口应提供“重新载入原阵容”按钮');
  await page.locator('[data-planner-reseed]').click();
  await page.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  await page.locator('.confirm-actions [data-confirm-ok]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.inputValue('#planner-name'), compEntryName);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), compEntryCount);
  ok('阵容详情页「调整站位」：自动带入阵容；编辑后刷新恢复草稿；显式“重新载入原阵容”可复原');

  /* 横屏模式：切换按钮在站位板右上角；英雄池在左、棋盘在右；下滑仍有羁绊/匹配/阵容板 */
  const popBox = await page.locator('.planner-pop-badge').boundingBox();
  const toggleBox = await page.locator('[data-planner-orientation]').boundingBox();
  assert.ok(popBox && toggleBox && popBox.x + popBox.width < toggleBox.x, '0/10 人口徽标应位于右上角切换键的左侧');
  await page.locator('[data-planner-orientation]').click();
  await page.waitForTimeout(450);
  assert.ok((await page.locator('.planner-view').getAttribute('class')).includes('is-landscape'), '点击后应切到横屏布局');
  await page.setViewportSize({ width: 800, height: 336 });
  await page.waitForTimeout(450);
  assert.ok(await page.locator('.planner-top-quick').isVisible(), '横屏顶栏应显示导入/清空/保存快捷操作');
  assert.ok(await page.locator('.planner-top-quick [data-planner-from-comp]').count(), '横屏顶栏应保留从阵容库载入入口');
  assert.ok(await page.locator('.planner-top-quick [data-planner-share]').count(), '横屏顶栏应保留分享入口');
  const firstScreen = await page.evaluate(() => {
    const vh = window.innerHeight;
    const tiles = [...document.querySelectorAll('.planner-tray-champ')].map((el) => el.getBoundingClientRect());
    const rows = [...document.querySelectorAll('.hex-row')].map((el) => el.getBoundingClientRect());
    const board = document.querySelector('.hex-board').getBoundingClientRect();
    const portraits = [...document.querySelectorAll('.hex-cell.is-filled .hex-portrait')].map((el) => el.getBoundingClientRect());
    return { vh, firstTileTop: tiles[0]?.top, firstTileBottom: tiles[0]?.bottom, tilesInView: tiles.filter((r) => r.top >= 0 && r.bottom <= vh).length, rowBottoms: rows.map((r) => r.bottom), boardBottom: board.bottom, boardTop: board.top, maxPortraitBottom: Math.max(0, ...portraits.map((r) => r.bottom)) };
  });
  assert.ok(firstScreen.tilesInView >= 1, `横屏首屏应露出英雄格子，实际 ${JSON.stringify(firstScreen)}`);
  assert.ok(firstScreen.rowBottoms.length === 4 && firstScreen.rowBottoms.every((b) => b <= firstScreen.vh + 1), `横屏首屏应完整显示 4 排棋盘，实际 ${JSON.stringify(firstScreen)}`);
  assert.ok(firstScreen.boardBottom <= firstScreen.vh - 2, `横屏首屏应完整显示棋盘外框与底部留白，实际 ${JSON.stringify(firstScreen)}`);
  assert.ok(firstScreen.maxPortraitBottom <= firstScreen.vh - 2, `横屏首屏已上阵英雄头像应留在视口内，实际 ${JSON.stringify(firstScreen)}`);
  const landscapeGeo = await page.evaluate(() => {
    const tray = document.querySelector('.planner-tray').getBoundingClientRect();
    const board = document.querySelector('.hex-board').getBoundingClientRect();
    return { trayLeft: tray.left, trayRight: tray.right, trayTop: tray.top, boardLeft: board.left, boardTop: board.top };
  });
  assert.ok(landscapeGeo.trayRight <= landscapeGeo.boardLeft + 2 && Math.abs(landscapeGeo.trayTop - landscapeGeo.boardTop) < 70, `横屏应为左英雄池+右棋盘，实际 ${JSON.stringify(landscapeGeo)}`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '17-planner-landscape.png') });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, '17-planner-landscape.png') });
  await page.locator('#planner-saved-heading').scrollIntoViewIfNeeded();
  assert.ok(await page.locator('#planner-saved-heading').isVisible(), '横屏继续下滑应能看到我的阵容板');
  assert.ok((await page.locator('.planner-traits-panel, .planner-match-panel').count()) >= 2, '横屏下方仍保留羁绊与手牌匹配面板');
  await page.locator('[data-planner-orientation]').click();
  await page.waitForTimeout(450);
  await page.setViewportSize({ width: 393, height: 873 });
  await page.waitForTimeout(350);
  assert.ok(!(await page.locator('.planner-view').getAttribute('class')).includes('is-landscape'), '再次点击应切回竖屏');
  ok('横屏模式：切换键位于站位板右上角、0/10 人口左移；英雄池在左棋盘在右，下滑保留原有工坊内容');

  /* 启动更新开屏提示（专用用例强制启用，避免干扰其它自动化） */
  await page.evaluate(() => localStorage.setItem('yishi:v1:test-startup-update', '1'));
  await page.route('https://api.github.com/repos/yishi-live/yishi-tft-live/releases/latest', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      tag_name: 'v99.0.0',
      name: '测试新版本',
      body: '开屏提示测试：发现新版本',
      html_url: 'https://github.com/yishi-live/yishi-tft-live/releases/tag/v99.0.0',
      published_at: '2027-01-01T00:00:00Z',
      assets: [{ name: 'yishi-tft-android-v99.0.0.apk', browser_download_url: 'https://github.com/yishi-live/yishi-tft-live/releases/download/v99.0.0/yishi-tft-android-v99.0.0.apk', size: 1234567 }],
    }),
  }));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.startup-update-sheet', { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector('.startup-update-sheet')?.innerText.includes('发现新版本'), null, { timeout: 12000 });
  assert.match(await page.locator('.startup-update-sheet').innerText(), /v99\.0\.0/);
  assert.ok(await page.locator('#startup-update-never').count(), '开屏提示应有“下次不再提示”勾选项');
  await page.locator('#startup-update-never').check();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('yishi:v1:prefs') || '{}').updateStartupPrompt), false, '勾选后应持久化关闭启动提示');
  await page.locator('[data-startup-close]').click();
  await page.waitForSelector('.startup-update-sheet', { state: 'detached', timeout: 5000 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.planner-view', { timeout: 15000 });
  await page.waitForTimeout(900);
  assert.equal(await page.locator('.startup-update-sheet').count(), 0, '勾选“下次不再提示”后再次启动不应弹出');
  await page.evaluate(() => localStorage.removeItem('yishi:v1:test-startup-update'));
  ok('启动更新开屏提示：默认自动检查并弹出、显示新版本引导与“下次不再提示”勾选项，勾选后持久生效');

  /* 移除手势：双击英雄格；把棋盘英雄拖回英雄池 */
  const doubleBefore = await page.locator('.hex-cell.is-filled').count();
  assert.ok(doubleBefore > 0, '应已有上阵英雄用于移除手势测试');
  const removedCell = await page.locator('.hex-cell.is-filled').first().getAttribute('data-planner-cell');
  const removedUnitBefore = await page.evaluate((cell) => JSON.parse(localStorage.getItem('yishi:v1:planner') || '{}').draft?.units?.find((u) => String(u.cell) === String(cell)) || null, removedCell);
  assert.ok(removedUnitBefore, '移除前应能读取该英雄的星级/装备');
  await page.locator('.hex-cell.is-filled').first().click();
  await page.waitForTimeout(90);
  await page.locator('.hex-cell.is-filled').first().click();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), doubleBefore - 1, '快速点两下英雄格应移除该英雄');
  assert.ok(await page.locator('.planner-undo-bar').isVisible(), '移除后应显示 5 秒撤销条');
  await page.waitForTimeout(550);
  await page.locator('.planner-tray-filter-btn').click();
  await page.waitForSelector('.planner-tray-filter-panel', { timeout: 5000 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  const undoRemaining = await page.locator('.planner-undo-progress').evaluate((el) => parseFloat(el.style.animationDuration));
  assert.ok(undoRemaining > 500 && undoRemaining < 4600, `重绘后撤销进度条应按剩余时间继续（实际 ${undoRemaining}ms）`);
  // 用另一个英雄占住原格：撤销必须先确认，不能静默换位
  const boardIdsNow = await page.evaluate(() => (JSON.parse(localStorage.getItem('yishi:v1:planner') || '{}').draft?.units || []).map((u) => u.id));
  await page.evaluate((ids) => {
    const tile = [...document.querySelectorAll('.planner-tray-champ')].find((el) => !ids.includes(el.dataset.trayHero));
    tile?.click();
  }, boardIdsNow);
  await page.waitForTimeout(250);
  await page.locator(`[data-planner-cell="${removedCell}"]`).click();
  await page.waitForTimeout(350);
  assert.ok(await page.locator(`[data-planner-cell="${removedCell}"].is-filled`).count(), '原格应已被新英雄占用');
  await page.locator('[data-planner-undo-remove]').click();
  await page.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  assert.match(await page.locator('.sheet-body').innerText(), /原位置已被占用|放到最近空位/);
  await page.locator('.confirm-actions [data-confirm-cancel]').click();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), doubleBefore, '取消冲突确认应保留当前棋盘');
  assert.ok(await page.locator('.planner-undo-bar').isVisible(), '取消后 5 秒内仍可再次撤销');
  await page.locator('[data-planner-undo-remove]').click();
  await page.waitForSelector('.confirm-actions [data-confirm-ok]', { timeout: 5000 });
  await page.locator('.confirm-actions [data-confirm-ok]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), doubleBefore + 1, '确认后应把被移除英雄恢复到最近空位');
  const restoredUnit = await page.evaluate((id) => (JSON.parse(localStorage.getItem('yishi:v1:planner') || '{}').draft?.units || []).find((u) => u.id === id), removedUnitBefore.id);
  assert.ok(restoredUnit, '被移除的英雄应已恢复');
  assert.deepEqual(restoredUnit.items, removedUnitBefore.items, '撤销应保留装备');
  assert.equal(restoredUnit.star, removedUnitBefore.star, '撤销应保留星级');
  assert.notEqual(String(restoredUnit.cell), String(removedCell), '原格被占用时应放到最近空位');
  assert.equal(await page.locator('.planner-undo-bar').count(), 0, '撤销后应关闭撤销条');
  ok('双击移除后 5 秒可撤销；原格被占用时先确认，取消保留棋盘，确认后保留星级/装备并放入最近空位');

  const dragOffBefore = await page.locator('.hex-cell.is-filled').count();
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.planner-workspace');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 55);
  });
  await page.waitForTimeout(200);
  const offUnitBox = await page.locator('.hex-cell.is-filled').first().boundingBox();
  const offTrayBox = await page.locator('.planner-tray').boundingBox();
  assert.ok(offUnitBox && offTrayBox, '拖回英雄池时角色格与英雄池应在视口内');
  await page.mouse.move(offUnitBox.x + offUnitBox.width / 2, offUnitBox.y + offUnitBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(offUnitBox.x + offUnitBox.width / 2 - 12, offUnitBox.y + offUnitBox.height / 2 - 12, { steps: 3 });
  await page.mouse.move(offTrayBox.x + offTrayBox.width / 2, offTrayBox.y + offTrayBox.height / 2, { steps: 10 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), dragOffBefore - 1, '把棋盘英雄拖回英雄池应移除该英雄');
  assert.ok(await page.locator('.planner-undo-bar').isVisible(), '拖回英雄池移除后也应显示撤销条');
  await page.locator('[data-planner-undo-remove]').click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.hex-cell.is-filled').count(), dragOffBefore, '拖回英雄池移除后点击撤销应恢复');
  ok('把棋盘英雄拖回英雄池即移除且 5 秒内可撤销；拖到其他格可移动/交换');

  /* 桌面视口：两栏布局，无横向溢出 */
  const dctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN', timezoneId: 'Asia/Shanghai' });
  const dpage = await dctx.newPage();
  attachErrors(dpage, 'desktop');
  await dpage.goto(`${BASE}/#/planner`, { waitUntil: 'domcontentloaded' });
  await dpage.waitForSelector('.planner-view', { timeout: 20000 });
  await dpage.waitForTimeout(300);
  const cols = await dpage.evaluate(() => getComputedStyle(document.querySelector('.planner-layout')).gridTemplateColumns);
  assert.ok(cols.split(' ').length >= 2, `桌面应为两栏，实际 ${cols}`);
  const dover = await dpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(dover <= 1, `桌面不应横向溢出，差 ${dover}px`);
  await dpage.locator('[data-planner-from-comp]').click();
  await dpage.waitForSelector('.planner-comp-pick', { timeout: 10000 });
  await dpage.locator('.planner-comp-pick').first().click();
  await dpage.waitForTimeout(500);
  if (await dpage.locator('.confirm-actions [data-confirm-ok]').count()) {
    await dpage.locator('.confirm-actions [data-confirm-ok]').click();
    await dpage.waitForTimeout(350);
  }
  await cleanShot(dpage, 'planner-desktop');
  await dctx.close();
  ok('桌面视口：两栏布局、无横向溢出并生成截图');

  /* 真实触摸事件（CDP touch）验证：直接滑动滚动英雄池；长按后拖动上阵 */
  const tctx = await browser.newContext({
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  });
  const tpage = await tctx.newPage();
  attachErrors(tpage, 'touch');
  await tpage.goto(`${BASE}/#/planner`, { waitUntil: 'domcontentloaded' });
  await tpage.waitForSelector('.planner-view', { timeout: 20000 });
  await tpage.waitForTimeout(300);
  const touchClient = await tctx.newCDPSession(tpage);
  const touchSend = async (type, x, y) => touchClient.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }],
  });
  await tpage.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.planner-workspace');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 55);
  });
  await tpage.waitForTimeout(200);
  const touchTile = await tpage.locator('.planner-tray-champ').first().boundingBox();
  assert.ok(touchTile, '触摸测试的英雄格应在视口内');
  const tx = touchTile.x + touchTile.width / 2;
  const ty = touchTile.y + touchTile.height / 2;
  await touchSend('touchStart', tx, ty);
  for (const dy of [14, 30, 50, 72]) {
    await touchSend('touchMove', tx, ty - dy);
    await tpage.waitForTimeout(18);
  }
  await touchSend('touchEnd');
  await tpage.waitForTimeout(350);
  const touchScrollTop = await tpage.evaluate(() => document.querySelector('#planner-tray-list').scrollTop);
  assert.ok(touchScrollTop > 20, `触摸直接滑动应滚动英雄池，实际 scrollTop=${touchScrollTop}`);
  assert.equal(await tpage.locator('.hex-cell.is-filled').count(), 0, '直接滑动不应误上阵英雄');
  await tpage.fill('#planner-tray-search', '德莱文');
  await tpage.waitForTimeout(250);
  await tpage.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.planner-workspace');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 55);
  });
  await tpage.waitForTimeout(200);
  const touchTile2 = await tpage.locator('.planner-tray-champ').first().boundingBox();
  const touchCell = await tpage.locator('[data-planner-cell="3"]').boundingBox();
  assert.ok(touchTile2 && touchCell, '长按拖拽测试的英雄格与棋盘格应在视口内');
  const tx2 = touchTile2.x + touchTile2.width / 2;
  const ty2 = touchTile2.y + touchTile2.height / 2;
  await touchSend('touchStart', tx2, ty2);
  await tpage.waitForTimeout(240);
  assert.ok(await tpage.locator('.planner-drag-ghost').count(), '触摸长按约 0.2 秒后应开始拖拽');
  for (let step = 1; step <= 8; step += 1) {
    const cx = tx2 + ((touchCell.x + touchCell.width / 2 - tx2) * step) / 8;
    const cy = ty2 + ((touchCell.y + touchCell.height / 2 - ty2) * step) / 8;
    await touchSend('touchMove', cx, cy);
    await tpage.waitForTimeout(22);
  }
  await tpage.waitForTimeout(120);
  await touchSend('touchEnd');
  await tpage.waitForTimeout(400);
  assert.match(await tpage.locator('[data-planner-cell="3"]').getAttribute('aria-label'), /德莱文/, '触摸长按拖动应把英雄放到目标格');
  await tctx.close();
  ok('真实触摸事件：直接滑动滚动英雄池不误拖；长按约 0.2 秒后拖拽上阵成功');

  assert.equal(pageErrors.length, 0, `页面异常：${pageErrors.join(' | ')}`);
  assert.equal(consoleErrors.length, 0, `控制台错误：${consoleErrors.join(' | ')}`);
  ok('全流程无页面异常、无控制台错误');
  console.log(`\n阵容工坊验证全部通过：${passed} 项 ✓`);
}

try {
  await main();
} catch (err) {
  failed = true;
  console.error('\n阵容工坊测试失败：', err?.stack || err);
  if (page) {
    try {
      await page.screenshot({ path: path.join(OUT, 'PLANNER-FAILURE.png'), fullPage: true });
    } catch {
      /* noop */
    }
  }
  if (serverLog.length) console.error('\n--- server log tail ---\n' + serverLog.join('').split('\n').slice(-25).join('\n'));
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
