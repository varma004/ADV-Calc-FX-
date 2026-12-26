import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Delete } from 'lucide-react';

export interface KeyAction {
  kind: 'insert' | 'eval' | 'ac' | 'del' | 'shift' | 'alpha' | 'sto' | 'rcl' | 'sd' | 'eng' | 'left' | 'right' | 'up' | 'down' | 'mplus' | 'mminus' | 'fact' | 'ans' | 'angle' | 'menu' | 'optn' | 'mem';
  value?: string;
}

interface CalcKeySpec {
  id: string;
  label: React.ReactNode;
  action: KeyAction;
  shiftLabel?: string;
  shiftAction?: KeyAction;
  alphaLabel?: string;
  alphaAction?: KeyAction;
  variant?: 'num' | 'op' | 'fn' | 'ctrl' | 'clear' | 'eq' | 'shift' | 'alpha';
  ariaLabel?: string;
}

type BankId = 'core' | 'trig' | 'calc' | 'num' | 'cmplx' | 'stats' | 'vars';

interface BankKey {
  label: string;
  action: KeyAction;
  title?: string;
}

const FUNCTION_BANKS: Array<{ id: BankId; label: string; keys: BankKey[] }> = [
  {
    id: 'core',
    label: 'Quick',
    keys: [
      { label: 'a/b', action: { kind: 'insert', value: '/' }, title: 'Fraction slash' },
      { label: '°′″', action: { kind: 'insert', value: '°' }, title: 'Degrees / Minutes / Seconds' },
      { label: '(-)', action: { kind: 'insert', value: '−' }, title: 'Negative sign' },
      { label: '%', action: { kind: 'insert', value: '%' }, title: 'Percent (Casio logic: 100+10%)' },
      { label: '|x|', action: { kind: 'insert', value: 'abs(' }, title: 'Absolute value' },
      { label: 'e', action: { kind: 'insert', value: 'e' }, title: "Euler's number" },
      { label: 'i', action: { kind: 'insert', value: 'i' }, title: 'Imaginary unit' },
      { label: 'φ', action: { kind: 'insert', value: 'φ' }, title: 'Golden ratio' },
      { label: '∠', action: { kind: 'insert', value: '∠' }, title: 'Polar angle' },
      { label: ',', action: { kind: 'insert', value: ',' }, title: 'Argument separator' },
      { label: '′', action: { kind: 'insert', value: '′' }, title: 'Arc minutes' },
      { label: '″', action: { kind: 'insert', value: '″' }, title: 'Arc seconds' },
    ],
  },
  {
    id: 'trig',
    label: 'Trig/Hyp',
    keys: [
      { label: 'csc', action: { kind: 'insert', value: 'csc(' } },
      { label: 'sec', action: { kind: 'insert', value: 'sec(' } },
      { label: 'cot', action: { kind: 'insert', value: 'cot(' } },
      { label: 'csc⁻¹', action: { kind: 'insert', value: 'acsc(' } },
      { label: 'sec⁻¹', action: { kind: 'insert', value: 'asec(' } },
      { label: 'cot⁻¹', action: { kind: 'insert', value: 'acot(' } },
      { label: 'sinh', action: { kind: 'insert', value: 'sinh(' } },
      { label: 'cosh', action: { kind: 'insert', value: 'cosh(' } },
      { label: 'tanh', action: { kind: 'insert', value: 'tanh(' } },
      { label: 'sinh⁻¹', action: { kind: 'insert', value: 'asinh(' } },
      { label: 'cosh⁻¹', action: { kind: 'insert', value: 'acosh(' } },
      { label: 'tanh⁻¹', action: { kind: 'insert', value: 'atanh(' } },
      { label: 'csch', action: { kind: 'insert', value: 'csch(' } },
      { label: 'sech', action: { kind: 'insert', value: 'sech(' } },
      { label: 'coth', action: { kind: 'insert', value: 'coth(' } },
      { label: 'sinc', action: { kind: 'insert', value: 'sinc(' } },
      { label: 'atan2', action: { kind: 'insert', value: 'atan2(' } },
      { label: 'hypot', action: { kind: 'insert', value: 'hypot(' } },
    ],
  },
  {
    id: 'calc',
    label: 'Calculus',
    keys: [
      { label: '∫(f,a,b)', action: { kind: 'insert', value: 'int(' }, title: 'Definite integral' },
      { label: 'd/dx', action: { kind: 'insert', value: 'deriv(' }, title: '1st derivative' },
      { label: 'd²/dx²', action: { kind: 'insert', value: 'deriv2(' }, title: '2nd derivative' },
      { label: 'lim', action: { kind: 'insert', value: 'limit(' }, title: 'Numerical limit' },
      { label: 'Σ(f,a,b)', action: { kind: 'insert', value: 'sum(' }, title: 'Summation' },
      { label: 'Π(f,a,b)', action: { kind: 'insert', value: 'prod(' }, title: 'Product' },
      { label: 'solve', action: { kind: 'insert', value: 'solve(' }, title: 'Root finder' },
      { label: 'deg(', action: { kind: 'insert', value: 'deg(' }, title: 'Radians to Degrees' },
      { label: 'rad(', action: { kind: 'insert', value: 'rad(' }, title: 'Degrees to Radians' },
      { label: 'grad(', action: { kind: 'insert', value: 'grad(' }, title: 'Radians to Gradians' },
      { label: 'dms(', action: { kind: 'insert', value: 'dms(' }, title: 'd, m, s to decimal deg' },
    ],
  },
  {
    id: 'num',
    label: 'Number',
    keys: [
      { label: 'n!', action: { kind: 'insert', value: '!' } },
      { label: 'n!!', action: { kind: 'insert', value: '!!' }, title: 'Double factorial' },
      { label: 'GCD', action: { kind: 'insert', value: 'gcd(' } },
      { label: 'LCM', action: { kind: 'insert', value: 'lcm(' } },
      { label: 'Mod', action: { kind: 'insert', value: 'mod(' } },
      { label: 'φ(n)', action: { kind: 'insert', value: 'totient(' }, title: 'Euler totient' },
      { label: 'Prime?', action: { kind: 'insert', value: 'isPrime(' }, title: 'Returns 1 if prime' },
      { label: 'Fib', action: { kind: 'insert', value: 'fib(' }, title: 'Fibonacci number' },
      { label: 'Γ(', action: { kind: 'insert', value: 'gamma(' }, title: 'Gamma function' },
      { label: 'lnΓ', action: { kind: 'insert', value: 'lgamma(' } },
      { label: 'β(a,b)', action: { kind: 'insert', value: 'beta(' }, title: 'Beta function' },
      { label: 'erf(', action: { kind: 'insert', value: 'erf(' } },
      { label: 'erfc(', action: { kind: 'insert', value: 'erfc(' } },
      { label: 'floor', action: { kind: 'insert', value: 'floor(' } },
      { label: 'ceil', action: { kind: 'insert', value: 'ceil(' } },
      { label: 'frac', action: { kind: 'insert', value: 'frac(' } },
      { label: 'round', action: { kind: 'insert', value: 'round(' } },
      { label: 'sign', action: { kind: 'insert', value: 'sign(' } },
      { label: 'clamp', action: { kind: 'insert', value: 'clamp(' } },
    ],
  },
  {
    id: 'cmplx',
    label: 'Complex',
    keys: [
      { label: 'i', action: { kind: 'insert', value: 'i' } },
      { label: '∠', action: { kind: 'insert', value: '∠' } },
      { label: 'Abs', action: { kind: 'insert', value: 'abs(' } },
      { label: 'arg', action: { kind: 'insert', value: 'arg(' } },
      { label: 'Conjg', action: { kind: 'insert', value: 'conjg(' } },
      { label: 'ReP', action: { kind: 'insert', value: 'rep(' } },
      { label: 'ImP', action: { kind: 'insert', value: 'imp(' } },
      { label: 'Pol(', action: { kind: 'insert', value: 'pol(' } },
      { label: 'Rec(', action: { kind: 'insert', value: 'rec(' } },
    ],
  },
  {
    id: 'stats',
    label: 'Stats',
    keys: [
      { label: 'mean', action: { kind: 'insert', value: 'mean(' } },
      { label: 'median', action: { kind: 'insert', value: 'median(' } },
      { label: 'stdev', action: { kind: 'insert', value: 'stdev(' } },
      { label: 'var', action: { kind: 'insert', value: 'var(' } },
      { label: 'total', action: { kind: 'insert', value: 'total(' } },
      { label: 'min', action: { kind: 'insert', value: 'min(' } },
      { label: 'max', action: { kind: 'insert', value: 'max(' } },
      { label: 'nCr', action: { kind: 'insert', value: 'C' } },
      { label: 'nPr', action: { kind: 'insert', value: 'P' } },
      { label: 'Ran#', action: { kind: 'insert', value: 'ran()' } },
      { label: 'RanInt', action: { kind: 'insert', value: 'ranInt(' } },
    ],
  },
  {
    id: 'vars',
    label: 'Vars',
    keys: [
      { label: 'A', action: { kind: 'mem', value: 'A' } },
      { label: 'B', action: { kind: 'mem', value: 'B' } },
      { label: 'C', action: { kind: 'mem', value: 'C' } },
      { label: 'D', action: { kind: 'mem', value: 'D' } },
      { label: 'E', action: { kind: 'mem', value: 'E' } },
      { label: 'F', action: { kind: 'mem', value: 'F' } },
      { label: 'x', action: { kind: 'mem', value: 'x' } },
      { label: 'y', action: { kind: 'mem', value: 'y' } },
      { label: 'M', action: { kind: 'mem', value: 'M' } },
      { label: 'PreAns', action: { kind: 'insert', value: 'PreAns' } },
      { label: 'STO', action: { kind: 'sto' } },
      { label: 'RCL', action: { kind: 'rcl' } },
    ],
  },
];

interface CalcKeypadProps {
  shiftActive: boolean;
  alphaActive: boolean;
  onKey: (action: KeyAction, isShift?: boolean, isAlpha?: boolean) => void;
  onOpenModes: () => void;
  onOpenOptn: () => void;
}

export const CalcKeypad: React.FC<CalcKeypadProps> = ({
  shiftActive,
  alphaActive,
  onKey,
  onOpenModes,
  onOpenOptn,
}) => {
  const [bank, setBank] = useState<BankId>('core');
  const activeBank = FUNCTION_BANKS.find((b) => b.id === bank) ?? FUNCTION_BANKS[0];

  const controlKeys: CalcKeySpec[] = [
    { id: 'shift', label: 'SHIFT', variant: 'shift', action: { kind: 'shift' }, ariaLabel: 'Toggle Shift second functions' },
    { id: 'alpha', label: 'ALPHA', variant: 'alpha', action: { kind: 'alpha' }, ariaLabel: 'Toggle Alpha variables' },
    { id: 'optn', label: 'OPTN', variant: 'ctrl', action: { kind: 'optn' }, ariaLabel: 'Open full function catalog' },
    { id: 'menu', label: 'MODE', variant: 'ctrl', action: { kind: 'menu' }, ariaLabel: 'Switch calculator mode' },
  ];

  const navKeys: CalcKeySpec[] = [
    { id: 'left', label: <ArrowLeft className="w-4 h-4" />, variant: 'ctrl', action: { kind: 'left' }, ariaLabel: 'Move cursor left' },
    { id: 'up', label: <ArrowUp className="w-4 h-4" />, variant: 'ctrl', action: { kind: 'up' }, ariaLabel: 'Previous calculation' },
    { id: 'down', label: <ArrowDown className="w-4 h-4" />, variant: 'ctrl', action: { kind: 'down' }, ariaLabel: 'Next calculation' },
    { id: 'right', label: <ArrowRight className="w-4 h-4" />, variant: 'ctrl', action: { kind: 'right' }, ariaLabel: 'Move cursor right' },
  ];

  const sciKeys: CalcKeySpec[] = [
    { id: 'inv', label: <span>x<sup>−1</sup></span>, action: { kind: 'insert', value: '^(-1)' }, shiftLabel: 'x!', shiftAction: { kind: 'insert', value: '!' }, alphaLabel: 'A', alphaAction: { kind: 'mem', value: 'A' } },
    { id: 'ncr', label: 'nCr', action: { kind: 'insert', value: 'C' }, shiftLabel: 'nPr', shiftAction: { kind: 'insert', value: 'P' }, alphaLabel: 'B', alphaAction: { kind: 'mem', value: 'B' } },
    { id: 'pol', label: 'Pol(', action: { kind: 'insert', value: 'pol(' }, shiftLabel: 'Rec(', shiftAction: { kind: 'insert', value: 'rec(' }, alphaLabel: 'C', alphaAction: { kind: 'mem', value: 'C' } },
    { id: 'intg', label: '∫(', action: { kind: 'insert', value: 'int(' }, shiftLabel: 'd/dx', shiftAction: { kind: 'insert', value: 'deriv(' }, alphaLabel: 'D', alphaAction: { kind: 'mem', value: 'D' } },
    { id: 'sum', label: 'Σ(', action: { kind: 'insert', value: 'sum(' }, shiftLabel: 'Π(', shiftAction: { kind: 'insert', value: 'prod(' }, alphaLabel: 'E', alphaAction: { kind: 'mem', value: 'E' } },
    { id: 'logbase', label: <span>log<sub>a</sub></span>, action: { kind: 'insert', value: 'logBase(' }, shiftLabel: 'log₂', shiftAction: { kind: 'insert', value: 'log2(' }, alphaLabel: 'F', alphaAction: { kind: 'mem', value: 'F' } },

    { id: 'sq', label: <span>x<sup>2</sup></span>, action: { kind: 'insert', value: '^2' }, shiftLabel: 'x³', shiftAction: { kind: 'insert', value: '^3' }, alphaLabel: 'x', alphaAction: { kind: 'mem', value: 'x' } },
    { id: 'sqrt', label: '√(', action: { kind: 'insert', value: 'sqrt(' }, shiftLabel: '∛(', shiftAction: { kind: 'insert', value: 'cbrt(' }, alphaLabel: 'y', alphaAction: { kind: 'mem', value: 'y' } },
    { id: 'pow', label: <span>x<sup>y</sup></span>, action: { kind: 'insert', value: '^' }, shiftLabel: 'ʸ√(', shiftAction: { kind: 'insert', value: 'nthRoot(' }, alphaLabel: 'i', alphaAction: { kind: 'insert', value: 'i' } },
    { id: 'log', label: 'log', action: { kind: 'insert', value: 'log(' }, shiftLabel: '10ˣ', shiftAction: { kind: 'insert', value: '10^(' }, alphaLabel: '∠', alphaAction: { kind: 'insert', value: '∠' } },
    { id: 'ln', label: 'ln', action: { kind: 'insert', value: 'ln(' }, shiftLabel: 'eˣ', shiftAction: { kind: 'insert', value: 'exp(' }, alphaLabel: 'e', alphaAction: { kind: 'insert', value: 'e' } },
    { id: 'solve', label: 'SOLVE', action: { kind: 'insert', value: 'solve(' }, shiftLabel: '=', shiftAction: { kind: 'insert', value: '=' }, alphaLabel: '|x|', alphaAction: { kind: 'insert', value: 'abs(' } },

    { id: 'lparen', label: '(', action: { kind: 'insert', value: '(' }, shiftLabel: '%', shiftAction: { kind: 'insert', value: '%' }, alphaLabel: ',', alphaAction: { kind: 'insert', value: ',' } },
    { id: 'rparen', label: ')', action: { kind: 'insert', value: ')' }, shiftLabel: '°′″', shiftAction: { kind: 'insert', value: '°' }, alphaLabel: 'π', alphaAction: { kind: 'insert', value: 'π' } },
    { id: 'sin', label: 'sin', action: { kind: 'insert', value: 'sin(' }, shiftLabel: 'sin⁻¹', shiftAction: { kind: 'insert', value: 'asin(' }, alphaLabel: 'csc', alphaAction: { kind: 'insert', value: 'csc(' } },
    { id: 'cos', label: 'cos', action: { kind: 'insert', value: 'cos(' }, shiftLabel: 'cos⁻¹', shiftAction: { kind: 'insert', value: 'acos(' }, alphaLabel: 'sec', alphaAction: { kind: 'insert', value: 'sec(' } },
    { id: 'tan', label: 'tan', action: { kind: 'insert', value: 'tan(' }, shiftLabel: 'tan⁻¹', shiftAction: { kind: 'insert', value: 'atan(' }, alphaLabel: 'cot', alphaAction: { kind: 'insert', value: 'cot(' } },
    { id: 'sinh', label: 'hyp', action: { kind: 'insert', value: 'sinh(' }, shiftLabel: 'sinh⁻¹', shiftAction: { kind: 'insert', value: 'asinh(' }, alphaLabel: 'cosh', alphaAction: { kind: 'insert', value: 'cosh(' } },

    { id: 'sd', label: 'S↔D', action: { kind: 'sd' }, shiftLabel: 'FACT', shiftAction: { kind: 'fact' }, alphaLabel: 'GCD', alphaAction: { kind: 'insert', value: 'gcd(' } },
    { id: 'eng', label: 'ENG', action: { kind: 'eng' }, shiftLabel: 'Mod', shiftAction: { kind: 'insert', value: 'mod(' }, alphaLabel: 'LCM', alphaAction: { kind: 'insert', value: 'lcm(' } },
    { id: 'pi', label: 'π', action: { kind: 'insert', value: 'π' }, shiftLabel: 'e', shiftAction: { kind: 'insert', value: 'e' }, alphaLabel: 'φ', alphaAction: { kind: 'insert', value: 'φ' } },
    { id: 'sto', label: 'STO', action: { kind: 'sto' }, shiftLabel: 'RCL', shiftAction: { kind: 'rcl' }, alphaLabel: 'M', alphaAction: { kind: 'mem', value: 'M' } },
    { id: 'mplus', label: 'M+', action: { kind: 'mplus' }, shiftLabel: 'M−', shiftAction: { kind: 'mminus' }, alphaLabel: 'Ran', alphaAction: { kind: 'insert', value: 'ran()' } },
    { id: 'varx', label: <span className="italic font-serif text-sm">x</span>, action: { kind: 'insert', value: 'x' }, shiftLabel: ',', shiftAction: { kind: 'insert', value: ',' }, alphaLabel: 'i', alphaAction: { kind: 'insert', value: 'i' } },
  ];

  const mainKeys: CalcKeySpec[] = [
    { id: 'n7', label: '7', variant: 'num', action: { kind: 'insert', value: '7' } },
    { id: 'n8', label: '8', variant: 'num', action: { kind: 'insert', value: '8' } },
    { id: 'n9', label: '9', variant: 'num', action: { kind: 'insert', value: '9' } },
    { id: 'del', label: <Delete className="w-[18px] h-[18px]" />, variant: 'clear', action: { kind: 'del' }, ariaLabel: 'Delete character' },
    { id: 'ac', label: 'AC', variant: 'clear', action: { kind: 'ac' }, ariaLabel: 'All clear' },

    { id: 'n4', label: '4', variant: 'num', action: { kind: 'insert', value: '4' } },
    { id: 'n5', label: '5', variant: 'num', action: { kind: 'insert', value: '5' } },
    { id: 'n6', label: '6', variant: 'num', action: { kind: 'insert', value: '6' } },
    { id: 'mul', label: '×', variant: 'op', action: { kind: 'insert', value: '×' }, ariaLabel: 'Multiply' },
    { id: 'div', label: '÷', variant: 'op', action: { kind: 'insert', value: '÷' }, ariaLabel: 'Divide' },

    { id: 'n1', label: '1', variant: 'num', action: { kind: 'insert', value: '1' } },
    { id: 'n2', label: '2', variant: 'num', action: { kind: 'insert', value: '2' } },
    { id: 'n3', label: '3', variant: 'num', action: { kind: 'insert', value: '3' } },
    { id: 'add', label: '+', variant: 'op', action: { kind: 'insert', value: '+' }, ariaLabel: 'Add' },
    { id: 'sub', label: '−', variant: 'op', action: { kind: 'insert', value: '−' }, ariaLabel: 'Subtract' },

    { id: 'n0', label: '0', variant: 'num', action: { kind: 'insert', value: '0' } },
    { id: 'dot', label: '.', variant: 'num', action: { kind: 'insert', value: '.' } },
    { id: 'exp10', label: <span className="text-[11px] sm:text-xs font-semibold">×10<sup>x</sup></span>, variant: 'num', action: { kind: 'insert', value: '×10^' }, ariaLabel: 'Times ten to the power' },
    { id: 'ans', label: <span className="text-xs sm:text-[13px]">Ans</span>, variant: 'num', action: { kind: 'insert', value: 'Ans' }, ariaLabel: 'Insert previous answer' },
    { id: 'eq', label: '=', variant: 'eq', action: { kind: 'eval' }, ariaLabel: 'Evaluate expression' },
  ];

  const handlePress = (spec: CalcKeySpec) => {
    if (spec.id === 'menu') {
      onOpenModes();
      return;
    }
    if (spec.id === 'optn') {
      onOpenOptn();
      return;
    }
    if (shiftActive && spec.shiftAction) {
      onKey(spec.shiftAction, true, false);
      return;
    }
    if (alphaActive && spec.alphaAction) {
      onKey(spec.alphaAction, false, true);
      return;
    }
    onKey(spec.action, shiftActive, alphaActive);
  };

  /* Sculpted 3D Physical Key Classes */
  const buttonClasses = (spec: CalcKeySpec) => {
    const v = spec.variant ?? 'fn';
    if (v === 'shift') {
      return shiftActive
        ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_2px_0_#b45309,0_0_12px_rgba(245,158,11,0.45)]'
        : 'bg-gradient-to-b from-amber-500/20 to-amber-600/15 dark:from-amber-500/20 dark:to-amber-600/10 text-amber-800 dark:text-amber-300 border-amber-500/35 shadow-[0_2px_0_rgba(180,83,9,0.22)] dark:shadow-[0_2px_0_rgba(0,0,0,0.45)] font-bold';
    }
    if (v === 'alpha') {
      return alphaActive
        ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-emerald-400 font-bold shadow-[0_2px_0_#047857,0_0_12px_rgba(16,185,129,0.45)]'
        : 'bg-gradient-to-b from-emerald-500/20 to-emerald-600/15 dark:from-emerald-500/20 dark:to-emerald-600/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/35 shadow-[0_2px_0_rgba(4,120,87,0.22)] dark:shadow-[0_2px_0_rgba(0,0,0,0.45)] font-bold';
    }
    if (v === 'eq') {
      return 'bg-gradient-to-b from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white border-blue-500/60 font-bold text-2xl shadow-[0_2px_0_#1e3a8a,inset_0_1px_0_rgba(255,255,255,0.25)] active:shadow-[0_0px_0_#1e3a8a]';
    }
    if (v === 'clear') {
      return 'bg-gradient-to-b from-orange-500 to-orange-600 dark:from-amber-600 dark:to-orange-700 text-white border-orange-400/50 font-bold text-sm shadow-[0_2px_0_#9a3412,inset_0_1px_0_rgba(255,255,255,0.22)] active:shadow-[0_0px_0_#9a3412]';
    }
    if (v === 'op') {
      return 'bg-gradient-to-b from-slate-100 to-slate-200 dark:from-[#2A3547] dark:to-[#1F2836] text-slate-900 dark:text-white border-slate-300/90 dark:border-slate-600/60 font-bold text-xl shadow-[0_2px_0_#94a3b8,inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[0_2px_0_#0a0e16,inset_0_1px_0_rgba(255,255,255,0.08)] active:shadow-none';
    }
    if (v === 'num') {
      return 'bg-gradient-to-b from-white to-slate-50 dark:from-[#202938] dark:to-[#171E2B] text-slate-950 dark:text-white border-slate-200 dark:border-slate-700/70 font-semibold text-xl shadow-[0_2px_0_#cbd5e1,inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_2px_0_#090d14,inset_0_1px_0_rgba(255,255,255,0.07)] active:shadow-none';
    }
    if (v === 'ctrl') {
      return 'bg-gradient-to-b from-slate-200 to-slate-300/80 dark:from-[#253042] dark:to-[#1B2432] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600/60 font-semibold shadow-[0_2px_0_rgba(100,116,139,0.35),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_2px_0_#080c12,inset_0_1px_0_rgba(255,255,255,0.06)] active:shadow-none';
    }
    return 'bg-gradient-to-b from-[#2E3848] to-[#232B38] dark:from-[#1B2330] dark:to-[#141A24] text-slate-100 border-slate-600/40 dark:border-slate-700/60 font-medium shadow-[0_2px_0_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.1)] dark:shadow-[0_2px_0_#070a10,inset_0_1px_0_rgba(255,255,255,0.06)] active:shadow-none';
  };

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3 select-none pb-0.5">
      {/* Row 0: Modifier & System Control Bar */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 shrink-0">
        {controlKeys.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => handlePress(spec)}
            aria-label={spec.ariaLabel ?? String(spec.label)}
            className={`calc-key h-[34px] sm:h-[36px] rounded-lg border text-[10.5px] sm:text-[11px] tracking-wider flex items-center justify-center whitespace-nowrap cursor-pointer ${buttonClasses(spec)}`}
          >
            {spec.label}
          </button>
        ))}
      </div>

      {/* Row 0b: 4-Way Navigation Bar (Left, Up, Down, Right) */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 shrink-0">
        {navKeys.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => handlePress(spec)}
            title={spec.ariaLabel}
            aria-label={spec.ariaLabel ?? String(spec.label)}
            className={`calc-key h-[32px] sm:h-[34px] rounded-lg border flex items-center justify-center cursor-pointer ${buttonClasses(spec)}`}
          >
            {spec.label}
          </button>
        ))}
      </div>

      {/* Sleek Function Banks Strip */}
      <div className="flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {FUNCTION_BANKS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBank(b.id)}
              className={`px-2.5 py-1 text-[10px] font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                bank === b.id
                  ? 'bg-slate-900 dark:bg-sky-500/20 text-white dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800/80'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {activeBank.keys.map((bk) => (
            <button
              key={`${activeBank.id}-${bk.label}`}
              type="button"
              title={bk.title ?? bk.label}
              onClick={() => onKey(bk.action)}
              className="calc-key h-[30px] px-3 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161E2B] hover:border-blue-500 text-slate-900 dark:text-slate-100 font-mono-tabular text-[11px] font-semibold whitespace-nowrap shrink-0 shadow-[0_1px_0_rgba(15,23,42,0.12)] cursor-pointer"
            >
              {bk.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scientific Key Deck (natural row heights — never overlaps neighbors) */}
      <div className="grid grid-cols-6 gap-x-2 gap-y-2.5 sm:gap-x-2.5 sm:gap-y-3 shrink-0">
        {sciKeys.map((spec) => (
          <div key={spec.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-0.5 h-3 text-[8px] sm:text-[8.5px] font-mono-tabular leading-none whitespace-nowrap">
              <span className={shiftActive ? 'text-amber-600 dark:text-amber-300 font-bold' : 'text-amber-700/85 dark:text-amber-400/85'}>
                {spec.shiftLabel ?? ''}
              </span>
              <span className={alphaActive ? 'text-emerald-600 dark:text-emerald-300 font-bold' : 'text-emerald-700/85 dark:text-emerald-400/80'}>
                {spec.alphaLabel ?? ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handlePress(spec)}
              aria-label={spec.ariaLabel ?? spec.id}
              className={`calc-key h-[32px] sm:h-[36px] rounded-lg border font-mono-tabular text-[11px] sm:text-xs flex items-center justify-center cursor-pointer ${buttonClasses(spec)}`}
            >
              {spec.label}
            </button>
          </div>
        ))}
      </div>

      {/* Main Numeric Keypad (generous intrinsic height & unmistakable gaps) */}
      <div className="grid grid-cols-5 gap-2.5 sm:gap-3 pt-1 shrink-0">
        {mainKeys.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => handlePress(spec)}
            aria-label={spec.ariaLabel ?? String(spec.label)}
            className={`calc-key h-[44px] sm:h-[48px] rounded-xl border font-mono-tabular flex items-center justify-center cursor-pointer ${buttonClasses(spec)}`}
          >
            {spec.label}
          </button>
        ))}
      </div>
    </div>
  );
};
