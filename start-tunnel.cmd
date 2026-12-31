@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
if not defined PORT set "PORT=8787"

set "NODE_EXE="
for /f "delims=" %%i in ('where node 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%i"
if not defined NODE_EXE if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" set "NODE_EXE=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not defined NODE_EXE if exist "%~dp0tools\node.exe" set "NODE_EXE=%~dp0tools\node.exe"
if not defined NODE_EXE (
  echo.
  echo 未找到 Node.js。请先安装 Node.js 18 或更新版本：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\qrcode\package.json" (
  where npm >nul 2>nul
  if errorlevel 1 (
    echo 首次运行需要安装一个二维码依赖（qrcode），但当前找不到 npm。
    echo 请安装 Node.js 18 或更新版本（自带 npm）后重新运行本脚本。
    pause
    exit /b 1
  )
  echo 首次运行：正在安装运行依赖（仅 qrcode，约几秒）...
  call npm install --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    echo 依赖安装失败，请检查网络后重试，或在项目目录手动执行 npm install --omit=dev。
    pause
    exit /b 1
  )
)

echo.
echo  正在准备公网 HTTPS 分享（Tunnelmole 临时隧道）...
echo  首次运行可能需要 30-90 秒下载隧道组件。
echo.
"%NODE_EXE%" "scripts\share-tunnel.mjs"
if errorlevel 1 (
  echo.
  echo 没有成功生成公网地址。可稍后重试，或参考 README.md 的“部署到公网”章节。
  pause
)
