import assert from 'node:assert/strict';
import { compileBoard, validateCompiledBoard } from '../src/board';
import type { Puzzle } from '../src/engine';
import { generatePuzzle } from '../src/generator';

const v = (id: string) => ({ kind: 'variable' as const, id });
const n = (value: number) => ({ kind: 'value' as const, value });
const o = (operator: '+' | '-' | '*' | '/') => ({ kind: 'operator' as const, operator });

const connected: Puzzle = {
  id: 'connected-board',
  variables: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
  inventory: [2, 3, 5],
  equations: [
    { id: 'e1', left: [v('a'), o('+'), v('b')], right: [n(5)] },
    { id: 'e2', left: [v('b'), o('+'), v('c')], right: [n(8)] },
  ],
};

const first = compileBoard(connected);
assert.equal(first.success, true, first.success ? undefined : first.reason);
if (first.success) {
  assert.equal(validateCompiledBoard(connected, first.board).valid, true);
  assert.deepEqual(first.board.variableCoordinates.b, { row: 0, column: 4 });
  assert.equal(first.board.intersectionCount, 1);
  assert.equal(first.board.equationPlacements.length, 2);
}

const again = compileBoard(connected);
assert.deepEqual(again, first, 'Board compilation must be deterministic.');

const disconnected: Puzzle = {
  id: 'disconnected-board',
  variables: [{ id: 'a' }, { id: 'b' }],
  inventory: [2, 3],
  equations: [
    { id: 'e1', left: [v('a'), o('+'), n(1)], right: [n(3)] },
    { id: 'e2', left: [v('b'), o('+'), n(1)], right: [n(4)] },
  ],
};
assert.equal(compileBoard(disconnected).success, false);

for (const difficulty of ['beginner', 'easy'] as const) {
  const generated = generatePuzzle({ seed: `board-${difficulty}`, difficulty, minimumQuality: 0 });
  assert.equal(generated.accepted, true, generated.reason);
  const result = compileBoard(generated.puzzle!);
  assert.equal(result.success, true, `${difficulty}: ${result.success ? '' : result.reason}`);
  if (result.success) {
    const validation = validateCompiledBoard(generated.puzzle!, result.board);
    assert.equal(validation.valid, true, `${difficulty}: ${JSON.stringify(validation.issues)}`);
    assert.equal(result.board.equationPlacements.length, generated.puzzle!.equations.length);
  }
}

console.log('CrossMath board engine tests passed.');
