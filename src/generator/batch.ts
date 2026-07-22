import { childSeed } from './rng';
import { generatePuzzle } from './generator';
import type { BatchGenerationResult, BatchGeneratorOptions } from './types';

export function generateBatch(options: BatchGeneratorOptions): BatchGenerationResult {
  const puzzles = [];
  const fingerprints = new Set<string>();
  const rejected: Record<string, number> = {};
  let attempts = 0;

  for (let index = 0; index < options.count; index += 1) {
    let accepted = false;
    const slotSeed = childSeed(options.seed, index);
    for (let retry = 0; retry < (options.maximumAttemptsPerPuzzle ?? 40); retry += 1) {
      const result = generatePuzzle({
        seed: childSeed(slotSeed, retry),
        difficulty: options.difficulty,
        minimumQuality: options.minimumQuality,
        maximumAttempts: 20,
      });
      attempts += result.attempts;
      if (!result.accepted || !result.puzzle) {
        rejected.GENERATION_FAILED = (rejected.GENERATION_FAILED ?? 0) + 1;
        continue;
      }
      const fingerprint = result.puzzle.generation.dna.fingerprint;
      if (fingerprints.has(fingerprint)) {
        rejected.DUPLICATE = (rejected.DUPLICATE ?? 0) + 1;
        continue;
      }
      fingerprints.add(fingerprint);
      puzzles.push(result.puzzle);
      accepted = true;
      break;
    }
    if (!accepted) throw new Error(`Unable to fill puzzle slot ${index} for ${options.difficulty}.`);
  }

  return { puzzles, attempts, rejected };
}
