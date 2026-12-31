@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
if not defined PORT set "PORT=8787"

rem 优先使用系统 Node；如果是在 DeepSeek Harness 的便携运行时里，则自动回退
set "NODE_EXE="
for /f "delims=" %%i in ('where node 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%i"
if not defined NODE_EXE if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" set "NODE_EXE=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not defined NODE_EXE if exist "%~dp0tools\node.exe" set "NODE_EXE=%~dp0tools\node.exe"
if not defined NODE_EXE (
  echo.
  echo 未找到 Node.js。请先安装 Node.js 18 或更新版本：https://nodejs.org/
  echo 安装完成后重新双击 start.cmd。
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\qrcode\package.json" (
  where npm >nul 2>nul
  if errorlevel 1 (
    echo.
    echo 首次运行需要安装一个二维码依赖（qrcode），但当前找不到 npm。
    echo 请安装 Node.js 18 或更新版本（自带 npm）后重新运行本脚本。
    echo.
    pause
    exit /b 1
  )
  echo.
  echo 首次运行：正在安装运行依赖（仅 qrcode，约几秒）...
  call npm install --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    echo 依赖安装失败，请检查网络后重试，或在项目目录手动执行 npm install --omit=dev。
    pause
    exit /b 1
  )
)

echo.
echo  正在启动 弈势 · 云顶之弈实时数据（端口 %PORT%）...
echo  首次启动会自动打开浏览器；手机访问地址见下方提示。
echo.
start "" "http://localhost:%PORT%/"
"%NODE_EXE%" "server\index.mjs"
if errorlevel 1 (
  echo.
  echo 服务没有正常启动。如果提示端口被占用，可关闭占用程序，或设置环境变量 PORT 后重试。
  pause
)
