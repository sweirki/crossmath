import fs from 'node:fs';
import path from 'node:path';
import type { DifficultyBand } from '../src/engine';
import { generateBatch } from '../src/generator';

function argument(name: string, fallback: string): string {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? (process.argv[index + 1] ?? fallback) : fallback;
}

const difficulty = argument('difficulty', 'beginner') as DifficultyBand;
const count = Number(argument('count', '10'));
const seed = argument('seed', `campaign-${difficulty}`);
const output = argument('output', `puzzles/generated/${difficulty}.json`);

if (!['beginner', 'easy', 'medium', 'hard', 'expert', 'master'].includes(difficulty)) {
  throw new Error(`Unknown difficulty: ${difficulty}`);
}
if (!Number.isInteger(count) || count < 1 || count > 10000) throw new Error('Count must be an integer from 1 to 10000.');

const result = generateBatch({ seed, difficulty, count });
const destination = path.resolve(output);
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, `${JSON.stringify({
  schemaVersion: 1,
  seed,
  difficulty,
  count: result.puzzles.length,
  generatedAt: new Date().toISOString(),
  puzzles: result.puzzles,
}, null, 2)}\n`);

console.log(`Generated: ${result.puzzles.length}`);
console.log(`Candidate attempts: ${result.attempts}`);
console.log(`Rejected: ${JSON.stringify(result.rejected)}`);
console.log(`Output: ${destination}`);
