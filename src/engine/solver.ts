import { equationVariableIds, isEquationSatisfied } from './evaluator';
import { countsOf, decrement, expandedValues, increment, type NumberCounts } from './multiset';
import { DEFAULT_RULES } from './rules';
import type { ArithmeticRules, Assignment, Equation, ExplanationStep, Puzzle, SolveResult } from './types';

interface SolverOptions { maxSolutions?: number; rules?: ArithmeticRules; }

function completedEquationValid(equation: Equation, assignment: Assignment, rules: ArithmeticRules): boolean | null {
  const unresolved = equationVariableIds(equation).some((id) => assignment[id] === undefined);
  return unresolved ? null : isEquationSatisfied(equation, assignment, rules);
}

function equationCanStillWork(
  equation: Equation,
  assignment: Assignment,
  remaining: NumberCounts,
  rules: ArithmeticRules,
  limit = 5000,
): boolean {
  const ids = [...new Set(equationVariableIds(equation).filter((id) => assignment[id] === undefined))];
  if (ids.length === 0) return isEquationSatisfied(equation, assignment, rules);
  let attempts = 0;
  const local = new Map(remaining);
  const search = (index: number): boolean => {
    if (++attempts > limit) return true; // Preserve correctness; stop only pruning.
    if (index === ids.length) return isEquationSatisfied(equation, assignment, rules);
    for (const value of [...local.keys()]) {
      if (!decrement(local, value)) continue;
      assignment[ids[index]] = value;
      if (search(index + 1)) { delete assignment[ids[index]]; increment(local, value); return true; }
      delete assignment[ids[index]];
      increment(local, value);
    }
    return false;
  };
  return search(0);
}

function affectedEquations(puzzle: Puzzle, variableId: string): Equation[] {
  return puzzle.equations.filter((equation) => equationVariableIds(equation).includes(variableId));
}

function candidateValues(
  puzzle: Puzzle,
  variableId: string,
  assignment: Assignment,
  remaining: NumberCounts,
  rules: ArithmeticRules,
): number[] {
  const equations = affectedEquations(puzzle, variableId);
  const candidates: number[] = [];
  for (const value of [...remaining.keys()].sort((a, b) => a - b)) {
    if (!decrement(remaining, value)) continue;
    assignment[variableId] = value;
    const feasible = equations.every((equation) => equationCanStillWork(equation, assignment, remaining, rules));
    delete assignment[variableId];
    increment(remaining, value);
    if (feasible) candidates.push(value);
  }
  return candidates;
}

export function solvePuzzle(puzzle: Puzzle, options: SolverOptions = {}): SolveResult {
  const started = Date.now();
  const rules = options.rules ?? DEFAULT_RULES;
  const maxSolutions = options.maxSolutions ?? 2;
  const assignment: Assignment = {};
  const remaining = countsOf(puzzle.inventory);
  const variableIds = puzzle.variables.map((variable) => variable.id);
  const solutions: Assignment[] = [];
  const explanation: ExplanationStep[] = [];
  let visitedNodes = 0;
  let backtracks = 0;
  let maxDepth = 0;
  let forcedMoves = 0;
  let branchMoves = 0;

  const search = (depth: number): void => {
    if (solutions.length >= maxSolutions) return;
    visitedNodes += 1;
    maxDepth = Math.max(maxDepth, depth);
    if (depth === variableIds.length) {
      if (puzzle.equations.every((equation) => isEquationSatisfied(equation, assignment, rules))) {
        solutions.push({ ...assignment });
      }
      return;
    }

    let selectedId: string | undefined;
    let selectedCandidates: number[] = [];
    for (const id of variableIds) {
      if (assignment[id] !== undefined) continue;
      const candidates = candidateValues(puzzle, id, assignment, remaining, rules);
      if (!selectedId || candidates.length < selectedCandidates.length) {
        selectedId = id;
        selectedCandidates = candidates;
      }
      if (candidates.length <= 1) break;
    }
    if (!selectedId || selectedCandidates.length === 0) { backtracks += 1; return; }

    if (selectedCandidates.length === 1) forcedMoves += 1; else branchMoves += 1;
    for (const value of selectedCandidates) {
      decrement(remaining, value);
      assignment[selectedId] = value;
      const equations = affectedEquations(puzzle, selectedId);
      const valid = equations.every((equation) => {
        const completed = completedEquationValid(equation, assignment, rules);
        return completed === null ? equationCanStillWork(equation, assignment, remaining, rules) : completed;
      });
      if (valid) {
        if (solutions.length === 0) {
          explanation.push({
            index: explanation.length + 1,
            variableId: selectedId,
            value,
            reason: selectedCandidates.length === 1 ? 'forced-by-constraints' : 'branch-choice',
            candidateValues: [...selectedCandidates],
            affectedEquationIds: equations.map((equation) => equation.id),
          });
        }
        search(depth + 1);
      }
      delete assignment[selectedId];
      increment(remaining, value);
      if (solutions.length >= maxSolutions) return;
    }
  };

  search(0);
  return {
    solutionCount: solutions.length,
    solutions,
    explanation: solutions.length > 0 ? explanation.slice(0, variableIds.length) : [],
    truncated: solutions.length >= maxSolutions,
    stats: {
      visitedNodes,
      backtracks,
      maxDepth,
      forcedMoves,
      branchMoves,
      elapsedMs: Number((Date.now() - started).toFixed(3)),
    },
  };
}

export function getAvailableInventoryValues(puzzle: Puzzle): number[] {
  return expandedValues(countsOf(puzzle.inventory));
}
