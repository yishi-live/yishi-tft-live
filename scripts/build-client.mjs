#!/usr/bin/env node
/** 将前端 ES 模块打包为单个 app.js：高延迟网络（例如手机+临时隧道）下大幅减少请求瀑布。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(ROOT, 'public', 'js', 'main.js');
const outfile = path.join(ROOT, 'public', 'app.js');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

const result = await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  legalComments: 'none',
  charset: 'utf8',
  define: { __YISHI_VERSION__: JSON.stringify(version) },
  logLevel: 'info',
  metafile: true,
});

const bytes = fs.statSync(outfile).size;
console.log(`✓ 客户端单文件构建完成 public/app.js (${(bytes / 1024).toFixed(1)} KB)`);
if (result.warnings?.length) {
  for (const w of result.warnings) console.warn(w.text);
}
