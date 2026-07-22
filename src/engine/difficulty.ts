import { equationVariableIds } from './evaluator';
import type { DifficultyBand, DifficultyReport, Puzzle, SolveResult } from './types';

function bandFor(score: number): DifficultyBand {
  if (score < 2.5) return 'beginner';
  if (score < 4) return 'easy';
  if (score < 5.5) return 'medium';
  if (score < 7) return 'hard';
  if (score < 8.5) return 'expert';
  return 'master';
}

export function analyzeDifficulty(puzzle: Puzzle, solve: SolveResult): DifficultyReport {
  const uses = new Map<string, number>();
  for (const equation of puzzle.equations) {
    for (const id of new Set(equationVariableIds(equation))) uses.set(id, (uses.get(id) ?? 0) + 1);
  }
  const intersectionCount = [...uses.values()].filter((count) => count > 1).length;
  const totalMoves = solve.stats.forcedMoves + solve.stats.branchMoves;
  const branchRatio = totalMoves === 0 ? 0 : solve.stats.branchMoves / totalMoves;
  const backtrackDensity = solve.stats.visitedNodes === 0 ? 0 : solve.stats.backtracks / solve.stats.visitedNodes;
  const dependencyDepth = puzzle.variables.length === 0 ? 0 : solve.stats.maxDepth / puzzle.variables.length;
  const raw =
    0.22 * Math.min(10, puzzle.variables.length / 2) +
    0.18 * Math.min(10, puzzle.equations.length) +
    2.4 * branchRatio +
    2.2 * backtrackDensity +
    1.4 * dependencyDepth +
    0.6 * (intersectionCount / Math.max(1, puzzle.variables.length));
  const score = Number(Math.max(1, Math.min(10, raw)).toFixed(2));
  return {
    score,
    band: bandFor(score),
    estimatedSeconds: Math.max(20, Math.round(18 * puzzle.variables.length * (1 + branchRatio + backtrackDensity))),
    factors: {
      variableCount: puzzle.variables.length,
      equationCount: puzzle.equations.length,
      intersectionCount,
      branchRatio: Number(branchRatio.toFixed(3)),
      backtrackDensity: Number(backtrackDensity.toFixed(3)),
      dependencyDepth: Number(dependencyDepth.toFixed(3)),
    },
  };
}
