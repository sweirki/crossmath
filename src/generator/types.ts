import type { DifficultyBand, Equation, Puzzle } from '../engine';

export type Orientation = 'horizontal' | 'vertical';

export interface SeededLayoutEquation {
  equationId: string;
  orientation: Orientation;
  startRow: number;
  startColumn: number;
  tokenCount: number;
}

export interface PuzzleDna {
  seed: string;
  fingerprint: string;
  difficultyScore: number;
  difficultyBand: DifficultyBand;
  qualityScore: number;
  estimatedSeconds: number;
  variableCount: number;
  equationCount: number;
  intersectionCount: number;
  operationDiversity: number;
  longestDependencyChain: number;
}

export interface GeneratedPuzzle extends Puzzle {
  generation: {
    schemaVersion: 1;
    seed: string;
    layout: SeededLayoutEquation[];
    dna: PuzzleDna;
  };
}

export interface GeneratorOptions {
  seed: string;
  difficulty: DifficultyBand;
  minimumQuality?: number;
  maximumAttempts?: number;
}

export interface BatchGeneratorOptions {
  seed: string;
  difficulty: DifficultyBand;
  count: number;
  minimumQuality?: number;
  maximumAttemptsPerPuzzle?: number;
}

export interface CandidateMetrics {
  difficultyScore: number;
  difficultyBand: DifficultyBand;
  qualityScore: number;
  intersectionCount: number;
  operationDiversity: number;
  longestDependencyChain: number;
  estimatedSeconds: number;
}

export interface GenerationResult {
  accepted: boolean;
  puzzle?: GeneratedPuzzle;
  reason?: string;
  attempts: number;
}

export interface BatchGenerationResult {
  puzzles: GeneratedPuzzle[];
  attempts: number;
  rejected: Record<string, number>;
}

export interface EquationBlueprint {
  equation: Equation;
  answerByVariable: Record<string, number>;
}
