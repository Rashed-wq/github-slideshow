# Removes RusYar and its shortcuts
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -like '*RusYar*server.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Remove-Item (Join-Path ([Environment]::GetFolderPath('Desktop')) 'RusYar.lnk') -ErrorAction SilentlyContinue
Remove-Item (Join-Path ([Environment]::GetFolderPath('Programs')) 'RusYar.lnk') -ErrorAction SilentlyContinue
Remove-Item $PSScriptRoot -Recurse -Force -ErrorAction SilentlyContinue
Write-Host 'RusYar removed.'
