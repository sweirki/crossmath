export type Operator = '+' | '-' | '*' | '/';
export type DifficultyBand = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type EquationToken =
  | { kind: 'value'; value: number }
  | { kind: 'variable'; id: string }
  | { kind: 'operator'; operator: Operator };

export interface Equation {
  id: string;
  left: EquationToken[];
  right: EquationToken[];
}

export interface PuzzleVariable {
  id: string;
  row?: number;
  column?: number;
  answer?: number;
}

export interface PuzzleMetadata {
  title?: string;
  seed?: string;
  declaredDifficulty?: DifficultyBand;
  version?: number;
}

export interface Puzzle {
  id: string;
  metadata?: PuzzleMetadata;
  variables: PuzzleVariable[];
  equations: Equation[];
  inventory: number[];
}

export type Assignment = Record<string, number>;

export interface ArithmeticRules {
  minimumValue: number;
  maximumValue: number;
  allowZero: boolean;
  allowNegativeResults: boolean;
  exactDivisionOnly: boolean;
  evaluationOrder: 'left-to-right';
}

export interface ValidationIssue {
  code: string;
  message: string;
  path?: string;
}

export interface SolverStats {
  visitedNodes: number;
  backtracks: number;
  maxDepth: number;
  forcedMoves: number;
  branchMoves: number;
  elapsedMs: number;
}

export interface ExplanationStep {
  index: number;
  variableId: string;
  value: number;
  reason: 'forced-by-constraints' | 'branch-choice';
  candidateValues: number[];
  affectedEquationIds: string[];
}

export interface SolveResult {
  solutionCount: number;
  solutions: Assignment[];
  stats: SolverStats;
  explanation: ExplanationStep[];
  truncated: boolean;
}

export interface DifficultyReport {
  score: number;
  band: DifficultyBand;
  estimatedSeconds: number;
  factors: {
    variableCount: number;
    equationCount: number;
    intersectionCount: number;
    branchRatio: number;
    backtrackDensity: number;
    dependencyDepth: number;
  };
}

export interface PuzzleValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  solve?: SolveResult;
  difficulty?: DifficultyReport;
}
