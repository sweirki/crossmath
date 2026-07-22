import { validatePuzzle } from '../src/engine';
import { loadPuzzle } from './loadPuzzle';

const puzzle = loadPuzzle(process.argv[2]);
const result = validatePuzzle(puzzle);
console.log(`Puzzle: ${puzzle.id}`);
console.log(`Valid: ${result.valid ? 'YES' : 'NO'}`);
if (result.solve) {
  console.log(`Solutions: ${result.solve.solutionCount}${result.solve.truncated ? '+' : ''}`);
  console.log(`Visited nodes: ${result.solve.stats.visitedNodes}`);
}
if (result.difficulty) {
  console.log(`Difficulty: ${result.difficulty.band} (${result.difficulty.score}/10)`);
  console.log(`Estimated solve time: ${result.difficulty.estimatedSeconds}s`);
}
for (const issue of result.issues) console.error(`[${issue.code}] ${issue.message}${issue.path ? ` @ ${issue.path}` : ''}`);
process.exitCode = result.valid ? 0 : 1;
