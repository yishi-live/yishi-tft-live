#!/usr/bin/env node
/**
 * 构建并签名「弈势」Android 独立安装包（无需 Gradle / Android Studio）。
 *
 * 依赖：
 *   - JDK 17+（环境变量 JAVA_HOME 或 PATH 里的 javac / java / keytool / jar）
 *   - Android SDK 的 platform android.jar（默认 android-sdk/platforms/android-35/android.jar）
 *     与 build-tools（默认 android-sdk/build-tools/35.0.1），可用 ANDROID_SDK_DIR 指定 SDK 根目录
 *
 * 输出：dist/yishi-tft-android-v<package.json version>.apk（已 zipalign + apksigner v2/v3 签名）
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANDROID = path.join(ROOT, 'android');
const BUILD = path.join(ANDROID, 'build');
const SDK = process.env.ANDROID_SDK_DIR || path.join(ROOT, 'android-sdk');
const DIST = path.join(ROOT, 'dist');
const VERSION_NAME = '1.2.7';
const VERSION_CODE = 16;
const MIN_SDK = 24;
const TARGET_SDK = 34;
const PACKAGE = 'com.yishi.tft';
const OUTPUT_APK = path.join(DIST, `yishi-tft-android-v${VERSION_NAME}.apk`);
// 签名密钥绝不放进项目/仓库。默认放在 .secrets/（已 gitignore）；发布签名密钥由维护者放在私有目录，
// 通过 YISHI_KEYSTORE_PATH / YISHI_KEYSTORE_PASS 传入。
const SECRETS_DIR = path.join(ROOT, '.secrets');
const KEYSTORE = process.env.YISHI_KEYSTORE_PATH ? path.resolve(process.env.YISHI_KEYSTORE_PATH) : path.join(SECRETS_DIR, 'yishi-release.jks');
const KS_ALIAS = process.env.YISHI_KEY_ALIAS || 'yishi';
function readPasswordFile() {
  for (const p of [path.join(path.dirname(KEYSTORE), 'keystore-password.txt'), path.join(SECRETS_DIR, 'keystore-password.txt')]) {
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
  }
  return '';
}
let KS_PASS = process.env.YISHI_KEYSTORE_PASS || readPasswordFile();
function randomPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#%^&*-_=+';
  return [...crypto.randomBytes(40)].map((b) => chars[b % chars.length]).join('');
}

const isWin = process.platform === 'win32';
const exe = (name) => (isWin ? `${name}.exe` : name);

function findJavaHome() {
  const candidates = [process.env.JAVA_HOME, ...(isWin ? [] : ['/usr/lib/jvm/default-java'])].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'bin', exe('javac')))) return c;
  }
  // 从 PATH 里的 javac 反推
  const probe = spawnSync(exe('javac'), ['-XshowSettings:properties', '-version'], { encoding: 'utf8' });
  const m = /java\.home\s*=\s*(.+)/.exec(probe.stderr || probe.stdout || '');
  if (m && fs.existsSync(path.join(m[1].trim(), 'bin', exe('javac')))) return m[1].trim();
  return null;
}

const JAVA_HOME = findJavaHome();
if (!JAVA_HOME) {
  console.error('未找到 JDK（需要 javac/java/keytool/jar）。请安装 JDK 17+ 并设置 JAVA_HOME。');
  process.exit(1);
}
const JAVA = path.join(JAVA_HOME, 'bin', exe('java'));
const JAVAC = path.join(JAVA_HOME, 'bin', exe('javac'));
const KEYTOOL = path.join(JAVA_HOME, 'bin', exe('keytool'));
const JAR = path.join(JAVA_HOME, 'bin', exe('jar'));

const platformJars = fs.existsSync(path.join(SDK, 'platforms'))
  ? fs.readdirSync(path.join(SDK, 'platforms')).filter((d) => d.startsWith('android-')).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
  : [];
if (!platformJars.length) {
  console.error(`未找到 Android SDK platform（${path.join(SDK, 'platforms')}）。请安装 build-tools 与 platform android-35，或用 ANDROID_SDK_DIR 指定。`);
  process.exit(1);
}
const ANDROID_JAR = path.join(SDK, 'platforms', platformJars[0], 'android.jar');
const btRoot = path.join(SDK, 'build-tools');
const btVersions = fs.existsSync(btRoot) ? fs.readdirSync(btRoot).filter((d) => /^\d+\.\d+\.\d+$/.test(d)).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })) : [];
if (!btVersions.length) {
  console.error(`未找到 Android build-tools（${btRoot}）。`);
  process.exit(1);
}
const BUILD_TOOLS = path.join(btRoot, btVersions[0]);
const AAPT2 = path.join(BUILD_TOOLS, exe('aapt2'));
const ZIPALIGN = path.join(BUILD_TOOLS, exe('zipalign'));
const D8_JAR = path.join(BUILD_TOOLS, 'lib', 'd8.jar');
const APKSIGNER_JAR = path.join(BUILD_TOOLS, 'lib', 'apksigner.jar');
for (const f of [ANDROID_JAR, AAPT2, ZIPALIGN, D8_JAR, APKSIGNER_JAR]) {
  if (!fs.existsSync(f)) {
    console.error(`缺少构建工具：${f}`);
    process.exit(1);
  }
}

function run(cmd, args, opts = {}) {
  const secretFlags = new Set(['--ks-pass', '--key-pass', '-storepass', '-keypass']);
  const display = `${path.basename(cmd)} ${args
    .map((a, i) => (secretFlags.has(args[i - 1]) ? '***' : String(a).length > 90 ? JSON.stringify(String(a).slice(0, 87) + '...') : String(a)))
    .join(' ')}`;
  console.log('  $', display);
  const res = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...opts });
  if (res.status !== 0) {
    console.error(`\n命令失败（exit ${res.status}）：${display}\n${res.stdout || ''}\n${res.stderr || ''}`);
    process.exit(res.status || 1);
  }
  return res;
}

function step(title) {
  console.log(`\n→ ${title}`);
}

step('准备 APK 专用 Web 资源（apk.js / 素材 / 种子）');
run(process.execPath, [path.join(ROOT, 'scripts', 'build-apk-web.mjs')]);

step('清理构建目录');
fs.rmSync(BUILD, { recursive: true, force: true });
for (const d of ['gen', 'classes', 'dex', 'res']) fs.mkdirSync(path.join(BUILD, d), { recursive: true });
fs.mkdirSync(DIST, { recursive: true });

step('生成/复用签名密钥');
fs.mkdirSync(path.dirname(KEYSTORE), { recursive: true });
if (!fs.existsSync(KEYSTORE)) {
  if (!KS_PASS) {
    KS_PASS = randomPassword();
    fs.writeFileSync(path.join(path.dirname(KEYSTORE), 'keystore-password.txt'), KS_PASS, { encoding: 'utf8' });
    console.log('  未提供 YISHI_KEYSTORE_PASS，已随机生成口令并写入密钥同目录 keystore-password.txt（请保密）');
  }
  console.log(`  未找到已有密钥，正在生成自签名密钥：${path.relative(ROOT, KEYSTORE)}（不会写入仓库）`);
  run(KEYTOOL, [
    '-genkeypair', '-v',
    '-keystore', KEYSTORE,
    '-storepass', KS_PASS,
    '-keypass', KS_PASS,
    '-alias', KS_ALIAS,
    '-keyalg', 'RSA',
    '-keysize', '4096',
    '-validity', '10000',
    '-dname', 'CN=Yishi, OU=Mobile, O=Yishi, L=Unknown, ST=Unknown, C=CN',
  ]);
} else {
  if (!KS_PASS) {
    console.error('找到签名密钥但缺少口令。请设置 YISHI_KEYSTORE_PASS，或在密钥同目录提供 keystore-password.txt。');
    process.exit(1);
  }
  console.log(`  ✓ 复用签名密钥：${path.relative(ROOT, KEYSTORE)}（保持后续版本可覆盖升级；请勿提交或公开）`);
}

step('aapt2 编译资源');
run(AAPT2, ['compile', '--dir', path.join(ANDROID, 'res'), '-o', path.join(BUILD, 'res', 'compiled.zip')]);

step('aapt2 链接清单、资源与 assets');
run(AAPT2, [
  'link',
  '-o', path.join(BUILD, 'unsigned.apk'),
  '-I', ANDROID_JAR,
  '--manifest', path.join(ANDROID, 'AndroidManifest.xml'),
  '-R', path.join(BUILD, 'res', 'compiled.zip'),
  // Windows 上 aapt2 会把 -A 路径里的反斜杠写进 APK 条目名（assets/www\index.html），
  // 导致 Android AssetManager/ZipFile 按 assets/www/index.html 找不到资源；统一传正斜杠路径。
  '-A', path.join(ANDROID, 'assets').replace(/\\/g, '/'),
  '--java', path.join(BUILD, 'gen'),
  '--min-sdk-version', String(MIN_SDK),
  '--target-sdk-version', String(TARGET_SDK),
  '--version-code', String(VERSION_CODE),
  '--version-name', VERSION_NAME,
  '--auto-add-overlay',
]);

step('javac 编译 Java 源码（Java 8 兼容字节码）');
function listFiles(dir, ext) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(p, ext));
    else if (entry.name.endsWith(ext)) out.push(p);
  }
  return out;
}
const javaSources = listFiles(path.join(ANDROID, 'src'), '.java');
run(JAVAC, [
  '-encoding', 'UTF-8',
  '-source', '8', '-target', '8',
  '-Xlint:none',
  '-bootclasspath', ANDROID_JAR,
  '-classpath', ANDROID_JAR,
  '-d', path.join(BUILD, 'classes'),
  ...javaSources,
]);

step('d8 生成 classes.dex');
const classFiles = listFiles(path.join(BUILD, 'classes'), '.class');
run(JAVA, [
  '-Xmx1g',
  '-cp', D8_JAR,
  'com.android.tools.r8.D8',
  '--release',
  '--lib', ANDROID_JAR,
  '--min-api', String(MIN_SDK),
  '--output', path.join(BUILD, 'dex'),
  ...classFiles,
]);
if (!fs.existsSync(path.join(BUILD, 'dex', 'classes.dex'))) {
  console.error('d8 未生成 classes.dex');
  process.exit(1);
}

step('把 classes.dex 加入 APK');
run(JAR, ['ufM', path.join(BUILD, 'unsigned.apk'), '-C', path.join(BUILD, 'dex'), 'classes.dex']);

step('zipalign 4 字节对齐');
run(ZIPALIGN, ['-f', '4', path.join(BUILD, 'unsigned.apk'), path.join(BUILD, 'aligned.apk')]);

step('apksigner 签名（v1/v2/v3）');
run(JAVA, [
  '-jar', APKSIGNER_JAR,
  'sign',
  '--ks', KEYSTORE,
  '--ks-key-alias', KS_ALIAS,
  '--ks-pass', `pass:${KS_PASS}`,
  '--key-pass', `pass:${KS_PASS}`,
  '--v4-signing-enabled', 'false',
  '--out', OUTPUT_APK,
  path.join(BUILD, 'aligned.apk'),
]);

step('校验 APK（签名 / 对齐 / badging）');
const verify = run(JAVA, ['-jar', APKSIGNER_JAR, 'verify', '--verbose', '--print-certs', OUTPUT_APK]);
console.log(verify.stdout.trim().split('\n').map((l) => '  ' + l).join('\n'));
run(ZIPALIGN, ['-c', '-v', '4', OUTPUT_APK]);
const badging = run(AAPT2, ['dump', 'badging', OUTPUT_APK]);
const badgingText = badging.stdout;
const interesting = badgingText.split('\n').filter((l) => /^(package:|sdkVersion:|targetSdkVersion:|application-label:|launchable-activity:|uses-permission:|application-icon-640:|native-code:)/.test(l));
console.log(interesting.map((l) => '  ' + l).join('\n'));

const buf = fs.readFileSync(OUTPUT_APK);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
const certMatch = /Signer #1 certificate SHA-256 digest:\s*([0-9a-f]{64})/i.exec(verify.stdout);
const info = {
  builtAt: new Date().toISOString(),
  file: path.basename(OUTPUT_APK),
  sizeBytes: buf.length,
  sizeMB: Number((buf.length / 1024 / 1024).toFixed(2)),
  sha256,
  package: PACKAGE,
  versionName: VERSION_NAME,
  versionCode: VERSION_CODE,
  minSdk: MIN_SDK,
  targetSdk: TARGET_SDK,
  signingCertSha256: certMatch ? certMatch[1].toLowerCase() : null,
  launchableActivity: 'com.yishi.tft.MainActivity',
  offlineSeeds: fs.readdirSync(path.join(ANDROID, 'assets', 'apk-data', 'snapshots')).length,
  note: '独立运行：内置目录、离线种子与全部素材；实时数据由手机经 Android 原生拦截器直连 MetaTFT 获取。',
};
fs.writeFileSync(path.join(DIST, 'apk-info.json'), JSON.stringify(info, null, 2) + '\n');
fs.writeFileSync(path.join(DIST, `${path.basename(OUTPUT_APK)}.sha256`), `${sha256}  ${path.basename(OUTPUT_APK)}\n`);
console.log(`\n✓ 构建完成：${path.relative(ROOT, OUTPUT_APK)}  ${info.sizeMB} MB`);
console.log(`  SHA-256: ${sha256}`);
console.log(`  签名证书 SHA-256: ${info.signingCertSha256 || '（请查看 apksigner 输出）'}`);
