#!/usr/bin/env node
/** 生成交付用截图：docs/screenshots（红米 K40 视口 393×873 @2.75x）与 manifest 截图（DPR 1）。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs', 'screenshots');
const PUBLIC_SHOTS = path.join(ROOT, 'public', 'screenshots');
fs.mkdirSync(DOCS, { recursive: true });
fs.mkdirSync(PUBLIC_SHOTS, { recursive: true });
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const EDGE = [process.env.EDGE_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find((p) => fs.existsSync(p));
if (!EDGE) throw new Error('未找到 Edge');
const browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });

async function context(dpr, mobile = true) {
  return browser.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, locale: 'zh-CN', timezoneId: 'Asia/Shanghai' });
}

async function mainShots() {
  const ctx = await context(2.75);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}/#/home`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 40000 });
  await page.waitForTimeout(1200);
  const shot = async (name, full = false) => {
    await page.screenshot({ path: path.join(DOCS, name), fullPage: full });
    console.log('✓', name);
  };
  await shot('01-home.png');

  await page.evaluate(() => (location.hash = '#/heroes'));
  await page.waitForSelector('.hero-row', { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot('02-heroes.png');

  await page.evaluate(() => (location.hash = '#/hero/DA_Rakan19'));
  await page.waitForSelector('.combo-row', { timeout: 30000 });
  await page.waitForTimeout(500);
  await shot('03-hero-detail.png');
  await page.locator('.performance-panel').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 150));
  await page.waitForTimeout(350);
  await shot('03b-hero-trends.png');
  await page.locator('.items-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await shot('03c-hero-items.png');

  await page.evaluate(() => (location.hash = '#/comps'));
  await page.waitForSelector('.comp-card', { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot('04-comps.png');
  await page.locator('.featured-comp').click();
  await page.waitForSelector('.comp-detail', { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot('05-comp-detail.png');
  await page.locator('.builds-panel').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -90));
  await page.waitForTimeout(350);
  await shot('05b-comp-builds.png');
  await page.locator('.trend-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await shot('05c-comp-trends.png');

  await page.evaluate(() => (location.hash = '#/items'));
  await page.waitForSelector('.item-row', { timeout: 20000 });
  await page.waitForTimeout(400);
  await shot('06-items.png');
  await page.locator('.item-row .data-row-link').first().click();
  await page.waitForSelector('.item-sheet', { timeout: 8000 });
  await page.waitForTimeout(350);
  await shot('07-item-sheet.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-data-tab="traits"]').click();
  await page.waitForSelector('.trait-row', { timeout: 8000 });
  await page.waitForTimeout(400);
  await shot('08-traits.png');
  await page.locator('.trait-row .data-row-link').first().click();
  await page.waitForSelector('.trait-sheet', { timeout: 8000 });
  await page.waitForTimeout(350);
  await shot('09-trait-sheet.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 筛选抽屉
  await page.locator('.filter-trigger').first().click();
  await page.waitForSelector('.filter-sheet', { timeout: 8000 });
  await page.waitForTimeout(350);
  await shot('10-filter-sheet.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 预置收藏与对比，展示“我的”与对比页的真实状态
  await page.evaluate(() => {
    localStorage.setItem('yishi:v1:compare', JSON.stringify(['DA_Rakan19', 'DA_Sona19']));
    localStorage.setItem('yishi:v1:favorites', JSON.stringify({ units: ['DA_Rakan19', 'DA_Jax19'], comps: [] }));
  });
  await page.goto(`${BASE}/?shot=me#/me`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.profile-card', { timeout: 30000 });
  await page.waitForTimeout(700);
  await shot('11-me.png');
  await page.locator('[data-me-share]').click();
  await page.waitForSelector('.share-primary', { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot('12-share.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-me-install-guide]').click();
  await page.waitForSelector('.guide-sheet', { timeout: 8000 });
  await page.waitForTimeout(350);
  await shot('13-install-guide.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  await page.evaluate(() => (location.hash = '#/compare'));
  await page.waitForSelector('.compare-table', { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot('14-compare.png');
  await page.evaluate(() => window.scrollBy(0, 560));
  await page.waitForTimeout(350);
  await shot('14b-compare-table.png');

  // 收藏一个阵容进入“我的”
  await page.evaluate(() => (location.hash = '#/comp/432009'));
  await page.waitForSelector('.comp-detail', { timeout: 20000 }).catch(() => {});
  if (await page.locator('.comp-detail').count()) {
    await page.waitForTimeout(300);
    await page.locator('.detail-action-bar [data-action="toggle-fav"]').click();
    await page.waitForTimeout(400);
  }
  assert.deepEqual(errors, [], `页面错误：${errors.join(' | ')}`);
  await ctx.close();
}

async function manifestShots() {
  const ctx = await context(1, true);
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#/home`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hero-panel', { timeout: 40000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(PUBLIC_SHOTS, 'home.png') });
  await page.evaluate(() => (location.hash = '#/heroes'));
  await page.waitForSelector('.hero-row', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(PUBLIC_SHOTS, 'heroes.png') });
  await page.evaluate(() => (location.hash = '#/comps'));
  await page.waitForSelector('.comp-card', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(PUBLIC_SHOTS, 'comps.png') });
  await page.evaluate(() => {
    localStorage.setItem('yishi:v1:compare', JSON.stringify(['DA_Rakan19', 'DA_Sona19']));
  });
  await page.goto(`${BASE}/?shot=compare#/compare`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.compare-table', { timeout: 25000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(PUBLIC_SHOTS, 'compare.png') });
  console.log('✓ manifest screenshots (393×873)');
  await ctx.close();
}

try {
  await mainShots();
  await manifestShots();
} finally {
  await browser.close();
}
