import { evaluateExpression, solvePuzzle, type Assignment, type EquationToken } from '../engine';
import type { GeneratedPuzzle } from '../generator';
import type { EquationState, GameAction, GameSnapshot, GameState, HintResult, InventoryTile } from './types';

function makeTiles(values: number[]): InventoryTile[] {
  return values.map((value, index) => ({ id: `tile-${index}`, value }));
}

export function createGameState(puzzle: GeneratedPuzzle, now = Date.now()): GameState {
  return {
    puzzle,
    tiles: makeTiles(puzzle.inventory),
    placements: {},
    history: [],
    startedAt: now,
    elapsedSeconds: 0,
    mistakes: 0,
    hintsUsed: 0,
    completed: false,
  };
}

export function tileForVariable(state: GameState, variableId: string): InventoryTile | undefined {
  const tileId = state.placements[variableId];
  return tileId ? state.tiles.find((tile) => tile.id === tileId) : undefined;
}

export function variableForTile(state: GameState, tileId: string): string | undefined {
  return Object.keys(state.placements).find((variableId) => state.placements[variableId] === tileId);
}

export function buildAssignment(state: GameState): Assignment {
  const assignment: Assignment = {};
  for (const variable of state.puzzle.variables) {
    const tile = tileForVariable(state, variable.id);
    if (tile) assignment[variable.id] = tile.value;
  }
  return assignment;
}

function equationVariableIds(tokens: EquationToken[]): string[] {
  return tokens.filter((token): token is Extract<EquationToken, { kind: 'variable' }> => token.kind === 'variable').map((token) => token.id);
}

export function getGameSnapshot(state: GameState): GameSnapshot {
  const assignment = buildAssignment(state);
  const equationStates: Record<string, EquationState> = {};
  for (const equation of state.puzzle.equations) {
    const ids = [...new Set([...equationVariableIds(equation.left), ...equationVariableIds(equation.right)])];
    if (!ids.every((id) => assignment[id] !== undefined)) {
      equationStates[equation.id] = 'incomplete';
      continue;
    }
    try {
      equationStates[equation.id] = evaluateExpression(equation.left, assignment) === evaluateExpression(equation.right, assignment)
        ? 'correct'
        : 'incorrect';
    } catch {
      equationStates[equation.id] = 'incorrect';
    }
  }
  return {
    assignment,
    equationStates,
    filledCount: Object.keys(assignment).length,
    totalCount: state.puzzle.variables.length,
  };
}

function finalize(state: GameState): GameState {
  const snapshot = getGameSnapshot(state);
  const completed = snapshot.filledCount === snapshot.totalCount && Object.values(snapshot.equationStates).every((value) => value === 'correct');
  return { ...state, completed };
}

function placeTile(state: GameState, variableId: string, tileId: string, recordHistory = true): GameState {
  const currentTileId = state.placements[variableId];
  const previousVariable = variableForTile(state, tileId);
  const placements = { ...state.placements };
  if (previousVariable) placements[previousVariable] = undefined;
  placements[variableId] = tileId;
  if (currentTileId && previousVariable) placements[previousVariable] = currentTileId;

  const next = {
    ...state,
    placements,
    selectedTileId: undefined,
    history: recordHistory ? [...state.history, { variableId, previousTileId: currentTileId, nextTileId: tileId }] : state.history,
  };
  return finalize(next);
}

export function getHint(state: GameState): HintResult | undefined {
  const result = solvePuzzle(state.puzzle, { maxSolutions: 1 });
  const solution = result.solutions[0];
  if (!solution) return undefined;
  const open = state.puzzle.variables.find((variable) => buildAssignment(state)[variable.id] === undefined);
  if (!open) return undefined;
  return {
    variableId: open.id,
    value: solution[open.id] as number,
    explanation: `Place ${solution[open.id]} in ${open.id}. This value is forced by the connected equations.`,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (state.completed && action.type !== 'RESET') return state;
  switch (action.type) {
    case 'SELECT_TILE':
      return { ...state, selectedTileId: state.selectedTileId === action.tileId ? undefined : action.tileId };
    case 'PLACE_SELECTED':
      return state.selectedTileId ? placeTile(state, action.variableId, state.selectedTileId) : state;
    case 'REMOVE': {
      const previousTileId = state.placements[action.variableId];
      if (!previousTileId) return state;
      return finalize({
        ...state,
        placements: { ...state.placements, [action.variableId]: undefined },
        history: [...state.history, { variableId: action.variableId, previousTileId }],
      });
    }
    case 'UNDO': {
      const move = state.history.at(-1);
      if (!move) return state;
      return finalize({
        ...state,
        placements: { ...state.placements, [move.variableId]: move.previousTileId },
        history: state.history.slice(0, -1),
        selectedTileId: undefined,
      });
    }
    case 'RESET':
      return createGameState(state.puzzle, action.type === 'RESET' ? Date.now() : state.startedAt);
    case 'TICK':
      return { ...state, elapsedSeconds: Math.max(0, Math.floor((action.now - state.startedAt) / 1000)) };
    case 'HINT': {
      const hint = getHint(state);
      if (!hint) return state;
      const tile = state.tiles.find((candidate) => candidate.value === hint.value && !variableForTile(state, candidate.id));
      if (!tile) return state;
      return { ...placeTile(state, hint.variableId, tile.id), hintsUsed: state.hintsUsed + 1 };
    }
  }
}

export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}
