@echo off
rem Home Fit - Windows installer. Double-click to install; run with "uninstall" to remove.
title Home Fit installer
if /I "%~1"=="uninstall" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-HomeFit.ps1" -Uninstall
  pause
  exit /b 0
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-HomeFit.ps1"
if errorlevel 1 (
  echo.
  echo Installation failed. See the message above.
  pause
  exit /b 1
)
echo.
echo Done. Use the "Home Fit" icon on your Desktop.
pause
