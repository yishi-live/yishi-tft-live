#!/usr/bin/env node
/**
 * 机器生成发布元数据（单一事实源）：
 *   node scripts/release-metadata.mjs
 * 读取 package.json / dist 产物，校验 dist/apk-info.json 与实际二进制一致，写出 dist/release-metadata.json。
 * 发布 Release 正文与校验说明应从该 JSON 读取大小/SHA-256，避免手工抄写出错。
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
const zipPath = path.join(ROOT, zipName);
for (const p of [apkPath, infoPath, zipPath]) {
  if (!fs.existsSync(p)) {
    console.error(`缺少发布产物：${p}。请先运行 node scripts/build-apk.mjs 并打包 zip。`);
    process.exit(1);
  }
}
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const apk = fs.readFileSync(apkPath);
const zip = fs.readFileSync(zipPath);
const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
const apkSha = sha256(apk);
const zipSha = sha256(zip);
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
    sizeBytes: zip.length,
    sizeMB: Number((zip.length / 1048576).toFixed(2)),
    sha256: zipSha,
    downloadUrl: `https://github.com/yishi-live/yishi-tft-live/releases/download/${tag}/${zipName}`,
  },
  releaseUrl: `https://github.com/yishi-live/yishi-tft-live/releases/tag/${tag}`,
};
fs.writeFileSync(path.join(ROOT, 'dist', 'release-metadata.json'), JSON.stringify(meta, null, 2) + '\n');
console.log(`✓ 已写出 dist/release-metadata.json：${version} APK ${apk.length}B ${apkSha.slice(0, 12)}… / zip ${zip.length}B ${zipSha.slice(0, 12)}…`);
if (checks.some((c) => !c.ok)) process.exit(1);
