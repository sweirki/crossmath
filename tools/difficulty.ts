import { analyzeDifficulty, solvePuzzle } from '../src/engine';
import { loadPuzzle } from './loadPuzzle';

const puzzle = loadPuzzle(process.argv[2]);
const solve = solvePuzzle(puzzle, { maxSolutions: 2 });
if (solve.solutionCount !== 1 || solve.truncated) {
  console.error('Difficulty requires a uniquely solvable puzzle.');
  process.exit(1);
}
console.log(JSON.stringify(analyzeDifficulty(puzzle, solve), null, 2));
