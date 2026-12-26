export type AngleUnit = 'DEG' | 'RAD' | 'GRAD';

export type CalcMode =
  | 'CALC'
  | 'COMPLEX'
  | 'BASE_N'
  | 'MATRIX'
  | 'VECTOR'
  | 'STAT'
  | 'DIST'
  | 'EQUATION'
  | 'TABLE'
  | 'RATIO'
  | 'INEQUALITY'
  | 'FINANCE'
  | 'NUMBER';

export type NumberFormat = 'NORM' | 'FIX' | 'SCI' | 'ENG';

export type ResultView = 'DEC' | 'FRAC' | 'MIXED' | 'DMS' | 'ENG' | 'POLAR' | 'RECT' | 'FACT';

export interface Complex {
  re: number;
  im: number;
}

export interface MemoryMap {
  A: number;
  B: number;
  C: number;
  D: number;
  E: number;
  F: number;
  x: number;
  y: number;
  M: number;
  Ans: number;
  PreAns: number;
  AnsComplex?: Complex;
}

export interface HistoryItem {
  id: string;
  expression: string;
  resultText: string;
  resultValue: number | null;
  resultComplex?: Complex;
  mode: CalcMode;
  angleUnit: AngleUnit;
  timestamp: number;
  pinned?: boolean;
}

export interface CalcSettings {
  angleUnit: AngleUnit;
  numberFormat: NumberFormat;
  digits: number; // FIX 0-9, SCI 1-10
  normMode: 1 | 2;
  theme: 'light' | 'dark';
  haptics: boolean;
  sound: boolean;
  complexPolar: boolean;
  showLivePreview: boolean;
}

export interface EvalResult {
  ok: boolean;
  value?: number;
  complex?: Complex;
  isComplex?: boolean;
  formatted: string;
  exact?: string;
  mixed?: string;
  dms?: string;
  eng?: string;
  fact?: string;
  polar?: string;
  rect?: string;
  error?: string;
}

export type InspectorTab = 'history' | 'graph' | 'constants' | 'units' | 'memory' | 'install';

export const DEFAULT_MEMORY: MemoryMap = {
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  E: 0,
  F: 0,
  x: 0,
  y: 0,
  M: 0,
  Ans: 0,
  PreAns: 0,
};

export const DEFAULT_SETTINGS: CalcSettings = {
  angleUnit: 'DEG',
  numberFormat: 'NORM',
  digits: 4,
  normMode: 1,
  theme: 'dark',
  haptics: true,
  sound: false,
  complexPolar: false,
  showLivePreview: true,
};

export const MODE_META: Record<CalcMode, { label: string; shortLabel: string; description: string }> = {
  CALC: { label: 'Calculate', shortLabel: 'Calc', description: 'General & scientific arithmetic, calculus, fractions' },
  COMPLEX: { label: 'Complex', shortLabel: 'Cmplx', description: 'Rectangular a+bi, polar r∠θ, conjugate & arg' },
  BASE_N: { label: 'Base-N', shortLabel: 'Base-N', description: 'DEC, HEX, BIN, OCT & 32-bit bitwise logic' },
  MATRIX: { label: 'Matrix', shortLabel: 'Matrix', description: 'Up to 4×4 arithmetic, det, inverse, transpose' },
  VECTOR: { label: 'Vector', shortLabel: 'Vector', description: '2D & 3D dot, cross, magnitude & angles' },
  STAT: { label: 'Statistics', shortLabel: 'Stats', description: '1-Var summary & 2-Var curve regression' },
  DIST: { label: 'Distribution', shortLabel: 'Dist', description: 'Normal, Binomial & Poisson probabilities' },
  EQUATION: { label: 'Equation', shortLabel: 'Eqn', description: 'Simultaneous linear & polynomial root solver' },
  TABLE: { label: 'Table & Graph', shortLabel: 'Graph', description: 'Function tables f(x), g(x) with interactive plot' },
  RATIO: { label: 'Ratio', shortLabel: 'Ratio', description: 'Proportional solver A:B = X:D and A:B = C:X' },
  INEQUALITY: { label: 'Inequality', shortLabel: 'Ineq', description: 'Quadratic & cubic interval solver' },
  FINANCE: { label: 'Finance', shortLabel: 'TVM', description: 'Loans, compound interest, ROI, tip & margin' },
  NUMBER: { label: 'Number Theory', shortLabel: 'Num', description: 'Primes, divisors, totient, GCD/LCM, Fibonacci' },
};
