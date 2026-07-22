import assert from 'node:assert/strict';
import { validatePuzzle } from '../src/engine';
import { generateBatch, generatePuzzle, puzzleFingerprint, SeededRandom } from '../src/generator';

const rngA = new SeededRandom('repeatable');
const rngB = new SeededRandom('repeatable');
for (let index = 0; index < 20; index += 1) assert.equal(rngA.next(), rngB.next());

const first = generatePuzzle({ seed: 'phase2-test', difficulty: 'medium', minimumQuality: 0 });
const second = generatePuzzle({ seed: 'phase2-test', difficulty: 'medium', minimumQuality: 0 });
assert.equal(first.accepted, true, first.reason);
assert.equal(second.accepted, true, second.reason);
assert.deepEqual(first.puzzle, second.puzzle, 'Same seed must reproduce the exact same puzzle.');
assert.equal(validatePuzzle(first.puzzle!).valid, true);
assert.equal(first.puzzle!.generation.dna.fingerprint, puzzleFingerprint(first.puzzle!));

for (const difficulty of ['beginner', 'easy', 'medium', 'hard', 'expert', 'master'] as const) {
  const result = generatePuzzle({ seed: `band-${difficulty}`, difficulty, minimumQuality: 0 });
  assert.equal(result.accepted, true, `${difficulty}: ${result.reason ?? 'generation failed'}`);
  assert.equal(validatePuzzle(result.puzzle!).valid, true, difficulty);
  assert.equal(result.puzzle!.generation.dna.difficultyBand, difficulty);
}

const batch = generateBatch({ seed: 'batch-test', difficulty: 'easy', count: 20, minimumQuality: 0 });
assert.equal(batch.puzzles.length, 20);
assert.equal(new Set(batch.puzzles.map((puzzle) => puzzle.generation.dna.fingerprint)).size, 20);
assert.equal(batch.puzzles.every((puzzle) => validatePuzzle(puzzle).valid), true);

console.log('Phase 2 puzzle factory tests passed.');
console.log(`Generated ${batch.puzzles.length} unique validated puzzles in ${batch.attempts} candidate attempts.`);
