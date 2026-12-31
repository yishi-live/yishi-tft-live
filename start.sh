#!/usr/bin/env bash
# 弈势 · 云顶之弈实时数据 — macOS / Linux 启动脚本
set -euo pipefail
cd "$(dirname "$0")"
export PORT="${PORT:-8787}"
if ! command -v node >/dev/null 2>&1; then
  echo "未找到 Node.js，请先安装 Node.js 18 或更新版本：https://nodejs.org/"
  exit 1
fi
echo "正在启动 弈势（端口 $PORT）…"
echo "本机访问：http://localhost:$PORT/"
exec node server/index.mjs
