import type { ArithmeticRules, Assignment, Equation, EquationToken, Operator } from './types';
import { DEFAULT_RULES } from './rules';

export class EvaluationError extends Error {}

function applyOperator(left: number, operator: Operator, right: number, rules: ArithmeticRules): number {
  let result: number;
  switch (operator) {
    case '+': result = left + right; break;
    case '-': result = left - right; break;
    case '*': result = left * right; break;
    case '/':
      if (right === 0) throw new EvaluationError('Division by zero');
      if (rules.exactDivisionOnly && left % right !== 0) {
        throw new EvaluationError(`Non-exact division: ${left}/${right}`);
      }
      result = left / right;
      break;
  }
  if (!Number.isInteger(result)) throw new EvaluationError('Non-integer result');
  if (!rules.allowNegativeResults && result < 0) throw new EvaluationError('Negative intermediate result');
  if (!rules.allowZero && result === 0) throw new EvaluationError('Zero intermediate result');
  return result;
}

function resolveValue(token: EquationToken, assignment: Assignment): number {
  if (token.kind === 'value') return token.value;
  if (token.kind === 'variable') {
    const value = assignment[token.id];
    if (value === undefined) throw new EvaluationError(`Variable ${token.id} is unresolved`);
    return value;
  }
  throw new EvaluationError('Expected a value token');
}

export function evaluateExpression(
  tokens: EquationToken[],
  assignment: Assignment,
  rules: ArithmeticRules = DEFAULT_RULES,
): number {
  if (tokens.length === 0 || tokens.length % 2 === 0) {
    throw new EvaluationError('Expression must alternate value/operator/value');
  }
  let result = resolveValue(tokens[0], assignment);
  for (let index = 1; index < tokens.length; index += 2) {
    const operatorToken = tokens[index];
    const valueToken = tokens[index + 1];
    if (operatorToken.kind !== 'operator' || !valueToken || valueToken.kind === 'operator') {
      throw new EvaluationError('Malformed expression');
    }
    result = applyOperator(result, operatorToken.operator, resolveValue(valueToken, assignment), rules);
  }
  return result;
}

export function isEquationSatisfied(
  equation: Equation,
  assignment: Assignment,
  rules: ArithmeticRules = DEFAULT_RULES,
): boolean {
  try {
    return evaluateExpression(equation.left, assignment, rules) === evaluateExpression(equation.right, assignment, rules);
  } catch {
    return false;
  }
}

export function equationVariableIds(equation: Equation): string[] {
  return [...equation.left, ...equation.right]
    .filter((token): token is Extract<EquationToken, { kind: 'variable' }> => token.kind === 'variable')
    .map((token) => token.id);
}
