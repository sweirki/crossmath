import { solvePuzzle } from '../src/engine';
import { loadPuzzle } from './loadPuzzle';

const puzzle = loadPuzzle(process.argv[2]);
const result = solvePuzzle(puzzle, { maxSolutions: 10 });
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.solutionCount === 1 ? 0 : 1;
