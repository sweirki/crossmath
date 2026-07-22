import type { Assignment, Equation } from '../engine';
import type { GeneratedPuzzle } from '../generator';

export interface InventoryTile {
  id: string;
  value: number;
}

export interface MoveRecord {
  variableId: string;
  previousTileId?: string;
  nextTileId?: string;
}

export interface GameState {
  puzzle: GeneratedPuzzle;
  tiles: InventoryTile[];
  placements: Record<string, string | undefined>;
  selectedTileId?: string;
  history: MoveRecord[];
  startedAt: number;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  completed: boolean;
}

export type EquationState = 'incomplete' | 'correct' | 'incorrect';

export interface GameSnapshot {
  assignment: Assignment;
  equationStates: Record<string, EquationState>;
  filledCount: number;
  totalCount: number;
}

export type GameAction =
  | { type: 'SELECT_TILE'; tileId: string }
  | { type: 'PLACE_SELECTED'; variableId: string }
  | { type: 'REMOVE'; variableId: string }
  | { type: 'UNDO' }
  | { type: 'RESET' }
  | { type: 'TICK'; now: number }
  | { type: 'HINT' };

export interface HintResult {
  variableId: string;
  value: number;
  explanation: string;
}

export interface EquationViewModel {
  equation: Equation;
  state: EquationState;
}
