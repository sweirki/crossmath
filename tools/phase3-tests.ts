import assert from 'node:assert/strict';
import { generatePuzzle } from '../src/generator';
import { buildAssignment, createGameState, gameReducer, getGameSnapshot, getHint, variableForTile } from '../src/game';

const generated = generatePuzzle({ seed: 'phase3-test', difficulty: 'beginner', minimumQuality: 0 });
assert.equal(generated.accepted, true, generated.reason);
const puzzle = generated.puzzle!;
let state = createGameState(puzzle, 1000);

assert.equal(getGameSnapshot(state).filledCount, 0);
const hint = getHint(state);
assert.ok(hint);
assert.ok(puzzle.variables.some((variable) => variable.id === hint.variableId));

state = gameReducer(state, { type: 'HINT' });
assert.equal(state.hintsUsed, 1);
assert.equal(getGameSnapshot(state).filledCount, 1);
state = gameReducer(state, { type: 'UNDO' });
assert.equal(getGameSnapshot(state).filledCount, 0);

for (const variable of puzzle.variables) {
  const value = variable.answer!;
  const tile = state.tiles.find((candidate) => candidate.value === value && !variableForTile(state, candidate.id));
  assert.ok(tile, `Missing available tile for ${variable.id}=${value}`);
  state = gameReducer(state, { type: 'SELECT_TILE', tileId: tile.id });
  state = gameReducer(state, { type: 'PLACE_SELECTED', variableId: variable.id });
}

assert.deepEqual(buildAssignment(state), Object.fromEntries(puzzle.variables.map((variable) => [variable.id, variable.answer])));
assert.equal(state.completed, true);
assert.equal(Object.values(getGameSnapshot(state).equationStates).every((value) => value === 'correct'), true);

state = gameReducer(state, { type: 'RESET' });
assert.equal(state.completed, false);
assert.equal(getGameSnapshot(state).filledCount, 0);

console.log('Phase 3 playable game-state tests passed.');
