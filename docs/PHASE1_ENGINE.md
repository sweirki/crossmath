# BB Phase 1 — Foundation and Puzzle Engine

## Frozen arithmetic rules

- Operators: addition, subtraction, multiplication, exact integer division.
- Evaluation: strictly left-to-right.
- Movable inventory: numbers only.
- Inventory values: integers from 1 through 99.
- Zero, decimals, negative intermediate results, and non-exact division are rejected.
- Duplicate inventory numbers are supported as a multiset.

## Engine guarantees

The validator checks schema structure, token alternation, equation and variable identifiers, unknown or unused variables, inventory size and value range, declared answer consistency, solvability, and uniqueness.

The solver uses inventory-aware backtracking, minimum-remaining-value variable selection, equation feasibility pruning, a two-solution uniqueness limit, runtime statistics, and an initial explanation trace.

The difficulty analyzer is intentionally version 1. It provides deterministic metrics needed by Phase 2. Generator calibration against human test data occurs after generated puzzle samples exist.

## Commands

```powershell
npm run phase1:check
npm run puzzle:validate -- puzzles/sample.phase1.json
npm run puzzle:solve -- puzzles/sample.phase1.json
npm run puzzle:difficulty -- puzzles/sample.phase1.json
```
