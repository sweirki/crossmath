$ErrorActionPreference = 'Stop'
$ProjectRoot = (Get-Location).Path

if (-not (Test-Path (Join-Path $ProjectRoot 'package.json'))) {
    throw 'Run this installer from the project root, for example C:\bb.'
}

$sourceRoot = $PSScriptRoot
$items = @(
    'app\index.tsx',
    'src\theme\gameTheme.ts',
    'src\components\game\GameHUD.tsx',
    'src\components\game\ProgressPanel.tsx',
    'src\components\game\EquationBoard.tsx',
    'src\components\game\NumberTray.tsx',
    'tools\phase4-tests.ts',
    'docs\PHASE4A_PREMIUM_PLAY_SCREEN.md'
)

foreach ($relative in $items) {
    $source = Join-Path $sourceRoot $relative
    $destination = Join-Path $ProjectRoot $relative
    if ((Resolve-Path $source).Path -ne (Resolve-Path $destination -ErrorAction SilentlyContinue).Path) {
        $parent = Split-Path $destination -Parent
        New-Item -ItemType Directory -Force -Path $parent | Out-Null
        Copy-Item $source $destination -Force
    } else {
        Write-Host "Already in place: $relative"
    }
}

$packagePath = Join-Path $ProjectRoot 'package.json'
$package = Get-Content $packagePath -Raw | ConvertFrom-Json
$package.scripts | Add-Member -NotePropertyName 'phase4:test' -NotePropertyValue 'tsx tools/phase4-tests.ts' -Force
$package.scripts | Add-Member -NotePropertyName 'phase4:check' -NotePropertyValue 'npm run typecheck && npm run phase1:test && npm run phase2:test && npm run phase3:test && npm run phase4:test && npm run puzzle:validate -- puzzles/sample.phase1.json' -Force
$json = $package | ConvertTo-Json -Depth 100
[System.IO.File]::WriteAllText($packagePath, $json + [Environment]::NewLine, (New-Object System.Text.UTF8Encoding($false)))

Write-Host 'Phase 4A installed. Running validation...'
npm run phase4:check
if ($LASTEXITCODE -ne 0) { throw 'Phase 4A validation failed.' }
Write-Host 'Phase 4A validation passed.'
