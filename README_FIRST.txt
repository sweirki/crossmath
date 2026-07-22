CORRECTED PHASE 3 OVERLAY

1. Extract this ZIP.
2. Copy everything inside BB_Phase3_Playable_Game_FIXED into C:\bb and allow folder merging/overwrite.
3. Open PowerShell and run:

   cd C:\bb
   powershell -ExecutionPolicy Bypass -File .\INSTALL_PHASE3.ps1

The installer is idempotent and safely handles files already copied into C:\bb.
It does not copy directories or files onto themselves, writes package.json without a BOM,
verifies all Phase 3 files/scripts, and runs npm run phase3:check automatically.
