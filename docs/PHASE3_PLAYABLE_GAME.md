# Phase 3 - First Playable

This phase connects the verified engine and deterministic generator to a real Expo screen.

Included:

- deterministic beginner puzzle generated from a seed
- number tray and linked variable slots
- equation-level incomplete/correct/incorrect feedback
- timer and progress display
- undo, reset, and solver-backed hint
- victory detection
- Puzzle DNA display
- pure reducer tests independent of React Native

Interaction for this checkpoint is tap-to-place: tap a number tile and then a question-mark slot. Tap a filled slot to return that tile to the tray. Drag-and-drop animation is intentionally deferred until this state model is validated on a physical device.
