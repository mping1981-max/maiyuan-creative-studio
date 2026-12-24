@echo off
setlocal
set "COMFY_DIR=%~dp0ComfyUI_windows_portable_amd"

if not exist "%COMFY_DIR%\python_embeded\python.exe" (
  echo [ERROR] Cannot find ComfyUI portable folder.
  echo Expected: %COMFY_DIR%
  echo Extract the official AMD portable package beside this script.
  pause
  exit /b 1
)

cd /d "%COMFY_DIR%"
echo Starting ComfyUI in CPU mode...
echo Keep this window open while using Maiyuan Creative Studio.
".\python_embeded\python.exe" -s ComfyUI\main.py --cpu --windows-standalone-build --listen 127.0.0.1
pause
