import type { Puzzle } from '../engine';
import type { BoardValidationIssue, BoardValidationResult, CompiledBoard } from './types';

export function validateCompiledBoard(puzzle: Puzzle, board: CompiledBoard): BoardValidationResult {
  const issues: BoardValidationIssue[] = [];
  const cellById = new Map(board.cells.map((cell) => [cell.id, cell]));
  const placementsByEquation = new Map(board.equationPlacements.map((placement) => [placement.equationId, placement]));

  if (board.equationPlacements.length !== puzzle.equations.length) {
    issues.push({ code: 'EQUATION_COUNT', message: 'Every puzzle equation must have one board placement.' });
  }

  for (const equation of puzzle.equations) {
    const placement = placementsByEquation.get(equation.id);
    if (!placement) {
      issues.push({ code: 'MISSING_EQUATION', message: `Equation ${equation.id} is missing from the board.` });
      continue;
    }
    const expectedCount = equation.left.length + 1 + equation.right.length;
    if (placement.cellIds.length !== expectedCount) {
      issues.push({ code: 'TOKEN_COUNT', message: `Equation ${equation.id} has the wrong number of board cells.` });
    }
    for (const cellId of placement.cellIds) {
      if (!cellById.has(cellId)) issues.push({ code: 'UNKNOWN_CELL', message: `Equation ${equation.id} references missing cell ${cellId}.` });
    }
  }

  for (const variable of puzzle.variables) {
    const coordinate = board.variableCoordinates[variable.id];
    if (!coordinate) {
      issues.push({ code: 'MISSING_VARIABLE', message: `Variable ${variable.id} has no board coordinate.` });
      continue;
    }
    const cell = board.cells.find((candidate) => candidate.row === coordinate.row && candidate.column === coordinate.column);
    if (!cell || cell.kind !== 'variable' || cell.variableId !== variable.id) {
      issues.push({ code: 'VARIABLE_CELL_MISMATCH', message: `Variable ${variable.id} does not map to its board cell.` });
    }
  }

  const duplicateCoordinates = new Set<string>();
  for (const cell of board.cells) {
    const key = `${cell.row},${cell.column}`;
    if (duplicateCoordinates.has(key)) issues.push({ code: 'DUPLICATE_COORDINATE', message: `Multiple cells occupy ${key}.` });
    duplicateCoordinates.add(key);
  }

  if (puzzle.equations.length > 1 && board.intersectionCount < 1) {
    issues.push({ code: 'DISCONNECTED_BOARD', message: 'A multi-equation CrossMath board must contain intersections.' });
  }

  return { valid: issues.length === 0, issues };
}
