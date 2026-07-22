import type { Equation, PuzzleVariable } from '../engine';
import type { SeededLayoutEquation } from './types';

export function buildAlternatingLayout(equations: Equation[], variables: PuzzleVariable[]): SeededLayoutEquation[] {
  const coordinates = new Map<string, { row: number; column: number }>();
  coordinates.set('v0', { row: 2, column: 2 });

  const layout: SeededLayoutEquation[] = [];
  for (let index = 0; index < equations.length; index += 1) {
    const equation = equations[index] as Equation;
    const orientation = index % 2 === 0 ? 'horizontal' : 'vertical';
    const anchorId = index === 0 ? 'v0' : `v${index - 1}`;
    const nextId = `v${index}`;
    const anchor = coordinates.get(anchorId) ?? { row: 2 + index, column: 2 + index };

    if (index > 0) {
      coordinates.set(nextId, orientation === 'horizontal'
        ? { row: anchor.row, column: anchor.column + 2 }
        : { row: anchor.row + 2, column: anchor.column });
    }

    layout.push({
      equationId: equation.id,
      orientation,
      startRow: Math.max(0, anchor.row - (orientation === 'horizontal' ? 0 : 2)),
      startColumn: Math.max(0, anchor.column - (orientation === 'horizontal' ? 2 : 0)),
      tokenCount: equation.left.length + 2 + equation.right.length,
    });
  }

  for (const variable of variables) {
    const coordinate = coordinates.get(variable.id);
    if (coordinate) {
      variable.row = coordinate.row;
      variable.column = coordinate.column;
    }
  }

  return layout;
}
