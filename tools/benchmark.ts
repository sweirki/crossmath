import { performance } from 'node:perf_hooks';
import type { DifficultyBand } from '../src/engine';
import { generateBatch } from '../src/generator';

const countArg = process.argv.find((value) => value.startsWith('--count='));
const count = countArg ? Number(countArg.split('=')[1]) : 50;
const bands: DifficultyBand[] = ['beginner', 'easy', 'medium', 'hard', 'expert', 'master'];

console.log(`Phase 2 benchmark: ${count} puzzles per difficulty`);
for (const difficulty of bands) {
  const started = performance.now();
  const result = generateBatch({ seed: `benchmark-${difficulty}`, difficulty, count, minimumQuality: 0 });
  const elapsed = performance.now() - started;
  const averageQuality = result.puzzles.reduce((sum, puzzle) => sum + puzzle.generation.dna.qualityScore, 0) / result.puzzles.length;
  console.log(`${difficulty.padEnd(8)} accepted=${result.puzzles.length} attempts=${result.attempts} avgQuality=${averageQuality.toFixed(2)} time=${elapsed.toFixed(0)}ms`);
}
