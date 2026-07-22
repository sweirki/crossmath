import fs from 'node:fs';
import path from 'node:path';
import type { Puzzle } from '../src/engine';

export function loadPuzzle(fileArg?: string): Puzzle {
  if (!fileArg) throw new Error('Provide a puzzle JSON path.');
  const fullPath = path.resolve(process.cwd(), fileArg);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as Puzzle;
}
