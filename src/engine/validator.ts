import { equationVariableIds, evaluateExpression } from './evaluator';
import { sameMultiset } from './multiset';
import { DEFAULT_RULES } from './rules';
import { solvePuzzle } from './solver';
import { analyzeDifficulty } from './difficulty';
import type { ArithmeticRules, EquationToken, Puzzle, PuzzleValidationResult, ValidationIssue } from './types';

function validateExpression(tokens: EquationToken[], path: string, issues: ValidationIssue[]): void {
  if (tokens.length === 0 || tokens.length % 2 === 0) {
    issues.push({ code: 'MALFORMED_EXPRESSION', message: 'Expression must contain an odd number of tokens.', path });
    return;
  }
  tokens.forEach((token, index) => {
    const shouldBeOperator = index % 2 === 1;
    if (shouldBeOperator !== (token.kind === 'operator')) {
      issues.push({ code: 'MALFORMED_EXPRESSION', message: 'Tokens must alternate values and operators.', path: `${path}[${index}]` });
    }
  });
}

export function validatePuzzle(puzzle: Puzzle, rules: ArithmeticRules = DEFAULT_RULES): PuzzleValidationResult {
  const issues: ValidationIssue[] = [];
  if (!puzzle.id?.trim()) issues.push({ code: 'MISSING_ID', message: 'Puzzle id is required.', path: 'id' });
  const variableIds = puzzle.variables.map((variable) => variable.id);
  const uniqueVariableIds = new Set(variableIds);
  if (uniqueVariableIds.size !== variableIds.length) issues.push({ code: 'DUPLICATE_VARIABLE_ID', message: 'Variable ids must be unique.' });
  if (puzzle.inventory.length !== puzzle.variables.length) {
    issues.push({ code: 'INVENTORY_SIZE', message: 'Inventory length must equal the number of variables.', path: 'inventory' });
  }
  puzzle.inventory.forEach((value, index) => {
    if (!Number.isInteger(value) || value < rules.minimumValue || value > rules.maximumValue) {
      issues.push({ code: 'ILLEGAL_INVENTORY_VALUE', message: `Inventory value ${value} is outside the allowed integer range.`, path: `inventory[${index}]` });
    }
  });

  const equationIds = new Set<string>();
  const used = new Set<string>();
  puzzle.equations.forEach((equation, index) => {
    if (!equation.id || equationIds.has(equation.id)) issues.push({ code: 'DUPLICATE_EQUATION_ID', message: 'Equation ids must be non-empty and unique.', path: `equations[${index}].id` });
    equationIds.add(equation.id);
    validateExpression(equation.left, `equations[${index}].left`, issues);
    validateExpression(equation.right, `equations[${index}].right`, issues);
    for (const id of equationVariableIds(equation)) {
      used.add(id);
      if (!uniqueVariableIds.has(id)) issues.push({ code: 'UNKNOWN_VARIABLE', message: `Equation references unknown variable ${id}.`, path: `equations[${index}]` });
    }
  });
  for (const id of variableIds) if (!used.has(id)) issues.push({ code: 'UNUSED_VARIABLE', message: `Variable ${id} is not used by any equation.` });

  const answered = puzzle.variables.every((variable) => variable.answer !== undefined);
  if (answered) {
    const answers = puzzle.variables.map((variable) => variable.answer as number);
    if (!sameMultiset(answers, puzzle.inventory)) issues.push({ code: 'ANSWER_INVENTORY_MISMATCH', message: 'Declared answers do not match the inventory multiset.' });
    const assignment = Object.fromEntries(puzzle.variables.map((variable) => [variable.id, variable.answer as number]));
    puzzle.equations.forEach((equation, index) => {
      try {
        if (evaluateExpression(equation.left, assignment, rules) !== evaluateExpression(equation.right, assignment, rules)) {
          issues.push({ code: 'DECLARED_ANSWER_INVALID', message: `Declared answers do not satisfy equation ${equation.id}.`, path: `equations[${index}]` });
        }
      } catch (error) {
        issues.push({ code: 'DECLARED_ANSWER_ILLEGAL', message: error instanceof Error ? error.message : 'Illegal declared answer.', path: `equations[${index}]` });
      }
    });
  }

  if (issues.length > 0) return { valid: false, issues };
  const solve = solvePuzzle(puzzle, { maxSolutions: 2, rules });
  if (solve.solutionCount === 0) issues.push({ code: 'NO_SOLUTION', message: 'Puzzle has no solution.' });
  if (solve.solutionCount > 1 || solve.truncated) issues.push({ code: 'MULTIPLE_SOLUTIONS', message: 'Puzzle does not have a unique solution.' });
  const difficulty = solve.solutionCount === 1 ? analyzeDifficulty(puzzle, solve) : undefined;
  return { valid: issues.length === 0, issues, solve, difficulty };
}
