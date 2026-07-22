import type { EquationToken, Puzzle } from '../engine';

function tokenKey(token: EquationToken): string {
  if (token.kind === 'value') return `#${token.value}`;
  if (token.kind === 'operator') return token.operator;
  return '?';
}

function equationKey(tokens: EquationToken[]): string {
  return tokens.map(tokenKey).join('');
}

function hash(text: string): string {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    first = Math.imul(first ^ code, 16777619);
    second = Math.imul(second ^ code, 2246822519);
  }
  return `${(first >>> 0).toString(16).padStart(8, '0')}${(second >>> 0).toString(16).padStart(8, '0')}`;
}

export function canonicalPuzzleSignature(puzzle: Puzzle): string {
  const equations = puzzle.equations
    .map((equation) => `${equationKey(equation.left)}=${equationKey(equation.right)}`)
    .sort();
  const inventory = [...puzzle.inventory].sort((a, b) => a - b).join(',');
  return `${equations.join('|')}::${inventory}`;
}

export function puzzleFingerprint(puzzle: Puzzle): string {
  return hash(canonicalPuzzleSignature(puzzle));
}
