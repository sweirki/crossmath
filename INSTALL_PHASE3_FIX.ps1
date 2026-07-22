$ErrorActionPreference = 'Stop'

$projectRoot = 'C:\bb'
if (-not (Test-Path (Join-Path $projectRoot 'package.json'))) {
    throw "Project root not found: $projectRoot"
}

$sourceFile = Join-Path $PSScriptRoot 'src\game\types.ts'
$targetFile = Join-Path $projectRoot 'src\game\types.ts'

if (-not (Test-Path $sourceFile)) {
    throw "Missing fix source file: $sourceFile"
}

$backupFile = "$targetFile.phase3-import-backup"
if ((Test-Path $targetFile) -and -not (Test-Path $backupFile)) {
    Copy-Item $targetFile $backupFile -Force
}

if ((Resolve-Path $sourceFile).Path -ne (Resolve-Path $targetFile -ErrorAction SilentlyContinue).Path) {
    Copy-Item $sourceFile $targetFile -Force
} else {
    Write-Host 'Corrected src\game\types.ts is already in place.'
}

# Normalize UTF-8 without BOM.
$text = Get-Content $targetFile -Raw
[System.IO.File]::WriteAllText($targetFile, $text, (New-Object System.Text.UTF8Encoding($false)))

Set-Location $projectRoot
Write-Host 'Running Phase 3 validation...'
npm run phase3:check
if ($LASTEXITCODE -ne 0) {
    throw 'Phase 3 validation failed.'
}

Write-Host 'Phase 3 validation passed.'
