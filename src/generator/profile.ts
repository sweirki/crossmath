import type { DifficultyBand, Operator } from '../engine';

export interface DifficultyProfile {
  variableCount: number;
  operations: readonly Operator[];
  valueMin: number;
  valueMax: number;
  minimumQuality: number;
  targetScore: readonly [number, number];
}

export const DIFFICULTY_PROFILES: Record<DifficultyBand, DifficultyProfile> = {
  beginner: { variableCount: 5, operations: ['+', '-'], valueMin: 1, valueMax: 12, minimumQuality: 58, targetScore: [1, 2.49] },
  easy: { variableCount: 7, operations: ['+', '-', '*'], valueMin: 1, valueMax: 18, minimumQuality: 62, targetScore: [2.5, 3.99] },
  medium: { variableCount: 10, operations: ['+', '-', '*', '/'], valueMin: 2, valueMax: 24, minimumQuality: 66, targetScore: [4, 5.49] },
  hard: { variableCount: 14, operations: ['+', '-', '*', '/'], valueMin: 2, valueMax: 36, minimumQuality: 70, targetScore: [5.5, 6.99] },
  expert: { variableCount: 18, operations: ['+', '-', '*', '/'], valueMin: 3, valueMax: 48, minimumQuality: 74, targetScore: [7, 8.49] },
  master: { variableCount: 22, operations: ['+', '-', '*', '/'], valueMin: 4, valueMax: 60, minimumQuality: 78, targetScore: [8.5, 10] },
};
