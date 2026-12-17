@echo off
title RusYar Installer
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; iex (Invoke-RestMethod -UseBasicParsing https://raw.githubusercontent.com/rashed-wq/github-slideshow/claude/inspiring-einstein-6xp2mf/russian-app/windows/install.ps1)"
pause
