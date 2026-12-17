# RusYar installer for Windows: downloads the app, installs it to D:\RussianLanguageApp (or %LOCALAPPDATA%\RusYar without a D: drive),
# creates Desktop and Start-menu shortcuts and launches it.
# The installed app works fully offline (lessons, audio cache, offline tutor) and, when online,
# enables the AI tutor (Claude / OpenAI / Gemini / custom backend), cloud sync, HQ voices and auto-updates.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
if (Test-Path 'D:\') { $dir = 'D:\RussianLanguageApp' } else { $dir = Join-Path $env:LOCALAPPDATA 'RusYar' }
$tmp = Join-Path $env:TEMP ('rusyar-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
Write-Host 'Downloading RusYar...'
$zip = Join-Path $tmp 'src.zip'
$sha = ''
try { $sha = (Invoke-RestMethod -UseBasicParsing -Headers @{ 'User-Agent' = 'RusYar-Installer' } -Uri 'https://api.github.com/repos/rashed-wq/github-slideshow/commits/claude/inspiring-einstein-6xp2mf').sha } catch { }
$zipUrl = if ($sha) { "https://codeload.github.com/rashed-wq/github-slideshow/zip/$sha" } else { 'https://codeload.github.com/rashed-wq/github-slideshow/zip/refs/heads/claude/inspiring-einstein-6xp2mf' }
Invoke-WebRequest -UseBasicParsing -Uri $zipUrl -OutFile $zip
Expand-Archive -Path $zip -DestinationPath $tmp -Force
$src = Get-ChildItem -Path $tmp -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'russian-app\index.html') } | Select-Object -First 1
if (-not $src) { throw 'russian-app folder not found in download' }

# stop an older running copy of the local server
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -like '*RusYar*server.ps1*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

Write-Host "Installing to $dir ..."
New-Item -ItemType Directory -Force -Path $dir | Out-Null
if (Test-Path (Join-Path $dir 'app')) { Remove-Item (Join-Path $dir 'app') -Recurse -Force }
Copy-Item (Join-Path $src.FullName 'russian-app') (Join-Path $dir 'app') -Recurse
foreach ($f in 'server.ps1', 'launch.vbs', 'update.ps1', 'uninstall.ps1') { Copy-Item (Join-Path $dir "app\windows\$f") (Join-Path $dir $f) -Force }
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
if ($sha) { Set-Content -Path (Join-Path $dir 'version.txt') -Value $sha -Encoding ascii }

$launcher = Join-Path $dir 'launch.vbs'
$ws = New-Object -ComObject WScript.Shell
$links = @((Join-Path ([Environment]::GetFolderPath('Desktop')) 'RusYar.lnk'), (Join-Path ([Environment]::GetFolderPath('Programs')) 'RusYar.lnk'))
foreach ($p in $links) {
  $s = $ws.CreateShortcut($p)
  $s.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
  $s.Arguments = '"' + $launcher + '"'
  $s.WorkingDirectory = $dir
  $s.IconLocation = (Join-Path $dir 'app\icons\icon.ico') + ',0'
  $s.Description = 'RusYar - Russian in 30 days'
  $s.Save()
}
Write-Host 'Shortcut created:' $links[0]
Start-Process -FilePath (Join-Path $env:WINDIR 'System32\wscript.exe') -ArgumentList ('"' + $launcher + '"')
Write-Host "RusYar installed in $dir and launched (online + offline)." -ForegroundColor Green
