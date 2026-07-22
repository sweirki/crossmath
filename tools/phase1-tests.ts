import assert from 'node:assert/strict';
import { DEFAULT_RULES, evaluateExpression, solvePuzzle, validatePuzzle, type Puzzle } from '../src/engine';

const v = (id: string) => ({ kind: 'variable' as const, id });
const n = (value: number) => ({ kind: 'value' as const, value });
const o = (operator: '+' | '-' | '*' | '/') => ({ kind: 'operator' as const, operator });

assert.equal(evaluateExpression([n(8), o('+'), n(4), o('*'), n(2)], {}, DEFAULT_RULES), 24);
assert.throws(() => evaluateExpression([n(10), o('/'), n(3)], {}, DEFAULT_RULES));
assert.throws(() => evaluateExpression([n(2), o('-'), n(2)], {}, DEFAULT_RULES));

const unique: Puzzle = {
  id: 'test-unique',
  variables: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
  inventory: [2, 3, 5],
  equations: [
    { id: 'e1', left: [v('a'), o('+'), v('b')], right: [n(5)] },
    { id: 'e2', left: [v('b'), o('+'), v('c')], right: [n(8)] },
  ],
};
const uniqueResult = validatePuzzle(unique);
assert.equal(uniqueResult.valid, true, JSON.stringify(uniqueResult.issues));
assert.equal(uniqueResult.solve?.solutionCount, 1);
assert.deepEqual(uniqueResult.solve?.solutions[0], { a: 2, b: 3, c: 5 });

const multiple: Puzzle = {
  id: 'test-multiple',
  variables: [{ id: 'a' }, { id: 'b' }],
  inventory: [2, 3],
  equations: [{ id: 'e1', left: [v('a'), o('+'), v('b')], right: [n(5)] }],
};
assert.equal(validatePuzzle(multiple).issues.some((issue) => issue.code === 'MULTIPLE_SOLUTIONS'), true);

const impossible: Puzzle = {
  id: 'test-impossible',
  variables: [{ id: 'a' }],
  inventory: [4],
  equations: [{ id: 'e1', left: [v('a'), o('+'), n(1)], right: [n(9)] }],
};
assert.equal(solvePuzzle(impossible).solutionCount, 0);

const badInventory = { ...unique, inventory: [2, 3] };
assert.equal(validatePuzzle(badInventory).issues.some((issue) => issue.code === 'INVENTORY_SIZE'), true);

console.log('Phase 1 engine tests passed.');
