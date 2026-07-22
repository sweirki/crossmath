BB PHASE 1 OVERLAY

1. Extract this ZIP directly into C:\bb and allow folder merging.
2. Open PowerShell in C:\bb.
3. Run:

   powershell -ExecutionPolicy Bypass -File .\INSTALL_PHASE1.ps1

The installer updates package.json without replacing the Expo dependency versions, installs only the TypeScript runner required by the engine tools, and runs the complete Phase 1 validation gate.
