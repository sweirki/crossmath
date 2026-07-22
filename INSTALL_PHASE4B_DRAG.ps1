$ErrorActionPreference = 'Stop'
$ProjectRoot = (Get-Location).Path

if (-not (Test-Path (Join-Path $ProjectRoot 'package.json'))) {
    throw 'Run this installer from the CrossMath project root, for example C:\bb.'
}

$sourceRoot = $PSScriptRoot
$items = @(
    'app\index.tsx',
    'src\components\game\EquationBoard.tsx',
    'src\components\game\NumberTray.tsx',
    'tools\phase4b-tests.ts',
    'docs\PHASE4B_DRAG_DROP_FOUNDATION.md'
)

foreach ($relative in $items) {
    $source = Join-Path $sourceRoot $relative
    $destination = Join-Path $ProjectRoot $relative
    $parent = Split-Path $destination -Parent
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    Copy-Item $source $destination -Force
    Write-Host "Installed: $relative"
}

$packagePath = Join-Path $ProjectRoot 'package.json'
$package = Get-Content $packagePath -Raw | ConvertFrom-Json
$package.scripts | Add-Member -NotePropertyName 'phase4b:test' -NotePropertyValue 'tsx tools/phase4b-tests.ts' -Force
$package.scripts | Add-Member -NotePropertyName 'phase4b:check' -NotePropertyValue 'npm run phase4:check && npm run phase4b:test' -Force
$json = $package | ConvertTo-Json -Depth 100
[System.IO.File]::WriteAllText($packagePath, $json + [Environment]::NewLine, (New-Object System.Text.UTF8Encoding($false)))

Write-Host 'Phase 4B drag foundation installed. Running validation...'
npm run phase4b:check
if ($LASTEXITCODE -ne 0) { throw 'Phase 4B validation failed.' }
Write-Host 'Phase 4B drag foundation validation passed.'
