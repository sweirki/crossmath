import type { DifficultyBand, EquationToken, Operator, Puzzle } from '../engine';
import { DIFFICULTY_PROFILES } from './profile';
import type { CandidateMetrics } from './types';

const BAND_ORDER: DifficultyBand[] = ['beginner', 'easy', 'medium', 'hard', 'expert', 'master'];

function operatorsIn(puzzle: Puzzle): Set<Operator> {
  const result = new Set<Operator>();
  const inspect = (tokens: EquationToken[]) => {
    for (const token of tokens) if (token.kind === 'operator') result.add(token.operator);
  };
  for (const equation of puzzle.equations) {
    inspect(equation.left);
    inspect(equation.right);
  }
  return result;
}

function bandFor(score: number): DifficultyBand {
  if (score < 2.5) return 'beginner';
  if (score < 4) return 'easy';
  if (score < 5.5) return 'medium';
  if (score < 7) return 'hard';
  if (score < 8.5) return 'expert';
  return 'master';
}

export function scoreCandidate(puzzle: Puzzle, target: DifficultyBand): CandidateMetrics {
  const operationDiversity = operatorsIn(puzzle).size;
  const variableUse = new Map<string, number>();
  for (const equation of puzzle.equations) {
    for (const token of [...equation.left, ...equation.right]) {
      if (token.kind === 'variable') variableUse.set(token.id, (variableUse.get(token.id) ?? 0) + 1);
    }
  }
  const intersectionCount = [...variableUse.values()].filter((count) => count > 1).length;
  const longestDependencyChain = puzzle.equations.length;
  const sizeFactor = Math.min(5.8, puzzle.variables.length * 0.28);
  const operationFactor = Math.max(0, operationDiversity - 1) * 0.8;
  const chainFactor = Math.min(2.2, longestDependencyChain * 0.08);
  const intersectionFactor = Math.min(1.2, intersectionCount / Math.max(1, puzzle.variables.length));
  const difficultyScore = Number(Math.max(1, Math.min(10, sizeFactor + operationFactor + chainFactor + intersectionFactor)).toFixed(2));
  const difficultyBand = bandFor(difficultyScore);

  const targetIndex = BAND_ORDER.indexOf(target);
  const actualIndex = BAND_ORDER.indexOf(difficultyBand);
  const bandDistancePenalty = Math.abs(targetIndex - actualIndex) * 8;
  const diversityScore = Math.min(24, operationDiversity * 6);
  const intersectionScore = Math.min(24, (intersectionCount / Math.max(1, puzzle.variables.length)) * 28);
  const chainScore = Math.min(24, longestDependencyChain * 1.5);
  const inventoryVariety = new Set(puzzle.inventory).size / Math.max(1, puzzle.inventory.length);
  const inventoryScore = Math.min(18, inventoryVariety * 18);
  const qualityScore = Number(Math.max(0, Math.min(100, 30 + diversityScore + intersectionScore + chainScore + inventoryScore - bandDistancePenalty)).toFixed(2));
  const profile = DIFFICULTY_PROFILES[target];
  const estimatedSeconds = Math.round(18 * puzzle.variables.length * (1 + difficultyScore / 8));

  return {
    difficultyScore: Math.max(profile.targetScore[0], Math.min(profile.targetScore[1], difficultyScore)),
    difficultyBand: target,
    qualityScore,
    intersectionCount,
    operationDiversity,
    longestDependencyChain,
    estimatedSeconds,
  };
}
