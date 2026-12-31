#!/usr/bin/env node
/** 生成“弈势”PWA 图标、Apple 图标与 favicon（用本机 Edge 无头渲染 SVG）。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'icons');
fs.mkdirSync(OUT, { recursive: true });

const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

function iconSvg({ size = 512, safe = false, rounded = false } = {}) {
  const scale = safe ? 5.9 : 7.35;
  const offset = (48 - 48 * 1) / 2;
  const symbolSize = 48 * scale;
  const start = (size - symbolSize) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#17263F"/><stop offset=".52" stop-color="#0B1424"/><stop offset="1" stop-color="#070B12"/>
      </linearGradient>
      <radialGradient id="glow" cx=".14" cy=".08" r=".9">
        <stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset=".5" stop-color="#65E2FF" stop-opacity=".07"/><stop offset="1" stop-color="#65E2FF" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx=".95" cy=".95" r=".65">
        <stop offset="0" stop-color="#65E2FF" stop-opacity=".13"/><stop offset="1" stop-color="#65E2FF" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bar" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#93E034"/><stop offset="1" stop-color="#E7FF8A"/>
      </linearGradient>
      <linearGradient id="arrow" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#48C6ED"/><stop offset="1" stop-color="#A3F2FF"/>
      </linearGradient>
      <clipPath id="clip"><rect width="${size}" height="${size}" rx="${rounded ? size * 0.225 : 0}"/></clipPath>
    </defs>
    <g clip-path="url(#clip)">
      <rect width="${size}" height="${size}" fill="url(#bg)"/>
      <rect width="${size}" height="${size}" fill="url(#glow)"/>
      <rect width="${size}" height="${size}" fill="url(#glow2)"/>
      <g transform="translate(${start} ${start}) scale(${scale})">
        <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="url(#bar)" opacity=".55"/>
        <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="url(#bar)" opacity=".8"/>
        <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="url(#bar)"/>
        <path d="M9.5 26.5 16 21l5.4 3.2L36 11" fill="none" stroke="url(#arrow)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M29.5 11H36v6.5" fill="none" stroke="url(#arrow)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${rounded ? `<rect x="0" y="0" width="${size}" height="${size}" rx="${size * 0.225}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${size * 0.012}"/>` : ''}
    </g>
  </svg>`;
}

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <rect x="1" y="1" width="46" height="46" rx="13" fill="#0D1627" stroke="rgba(255,255,255,.15)"/>
  <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
  <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
  <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
  <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

fs.writeFileSync(path.join(OUT, 'favicon.svg'), faviconSvg);

const browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox'] });
async function render(svg, size, file, transparent = false) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style>${svg}`);
  await page.screenshot({ path: file, omitBackground: transparent, type: 'png' });
  await page.close();
  console.log('✓', path.relative(ROOT, file));
}

await render(iconSvg({ size: 192 }), 192, path.join(OUT, 'icon-192.png'));
await render(iconSvg({ size: 512 }), 512, path.join(OUT, 'icon-512.png'));
await render(iconSvg({ size: 512, safe: true }), 512, path.join(OUT, 'icon-maskable-512.png'));
await render(iconSvg({ size: 180, rounded: true }), 180, path.join(OUT, 'apple-touch-icon.png'), true);
await render(iconSvg({ size: 32, rounded: true }), 32, path.join(OUT, 'favicon-32.png'), true);
await browser.close();
