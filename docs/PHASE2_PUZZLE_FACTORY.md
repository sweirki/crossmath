# Phase 2 — Deterministic Puzzle Factory

## Guarantees

Every accepted puzzle is:

- reproducible from its seed;
- mathematically validated by the Phase 1 engine;
- proven to have one solution;
- supplied with the exact inventory multiset;
- assigned a canonical fingerprint for duplicate detection;
- scored for difficulty and quality;
- exported with layout metadata and Puzzle DNA.

## Generator architecture

1. Seeded PRNG creates the answer multiset.
2. Equation factory builds a connected dependency chain using allowed operations.
3. Layout factory alternates horizontal and vertical placement around shared variables.
4. Inventory is deterministically shuffled.
5. Phase 1 validator and solver prove correctness and uniqueness.
6. Quality scoring rejects weak candidates.
7. Canonical fingerprints prevent exact and structural duplicates.
8. Batch generation exports campaign-ready JSON.

## Commands

```powershell
npm run phase2:check
npm run puzzle:generate -- --difficulty medium --count 100 --seed launch-medium
npm run puzzle:benchmark -- --count=50
npm run puzzle:validate-pack -- puzzles/generated/medium.json
```

## Difficulty profiles

The six profiles independently control variable count, number range, operation set, target score, and minimum quality. Phase 4 can recalibrate these thresholds using real-player telemetry without changing the deterministic seed contract.
