# RusYar auto-update: when online, fetches the newest version from GitHub (runs hidden from launch.vbs).
# Progress lives in the browser profile, so updating the app files never touches the learner's data.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$dir = $PSScriptRoot
$repo = 'rashed-wq/github-slideshow'
$branch = 'claude/inspiring-einstein-6xp2mf'
$verFile = Join-Path $dir 'version.txt'
try {
  $sha = (Invoke-RestMethod -UseBasicParsing -TimeoutSec 15 -Headers @{ 'User-Agent' = 'RusYar-Updater' } -Uri "https://api.github.com/repos/$repo/commits/$branch").sha
} catch { exit 0 }   # offline: keep the installed version
if (-not $sha) { exit 0 }
$cur = if (Test-Path $verFile) { (Get-Content $verFile -Raw).Trim() } else { '' }
if ($cur -eq $sha) { exit 0 }
$tmp = Join-Path $env:TEMP ('rusyar-up-' + [guid]::NewGuid().ToString('N'))
try {
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  $zip = Join-Path $tmp 'src.zip'
  Invoke-WebRequest -UseBasicParsing -TimeoutSec 120 -Uri "https://codeload.github.com/$repo/zip/$sha" -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  $src = Get-ChildItem -Path $tmp -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'russian-app\index.html') } | Select-Object -First 1
  if (-not $src) { exit 0 }
  $new = Join-Path $dir 'app.new'
  if (Test-Path $new) { Remove-Item $new -Recurse -Force }
  Copy-Item (Join-Path $src.FullName 'russian-app') $new -Recurse
  # swap folders; the running server reads files on demand, so this is safe
  $old = Join-Path $dir 'app.old'
  if (Test-Path $old) { Remove-Item $old -Recurse -Force }
  Rename-Item (Join-Path $dir 'app') 'app.old'
  Rename-Item $new 'app'
  Remove-Item $old -Recurse -Force -ErrorAction SilentlyContinue
  foreach ($f in 'server.ps1', 'launch.vbs', 'update.ps1', 'uninstall.ps1') {
    $p = Join-Path $dir "app\windows\$f"
    if (Test-Path $p) { Copy-Item $p (Join-Path $dir $f) -Force }
  }
  Set-Content -Path $verFile -Value $sha -Encoding ascii
} catch {
  if (-not (Test-Path (Join-Path $dir 'app')) -and (Test-Path (Join-Path $dir 'app.old'))) { Rename-Item (Join-Path $dir 'app.old') 'app' }
} finally {
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
