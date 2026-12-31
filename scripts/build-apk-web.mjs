#!/usr/bin/env node
/**
 * 准备 Android APK 内置的 Web 资源：
 *  - 复制页面、样式、图标、WebP 素材与 12 个种子快照到 android/assets/
 *  - 将 public/js/main.js 打包为 apk.js，并把 public/js/api.js 替换为 android/apk-src/api.js（手机端本地数据层）
 *  - 生成带独立 CSP 的 index.html（允许直连 MetaTFT 主机，但仍禁用内联脚本与第三方脚本）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const PUBLIC_JS = path.join(PUBLIC, 'js');
const ANDROID = path.join(ROOT, 'android');
const ASSETS = path.join(ANDROID, 'assets');
const WWW = path.join(ASSETS, 'www');
const APK_DATA = path.join(ASSETS, 'apk-data');
const API_SHIM = path.join(ANDROID, 'apk-src', 'api.js');

function copyDir(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true, force: true });
}

fs.rmSync(WWW, { recursive: true, force: true });
fs.rmSync(APK_DATA, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
fs.mkdirSync(path.join(APK_DATA, 'snapshots'), { recursive: true });

// 1) 页面、样式、图标与全部本地 WebP 素材
let html = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');
html = html
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="default-src \'self\'; img-src \'self\' data: blob:; style-src \'self\' \'unsafe-inline\'; script-src \'self\'; connect-src \'self\' https://api-hc.metatft.com https://api-hc2.metatft.com https://api.metatft.com https://api.github.com; font-src \'self\'; base-uri \'self\'; form-action \'self\'">')
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replace('src="/app.js"', 'src="/apk.js"');
if (!html.includes('src="/apk.js"')) throw new Error('未能替换 APK 的脚本入口');
fs.writeFileSync(path.join(WWW, 'index.html'), html);
fs.copyFileSync(path.join(PUBLIC, 'styles.css'), path.join(WWW, 'styles.css'));
copyDir(path.join(PUBLIC, 'icons'), path.join(WWW, 'icons'));
copyDir(path.join(PUBLIC, 'assets'), path.join(WWW, 'assets'));

// 2) 目录与 12 个范围的离线种子
fs.copyFileSync(path.join(ROOT, 'data', 'catalog.json'), path.join(APK_DATA, 'catalog.json'));
const snapshotDir = path.join(ROOT, 'data', 'snapshots');
const snapshots = fs.readdirSync(snapshotDir).filter((f) => /^\d+-(all|platinum|diamond|master)\.json$/.test(f));
for (const file of snapshots) fs.copyFileSync(path.join(snapshotDir, file), path.join(APK_DATA, 'snapshots', file));
if (snapshots.length < 12) console.warn(`[apk-web] 仅找到 ${snapshots.length} 个种子快照，建议先运行 pnpm run refresh:all`);

// 3) 打包 APK 专用 JS：api.js -> 本地数据适配层，normalize/config 直接复用服务端同款模块
const result = await build({
  entryPoints: [path.join(PUBLIC_JS, 'main.js')],
  outfile: path.join(WWW, 'apk.js'),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  legalComments: 'none',
  charset: 'utf8',
  // server/config.mjs 在服务端会读取 process.env；安装包内复用其纯数据部分，这里给浏览器一个空环境
  define: {
    'process.env': '{}',
    __YISHI_VERSION__: JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version),
  },
  logLevel: 'silent',
  metafile: true,
  plugins: [
    {
      name: 'yishi-apk-local-api',
      setup(b) {
        b.onResolve({ filter: /(^|\/)api\.js$/ }, (args) => {
          const importer = path.resolve(args.resolveDir, args.importer).replace(/\\/g, '/');
          if (importer.startsWith(PUBLIC_JS.replace(/\\/g, '/'))) return { path: API_SHIM };
          return null;
        });
      },
    },
  ],
});

const appSize = fs.statSync(path.join(WWW, 'apk.js')).size;
const assetCount = fs.readdirSync(path.join(WWW, 'assets', 'champions')).length + fs.readdirSync(path.join(WWW, 'assets', 'splashes')).length + fs.readdirSync(path.join(WWW, 'assets', 'traits')).length + fs.readdirSync(path.join(WWW, 'assets', 'items')).length;
console.log(`✓ APK Web 资源准备完成：apk.js ${(appSize / 1024).toFixed(1)}KB，素材 ${assetCount} 张，种子 ${snapshots.length} 个`);
if (result.warnings?.length) for (const w of result.warnings) console.warn(w.text);
