#!/usr/bin/env node
/**
 * 机器生成发布元数据（单一事实源）：
 *   node scripts/release-metadata.mjs
 * 读取 package.json / dist 产物，校验 dist/apk-info.json 与实际二进制一致，写出 dist/release-metadata.json。
 * 发布 Release 正文中的 APK 校验值应从该 JSON 读取；zip 自身的大小/SHA-256 由发布脚本从实际 zip 计算。
 *
 * 重要：这个文件会同时进入 tag 树和发布 zip。若把 zip 自己的 SHA-256 写进这里，任何包含此文件的 zip
 * 都无法与自身的哈希相符（自引用）；因此元数据只声明 zip 文件名/下载地址，不写 zip 的 size/sha256。
 * 这样 zip 内每个文件都可与 tag 树逐字节一致，可用 scripts/verify-release-archive.py 校验。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const version = pkg.version;
const tag = `v${version}`;
const apkName = `yishi-tft-android-v${version}.apk`;
const zipName = `yishi-tft-live-v${version}.zip`;
const apkPath = path.join(ROOT, 'dist', apkName);
const infoPath = path.join(ROOT, 'dist', 'apk-info.json');
for (const p of [apkPath, infoPath]) {
  if (!fs.existsSync(p)) {
    console.error(`缺少发布产物：${p}。请先运行 node scripts/build-apk.mjs。`);
    process.exit(1);
  }
}
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const apk = fs.readFileSync(apkPath);
const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
const apkSha = sha256(apk);
const checks = [];
const check = (ok, message) => {
  checks.push({ ok: Boolean(ok), message });
  if (!ok) console.error('✗ ' + message);
  else console.log('✓ ' + message);
};
check(info.file === apkName, 'apk-info.file 与当前版本一致');
check(Number(info.versionCode) > 0 && info.versionName === version, 'apk-info.versionName/versionCode 有效');
check(Number(info.sizeBytes) === apk.length, 'apk-info.sizeBytes 与实际 APK 大小一致');
check(info.sha256 === apkSha, 'apk-info.sha256 与实际 APK 哈希一致');
check(Boolean(info.signingCertSha256), 'apk-info 含签名证书 SHA-256');
const meta = {
  generatedAt: new Date().toISOString(),
  version,
  versionCode: info.versionCode,
  tag,
  package: info.package,
  certificateSha256: info.signingCertSha256,
  apk: {
    file: apkName,
    sizeBytes: apk.length,
    sizeMB: Number((apk.length / 1048576).toFixed(2)),
    sha256: apkSha,
    downloadUrl: `https://github.com/yishi-live/yishi-tft-live/releases/download/${tag}/${apkName}`,
  },
  zip: {
    file: zipName,
    downloadUrl: `https://github.com/yishi-live/yishi-tft-live/releases/download/${tag}/${zipName}`,
    note: 'zip 自身的大小与 SHA-256 不写入本文件（避免自引用）；由发布者从实际 zip 产物计算并写入 Release 正文。',
  },
  releaseUrl: `https://github.com/yishi-live/yishi-tft-live/releases/tag/${tag}`,
};
fs.writeFileSync(path.join(ROOT, 'dist', 'release-metadata.json'), JSON.stringify(meta, null, 2) + '\n');
console.log(`✓ 已写出 dist/release-metadata.json：${version} APK ${apk.length}B ${apkSha.slice(0, 12)}…（zip 自校验值由发布脚本单独计算）`);
if (checks.some((c) => !c.ok)) process.exit(1);
