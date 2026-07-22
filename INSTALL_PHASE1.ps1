$ErrorActionPreference = "Stop"

if (-not (Test-Path ".\package.json")) {
  throw "Run this script from the root of C:\bb."
}

node .\scripts\install-phase1.mjs
npm install
npm run phase1:check
