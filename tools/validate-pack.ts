import fs from 'node:fs';
import path from 'node:path';
import { validatePuzzle } from '../src/engine';
import type { GeneratedPuzzle } from '../src/generator';

const filename = process.argv[2];
if (!filename) throw new Error('Usage: npm run puzzle:validate-pack -- <file.json>');
const source = JSON.parse(fs.readFileSync(path.resolve(filename), 'utf8')) as { puzzles?: GeneratedPuzzle[] };
if (!Array.isArray(source.puzzles)) throw new Error('Puzzle pack does not contain a puzzles array.');

const fingerprints = new Set<string>();
let failures = 0;
for (const puzzle of source.puzzles) {
  const validation = validatePuzzle(puzzle);
  if (!validation.valid) {
    failures += 1;
    console.error(`${puzzle.id}: ${validation.issues.map((issue) => issue.code).join(', ')}`);
  }
  const fingerprint = puzzle.generation?.dna?.fingerprint;
  if (!fingerprint || fingerprints.has(fingerprint)) {
    failures += 1;
    console.error(`${puzzle.id}: missing or duplicate fingerprint`);
  }
  fingerprints.add(fingerprint);
}

console.log(`Puzzles: ${source.puzzles.length}`);
console.log(`Unique fingerprints: ${fingerprints.size}`);
console.log(`Failures: ${failures}`);
if (failures > 0) process.exitCode = 1;
