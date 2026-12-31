#!/usr/bin/env node
/**
 * 一键把本机弈势服务分享到公网 HTTPS（临时隧道，Tunnelmole 免费随机域名）。
 * - 本地服务没在跑时自动在后台启动（仅监听 127.0.0.1）
 * - 首次运行会自动下载隧道客户端（通过 pnpm dlx 或 npx）
 * - 拿到公网地址后打印二维码并写入 data/share-url.json，供应用内“分享”优先展示
 * - 保持此窗口开启；Ctrl+C 结束隧道并清理公网地址记录
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import QRCode from 'qrcode';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = path.join(ROOT, 'data');
const SHARE_FILE = path.join(DATA_DIR, 'share-url.json');
const TUNNEL_LOG = path.join(DATA_DIR, 'tunnel.log');
fs.mkdirSync(DATA_DIR, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '').replace(/\r/g, '');

async function probe() {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/api/status`, { signal: AbortSignal.timeout(1600) });
    return res.ok;
  } catch {
    return false;
  }
}

async function waitProbe(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await probe()) return true;
    await sleep(500);
  }
  return false;
}

function which(cmd) {
  try {
    const res = spawnSync(process.platform === 'win32' ? 'where.exe' : 'which', [cmd], { encoding: 'utf8', windowsHide: true, timeout: 5000 });
    if (res.status === 0) return res.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || null;
  } catch {
    /* noop */
  }
  return null;
}

function tunnelCommand() {
  const env = { ...process.env };
  const localCli = path.join(ROOT, 'node_modules', 'tunnelmole', 'dist', 'bin', 'tunnelmole.js');
  if (fs.existsSync(localCli)) {
    return { cmd: process.execPath, args: [localCli, String(PORT)], env, label: 'tunnelmole (local)' };
  }
  // DeepSeek Harness 自带的 Node 运行时：顺带发现同级的 pnpm，可在没有全局 npm/npx 的机器上工作
  const nodeBin = path.dirname(process.execPath);
  env.PATH = `${nodeBin}${path.delimiter}${env.PATH || ''}`;
  if (process.platform === 'win32') env.Path = env.PATH;
  const bundledPnpm = path.resolve(nodeBin, '..', '..', 'pnpm', 'bin', 'pnpm.mjs');
  if (fs.existsSync(bundledPnpm)) {
    return { cmd: process.execPath, args: [bundledPnpm, 'dlx', 'tunnelmole@2.4.4', String(PORT)], env, label: 'pnpm dlx tunnelmole' };
  }
  const pnpm = which('pnpm');
  if (pnpm) return { cmd: pnpm, args: ['dlx', 'tunnelmole@2.4.4', String(PORT)], env, label: 'pnpm dlx tunnelmole', shell: process.platform === 'win32' };
  const npx = which('npx');
  if (npx) return { cmd: npx, args: ['--yes', 'tunnelmole@2.4.4', String(PORT)], env, label: 'npx tunnelmole', shell: process.platform === 'win32' };
  return null;
}

function killTree(child) {
  if (!child || child.exitCode != null) return;
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 6000 });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    /* noop */
  }
}

let serverProc = null;
let tunnelProc = null;
let cleaning = false;

function cleanup() {
  if (cleaning) return;
  cleaning = true;
  try {
    const current = JSON.parse(fs.readFileSync(SHARE_FILE, 'utf8'));
    if (current?.url) fs.rmSync(SHARE_FILE, { force: true });
  } catch {
    /* noop */
  }
  killTree(tunnelProc);
  if (serverProc) killTree(serverProc);
}

process.on('SIGINT', () => {
  console.log('\n正在关闭公网隧道…');
  cleanup();
  process.exit(0);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(0);
});
process.on('exit', cleanup);

async function main() {
  console.log('弈势 · 手机公网分享');
  if (!(await probe())) {
    console.log('→ 本地服务还没有运行，正在后台启动（仅本机可访问，由隧道对外转发）…');
    if (!fs.existsSync(path.join(ROOT, 'server', 'index.mjs'))) throw new Error('未找到 server/index.mjs，请在项目根目录运行');
    const logFd = fs.openSync(TUNNEL_LOG, 'a');
    serverProc = spawn(process.execPath, [path.join(ROOT, 'server', 'index.mjs')], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' },
      stdio: ['ignore', logFd, logFd],
      windowsHide: true,
    });
    fs.closeSync(logFd);
    if (!(await waitProbe(18000))) {
      throw new Error(`本地服务没有在 ${PORT} 端口启动成功，请查看 ${path.relative(ROOT, TUNNEL_LOG)} 或先运行 start.cmd`);
    }
    console.log(`  本地服务已就绪：http://localhost:${PORT}/`);
  }

  const command = tunnelCommand();
  if (!command) {
    console.error('未找到 pnpm 或 npx，无法自动下载隧道客户端。');
    console.error('请先安装 Node.js（自带 npm / npx）后重试，或执行：npm install -g tunnelmole && tmole ' + PORT);
    process.exitCode = 1;
    if (serverProc) cleanup();
    return;
  }

  console.log(`→ 正在建立公网 HTTPS 隧道（${command.label}）…`);
  console.log('  首次运行可能需要 30–90 秒下载隧道组件；拿到地址后请保持此窗口开启。');
  const logStream = fs.createWriteStream(TUNNEL_LOG, { flags: 'a' });
  logStream.write(`\n[${new Date().toISOString()}] starting tunnel on port ${PORT}\n`);
  let recent = '';
  let foundUrl = null;
  tunnelProc = spawn(command.cmd, command.args, {
    cwd: ROOT,
    env: command.env,
    shell: Boolean(command.shell),
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  const handle = (chunk) => {
    const text = stripAnsi(chunk.toString('utf8'));
    logStream.write(text);
    recent = (recent + text).slice(-4000);
    if (foundUrl) return;
    const match = text.match(/https:\/\/[a-z0-9][a-z0-9-]*\.tunnelmole\.net/i);
    if (match) {
      foundUrl = match[0].toLowerCase();
      onTunnelUrl(foundUrl).catch((err) => console.error('展示二维码失败：', err.message));
    }
  };
  tunnelProc.stdout.on('data', handle);
  tunnelProc.stderr.on('data', handle);
  tunnelProc.on('error', (err) => {
    console.error('隧道进程启动失败：', err.message);
    process.exitCode = 1;
    cleanup();
  });
  tunnelProc.on('exit', (code) => {
    if (!foundUrl) {
      console.error(`隧道进程提前退出（code ${code}）。最近的输出：\n${recent.split('\n').slice(-12).join('\n')}`);
      process.exitCode = 1;
      cleanup();
    } else if (!cleaning) {
      console.error('\n公网隧道已断开。如需继续分享，请重新运行 start-tunnel.cmd。');
      cleanup();
      process.exit(code || 0);
    }
  });
}

async function onTunnelUrl(url) {
  try {
    // 轻微等待，确保隧道边缘已就绪；不阻塞打印
    const qr = await QRCode.toString(url, { type: 'terminal', small: true, margin: 1, errorCorrectionLevel: 'M' });
    fs.writeFileSync(SHARE_FILE, JSON.stringify({ url, port: PORT, startedAt: Date.now() }, null, 2));
    console.log('\n──────────────────────────────────────────────');
    console.log('  ✅ 公网 HTTPS 地址已生成（临时，免费随机域名）');
    console.log(`  ${url}`);
    console.log('──────────────────────────────────────────────');
    console.log(qr);
    console.log('  手机扫码打开；在浏览器中安装/添加到主屏幕后，可全屏运行并离线查看。');
    console.log('  这个地址在本次窗口运行期间有效；关闭窗口或重启后会变化。');
    console.log('  需要长期固定地址：请部署到带 HTTPS 的服务器，或购买 Tunnelmole 固定子域名。\n');
  } catch (err) {
    console.error('写入分享信息失败：', err.message);
  }
}

main().catch((err) => {
  console.error('分享失败：', err.message || err);
  cleanup();
  process.exitCode = 1;
});
