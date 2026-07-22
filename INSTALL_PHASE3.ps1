$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$projectRoot = (Resolve-Path '.').Path
$overlayRoot = (Resolve-Path $PSScriptRoot).Path

if (-not (Test-Path (Join-Path $projectRoot 'package.json'))) {
  throw 'Run this installer from the project root (normally C:\bb).'
}
if (-not (Test-Path (Join-Path $projectRoot 'src\generator\generator.ts'))) {
  throw 'Phase 2 generator files were not found. Install and validate Phase 2 first.'
}

function Same-Path([string]$A, [string]$B) {
  $aFull = [System.IO.Path]::GetFullPath($A).TrimEnd('\')
  $bFull = [System.IO.Path]::GetFullPath($B).TrimEnd('\')
  return [string]::Equals($aFull, $bFull, [System.StringComparison]::OrdinalIgnoreCase)
}

function Copy-FileSafely([string]$Source, [string]$Destination) {
  if (-not (Test-Path $Source)) { throw "Missing overlay file: $Source" }
  $destinationParent = Split-Path -Parent $Destination
  if ($destinationParent) { New-Item -ItemType Directory -Force $destinationParent | Out-Null }
  if (Same-Path $Source $Destination) {
    Write-Host "Already in place: $Destination"
    return
  }
  Copy-Item $Source $Destination -Force
}

function Copy-DirectorySafely([string]$Source, [string]$Destination) {
  if (-not (Test-Path $Source)) { throw "Missing overlay directory: $Source" }
  if (Same-Path $Source $Destination) {
    Write-Host "Already in place: $Destination"
    return
  }
  New-Item -ItemType Directory -Force $Destination | Out-Null
  Copy-Item (Join-Path $Source '*') $Destination -Recurse -Force
}

$sourceApp = Join-Path $overlayRoot 'app'
$targetApp = Join-Path $projectRoot 'app'
$backupApp = Join-Path $projectRoot 'app_phase2_backup'

# When the overlay is outside the project, preserve the pre-Phase-3 app once,
# then replace the app routes. When the overlay has already been copied into
# the project, never delete or copy a directory onto itself.
if (-not (Same-Path $sourceApp $targetApp)) {
  if ((Test-Path $targetApp) -and -not (Test-Path $backupApp)) {
    Copy-Item $targetApp $backupApp -Recurse -Force
    Write-Host 'Created app_phase2_backup.'
  }
  if (Test-Path $targetApp) { Remove-Item $targetApp -Recurse -Force }
  New-Item -ItemType Directory -Force $targetApp | Out-Null
  Copy-DirectorySafely $sourceApp $targetApp
} else {
  Write-Host 'Phase 3 app files are already inside the project; no self-copy performed.'
}

Copy-DirectorySafely (Join-Path $overlayRoot 'src\game') (Join-Path $projectRoot 'src\game')
Copy-FileSafely (Join-Path $overlayRoot 'tools\phase3-tests.ts') (Join-Path $projectRoot 'tools\phase3-tests.ts')
Copy-FileSafely (Join-Path $overlayRoot 'docs\PHASE3_PLAYABLE_GAME.md') (Join-Path $projectRoot 'docs\PHASE3_PLAYABLE_GAME.md')

# Update package.json atomically as UTF-8 without BOM.
$packagePath = Join-Path $projectRoot 'package.json'
$updateScript = @'
const fs = require('fs');
const path = require('path');
const packagePath = path.resolve('package.json');
const raw = fs.readFileSync(packagePath, 'utf8').replace(/^\uFEFF/, '');
const pkg = JSON.parse(raw);
pkg.scripts = {
  ...pkg.scripts,
  'phase3:test': 'tsx tools/phase3-tests.ts',
  'phase3:check': 'npm run typecheck && npm run phase1:test && npm run phase2:test && npm run phase3:test && npm run puzzle:validate -- puzzles/sample.phase1.json'
};
const temporaryPath = packagePath + '.phase3.tmp';
fs.writeFileSync(temporaryPath, JSON.stringify(pkg, null, 2) + '\n', { encoding: 'utf8' });
fs.renameSync(temporaryPath, packagePath);
const verified = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
if (!verified.scripts || !verified.scripts['phase3:check']) {
  throw new Error('phase3:check was not added to package.json');
}
console.log('Phase 3 scripts added to package.json.');
'@
node -e $updateScript
if ($LASTEXITCODE -ne 0) { throw 'Failed to update package.json.' }

if (-not (Test-Path (Join-Path $projectRoot 'app\index.tsx'))) {
  throw 'Phase 3 app/index.tsx is missing. Re-copy the corrected overlay into C:\bb and rerun this installer.'
}
if (-not (Test-Path (Join-Path $projectRoot 'src\game\game.ts'))) {
  throw 'Phase 3 game-state engine is missing.'
}
if (-not (Test-Path (Join-Path $projectRoot 'tools\phase3-tests.ts'))) {
  throw 'Phase 3 tests are missing.'
}

Write-Host 'Phase 3 files and scripts are installed. Running the complete validation chain...'
npm run phase3:check
if ($LASTEXITCODE -ne 0) { throw 'Phase 3 validation failed.' }

Write-Host 'Phase 3 installation and validation completed successfully.'
