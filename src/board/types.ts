import type { Operator } from '../engine';

export type BoardOrientation = 'horizontal' | 'vertical';
export type BoardCellKind = 'variable' | 'value' | 'operator' | 'equals';

export interface BoardCoordinate {
  row: number;
  column: number;
}

export interface BoardCell extends BoardCoordinate {
  id: string;
  kind: BoardCellKind;
  equationIds: string[];
  variableId?: string;
  value?: number;
  operator?: Operator;
}

export interface BoardEquationPlacement {
  equationId: string;
  orientation: BoardOrientation;
  start: BoardCoordinate;
  cellIds: string[];
}

export interface CompiledBoard {
  rows: number;
  columns: number;
  cells: BoardCell[];
  equationPlacements: BoardEquationPlacement[];
  variableCoordinates: Record<string, BoardCoordinate>;
  intersectionCount: number;
}

export interface BoardCompilationSuccess {
  success: true;
  board: CompiledBoard;
}

export interface BoardCompilationFailure {
  success: false;
  reason: string;
}

export type BoardCompilationResult = BoardCompilationSuccess | BoardCompilationFailure;

export interface BoardValidationIssue {
  code: string;
  message: string;
}

export interface BoardValidationResult {
  valid: boolean;
  issues: BoardValidationIssue[];
}
