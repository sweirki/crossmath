$ErrorActionPreference = 'Stop'

if (-not (Test-Path '.\package.json')) {
  throw 'Run this installer from the CrossMath project root (C:\bb).'
}

$package = Get-Content '.\package.json' -Raw | ConvertFrom-Json
if (-not $package.scripts) { $package | Add-Member -MemberType NoteProperty -Name scripts -Value ([pscustomobject]@{}) }

$scripts = [ordered]@{}
$package.scripts.psobject.Properties | ForEach-Object { $scripts[$_.Name] = $_.Value }
$scripts['phase2:test'] = 'tsx tools/phase2-tests.ts'
$scripts['puzzle:generate'] = 'tsx tools/generate.ts'
$scripts['puzzle:benchmark'] = 'tsx tools/benchmark.ts'
$scripts['puzzle:validate-pack'] = 'tsx tools/validate-pack.ts'
$scripts['phase2:check'] = 'npm run typecheck && npm run phase1:test && npm run phase2:test && npm run puzzle:validate -- puzzles/sample.phase1.json'
$package.scripts = [pscustomobject]$scripts

$package | ConvertTo-Json -Depth 20 | Set-Content '.\package.json' -Encoding utf8
Write-Host 'Phase 2 scripts added to package.json.'
npm install
npm run phase2:check
