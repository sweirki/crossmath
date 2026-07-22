import { validatePuzzle, type PuzzleVariable } from '../engine';
import { buildEquationChain } from './equations';
import { puzzleFingerprint } from './fingerprint';
import { buildAlternatingLayout } from './layout';
import { DIFFICULTY_PROFILES } from './profile';
import { scoreCandidate } from './quality';
import { childSeed, SeededRandom } from './rng';
import type { GeneratedPuzzle, GenerationResult, GeneratorOptions } from './types';

function buildAnswers(count: number, minimum: number, maximum: number, rng: SeededRandom): number[] {
  const answers: number[] = [];
  for (let index = 0; index < count; index += 1) {
    answers.push(rng.integer(minimum, maximum));
  }
  return answers;
}

function buildCandidate(seed: string, difficulty: GeneratorOptions['difficulty']): GeneratedPuzzle {
  const profile = DIFFICULTY_PROFILES[difficulty];
  const rng = new SeededRandom(seed);
  const answers = buildAnswers(profile.variableCount, profile.valueMin, profile.valueMax, rng);
  const variables: PuzzleVariable[] = answers.map((answer, index) => ({ id: `v${index}`, answer }));
  const equations = buildEquationChain(answers, profile.operations, rng);
  const inventory = rng.shuffle(answers);
  const layout = buildAlternatingLayout(equations, variables);

  const base = {
    id: `generated-${seed.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
    metadata: {
      title: `${difficulty[0]?.toUpperCase()}${difficulty.slice(1)} Puzzle`,
      seed,
      declaredDifficulty: difficulty,
      version: 2,
    },
    variables,
    equations,
    inventory,
  };
  const metrics = scoreCandidate(base, difficulty);
  const fingerprint = puzzleFingerprint(base);

  return {
    ...base,
    generation: {
      schemaVersion: 1,
      seed,
      layout,
      dna: {
        seed,
        fingerprint,
        difficultyScore: metrics.difficultyScore,
        difficultyBand: metrics.difficultyBand,
        qualityScore: metrics.qualityScore,
        estimatedSeconds: metrics.estimatedSeconds,
        variableCount: variables.length,
        equationCount: equations.length,
        intersectionCount: metrics.intersectionCount,
        operationDiversity: metrics.operationDiversity,
        longestDependencyChain: metrics.longestDependencyChain,
      },
    },
  };
}

export function generatePuzzle(options: GeneratorOptions): GenerationResult {
  const profile = DIFFICULTY_PROFILES[options.difficulty];
  const minimumQuality = options.minimumQuality ?? profile.minimumQuality;
  const maximumAttempts = options.maximumAttempts ?? 200;

  for (let attempt = 0; attempt < maximumAttempts; attempt += 1) {
    const seed = childSeed(options.seed, attempt);
    const puzzle = buildCandidate(seed, options.difficulty);
    const validation = validatePuzzle(puzzle);
    if (!validation.valid) continue;
    if (puzzle.generation.dna.qualityScore < minimumQuality) continue;
    return { accepted: true, puzzle, attempts: attempt + 1 };
  }

  return {
    accepted: false,
    reason: `No candidate reached quality ${minimumQuality} within ${maximumAttempts} attempts.`,
    attempts: maximumAttempts,
  };
}
