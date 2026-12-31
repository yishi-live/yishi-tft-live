#!/usr/bin/env node
/**
 * 下载并缓存本赛季需要的静态图片与字体（仅供构建阶段使用）。
 * 运行：node scripts/fetch-assets.mjs
 * 之后运行 Python 优化脚本生成 public/assets 下的 WebP。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, '.cache', 'raw-assets');
const inputs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'source', 'asset-inputs.json'), 'utf8'));

const CDN_BASE = 'https://raw.communitydragon.org/latest/game/';
const SPLASH_BASE = 'https://cdn.metatft.com/cdn-cgi/image/width=900,height=506,fit=cover,format=webp,quality=82/https://cdn.metatft.com/file/metatft/championsplashes/';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  Referer: 'https://www.metatft.com/',
};

const jobs = [];
const slug = (id) => id.toLowerCase();
const cdnUrl = (src) => {
  if (!src) return null;
  let s = src;
  if (s.endsWith('.tex')) s = s.replace(/\.tex$/, '.png');
  if (/^https?:\/\//.test(s)) return s;
  return CDN_BASE + s.replace(/^\/+/, '');
};

for (const c of inputs.champions) {
  jobs.push({ kind: 'champions', id: c.id, url: cdnUrl(c.squareIcon), fallback: cdnUrl(c.icon), label: c.name });
  jobs.push({ kind: 'splashes', id: c.id, url: SPLASH_BASE + slug(c.id) + '.png', fallback: cdnUrl(c.icon), label: c.name });
}
for (const t of inputs.traits) {
  // 少数 iconmask 资源在 CommunityDragon 上不可直接访问，用 MetaTFT 的同款羁绊图标兜底
  jobs.push({
    kind: 'traits',
    id: t.id,
    url: cdnUrl(t.iconSource),
    fallback: `https://cdn.metatft.com/file/metatft/traits/${slug(t.id)}.png`,
    label: t.name,
  });
}
for (const it of inputs.items) jobs.push({ kind: 'items', id: it.id, url: cdnUrl(it.iconSource), label: it.name });

const fonts = [
  ['500', 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3bWuQ.woff2'],
  ['600', 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuQ.woff2'],
  ['700', 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3bWuQ.woff2'],
  ['800', 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B47b1z3bWuQ.woff2'],
];

async function fetchBuffer(url, timeout = 30000) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function downloadJob(job) {
  const dir = path.join(RAW, job.kind);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, slug(job.id) + '.png');
  if (fs.existsSync(out) && fs.statSync(out).size > 500) return { ...job, cached: true };
  for (const url of [job.url, job.fallback].filter(Boolean)) {
    try {
      const buf = await fetchBuffer(url);
      if (buf.length < 300) throw new Error('响应过小');
      fs.writeFileSync(out, buf);
      return { ...job, url, bytes: buf.length };
    } catch (err) {
      job.lastError = String(err?.message || err);
    }
  }
  return { ...job, failed: true };
}

const missing = [];
let done = 0;
async function worker() {
  while (jobs.length) {
    const job = jobs.shift();
    const result = await downloadJob(job);
    done += 1;
    if (result.failed) {
      missing.push(result);
      console.warn(`  ! ${result.kind}/${result.id} (${result.label}) — ${result.lastError}`);
    }
    if (done % 40 === 0) console.log(`  … ${done}`);
  }
}

fs.mkdirSync(RAW, { recursive: true });
console.log(`→ 下载 ${jobs.length} 张图片（并发 6）…`);
await Promise.all(Array.from({ length: 6 }, worker));

const fontDir = path.join(RAW, 'fonts');
fs.mkdirSync(fontDir, { recursive: true });
for (const [weight, url] of fonts) {
  const out = path.join(fontDir, `barlow-condensed-${weight}.woff2`);
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) continue;
  try {
    fs.writeFileSync(out, await fetchBuffer(url));
    console.log(`  ✓ 字体 ${weight}`);
  } catch (err) {
    console.warn(`  ! 字体 ${weight} 下载失败：${err.message}`);
  }
}

fs.writeFileSync(path.join(RAW, 'missing.json'), JSON.stringify(missing, null, 2));
console.log(`完成：${done - missing.length}/${done} 张图片可用${missing.length ? `，缺失 ${missing.length} 张` : ''}`);
if (missing.length) process.exitCode = 2;
