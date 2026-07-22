import type { Equation, EquationToken, Puzzle } from '../engine';
import type {
  BoardCell,
  BoardCompilationResult,
  BoardCoordinate,
  BoardEquationPlacement,
  BoardOrientation,
  CompiledBoard,
} from './types';

type LinearToken = EquationToken | { kind: 'equals' };

interface WorkingCell extends BoardCell {}

interface WorkingPlacement {
  equationId: string;
  orientation: BoardOrientation;
  start: BoardCoordinate;
  rowStep: number;
  columnStep: number;
  coordinates: BoardCoordinate[];
}

interface WorkingState {
  cells: Map<string, WorkingCell>;
  placements: WorkingPlacement[];
  variableCoordinates: Map<string, BoardCoordinate>;
}

const keyOf = (row: number, column: number): string => `${row},${column}`;

function linearize(equation: Equation): LinearToken[] {
  return [...equation.left, { kind: 'equals' }, ...equation.right];
}

function coordinateAt(start: BoardCoordinate, rowStep: number, columnStep: number, index: number): BoardCoordinate {
  return { row: start.row + rowStep * index, column: start.column + columnStep * index };
}

function tokenMatchesCell(token: LinearToken, cell: WorkingCell): boolean {
  if (token.kind !== cell.kind) return false;
  switch (token.kind) {
    case 'variable': return cell.variableId === token.id;
    case 'value': return cell.value === token.value;
    case 'operator': return cell.operator === token.operator;
    case 'equals': return true;
  }
}

function cellFromToken(token: LinearToken, coordinate: BoardCoordinate, equationId: string): WorkingCell {
  const base = {
    id: keyOf(coordinate.row, coordinate.column),
    row: coordinate.row,
    column: coordinate.column,
    equationIds: [equationId],
  };
  switch (token.kind) {
    case 'variable': return { ...base, kind: 'variable', variableId: token.id };
    case 'value': return { ...base, kind: 'value', value: token.value };
    case 'operator': return { ...base, kind: 'operator', operator: token.operator };
    case 'equals': return { ...base, kind: 'equals' };
  }
}

function cloneState(state: WorkingState): WorkingState {
  return {
    cells: new Map([...state.cells].map(([key, cell]) => [key, { ...cell, equationIds: [...cell.equationIds] }])),
    placements: state.placements.map((placement) => ({
      ...placement,
      start: { ...placement.start },
      coordinates: placement.coordinates.map((coordinate) => ({ ...coordinate })),
    })),
    variableCoordinates: new Map([...state.variableCoordinates].map(([id, coordinate]) => [id, { ...coordinate }])),
  };
}

function canPlace(
  state: WorkingState,
  equation: Equation,
  orientation: BoardOrientation,
  start: BoardCoordinate,
  rowStep: number,
  columnStep: number,
): boolean {
  const tokens = linearize(equation);
  let overlapCount = 0;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index] as LinearToken;
    const coordinate = coordinateAt(start, rowStep, columnStep, index);
    const existing = state.cells.get(keyOf(coordinate.row, coordinate.column));
    if (!existing) continue;
    if (!tokenMatchesCell(token, existing)) return false;
    if (token.kind !== 'variable' && token.kind !== 'value') return false;
    overlapCount += 1;
  }

  return state.placements.length === 0 || overlapCount > 0;
}

function place(
  state: WorkingState,
  equation: Equation,
  orientation: BoardOrientation,
  start: BoardCoordinate,
  rowStep: number,
  columnStep: number,
): WorkingState {
  const next = cloneState(state);
  const tokens = linearize(equation);
  const coordinates: BoardCoordinate[] = [];

  tokens.forEach((token, index) => {
    const coordinate = coordinateAt(start, rowStep, columnStep, index);
    coordinates.push(coordinate);
    const key = keyOf(coordinate.row, coordinate.column);
    const existing = next.cells.get(key);
    if (existing) {
      if (!existing.equationIds.includes(equation.id)) existing.equationIds.push(equation.id);
    } else {
      next.cells.set(key, cellFromToken(token, coordinate, equation.id));
    }
    if (token.kind === 'variable') next.variableCoordinates.set(token.id, coordinate);
  });

  next.placements.push({ equationId: equation.id, orientation, start, rowStep, columnStep, coordinates });
  return next;
}

interface PlacementCandidate {
  orientation: BoardOrientation;
  start: BoardCoordinate;
  rowStep: number;
  columnStep: number;
}

function candidatePlacements(state: WorkingState, equation: Equation): PlacementCandidate[] {
  if (state.placements.length === 0) return [{ orientation: 'horizontal', start: { row: 0, column: 0 }, rowStep: 0, columnStep: 2 }];

  const tokens = linearize(equation);
  const candidates: PlacementCandidate[] = [];
  const seen = new Set<string>();

  tokens.forEach((token, tokenIndex) => {
    if (token.kind !== 'variable') return;
    const anchor = state.variableCoordinates.get(token.id);
    if (!anchor) return;

    const directions = [
      { orientation: 'horizontal' as const, rowStep: 0, columnStep: 2 },
      { orientation: 'vertical' as const, rowStep: 2, columnStep: 0 },
      { orientation: 'horizontal' as const, rowStep: 0, columnStep: -2 },
      { orientation: 'vertical' as const, rowStep: -2, columnStep: 0 },
    ];
    for (const direction of directions) {
      const start = {
        row: anchor.row - direction.rowStep * tokenIndex,
        column: anchor.column - direction.columnStep * tokenIndex,
      };
      const key = `${direction.orientation}:${direction.rowStep},${direction.columnStep}:${start.row},${start.column}`;
      if (!seen.has(key)) {
        seen.add(key);
        candidates.push({ ...direction, start });
      }
    }
  });

  return candidates.sort((a, b) => {
    const aPreferred = a.orientation === (state.placements.at(-1)?.orientation === 'horizontal' ? 'vertical' : 'horizontal') ? 0 : 1;
    const bPreferred = b.orientation === (state.placements.at(-1)?.orientation === 'horizontal' ? 'vertical' : 'horizontal') ? 0 : 1;
    return aPreferred - bPreferred || a.start.row - b.start.row || a.start.column - b.start.column;
  });
}

function search(equations: Equation[], index: number, state: WorkingState): WorkingState | undefined {
  if (index === equations.length) return state;
  const equation = equations[index] as Equation;
  for (const candidate of candidatePlacements(state, equation)) {
    if (!canPlace(state, equation, candidate.orientation, candidate.start, candidate.rowStep, candidate.columnStep)) continue;
    const result = search(equations, index + 1, place(state, equation, candidate.orientation, candidate.start, candidate.rowStep, candidate.columnStep));
    if (result) return result;
  }
  return undefined;
}

function normalize(state: WorkingState): CompiledBoard {
  const cells = [...state.cells.values()];
  const minRow = Math.min(...cells.map((cell) => cell.row));
  const minColumn = Math.min(...cells.map((cell) => cell.column));
  const shift = (coordinate: BoardCoordinate): BoardCoordinate => ({
    row: coordinate.row - minRow,
    column: coordinate.column - minColumn,
  });

  const normalizedCells = cells.map((cell) => {
    const coordinate = shift(cell);
    return { ...cell, ...coordinate, id: keyOf(coordinate.row, coordinate.column), equationIds: [...cell.equationIds].sort() };
  }).sort((a, b) => a.row - b.row || a.column - b.column);

  const cellIdByOriginalCoordinate = new Map<string, string>();
  for (const cell of cells) {
    const coordinate = shift(cell);
    cellIdByOriginalCoordinate.set(keyOf(cell.row, cell.column), keyOf(coordinate.row, coordinate.column));
  }

  const equationPlacements: BoardEquationPlacement[] = state.placements.map((placement) => ({
    equationId: placement.equationId,
    orientation: placement.orientation,
    start: shift(placement.start),
    cellIds: placement.coordinates.map((coordinate) => cellIdByOriginalCoordinate.get(keyOf(coordinate.row, coordinate.column)) as string),
  }));

  const variableCoordinates = Object.fromEntries(
    [...state.variableCoordinates].map(([id, coordinate]) => [id, shift(coordinate)]),
  );

  return {
    rows: Math.max(...normalizedCells.map((cell) => cell.row)) + 1,
    columns: Math.max(...normalizedCells.map((cell) => cell.column)) + 1,
    cells: normalizedCells,
    equationPlacements,
    variableCoordinates,
    intersectionCount: normalizedCells.filter((cell) => cell.equationIds.length > 1).length,
  };
}

export function compileBoard(puzzle: Puzzle): BoardCompilationResult {
  if (puzzle.equations.length === 0) return { success: false, reason: 'Puzzle has no equations.' };

  const initial: WorkingState = {
    cells: new Map(),
    placements: [],
    variableCoordinates: new Map(),
  };
  const compiled = search(puzzle.equations, 0, initial);
  if (!compiled) {
    return { success: false, reason: 'Equations cannot be placed as one connected CrossMath board.' };
  }
  return { success: true, board: normalize(compiled) };
}
