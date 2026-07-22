import type { Equation, EquationToken, Operator } from '../engine';
import { SeededRandom } from './rng';

const value = (number: number): EquationToken => ({ kind: 'value', value: number });
const variable = (id: string): EquationToken => ({ kind: 'variable', id });
const operator = (symbol: Operator): EquationToken => ({ kind: 'operator', operator: symbol });

function singleVariableEquation(id: string, answer: number, rng: SeededRandom): Equation {
  const constant = rng.integer(1, Math.max(2, Math.min(12, 99 - answer)));
  return {
    id: 'e0',
    left: [variable(id), operator('+'), value(constant)],
    right: [value(answer + constant)],
  };
}

function createLinkedEquation(
  id: string,
  previousId: string,
  previousAnswer: number,
  currentId: string,
  currentAnswer: number,
  allowed: readonly Operator[],
  rng: SeededRandom,
): Equation {
  const possible: Array<() => Equation> = [];

  if (allowed.includes('+') && previousAnswer + currentAnswer <= 99) {
    possible.push(() => ({
      id,
      left: [variable(previousId), operator('+'), variable(currentId)],
      right: [value(previousAnswer + currentAnswer)],
    }));
  }

  if (allowed.includes('-')) {
    if (previousAnswer > currentAnswer) {
      possible.push(() => ({
        id,
        left: [variable(previousId), operator('-'), variable(currentId)],
        right: [value(previousAnswer - currentAnswer)],
      }));
    } else if (currentAnswer > previousAnswer) {
      possible.push(() => ({
        id,
        left: [variable(currentId), operator('-'), variable(previousId)],
        right: [value(currentAnswer - previousAnswer)],
      }));
    }
  }

  if (allowed.includes('*') && previousAnswer * currentAnswer <= 99) {
    possible.push(() => ({
      id,
      left: [variable(previousId), operator('*'), variable(currentId)],
      right: [value(previousAnswer * currentAnswer)],
    }));
  }

  if (allowed.includes('/') && currentAnswer !== 0 && previousAnswer % currentAnswer === 0) {
    possible.push(() => ({
      id,
      left: [variable(previousId), operator('/'), variable(currentId)],
      right: [value(previousAnswer / currentAnswer)],
    }));
  }

  if (allowed.includes('/') && previousAnswer !== 0 && currentAnswer % previousAnswer === 0) {
    possible.push(() => ({
      id,
      left: [variable(currentId), operator('/'), variable(previousId)],
      right: [value(currentAnswer / previousAnswer)],
    }));
  }

  if (possible.length === 0) {
    return {
      id,
      left: [variable(previousId), operator('+'), variable(currentId)],
      right: [value(previousAnswer + currentAnswer)],
    };
  }

  return rng.pick(possible)();
}

export function buildEquationChain(
  answers: number[],
  operations: readonly Operator[],
  rng: SeededRandom,
): Equation[] {
  const equations: Equation[] = [singleVariableEquation('v0', answers[0] as number, rng)];
  for (let index = 1; index < answers.length; index += 1) {
    equations.push(createLinkedEquation(
      `e${index}`,
      `v${index - 1}`,
      answers[index - 1] as number,
      `v${index}`,
      answers[index] as number,
      operations,
      rng,
    ));
  }
  return equations;
}
