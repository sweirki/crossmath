Phase 3 integration fix

Corrects src/game/types.ts so Assignment and Equation are imported from ../engine,
while GeneratedPuzzle remains imported from ../generator.

Apply:
1. Extract this ZIP.
2. Copy its contents into C:\bb and allow overwrite.
3. Run:
   powershell -ExecutionPolicy Bypass -File .\INSTALL_PHASE3_FIX.ps1
