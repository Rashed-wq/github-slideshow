# Home Fit - Windows installer
# Copies the app to %LOCALAPPDATA%\Programs\HomeFit, creates Desktop and Start Menu shortcuts
# that open it in its own window (Edge or Chrome app mode), and launches it.
# Run through Install-HomeFit.bat, or: powershell -ExecutionPolicy Bypass -File Install-HomeFit.ps1
# Uninstall: powershell -ExecutionPolicy Bypass -File Install-HomeFit.ps1 -Uninstall

[CmdletBinding()]
param([switch]$Uninstall)

$ErrorActionPreference = 'Stop'
$AppName  = 'Home Fit'
$Src      = Split-Path -Parent $MyInvocation.MyCommand.Path
$Dest     = Join-Path $env:LOCALAPPDATA 'Programs\HomeFit'
$Desktop  = [Environment]::GetFolderPath('Desktop')
$StartDir = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'
$Links    = @((Join-Path $Desktop "$AppName.lnk"), (Join-Path $StartDir "$AppName.lnk"))

function Find-Browser {
    # 1) Registry App Paths (most reliable), Edge first, then Chrome.
    foreach ($exe in 'msedge.exe', 'chrome.exe') {
        foreach ($hive in 'HKLM:', 'HKCU:') {
            $key = "$hive\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$exe"
            $p = (Get-ItemProperty -Path $key -ErrorAction SilentlyContinue).'(default)'
            if ($p -and (Test-Path -LiteralPath $p)) { return $p }
        }
    }
    # 2) Common install folders.
    $known = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
    )
    return ($known | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1)
}

if ($Uninstall) {
    foreach ($l in $Links) { Remove-Item -LiteralPath $l -Force -ErrorAction SilentlyContinue }
    Remove-Item -LiteralPath $Dest -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "$AppName was removed."
    exit 0
}

Write-Host "Installing $AppName ..." -ForegroundColor Green

# 1. Copy the app files (skip the installer itself).
if ((Resolve-Path -LiteralPath $Src).Path -ne (Resolve-Path -LiteralPath $Dest -ErrorAction SilentlyContinue).Path) {
    New-Item -ItemType Directory -Force -Path $Dest | Out-Null
    Get-ChildItem -LiteralPath $Src -Force |
        Where-Object { $_.Name -notlike 'Install-HomeFit.*' } |
        ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $Dest -Recurse -Force }
}
Get-ChildItem -LiteralPath $Dest -Recurse -File | Unblock-File -ErrorAction SilentlyContinue

$Index = Join-Path $Dest 'index.html'
$Icon  = Join-Path $Dest 'icons\app.ico'
if (-not (Test-Path -LiteralPath $Index)) { throw "index.html was not found in $Dest" }

# 2. Shortcuts: open in an app window (no browser tabs or address bar).
$Browser = Find-Browser
$Uri = ([System.Uri]$Index).AbsoluteUri
$Shell = New-Object -ComObject WScript.Shell
foreach ($link in $Links) {
    $sc = $Shell.CreateShortcut($link)
    if ($Browser) {
        $sc.TargetPath  = $Browser
        $sc.Arguments   = "--app=`"$Uri`" --window-size=1280,860"
    } else {
        $sc.TargetPath  = $Index   # no Edge/Chrome found: open in the default browser
    }
    $sc.WorkingDirectory = $Dest
    $sc.Description      = 'Home Fit: home training, boxing and nutrition'
    if (Test-Path -LiteralPath $Icon) { $sc.IconLocation = "$Icon,0" }
    $sc.Save()
}

Write-Host "Desktop shortcut: $($Links[0])" -ForegroundColor Green
Write-Host "Installed to:     $Dest"
if (-not $Browser) { Write-Host 'Note: Edge or Chrome was not found, so the app opens in your default browser.' -ForegroundColor Yellow }

# 3. Open it now.
Start-Process -FilePath $Links[0]
