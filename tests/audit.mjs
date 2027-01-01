#!/usr/bin/env node
/** 可访问性与布局基础审计：axe-core WCAG 2.1 AA + 页面横向溢出检查。 */
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tests', 'output');
fs.mkdirSync(OUT, { recursive: true });
const AXE = fs.readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const EDGE = [process.env.EDGE_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find((p) => fs.existsSync(p));
if (!EDGE) {
  console.error('未找到 Edge，可设置 EDGE_PATH');
  process.exit(2);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [path.join(ROOT, 'server', 'index.mjs')], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: 'ignore',
  windowsHide: true,
});
let browser;
let exitCode = 0;
try {
  for (let i = 0; i < 80; i += 1) {
    try {
      if ((await fetch(`${base}/api/status`, { signal: AbortSignal.timeout(1200) })).ok) break;
    } catch {
      /* retry */
    }
    await sleep(250);
  }
  browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, locale: 'zh-CN', timezoneId: 'Asia/Shanghai', bypassCSP: true });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/home`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 30000 });

  const audits = [];
  async function audit(name, hash, selector, extraSetup) {
    if (hash) {
      await page.evaluate((h) => (location.hash = h), hash);
      await page.waitForSelector(selector, { timeout: 20000 });
      await page.waitForTimeout(650);
    }
    if (extraSetup) {
      await extraSetup();
      await page.waitForTimeout(500);
    }
    await page.addScriptTag({ content: AXE });
    const result = await page.evaluate(async () => {
      const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
      return {
        violations: r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          count: v.nodes.length,
          targets: v.nodes.slice(0, 6).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(0, 3).join(' | ') })),
        })),
        passes: r.passes.length,
        incomplete: r.incomplete.length,
      };
    });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    audits.push({ name, hash, overflow, ...result });
    console.log(`${result.violations.length ? '⚠' : '✓'} ${name}  违规类型 ${result.violations.length}  节点 ${result.violations.reduce((a, v) => a + v.count, 0)}  通过 ${result.passes}`);
    for (const v of result.violations) console.log(`    [${v.impact}] ${v.id} ×${v.count}: ${v.help}\n      ${v.targets.map((t) => t.target).join(' ; ')}`);
  }

  await audit('首页', null, '.hero-panel');
  await audit('英雄榜', '#/heroes', '.hero-row');
  const heroHref = await page.locator('.hero-row-link').first().getAttribute('href');
  await audit('英雄详情', heroHref, '.hero-detail');
  await page.waitForTimeout(2200);
  await audit('英雄详情（数据加载后）', null, '.hero-detail', async () => {});
  await audit('阵容雷达', '#/comps', '.comp-card');
  const compHref = await page.locator('.comp-card-link').first().getAttribute('href');
  await audit('阵容详情', compHref, '.comp-detail');
  await audit('装备库', '#/items', '.item-row');
  await audit('装备详情抽屉', null, '.item-row', async () => { await page.locator('.item-row .data-row-link').first().click(); await page.waitForSelector('.item-sheet'); });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-data-tab="traits"]').click();
  await page.waitForSelector('.trait-row');
  await audit('羁绊榜', null, '.trait-row');
  await audit('我的', '#/me', '.profile-card');
  await audit('筛选抽屉', null, '.profile-card', async () => { await page.locator('[data-action="open-filter"]').first().click(); await page.waitForSelector('.filter-sheet'); });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.evaluate(() => localStorage.setItem('yishi:v1:compare', JSON.stringify(['DA_Rakan19', 'DA_Sona19'])));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 25000 }).catch(() => {});
  await page.waitForSelector('.profile-card', { timeout: 25000 });
  await audit('英雄对比', '#/compare', '.compare-table');
  await audit('阵容工坊（空白）', '#/planner', '.hex-cell');
  await audit('阵容工坊 · 筛选面板', null, '.planner-tray-filter-panel', async () => {
    await page.locator('.planner-tray-filter-btn').click();
    await page.waitForSelector('.planner-tray-filter-panel');
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await audit('阵容工坊 · 英雄池选中英雄', null, '.hex-cell', async () => {
    await page.locator('[data-tray-hero]').first().click();
    await page.waitForTimeout(250);
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await audit('阵容工坊 · 已载入阵容', null, '.hex-cell', async () => {
    await page.locator('[data-planner-from-comp]').click();
    await page.waitForSelector('.planner-comp-pick');
    await page.locator('.planner-comp-pick').first().click();
    await page.waitForSelector('.planner-match-card');
  });

  fs.writeFileSync(path.join(OUT, 'a11y.json'), JSON.stringify({ generatedAt: new Date().toISOString(), base, audits }, null, 2));
  const serious = audits.flatMap((a) => a.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => ({ page: a.name, ...v })));
  const totalNodes = audits.reduce((n, a) => n + a.violations.reduce((m, v) => m + v.count, 0), 0);
  console.log(`\naxe-core 摘要：${audits.length} 个页面状态，共 ${totalNodes} 个节点级问题，其中 serious/critical 类型 ${serious.length} 个。`);
  if (serious.length) exitCode = 1;
} catch (err) {
  console.error('审计失败：', err?.stack || err);
  exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  server.kill();
}
process.exit(exitCode);
