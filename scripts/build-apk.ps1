$ProjectDir = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectDir

Write-Host "Checking EAS login..." -ForegroundColor Cyan
$ErrorActionPreference = 'Continue'
cmd /c "npx eas-cli whoami >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
  Write-Host "Please log in to your Expo account:" -ForegroundColor Yellow
  npx eas-cli login
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "Starting Android APK build (preview profile)..." -ForegroundColor Green
npx eas-cli build --platform android --profile preview
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "Build finished! Download the APK from the link above and save it to:" -ForegroundColor Yellow
Write-Host "  $env:USERPROFILE\Desktop\spongebob-run.apk" -ForegroundColor White
