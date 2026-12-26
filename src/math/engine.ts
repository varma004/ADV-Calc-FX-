import type { AngleUnit, CalcSettings, Complex, EvalResult, MemoryMap } from './types';

// ---------- Complex Number Helpers ----------
export const c = (re: number, im = 0): Complex => ({
  re: Math.abs(re) < 1e-13 ? 0 : re,
  im: Math.abs(im) < 1e-13 ? 0 : im,
});
export const cAdd = (a: Complex, b: Complex): Complex => c(a.re + b.re, a.im + b.im);
export const cSub = (a: Complex, b: Complex): Complex => c(a.re - b.re, a.im - b.im);
export const cMul = (a: Complex, b: Complex): Complex =>
  c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cDiv = (a: Complex, b: Complex): Complex => {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) throw new Error('Math Error: Division by zero');
  return c((a.re * b.re + a.im * b.im) / denom, (a.im * b.re - a.re * b.im) / denom);
};
export const cAbs = (a: Complex): number => Math.hypot(a.re, a.im);
export const cArg = (a: Complex): number => Math.atan2(a.im, a.re);
export const cExp = (a: Complex): Complex => {
  const ea = Math.exp(a.re);
  return c(ea * Math.cos(a.im), ea * Math.sin(a.im));
};
export const cLn = (a: Complex): Complex => {
  const r = cAbs(a);
  if (r === 0) throw new Error('Math Error: ln(0)');
  return c(Math.log(r), cArg(a));
};
export const cPow = (a: Complex, b: Complex): Complex => {
  if (a.re === 0 && a.im === 0) {
    if (b.re === 0 && b.im === 0) return c(1, 0);
    if (b.re > 0 && b.im === 0) return c(0, 0);
    throw new Error('Math Error: 0 to negative power');
  }
  if (a.im === 0 && b.im === 0 && a.re > 0) {
    return c(Math.pow(a.re, b.re), 0);
  }
  if (a.im === 0 && b.im === 0 && Number.isInteger(b.re)) {
    return c(Math.pow(a.re, b.re), 0);
  }
  return cExp(cMul(b, cLn(a)));
};
export const cSqrt = (a: Complex): Complex => cPow(a, c(0.5, 0));
export const cSin = (a: Complex): Complex =>
  c(Math.sin(a.re) * Math.cosh(a.im), Math.cos(a.re) * Math.sinh(a.im));
export const cCos = (a: Complex): Complex =>
  c(Math.cos(a.re) * Math.cosh(a.im), -Math.sin(a.re) * Math.sinh(a.im));
export const cTan = (a: Complex): Complex => cDiv(cSin(a), cCos(a));

// ---------- Angle Conversions ----------
export function toRad(value: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (value * Math.PI) / 180;
  if (unit === 'GRAD') return (value * Math.PI) / 200;
  return value;
}
export function fromRad(value: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (value * 180) / Math.PI;
  if (unit === 'GRAD') return (value * 200) / Math.PI;
  return value;
}

// ---------- Gamma / Factorial (Lanczos approximation) ----------
const LANCZOS_COEFFS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012,
  9.9843695780195716e-6, 1.5056327351493116e-7,
];
export function gamma(z: number): number {
  if (Number.isInteger(z) && z <= 0) {
    throw new Error('Math Error: Γ pole');
  }
  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  }
  const zp = z - 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < LANCZOS_COEFFS.length; i++) {
    x += LANCZOS_COEFFS[i] / (zp + i + 1);
  }
  const t = zp + LANCZOS_COEFFS.length - 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, zp + 0.5) * Math.exp(-t) * x;
}
export function factorial(n: number): number {
  if (!Number.isFinite(n)) throw new Error('Math Error');
  if (Number.isInteger(n)) {
    if (n < 0) throw new Error('Math Error: Negative factorial');
    if (n > 170) return Infinity;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }
  return gamma(n + 1);
}
export function nPr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Math Error: nPr domain');
  }
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  return res;
}
export function nCr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Math Error: nCr domain');
  }
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) res = (res * (n - k + i)) / i;
  return Math.round(res);
}
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}
export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) / gcd(a, b) * Math.round(b));
}

// ---------- Number Formatting ----------
function cleanZero(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.abs(n) < 1e-13 ? 0 : Number(n.toPrecision(12));
}

export function formatNumber(val: number, settings?: Partial<CalcSettings>): string {
  if (Number.isNaN(val)) return 'Math Error';
  if (!Number.isFinite(val)) return val > 0 ? '∞' : '-∞';
  const v = cleanZero(val);
  const fmt = settings?.numberFormat ?? 'NORM';
  const digits = settings?.digits ?? 4;

  if (fmt === 'FIX') {
    return (v === 0 ? 0 : v).toFixed(Math.min(10, Math.max(0, digits)));
  }
  if (v === 0) return '0';
  if (fmt === 'SCI') {
    return v.toExponential(Math.min(9, Math.max(0, digits - 1))).replace('e+', '×10^').replace('e', '×10^');
  }
  if (fmt === 'ENG') {
    return formatENG(v);
  }

  const abs = Math.abs(v);
  const threshold = (settings?.normMode ?? 1) === 2 ? 1e-9 : 1e-6;
  if (abs >= 1e10 || (abs > 0 && abs < threshold)) {
    const exp = Math.floor(Math.log10(abs));
    const mant = v / Math.pow(10, exp);
    return `${trimZeros(mant.toPrecision(10))}×10^${exp}`;
  }
  return trimZeros(v.toPrecision(12));
}

function trimZeros(s: string): string {
  if (!s.includes('.')) return s;
  return s.replace(/\.?0+$/, '');
}

export function formatENG(val: number): string {
  if (!Number.isFinite(val) || val === 0) return String(val);
  const abs = Math.abs(val);
  const rawExp = Math.floor(Math.log10(abs));
  const engExp = Math.floor(rawExp / 3) * 3;
  const mant = val / Math.pow(10, engExp);
  const suffixMap: Record<number, string> = {
    [-12]: 'p', [-9]: 'n', [-6]: 'µ', [-3]: 'm', 0: '',
    3: 'k', 6: 'M', 9: 'G', 12: 'T',
  };
  const si = suffixMap[engExp];
  const mStr = trimZeros(mant.toPrecision(6));
  if (engExp === 0) return mStr;
  return si ? `${mStr} ${si} (×10^${engExp})` : `${mStr}×10^${engExp}`;
}

export function formatDMS(val: number): string {
  if (!Number.isFinite(val)) return 'N/A';
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return `${sign}${d}° ${m}′ ${trimZeros(s.toFixed(2))}″`;
}

export function approximateFraction(val: number, maxDenom = 10000): { num: number; den: number } | null {
  if (!Number.isFinite(val) || Math.abs(val) > 1e7) return null;
  const sign = val < 0 ? -1 : 1;
  let x = Math.abs(val);
  if (Math.abs(x - Math.round(x)) < 1e-10) {
    return null; // already integer
  }
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = x;
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDenom) break;
    h2 = h1; h1 = h;
    k2 = k1; k1 = k;
    const err = Math.abs(x - h1 / k1);
    if (err < 1e-9) {
      return { num: sign * h1, den: k1 };
    }
    const rem = b - a;
    if (rem < 1e-12) break;
    b = 1 / rem;
  }
  if (k1 > 1 && Math.abs(x - h1 / k1) < 1e-9) {
    return { num: sign * h1, den: k1 };
  }
  return null;
}

export function formatExactSymbolic(val: number): { exact?: string; mixed?: string } {
  if (!Number.isFinite(val) || val === 0) return {};
  // Check exact fraction
  const frac = approximateFraction(val, 10000);
  if (frac && frac.den > 1) {
    const exact = `${frac.num}/${frac.den}`;
    let mixed: string | undefined;
    if (Math.abs(frac.num) > frac.den) {
      const sign = frac.num < 0 ? '-' : '';
      const absN = Math.abs(frac.num);
      const whole = Math.floor(absN / frac.den);
      const rem = absN % frac.den;
      mixed = `${sign}${whole} ⌟ ${rem}/${frac.den}`;
    }
    return { exact, mixed };
  }
  // Check π multiple
  const piRatio = val / Math.PI;
  if (Math.abs(piRatio - Math.round(piRatio)) < 1e-10 && Math.abs(Math.round(piRatio)) >= 1) {
    const k = Math.round(piRatio);
    return { exact: k === 1 ? 'π' : k === -1 ? '-π' : `${k}π` };
  }
  const piFrac = approximateFraction(piRatio, 120);
  if (piFrac && piFrac.den > 1) {
    const nStr = piFrac.num === 1 ? 'π' : piFrac.num === -1 ? '-π' : `${piFrac.num}π`;
    return { exact: `${nStr}/${piFrac.den}` };
  }
  // Check sqrt(n) or k*sqrt(n)/d for small integers
  const sq = val * val;
  if (Math.abs(sq - Math.round(sq)) < 1e-9 && Math.round(sq) > 1 && Math.round(sq) <= 500) {
    const n = Math.round(sq);
    let out = 1;
    let rem = n;
    for (let f = 2; f * f <= rem; f++) {
      while (rem % (f * f) === 0) {
        out *= f;
        rem /= f * f;
      }
    }
    if (rem > 1) {
      const sign = val < 0 ? '-' : '';
      return { exact: out === 1 ? `${sign}√${rem}` : `${sign}${out}√${rem}` };
    }
  }
  return {};
}

export function primeFactorize(val: number): string {
  if (!Number.isInteger(val) || Math.abs(val) < 2 || Math.abs(val) > 1e12) {
    return 'Integers (2 to 10¹²)';
  }
  let n = Math.abs(val);
  const factors: Array<[number, number]> = [];
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      let count = 0;
      while (n % d === 0) {
        n /= d;
        count++;
      }
      factors.push([d, count]);
    }
  }
  if (n > 1) factors.push([n, 1]);
  const sign = val < 0 ? '-' : '';
  return (
    sign +
    factors
      .map(([p, e]) => (e === 1 ? `${p}` : `${p}${toSuperscript(e)}`))
      .join(' × ')
  );
}

const SUP_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};
export function toSuperscript(n: number | string): string {
  return String(n).split('').map((ch) => SUP_MAP[ch] ?? ch).join('');
}

export function formatComplex(z: Complex, angleUnit: AngleUnit = 'DEG', polar = false): { rect: string; polar: string } {
  const re = cleanZero(z.re);
  const im = cleanZero(z.im);
  let rect = '';
  if (im === 0) {
    rect = formatNumber(re);
  } else if (re === 0) {
    rect = im === 1 ? 'i' : im === -1 ? '-i' : `${formatNumber(im)}i`;
  } else {
    const sign = im >= 0 ? ' + ' : ' − ';
    const absIm = Math.abs(im);
    const imStr = absIm === 1 ? 'i' : `${formatNumber(absIm)}i`;
    rect = `${formatNumber(re)}${sign}${imStr}`;
  }

  const r = cAbs(z);
  const theta = fromRad(cArg(z), angleUnit);
  const unitSym = angleUnit === 'DEG' ? '°' : angleUnit === 'GRAD' ? 'ᵍ' : ' rad';
  const polarStr = `${formatNumber(r)} ∠ ${formatNumber(theta)}${unitSym}`;
  return { rect: polar ? rect : rect, polar: polarStr };
}

// ---------- Tokenizer ----------
type TokType = 'NUM' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN' | 'COMMA' | 'BANG' | 'PERCENT';
interface Token {
  type: TokType;
  val: string;
}

const PHYSICAL_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  φ: (1 + Math.sqrt(5)) / 2,
  _c: 299792458,
  _h: 6.62607015e-34,
  _hbar: 1.054571817e-34,
  _G: 6.6743e-11,
  _g: 9.80665,
  _kB: 1.380649e-23,
  _NA: 6.02214076e23,
  _R: 8.314462618,
  _qe: 1.602176634e-19,
  _me: 9.1093837015e-31,
  _mp: 1.67262192369e-27,
  _mn: 1.67492749804e-27,
  _eps0: 8.8541878128e-12,
  _mu0: 1.25663706212e-6,
  _sigma: 5.670374419e-8,
};

function normalizeExpression(raw: string): string {
  // Convert DMS literals like 12°30′45″ or 12°30'45" or 12°30°45° to decimal degrees expression
  const withDms = raw.replace(
    /(\d+(?:\.\d+)?)\s*°\s*(\d+(?:\.\d+)?)\s*[′'°]\s*(?:(\d+(?:\.\d+)?)\s*[″"°]?)?/g,
    (_, d, m, sec) => `((${d})+(${m})/60+(${sec ?? 0})/3600)`
  ).replace(/(\d+(?:\.\d+)?)\s*°/g, '($1)');

  return withDms
    .replace(/×/g, '*')
    .replace(/⋅/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/π/g, 'pi')
    .replace(/φ/g, 'phi')
    .replace(/Γ\(/g, 'gamma(')
    .replace(/√\(/g, 'sqrt(')
    .replace(/∛\(/g, 'cbrt(')
    .replace(/√(\d+(\.\d+)?)/g, 'sqrt($1)')
    .replace(/∛(\d+(\.\d+)?)/g, 'cbrt($1)')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁻¹/g, '^(-1)')
    .replace(/∫\(/g, 'int(')
    .replace(/∑\(/g, 'sum(')
    .replace(/Σ\(/g, 'sum(')
    .replace(/∏\(/g, 'prod(')
    .replace(/Π\(/g, 'prod(')
    .replace(/d²\/dx²\(/g, 'deriv2(')
    .replace(/d\/dx\(/g, 'deriv(')
    .replace(/sin⁻¹\(/g, 'asin(')
    .replace(/cos⁻¹\(/g, 'acos(')
    .replace(/tan⁻¹\(/g, 'atan(')
    .replace(/csc⁻¹\(/g, 'acsc(')
    .replace(/sec⁻¹\(/g, 'asec(')
    .replace(/cot⁻¹\(/g, 'acot(')
    .replace(/sinh⁻¹\(/g, 'asinh(')
    .replace(/cosh⁻¹\(/g, 'acosh(')
    .replace(/tanh⁻¹\(/g, 'atanh(')
    .replace(/csch⁻¹\(/g, 'acsch(')
    .replace(/sech⁻¹\(/g, 'asech(')
    .replace(/coth⁻¹\(/g, 'acoth(')
    .replace(/∠/g, '∠');
}

function tokenize(input: string): Token[] {
  const s = normalizeExpression(input);
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Number (including scientific notation like 1.5E-4 or 3e+2)
    if (/[0-9.]/.test(ch)) {
      let num = '';
      let hasDot = false;
      while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && !hasDot))) {
        if (s[i] === '.') hasDot = true;
        num += s[i++];
      }
      if (i < s.length && (s[i] === 'E' || s[i] === 'e') && /[0-9+-]/.test(s[i + 1] ?? '')) {
        // Distinguish Euler's 'e' multiplication (e.g. 2e) from sci notation (2e5, 2e-5)
        const next = s[i + 1];
        const next2 = s[i + 2];
        if (/[0-9]/.test(next) || ((next === '+' || next === '-') && /[0-9]/.test(next2 ?? ''))) {
          num += s[i++];
          if (s[i] === '+' || s[i] === '-') num += s[i++];
          while (i < s.length && /[0-9]/.test(s[i])) num += s[i++];
        }
      }
      if (num === '.') throw new Error('Syntax Error: Invalid number');
      tokens.push({ type: 'NUM', val: num });
      continue;
    }
    // Identifier / function / constant / variable
    if (/[a-zA-Z_]/.test(ch)) {
      const prevTok = tokens[tokens.length - 1];
      const prevIsValue =
        prevTok &&
        (prevTok.type === 'NUM' || prevTok.type === 'RPAREN' || prevTok.type === 'IDENT');
      const nextCh = s[i + 1] ?? '';
      const nextCh2 = s[i + 2] ?? '';
      const nextIsSingleVar = /[A-Fxya-f]/.test(nextCh) && !/[a-zA-Z0-9_]/.test(nextCh2);
      if (prevIsValue && (ch === 'C' || ch === 'P') && (/[0-9(]/.test(nextCh) || nextIsSingleVar)) {
        tokens.push({ type: 'IDENT', val: ch });
        i++;
        continue;
      }
      let id = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        id += s[i++];
        if (
          id.length === 1 &&
          /[A-Fxy]/.test(id) &&
          (s[i] === 'C' || s[i] === 'P') &&
          (/[0-9(]/.test(s[i + 1] ?? '') || (/[A-Fxy]/.test(s[i + 1] ?? '') && !/[a-zA-Z0-9_]/.test(s[i + 2] ?? '')))
        ) {
          break;
        }
      }
      tokens.push({ type: 'IDENT', val: id });
      continue;
    }
    if (ch === '(') { tokens.push({ type: 'LPAREN', val: ch }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'RPAREN', val: ch }); i++; continue; }
    if (ch === ',') { tokens.push({ type: 'COMMA', val: ch }); i++; continue; }
    if (ch === '!') { tokens.push({ type: 'BANG', val: ch }); i++; continue; }
    if (ch === '%') { tokens.push({ type: 'PERCENT', val: ch }); i++; continue; }
    if (['+', '-', '*', '/', '^', '∠', '='].includes(ch)) {
      tokens.push({ type: 'OP', val: ch });
      i++;
      continue;
    }
    throw new Error(`Syntax Error: Unexpected '${ch}'`);
  }

  // Insert implicit multiplication tokens
  const funcs = new Set([
    'sin', 'cos', 'tan', 'csc', 'sec', 'cot',
    'asin', 'acos', 'atan', 'atan2', 'acsc', 'asec', 'acot',
    'sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth',
    'asinh', 'acosh', 'atanh', 'acsch', 'asech', 'acoth',
    'sinc', 'log', 'ln', 'logBase', 'log2', 'sqrt', 'cbrt', 'nthRoot', 'exp', 'inv',
    'abs', 'int', 'integrate', 'intg', 'floor', 'ceil', 'round', 'frac', 'sign',
    'fact', 'dfact', 'gamma', 'lgamma', 'beta', 'erf', 'erfc',
    'gcd', 'lcm', 'mod', 'nPr', 'nCr', 'totient', 'isPrime', 'fib',
    'pol', 'rec', 'deg', 'rad', 'grad', 'dms', 'hypot', 'clamp',
    'ran', 'ranInt', 'min', 'max', 'mean', 'median', 'stdev', 'var', 'total',
    'conj', 'conjg', 'arg', 'rep', 'imp', 're', 'im',
    'deriv', 'deriv2', 'limit', 'sum', 'prod', 'solve',
  ]);

  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevEndsVal =
        prev.type === 'NUM' ||
        prev.type === 'RPAREN' ||
        prev.type === 'BANG' ||
        prev.type === 'PERCENT' ||
        (prev.type === 'IDENT' && !funcs.has(prev.val) && !['P', 'C'].includes(prev.val));
      const curStartsVal =
        cur.type === 'NUM' || cur.type === 'LPAREN' || cur.type === 'IDENT';
      const isCombOp = cur.type === 'IDENT' && (cur.val === 'P' || cur.val === 'C');
      const prevIsCombOp = prev.type === 'IDENT' && (prev.val === 'P' || prev.val === 'C');
      if (prevEndsVal && curStartsVal && !isCombOp && !prevIsCombOp && !(prev.type === 'IDENT' && cur.type === 'LPAREN')) {
        out.push({ type: 'OP', val: '*' });
      }
      // Handle 2sin(30) where prev is NUM and cur is func
      if (prev.type === 'NUM' && cur.type === 'IDENT' && funcs.has(cur.val)) {
        // already added above, safe guard
      }
    }
    out.push(cur);
  }
  return out;
}

// Auto-close unmatched parentheses for Casio-style convenience
function autoCloseParens(expr: string): string {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(') open++;
    else if (ch === ')') open--;
  }
  if (open > 0) return expr + ')'.repeat(open);
  return expr;
}

// Extract raw comma-separated argument strings for higher-order functions (int, deriv, sum, prod, solve)
function findMatchingParen(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return s.length;
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < argStr.length; i++) {
    if (argStr[i] === '(') depth++;
    else if (argStr[i] === ')') depth--;
    else if (argStr[i] === ',' && depth === 0) {
      args.push(argStr.slice(start, i).trim());
      start = i + 1;
    }
  }
  args.push(argStr.slice(start).trim());
  return args;
}

// Numerical adaptive Simpson integration
function simpson(f: (x: number) => number, a: number, b: number): number {
  const mid = (a + b) / 2;
  return ((b - a) / 6) * (f(a) + 4 * f(mid) + f(b));
}
function adaptiveSimpson(f: (x: number) => number, a: number, b: number, eps: number, whole: number, depth: number): number {
  const mid = (a + b) / 2;
  const left = simpson(f, a, mid);
  const right = simpson(f, mid, b);
  const delta = left + right - whole;
  if (depth <= 0 || Math.abs(delta) <= 15 * eps) {
    return left + right + delta / 15;
  }
  return (
    adaptiveSimpson(f, a, mid, eps / 2, left, depth - 1) +
    adaptiveSimpson(f, mid, b, eps / 2, right, depth - 1)
  );
}
export function numericalIntegrate(f: (x: number) => number, a: number, b: number): number {
  if (a === b) return 0;
  const sign = a > b ? -1 : 1;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  // Split into 8 panels first for better accuracy on oscillatory functions
  const panels = 8;
  const h = (hi - lo) / panels;
  let total = 0;
  for (let i = 0; i < panels; i++) {
    const x0 = lo + i * h;
    const x1 = x0 + h;
    total += adaptiveSimpson(f, x0, x1, 1e-8, simpson(f, x0, x1), 12);
  }
  return sign * total;
}

export function numericalDerivative(f: (x: number) => number, x0: number): number {
  const h = Math.max(1e-5, Math.abs(x0) * 1e-5);
  return (-f(x0 + 2 * h) + 8 * f(x0 + h) - 8 * f(x0 - h) + f(x0 - 2 * h)) / (12 * h);
}

export function numericalSolve(f: (x: number) => number, guess = 0): number {
  let x = guess;
  for (let i = 0; i < 100; i++) {
    const fx = f(x);
    if (!Number.isFinite(fx)) {
      x += 0.37;
      continue;
    }
    if (Math.abs(fx) < 1e-11) return x;
    const dfx = numericalDerivative(f, x);
    if (Math.abs(dfx) < 1e-12) {
      x += 0.25;
      continue;
    }
    const next = x - fx / dfx;
    if (!Number.isFinite(next)) break;
    if (Math.abs(next - x) < 1e-11) return next;
    x = next;
  }
  throw new Error('Solve Error: No convergence');
}

export function numericalSecondDerivative(f: (x: number) => number, x0: number): number {
  const h = Math.max(1e-4, Math.abs(x0) * 1e-4);
  return (-f(x0 + 2 * h) + 16 * f(x0 + h) - 30 * f(x0) + 16 * f(x0 - h) - f(x0 - 2 * h)) / (12 * h * h);
}

export function numericalLimit(f: (x: number) => number, x0: number): number {
  const hs = [1e-4, 1e-5, 1e-6, 1e-7];
  const samples: number[] = [];
  for (const h of hs) {
    const l = f(x0 - h);
    const r = f(x0 + h);
    if (Number.isFinite(l) && Number.isFinite(r)) {
      if (h === hs[hs.length - 1] && Math.abs(l - r) > 1e-2 * Math.max(1, Math.abs(l), Math.abs(r))) {
        throw new Error('Limit Error: Does not exist');
      }
      samples.push((l + r) / 2);
    } else if (Number.isFinite(r)) samples.push(r);
    else if (Number.isFinite(l)) samples.push(l);
  }
  if (samples.length === 0) throw new Error('Limit Error: Undefined');
  return samples[samples.length - 1];
}

// Helper math functions
function doubleFactorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error('Math Error: n!! requires integer ≥ 0');
  if (n > 300) return Infinity;
  let r = 1;
  for (let k = n; k > 1; k -= 2) r *= k;
  return r;
}

function erfFn(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
  return sign * y;
}

function eulerTotient(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error('Math Error: totient requires integer ≥ 1');
  let result = n;
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    if (x % p === 0) {
      while (x % p === 0) x /= p;
      result -= result / p;
    }
  }
  if (x > 1) result -= result / x;
  return Math.round(result);
}

function isPrimeNum(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function fibonacci(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error('Math Error: fib requires integer ≥ 0');
  if (n > 1476) return Infinity;
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}

// Preprocess higher-order calculus expressions before tokenizing
function preprocessCalculus(
  raw: string,
  angleUnit: AngleUnit,
  memory: MemoryMap,
  complexMode: boolean
): string {
  let s = normalizeExpression(raw);
  const higher = ['integrate(', 'int(', 'deriv2(', 'deriv(', 'limit(', 'sum(', 'prod(', 'solve('];
  let safety = 0;
  while (safety++ < 15) {
    let foundIdx = -1;
    let foundFn = '';
    for (const fn of higher) {
      const idx = s.indexOf(fn);
      if (idx !== -1 && (foundIdx === -1 || idx < foundIdx)) {
        if (idx === 0 || !/[a-zA-Z0-9_]/.test(s[idx - 1])) {
          foundIdx = idx;
          foundFn = fn;
        }
      }
    }
    if (foundIdx === -1) break;
    const openIdx = foundIdx + foundFn.length - 1;
    const closeIdx = findMatchingParen(s, openIdx);
    const inner = s.slice(openIdx + 1, closeIdx);
    const args = splitTopLevelArgs(inner);
    const fnName = foundFn.slice(0, -1);

    const makeFn = (body: string) => (xv: number): number => {
      const localMem = { ...memory, x: xv };
      const val = evaluateRaw(body, angleUnit, localMem, false);
      return val.re;
    };

    let resultVal = 0;
    if (fnName === 'int' || fnName === 'integrate') {
      if (fnName === 'int' && args.length === 1) {
        const v = evaluateRaw(args[0], angleUnit, memory, complexMode).re;
        resultVal = Math.trunc(v);
      } else {
        if (args.length < 3) throw new Error('Syntax Error: int(f(x), a, b) or int(x)');
        const a = evaluateRaw(args[1], angleUnit, memory, complexMode).re;
        const b = evaluateRaw(args[2], angleUnit, memory, complexMode).re;
        resultVal = numericalIntegrate(makeFn(args[0]), a, b);
      }
    } else if (fnName === 'deriv') {
      if (args.length < 2) throw new Error('Syntax Error: deriv(f(x), x0)');
      const x0 = evaluateRaw(args[1], angleUnit, memory, complexMode).re;
      resultVal = numericalDerivative(makeFn(args[0]), x0);
    } else if (fnName === 'deriv2') {
      if (args.length < 2) throw new Error('Syntax Error: deriv2(f(x), x0)');
      const x0 = evaluateRaw(args[1], angleUnit, memory, complexMode).re;
      resultVal = numericalSecondDerivative(makeFn(args[0]), x0);
    } else if (fnName === 'limit') {
      if (args.length < 2) throw new Error('Syntax Error: limit(f(x), x0)');
      const x0 = evaluateRaw(args[1], angleUnit, memory, complexMode).re;
      resultVal = numericalLimit(makeFn(args[0]), x0);
    } else if (fnName === 'sum') {
      if (args.length < 3) throw new Error('Syntax Error: sum(f(x), a, b)');
      const a = Math.round(evaluateRaw(args[1], angleUnit, memory, complexMode).re);
      const b = Math.round(evaluateRaw(args[2], angleUnit, memory, complexMode).re);
      if (b - a > 100000) throw new Error('Math Error: Range too large');
      const f = makeFn(args[0]);
      for (let k = a; k <= b; k++) resultVal += f(k);
    } else if (fnName === 'prod') {
      if (args.length < 3) throw new Error('Syntax Error: prod(f(x), a, b)');
      const a = Math.round(evaluateRaw(args[1], angleUnit, memory, complexMode).re);
      const b = Math.round(evaluateRaw(args[2], angleUnit, memory, complexMode).re);
      if (b - a > 5000) throw new Error('Math Error: Range too large');
      const f = makeFn(args[0]);
      resultVal = 1;
      for (let k = a; k <= b; k++) resultVal *= f(k);
    } else if (fnName === 'solve') {
      if (args.length < 1) throw new Error('Syntax Error: solve(f(x), guess)');
      const exprParts = args[0].split('=');
      const body = exprParts.length === 2 ? `(${exprParts[0]})-(${exprParts[1]})` : args[0];
      const guess = args[1] ? evaluateRaw(args[1], angleUnit, memory, complexMode).re : 1;
      resultVal = numericalSolve(makeFn(body), guess);
    }

    const rep = `(${Number(resultVal.toPrecision(14))})`;
    s = s.slice(0, foundIdx) + rep + s.slice(closeIdx + 1);
  }
  return s;
}

// ---------- Recursive Descent Evaluator ----------
function evaluateRaw(
  rawInput: string,
  angleUnit: AngleUnit,
  memory: MemoryMap,
  complexMode: boolean
): Complex {
  const closed = autoCloseParens(rawInput.trim());
  if (!closed) throw new Error('Syntax Error: Empty expression');
  const preprocessed = preprocessCalculus(closed, angleUnit, memory, complexMode);
  const tokens = tokenize(preprocessed);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): Complex {
    let left = parseMulDiv();
    while (peek()?.type === 'OP' && (peek()!.val === '+' || peek()!.val === '-')) {
      const op = consume().val;
      const startPos = pos;
      let right = parseMulDiv();
      // Casio-style percentage semantics: A + B% => A + (A * B/100), A - B% => A - (A * B/100)
      const endPos = pos;
      if (
        tokens[endPos - 1]?.type === 'PERCENT' &&
        endPos - startPos === 2 &&
        tokens[startPos]?.type === 'NUM'
      ) {
        right = cMul(left, right);
      }
      left = op === '+' ? cAdd(left, right) : cSub(left, right);
    }
    return left;
  }

  function parseMulDiv(): Complex {
    let left = parsePolar();
    while (peek()?.type === 'OP' && (peek()!.val === '*' || peek()!.val === '/')) {
      const op = consume().val;
      const right = parsePolar();
      left = op === '*' ? cMul(left, right) : cDiv(left, right);
    }
    return left;
  }

  function parsePolar(): Complex {
    let left = parseCombinatorics();
    while (peek()?.type === 'OP' && peek()!.val === '∠') {
      consume();
      const angle = parseCombinatorics();
      const rad = toRad(angle.re, angleUnit);
      left = c(left.re * Math.cos(rad), left.re * Math.sin(rad));
    }
    return left;
  }

  function parseCombinatorics(): Complex {
    let left = parseUnary();
    while (peek()?.type === 'IDENT' && (peek()!.val === 'P' || peek()!.val === 'C')) {
      const op = consume().val;
      const right = parseUnary();
      left = c(op === 'P' ? nPr(left.re, right.re) : nCr(left.re, right.re), 0);
    }
    return left;
  }

  function parseUnary(): Complex {
    if (peek()?.type === 'OP' && (peek()!.val === '+' || peek()!.val === '-')) {
      const op = consume().val;
      const val = parseUnary();
      return op === '-' ? c(-val.re, -val.im) : val;
    }
    return parsePow();
  }

  function parsePow(): Complex {
    let base = parsePostfix();
    if (peek()?.type === 'OP' && peek()!.val === '^') {
      consume();
      const exp = parseUnary();
      return cPow(base, exp);
    }
    return base;
  }

  function parsePostfix(): Complex {
    let val = parsePrimary();
    while (peek() && (peek()!.type === 'BANG' || peek()!.type === 'PERCENT')) {
      const tok = consume();
      if (tok.type === 'BANG') {
        if (peek()?.type === 'BANG') {
          consume();
          val = c(doubleFactorial(val.re), 0);
        } else {
          val = c(factorial(val.re), 0);
        }
      } else if (tok.type === 'PERCENT') {
        val = c(val.re / 100, val.im / 100);
      }
    }
    return val;
  }

  function parseArgs(): Complex[] {
    consume(); // '('
    const args: Complex[] = [];
    if (peek()?.type === 'RPAREN') {
      consume();
      return args;
    }
    args.push(parseAddSub());
    while (peek()?.type === 'COMMA') {
      consume();
      args.push(parseAddSub());
    }
    if (peek()?.type === 'RPAREN') consume();
    return args;
  }

  function parsePrimary(): Complex {
    const tok = peek();
    if (!tok) throw new Error('Syntax Error');

    if (tok.type === 'NUM') {
      consume();
      return c(parseFloat(tok.val), 0);
    }
    if (tok.type === 'LPAREN') {
      consume();
      const val = parseAddSub();
      if (peek()?.type === 'RPAREN') consume();
      return val;
    }
    if (tok.type === 'IDENT') {
      consume();
      const name = tok.val;

      // Function call
      if (peek()?.type === 'LPAREN') {
        const args = parseArgs();
        return evalFunc(name, args, angleUnit, complexMode);
      }

      // Constants & Variables
      if (name === 'i') return c(0, 1);
      if (name === 'Ans') {
        if (complexMode && memory.AnsComplex) return memory.AnsComplex;
        return c(memory.Ans, 0);
      }
      if (name === 'PreAns') return c(memory.PreAns, 0);
      if (name in PHYSICAL_CONSTANTS) return c(PHYSICAL_CONSTANTS[name], 0);
      if (name in memory) return c((memory as unknown as Record<string, number>)[name], 0);
      if (name === 'ran') return c(Math.random(), 0);
      throw new Error(`Unknown symbol: ${name}`);
    }
    throw new Error('Syntax Error');
  }

  const result = parseAddSub();
  if (pos < tokens.length) {
    throw new Error(`Syntax Error near '${tokens[pos].val}'`);
  }
  return result;
}

function evalFunc(name: string, args: Complex[], angleUnit: AngleUnit, complexMode: boolean): Complex {
  const a0 = args[0] ?? c(0);
  const a1 = args[1] ?? c(0);
  const r0 = a0.re;
  const r1 = a1.re;
  const isC = Math.abs(a0.im) > 1e-13;

  switch (name.toLowerCase()) {
    case 'sin':
      return isC ? cSin(a0) : c(Math.sin(toRad(r0, angleUnit)));
    case 'cos':
      return isC ? cCos(a0) : c(Math.cos(toRad(r0, angleUnit)));
    case 'tan': {
      if (isC) return cTan(a0);
      const rad = toRad(r0, angleUnit);
      if (Math.abs(Math.cos(rad)) < 1e-14) throw new Error('Math Error: tan undefined');
      return c(Math.tan(rad));
    }
    case 'csc': {
      const s = Math.sin(toRad(r0, angleUnit));
      if (Math.abs(s) < 1e-14) throw new Error('Math Error');
      return c(1 / s);
    }
    case 'sec': {
      const co = Math.cos(toRad(r0, angleUnit));
      if (Math.abs(co) < 1e-14) throw new Error('Math Error');
      return c(1 / co);
    }
    case 'cot': {
      const s = Math.sin(toRad(r0, angleUnit));
      if (Math.abs(s) < 1e-14) throw new Error('Math Error');
      return c(Math.cos(toRad(r0, angleUnit)) / s);
    }
    case 'asin':
      if (Math.abs(r0) > 1) throw new Error('Math Error: asin domain');
      return c(fromRad(Math.asin(r0), angleUnit));
    case 'acos':
      if (Math.abs(r0) > 1) throw new Error('Math Error: acos domain');
      return c(fromRad(Math.acos(r0), angleUnit));
    case 'atan':
      return c(fromRad(Math.atan(r0), angleUnit));
    case 'acsc':
      if (Math.abs(r0) < 1) throw new Error('Math Error: acsc domain');
      return c(fromRad(Math.asin(1 / r0), angleUnit));
    case 'asec':
      if (Math.abs(r0) < 1) throw new Error('Math Error: asec domain');
      return c(fromRad(Math.acos(1 / r0), angleUnit));
    case 'acot':
      return c(fromRad(r0 === 0 ? Math.PI / 2 : Math.atan(1 / r0), angleUnit));
    case 'atan2':
      return c(fromRad(Math.atan2(r0, r1), angleUnit));
    case 'sinc':
      return c(Math.abs(r0) < 1e-12 ? 1 : Math.sin(r0) / r0);
    case 'sinh': return c(Math.sinh(r0));
    case 'cosh': return c(Math.cosh(r0));
    case 'tanh': return c(Math.tanh(r0));
    case 'csch': {
      const s = Math.sinh(r0);
      if (Math.abs(s) < 1e-14) throw new Error('Math Error');
      return c(1 / s);
    }
    case 'sech': return c(1 / Math.cosh(r0));
    case 'coth': {
      const s = Math.sinh(r0);
      if (Math.abs(s) < 1e-14) throw new Error('Math Error');
      return c(Math.cosh(r0) / s);
    }
    case 'asinh': return c(Math.asinh(r0));
    case 'acosh':
      if (r0 < 1) throw new Error('Math Error: acosh domain');
      return c(Math.acosh(r0));
    case 'atanh':
      if (Math.abs(r0) >= 1) throw new Error('Math Error: atanh domain');
      return c(Math.atanh(r0));
    case 'acsch':
      if (r0 === 0) throw new Error('Math Error');
      return c(Math.asinh(1 / r0));
    case 'asech':
      if (r0 <= 0 || r0 > 1) throw new Error('Math Error: asech domain');
      return c(Math.acosh(1 / r0));
    case 'acoth':
      if (Math.abs(r0) <= 1) throw new Error('Math Error: acoth domain');
      return c(Math.atanh(1 / r0));
    case 'log':
      if (args.length === 2) {
        if (r0 <= 0 || r0 === 1 || r1 <= 0) throw new Error('Math Error: log domain');
        return c(Math.log(r1) / Math.log(r0));
      }
      if (isC || r0 < 0) {
        if (!complexMode && r0 < 0) throw new Error('Math Error: log domain');
        return cDiv(cLn(a0), c(Math.LN10));
      }
      if (r0 === 0) throw new Error('Math Error: log(0)');
      return c(Math.log10(r0));
    case 'logbase':
      if (r0 <= 0 || r0 === 1 || r1 <= 0) throw new Error('Math Error: log domain');
      return c(Math.log(r1) / Math.log(r0));
    case 'log2':
      if (r0 <= 0) throw new Error('Math Error: log2 domain');
      return c(Math.log2(r0));
    case 'ln':
      if (isC || r0 < 0) {
        if (!complexMode && r0 < 0) throw new Error('Math Error: ln domain');
        return cLn(a0);
      }
      if (r0 === 0) throw new Error('Math Error: ln(0)');
      return c(Math.log(r0));
    case 'exp':
      return isC ? cExp(a0) : c(Math.exp(r0));
    case 'inv':
      return cDiv(c(1), a0);
    case 'sqrt':
      if (r0 < 0 && !isC && !complexMode) throw new Error('Math Error: √ negative');
      return cSqrt(a0);
    case 'cbrt':
      return c(Math.cbrt(r0));
    case 'nthroot':
      if (r0 === 0) throw new Error('Math Error: 0th root');
      if (r1 < 0 && Number.isInteger(r0) && Math.abs(r0 % 2) === 1) {
        return c(-Math.pow(-r1, 1 / r0));
      }
      if (r1 < 0 && !complexMode) throw new Error('Math Error: even root of negative');
      return cPow(a1, cDiv(c(1), a0));
    case 'abs':
      return c(cAbs(a0));
    case 'arg':
      return c(fromRad(cArg(a0), angleUnit));
    case 'conj':
    case 'conjg':
      return c(a0.re, -a0.im);
    case 're':
    case 'rep':
      return c(a0.re);
    case 'im':
    case 'imp':
      return c(a0.im);
    case 'int':
      return c(Math.trunc(r0));
    case 'intg':
    case 'floor':
      return c(Math.floor(r0));
    case 'ceil':
      return c(Math.ceil(r0));
    case 'frac':
      return c(r0 - Math.trunc(r0));
    case 'round':
      return c(args.length === 2 ? Number(r0.toFixed(Math.max(0, Math.round(r1)))) : Math.round(r0));
    case 'sign':
      return c(Math.sign(r0));
    case 'fact':
      return c(factorial(r0));
    case 'dfact':
      return c(doubleFactorial(r0));
    case 'gamma':
      return c(gamma(r0));
    case 'lgamma': {
      const g = gamma(r0);
      if (g <= 0) throw new Error('Math Error: lgamma domain');
      return c(Math.log(g));
    }
    case 'beta':
      return c((gamma(r0) * gamma(r1)) / gamma(r0 + r1));
    case 'erf':
      return c(erfFn(r0));
    case 'erfc':
      return c(1 - erfFn(r0));
    case 'gcd':
      if (args.length === 0) throw new Error('Math Error: gcd needs arguments');
      return c(args.map((a) => a.re).reduce((acc, v) => gcd(acc, v)));
    case 'lcm':
      if (args.length === 0) throw new Error('Math Error: lcm needs arguments');
      return c(args.map((a) => a.re).reduce((acc, v) => lcm(acc, v)));
    case 'mod':
      if (r1 === 0) throw new Error('Math Error: mod 0');
      return c(((r0 % r1) + r1) % r1);
    case 'totient':
      return c(eulerTotient(r0));
    case 'isprime':
      return c(isPrimeNum(r0) ? 1 : 0);
    case 'fib':
      return c(fibonacci(r0));
    case 'npr':
      return c(nPr(r0, r1));
    case 'ncr':
      return c(nCr(r0, r1));
    case 'hypot':
      if (args.length === 0) throw new Error('Math Error: hypot needs arguments');
      return c(Math.hypot(...args.map((a) => a.re)));
    case 'clamp': {
      const lo = r1;
      const hi = (args[2] ?? c(r1)).re;
      return c(Math.min(hi, Math.max(lo, r0)));
    }
    case 'deg':
      return c((r0 * 180) / Math.PI);
    case 'rad':
      return c((r0 * Math.PI) / 180);
    case 'grad':
      return c((r0 * 200) / Math.PI);
    case 'dms': {
      const sec = (args[2] ?? c(0)).re;
      return c(r0 + r1 / 60 + sec / 3600);
    }
    case 'min':
      if (args.length === 0) throw new Error('Math Error: min needs arguments');
      return c(Math.min(...args.map((a) => a.re)));
    case 'max':
      if (args.length === 0) throw new Error('Math Error: max needs arguments');
      return c(Math.max(...args.map((a) => a.re)));
    case 'total':
      return c(args.reduce((s, a) => s + a.re, 0));
    case 'mean':
      if (args.length === 0) throw new Error('Math Error');
      return c(args.reduce((s, a) => s + a.re, 0) / args.length);
    case 'median': {
      if (args.length === 0) throw new Error('Math Error');
      const arr = args.map((a) => a.re).sort((a, b) => a - b);
      const mid = Math.floor(arr.length / 2);
      return c(arr.length % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2);
    }
    case 'var': {
      if (args.length < 2) throw new Error('Math Error: var needs ≥ 2 values');
      const vals = args.map((a) => a.re);
      const mu = vals.reduce((s, v) => s + v, 0) / vals.length;
      return c(vals.reduce((s, v) => s + (v - mu) ** 2, 0) / (vals.length - 1));
    }
    case 'stdev': {
      if (args.length < 2) throw new Error('Math Error: stdev needs ≥ 2 values');
      const vals = args.map((a) => a.re);
      const mu = vals.reduce((s, v) => s + v, 0) / vals.length;
      return c(Math.sqrt(vals.reduce((s, v) => s + (v - mu) ** 2, 0) / (vals.length - 1)));
    }
    case 'pol':
      return c(Math.hypot(r0, r1), fromRad(Math.atan2(r1, r0), angleUnit));
    case 'rec': {
      const rad = toRad(r1, angleUnit);
      return c(r0 * Math.cos(rad), r0 * Math.sin(rad));
    }
    case 'ran':
      return c(Math.random());
    case 'ranint': {
      const lo = Math.ceil(Math.min(r0, r1));
      const hi = Math.floor(Math.max(r0, r1));
      return c(Math.floor(Math.random() * (hi - lo + 1)) + lo);
    }
    default:
      throw new Error(`Unknown function: ${name}`);
  }
}

// ---------- Public Evaluation API ----------
export function evaluateExpression(
  expression: string,
  settings: CalcSettings,
  memory: MemoryMap,
  complexMode = false
): EvalResult {
  try {
    const z = evaluateRaw(expression, settings.angleUnit, memory, complexMode);
    const hasImag = Math.abs(z.im) > 1e-12;
    if (complexMode || hasImag) {
      const { rect, polar } = formatComplex(z, settings.angleUnit, settings.complexPolar);
      return {
        ok: true,
        value: hasImag ? undefined : z.re,
        complex: z,
        isComplex: hasImag,
        formatted: settings.complexPolar ? polar : rect,
        rect,
        polar,
      };
    }

    const val = z.re;
    if (!Number.isFinite(val)) {
      return { ok: true, value: val, formatted: val > 0 ? '∞' : val < 0 ? '-∞' : 'Math Error' };
    }
    const { exact, mixed } = formatExactSymbolic(val);
    return {
      ok: true,
      value: cleanZero(val),
      complex: z,
      isComplex: false,
      formatted: formatNumber(val, settings),
      exact,
      mixed,
      dms: formatDMS(val),
      eng: formatENG(val),
      fact: Number.isInteger(cleanZero(val)) ? primeFactorize(cleanZero(val)) : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      formatted: '',
      error: err instanceof Error ? err.message : 'Syntax Error',
    };
  }
}

// Quick evaluator for Table & Graph plotting
export function compileFunction(expr: string, angleUnit: AngleUnit, memory: MemoryMap): (x: number) => number {
  const clean = expr.trim();
  if (!clean) return () => NaN;
  return (xv: number) => {
    try {
      const z = evaluateRaw(clean, angleUnit, { ...memory, x: xv }, false);
      return Math.abs(z.im) < 1e-9 ? z.re : NaN;
    } catch {
      return NaN;
    }
  };
}
