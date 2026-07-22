import type { ArithmeticRules } from './types';

export const DEFAULT_RULES: ArithmeticRules = Object.freeze({
  minimumValue: 1,
  maximumValue: 99,
  allowZero: false,
  allowNegativeResults: false,
  exactDivisionOnly: true,
  evaluationOrder: 'left-to-right',
});
