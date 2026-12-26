import type { Complex } from './types';

// ---------- Base-N (32-bit signed two's complement) ----------
export type BaseKind = 2 | 8 | 10 | 16;

export function parseBaseN(input: string, base: BaseKind): number {
  const clean = input.trim().replace(/\s+/g, '').toUpperCase();
  if (!clean) return 0;
  const neg = clean.startsWith('-');
  const body = neg ? clean.slice(1) : clean;
  const valid =
    base === 2 ? /^[01]+$/ : base === 8 ? /^[0-7]+$/ : base === 10 ? /^[0-9]+$/ : /^[0-9A-F]+$/;
  if (!valid.test(body)) throw new Error(`Invalid base-${base} value`);
  const parsed = parseInt(body, base);
  return (neg ? -parsed : parsed) | 0;
}

export function formatBaseN(val: number, base: BaseKind): string {
  const int32 = val | 0;
  if (base === 10) return String(int32);
  const unsigned = int32 >>> 0;
  const raw = unsigned.toString(base).toUpperCase();
  if (base === 2) {
    const padded = raw.padStart(Math.ceil(raw.length / 4) * 4, '0');
    return padded.replace(/(.{4})(?=.)/g, '$1 ');
  }
  return raw;
}

// ---------- Matrix Operations (up to 4x4) ----------
export type MatrixData = number[][];

export function matAdd(A: MatrixData, B: MatrixData): MatrixData {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Dimension mismatch for addition');
  }
  return A.map((row, r) => row.map((v, c) => v + B[r][c]));
}

export function matSub(A: MatrixData, B: MatrixData): MatrixData {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Dimension mismatch for subtraction');
  }
  return A.map((row, r) => row.map((v, c) => v - B[r][c]));
}

export function matScale(A: MatrixData, k: number): MatrixData {
  return A.map((row) => row.map((v) => v * k));
}

export function matMul(A: MatrixData, B: MatrixData): MatrixData {
  if (A[0].length !== B.length) {
    throw new Error(`Cannot multiply ${A.length}×${A[0].length} by ${B.length}×${B[0].length}`);
  }
  return A.map((row) =>
    B[0].map((_, c) => row.reduce((sum, v, k) => sum + v * B[k][c], 0))
  );
}

export function matTranspose(A: MatrixData): MatrixData {
  return A[0].map((_, c) => A.map((row) => row[c]));
}

export function matTrace(A: MatrixData): number {
  if (A.length !== A[0].length) throw new Error('Matrix must be square');
  return A.reduce((s, row, i) => s + row[i], 0);
}

export function matDet(A: MatrixData): number {
  const n = A.length;
  if (n !== A[0].length) throw new Error('Matrix must be square');
  if (n === 1) return A[0][0];
  if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  // Gaussian elimination with partial pivoting
  const M = A.map((r) => [...r]);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[pivot][i])) pivot = r;
    }
    if (Math.abs(M[pivot][i]) < 1e-13) return 0;
    if (pivot !== i) {
      [M[i], M[pivot]] = [M[pivot], M[i]];
      det = -det;
    }
    det *= M[i][i];
    for (let r = i + 1; r < n; r++) {
      const f = M[r][i] / M[i][i];
      for (let c = i + 1; c < n; c++) M[r][c] -= f * M[i][c];
    }
  }
  return det;
}

export function matInverse(A: MatrixData): MatrixData {
  const n = A.length;
  if (n !== A[0].length) throw new Error('Matrix must be square');
  const aug = A.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(aug[r][i]) > Math.abs(aug[pivot][i])) pivot = r;
    }
    if (Math.abs(aug[pivot][i]) < 1e-13) throw new Error('Matrix is singular (non-invertible)');
    if (pivot !== i) [aug[i], aug[pivot]] = [aug[pivot], aug[i]];
    const diag = aug[i][i];
    for (let c = 0; c < 2 * n; c++) aug[i][c] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = aug[r][i];
      for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[i][c];
    }
  }
  return aug.map((row) => row.slice(n).map((v) => (Math.abs(v) < 1e-12 ? 0 : v)));
}

export function matRREF(A: MatrixData): MatrixData {
  const M = A.map((r) => [...r]);
  const rows = M.length;
  const cols = M[0].length;
  let lead = 0;
  for (let r = 0; r < rows; r++) {
    if (lead >= cols) break;
    let i = r;
    while (Math.abs(M[i][lead]) < 1e-12) {
      i++;
      if (i === rows) {
        i = r;
        lead++;
        if (lead === cols) return M.map((rw) => rw.map((v) => (Math.abs(v) < 1e-11 ? 0 : v)));
      }
    }
    [M[i], M[r]] = [M[r], M[i]];
    const lv = M[r][lead];
    M[r] = M[r].map((v) => v / lv);
    for (let j = 0; j < rows; j++) {
      if (j !== r) {
        const f = M[j][lead];
        M[j] = M[j].map((v, c) => v - f * M[r][c]);
      }
    }
    lead++;
  }
  return M.map((rw) => rw.map((v) => (Math.abs(v) < 1e-11 ? 0 : v)));
}

export function matRank(A: MatrixData): number {
  const rref = matRREF(A);
  return rref.filter((row) => row.some((v) => Math.abs(v) > 1e-10)).length;
}

export function matFrobenius(A: MatrixData): number {
  let sum = 0;
  for (const row of A) for (const v of row) sum += v * v;
  return Math.sqrt(sum);
}

export function matPower(A: MatrixData, n: number): MatrixData {
  if (A.length !== A[0].length) throw new Error('Matrix must be square');
  const k = Math.round(n);
  if (k < 0) return matPower(matInverse(A), -k);
  const sz = A.length;
  let result: MatrixData = Array.from({ length: sz }, (_, r) =>
    Array.from({ length: sz }, (_, c) => (r === c ? 1 : 0))
  );
  let base = A.map((r) => [...r]);
  let exp = k;
  while (exp > 0) {
    if (exp & 1) result = matMul(result, base);
    base = matMul(base, base);
    exp >>= 1;
  }
  return result;
}

// ---------- Vector Operations (2D / 3D) ----------
export function vecAdd(a: number[], b: number[]): number[] {
  return a.map((v, i) => v + (b[i] ?? 0));
}
export function vecSub(a: number[], b: number[]): number[] {
  return a.map((v, i) => v - (b[i] ?? 0));
}
export function vecDot(a: number[], b: number[]): number {
  return a.reduce((s, v, i) => s + v * (b[i] ?? 0), 0);
}
export function vecCross(a: number[], b: number[]): number[] {
  const ax = a[0] ?? 0, ay = a[1] ?? 0, az = a[2] ?? 0;
  const bx = b[0] ?? 0, by = b[1] ?? 0, bz = b[2] ?? 0;
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}
export function vecMag(a: number[]): number {
  return Math.hypot(...a);
}
export function vecUnit(a: number[]): number[] {
  const m = vecMag(a);
  if (m === 0) throw new Error('Zero vector has no unit vector');
  return a.map((v) => v / m);
}
export function vecAngleDeg(a: number[], b: number[]): number {
  const ma = vecMag(a);
  const mb = vecMag(b);
  if (ma === 0 || mb === 0) throw new Error('Zero vector angle undefined');
  const cos = Math.max(-1, Math.min(1, vecDot(a, b) / (ma * mb)));
  return (Math.acos(cos) * 180) / Math.PI;
}
export function vecProjection(a: number[], b: number[]): number[] {
  const denom = vecDot(b, b);
  if (denom === 0) throw new Error('Cannot project onto zero vector');
  const scale = vecDot(a, b) / denom;
  return b.map((v) => v * scale);
}

// ---------- Statistics ----------
export interface OneVarStats {
  n: number;
  mean: number;
  sumX: number;
  sumX2: number;
  popVar: number;
  popStd: number;
  samVar: number;
  samStd: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  mode: string;
}

function percentile(sorted: number[], p: number): number {
  const pos = (sorted.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export function calcOneVarStats(values: number[]): OneVarStats {
  if (values.length === 0) throw new Error('Enter at least one number');
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sumX = sorted.reduce((s, v) => s + v, 0);
  const sumX2 = sorted.reduce((s, v) => s + v * v, 0);
  const mean = sumX / n;
  const popVar = Math.max(0, sumX2 / n - mean * mean);
  const samVar = n > 1 ? Math.max(0, (sumX2 - n * mean * mean) / (n - 1)) : 0;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes = Array.from(freq.entries())
    .filter(([, f]) => f === maxFreq && maxFreq > 1)
    .map(([v]) => v);

  return {
    n,
    mean,
    sumX,
    sumX2,
    popVar,
    popStd: Math.sqrt(popVar),
    samVar,
    samStd: Math.sqrt(samVar),
    min: sorted[0],
    q1: percentile(sorted, 0.25),
    median: percentile(sorted, 0.5),
    q3: percentile(sorted, 0.75),
    max: sorted[n - 1],
    mode: modes.length > 0 ? modes.join(', ') : 'None',
  };
}

export interface RegressionResult {
  type: string;
  equation: string;
  a: number;
  b: number;
  c?: number;
  r: number;
  r2: number;
  predict: (x: number) => number;
}

export function linearRegression(xs: number[], ys: number[]): RegressionResult {
  const n = xs.length;
  if (n < 2) throw new Error('Need at least 2 (x, y) pairs');
  const sx = xs.reduce((s, v) => s + v, 0);
  const sy = ys.reduce((s, v) => s + v, 0);
  const sxx = xs.reduce((s, v) => s + v * v, 0);
  const syy = ys.reduce((s, v) => s + v * v, 0);
  const sxy = xs.reduce((s, v, i) => s + v * ys[i], 0);
  const denom = n * sxx - sx * sx;
  if (Math.abs(denom) < 1e-14) throw new Error('Undefined regression (constant x)');
  const b = (n * sxy - sx * sy) / denom;
  const a = (sy - b * sx) / n;
  const rDenom = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  const r = rDenom === 0 ? 0 : (n * sxy - sx * sy) / rDenom;
  return {
    type: 'Linear (y = a + bx)',
    equation: `y = ${a.toFixed(4)} ${b >= 0 ? '+' : '−'} ${Math.abs(b).toFixed(4)}x`,
    a,
    b,
    r,
    r2: r * r,
    predict: (x) => a + b * x,
  };
}

export function quadraticRegression(xs: number[], ys: number[]): RegressionResult {
  const n = xs.length;
  if (n < 3) throw new Error('Need at least 3 (x, y) pairs');
  const sx = xs.reduce((s, v) => s + v, 0);
  const sx2 = xs.reduce((s, v) => s + v ** 2, 0);
  const sx3 = xs.reduce((s, v) => s + v ** 3, 0);
  const sx4 = xs.reduce((s, v) => s + v ** 4, 0);
  const sy = ys.reduce((s, v) => s + v, 0);
  const sxy = xs.reduce((s, v, i) => s + v * ys[i], 0);
  const sx2y = xs.reduce((s, v, i) => s + v ** 2 * ys[i], 0);

  const sol = solveLinearSystem(
    [
      [n, sx, sx2],
      [sx, sx2, sx3],
      [sx2, sx3, sx4],
    ],
    [sy, sxy, sx2y]
  );
  const [a, b, c] = sol;
  const yMean = sy / n;
  const ssTot = ys.reduce((s, y) => s + (y - yMean) ** 2, 0);
  const ssRes = ys.reduce((s, y, i) => s + (y - (a + b * xs[i] + c * xs[i] ** 2)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return {
    type: 'Quadratic (y = a + bx + cx²)',
    equation: `y = ${a.toFixed(4)} ${b >= 0 ? '+' : '−'} ${Math.abs(b).toFixed(4)}x ${c >= 0 ? '+' : '−'} ${Math.abs(c).toFixed(4)}x²`,
    a,
    b,
    c,
    r: Math.sqrt(r2),
    r2,
    predict: (x) => a + b * x + c * x * x,
  };
}

export function logarithmicRegression(xs: number[], ys: number[]): RegressionResult {
  if (xs.some((x) => x <= 0)) throw new Error('Log regression requires all x > 0');
  const lin = linearRegression(xs.map(Math.log), ys);
  return {
    type: 'Logarithmic (y = a + b·ln(x))',
    equation: `y = ${lin.a.toFixed(4)} ${lin.b >= 0 ? '+' : '−'} ${Math.abs(lin.b).toFixed(4)}·ln(x)`,
    a: lin.a,
    b: lin.b,
    r: lin.r,
    r2: lin.r2,
    predict: (x) => lin.a + lin.b * Math.log(x),
  };
}

export function exponentialRegression(xs: number[], ys: number[]): RegressionResult {
  if (ys.some((y) => y <= 0)) throw new Error('Exp regression requires all y > 0');
  const lin = linearRegression(xs, ys.map(Math.log));
  const a = Math.exp(lin.a);
  const b = lin.b;
  return {
    type: 'Exponential (y = a·e^(bx))',
    equation: `y = ${a.toFixed(4)}·e^(${b.toFixed(4)}x)`,
    a,
    b,
    r: lin.r,
    r2: lin.r2,
    predict: (x) => a * Math.exp(b * x),
  };
}

export function powerRegression(xs: number[], ys: number[]): RegressionResult {
  if (xs.some((x) => x <= 0) || ys.some((y) => y <= 0)) {
    throw new Error('Power regression requires all x > 0 and y > 0');
  }
  const lin = linearRegression(xs.map(Math.log), ys.map(Math.log));
  const a = Math.exp(lin.a);
  const b = lin.b;
  return {
    type: 'Power (y = a·x^b)',
    equation: `y = ${a.toFixed(4)}·x^(${b.toFixed(4)})`,
    a,
    b,
    r: lin.r,
    r2: lin.r2,
    predict: (x) => a * Math.pow(x, b),
  };
}

// ---------- Distributions ----------
export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalPDF(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) throw new Error('σ must be > 0');
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCDF(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) throw new Error('σ must be > 0');
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

// Peter Acklam's rational approximation for Inverse Normal CDF
export function inverseNormalCDF(p: number, mu = 0, sigma = 1): number {
  if (p <= 0 || p >= 1) throw new Error('Area p must be between 0 and 1');
  if (sigma <= 0) throw new Error('σ must be > 0');
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const plow = 0.02425;
  const phigh = 1 - plow;
  let z: number;
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= phigh) {
    const q = p - 0.5;
    const r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
         ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return mu + sigma * z;
}

function logFact(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

export function binomialPD(k: number, n: number, p: number): number {
  if (!Number.isInteger(k) || !Number.isInteger(n) || k < 0 || k > n || p < 0 || p > 1) {
    throw new Error('Invalid Binomial parameters');
  }
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
export function binomialCD(k: number, n: number, p: number): number {
  let sum = 0;
  for (let i = 0; i <= Math.min(k, n); i++) sum += binomialPD(i, n, p);
  return Math.min(1, sum);
}

export function poissonPD(k: number, lambda: number): number {
  if (!Number.isInteger(k) || k < 0 || lambda <= 0) {
    throw new Error('Invalid Poisson parameters');
  }
  return Math.exp(k * Math.log(lambda) - lambda - logFact(k));
}
export function poissonCD(k: number, lambda: number): number {
  let sum = 0;
  for (let i = 0; i <= k; i++) sum += poissonPD(i, lambda);
  return Math.min(1, sum);
}

// ---------- Equation Solvers ----------
export function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = A.length;
  const aug = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(aug[r][i]) > Math.abs(aug[pivot][i])) pivot = r;
    }
    if (Math.abs(aug[pivot][i]) < 1e-13) throw new Error('System has no unique solution');
    if (pivot !== i) [aug[i], aug[pivot]] = [aug[pivot], aug[i]];
    const diag = aug[i][i];
    for (let c = i; c <= n; c++) aug[i][c] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = aug[r][i];
      for (let c = i; c <= n; c++) aug[r][c] -= f * aug[i][c];
    }
  }
  return aug.map((row) => (Math.abs(row[n]) < 1e-12 ? 0 : row[n]));
}

// Durand-Kerner complex polynomial root solver (coeffs highest degree first)
export function solvePolynomial(coeffs: number[]): Complex[] {
  let c = [...coeffs];
  while (c.length > 1 && Math.abs(c[0]) < 1e-14) c.shift();
  const deg = c.length - 1;
  if (deg < 1) throw new Error('Degree must be at least 1');
  if (deg === 1) return [{ re: -c[1] / c[0], im: 0 }];
  if (deg === 2) {
    const [a, b, k] = c;
    const disc = b * b - 4 * a * k;
    if (disc >= 0) {
      const sd = Math.sqrt(disc);
      return [
        { re: (-b + sd) / (2 * a), im: 0 },
        { re: (-b - sd) / (2 * a), im: 0 },
      ];
    }
    const sd = Math.sqrt(-disc);
    return [
      { re: -b / (2 * a), im: sd / (2 * a) },
      { re: -b / (2 * a), im: -sd / (2 * a) },
    ];
  }

  // Normalize leading coeff to 1
  const lead = c[0];
  const p = c.map((v) => v / lead);

  const evalPoly = (z: Complex): Complex => {
    let acc: Complex = { re: p[0], im: 0 };
    for (let i = 1; i < p.length; i++) {
      acc = {
        re: acc.re * z.re - acc.im * z.im + p[i],
        im: acc.re * z.im + acc.im * z.re,
      };
    }
    return acc;
  };

  // Seed roots on a circle
  const roots: Complex[] = Array.from({ length: deg }, (_, k) => {
    const angle = (2 * Math.PI * k) / deg + 0.37;
    return { re: Math.cos(angle) * 1.15, im: Math.sin(angle) * 1.15 };
  });

  for (let iter = 0; iter < 500; iter++) {
    let maxShift = 0;
    for (let i = 0; i < deg; i++) {
      const zi = roots[i];
      const fz = evalPoly(zi);
      let prod: Complex = { re: 1, im: 0 };
      for (let j = 0; j < deg; j++) {
        if (i === j) continue;
        const dr = zi.re - roots[j].re;
        const di = zi.im - roots[j].im;
        prod = { re: prod.re * dr - prod.im * di, im: prod.re * di + prod.im * dr };
      }
      const denom = prod.re * prod.re + prod.im * prod.im;
      if (denom < 1e-30) continue;
      const shiftRe = (fz.re * prod.re + fz.im * prod.im) / denom;
      const shiftIm = (fz.im * prod.re - fz.re * prod.im) / denom;
      roots[i] = { re: zi.re - shiftRe, im: zi.im - shiftIm };
      maxShift = Math.max(maxShift, Math.hypot(shiftRe, shiftIm));
    }
    if (maxShift < 1e-12) break;
  }

  return roots
    .map((r) => ({ re: Math.abs(r.re) < 1e-10 ? 0 : r.re, im: Math.abs(r.im) < 1e-10 ? 0 : r.im }))
    .sort((a, b) => (Math.abs(a.im) === Math.abs(b.im) ? a.re - b.re : Math.abs(a.im) - Math.abs(b.im)));
}

// ---------- Quadratic Inequality Solver ----------
export function solveQuadraticInequality(a: number, b: number, c: number, op: '>' | '>=' | '<' | '<='): string {
  if (Math.abs(a) < 1e-13) throw new Error('Coefficient a cannot be 0');
  const disc = b * b - 4 * a * c;
  const strict = op === '>' || op === '<';
  const wantPos = op === '>' || op === '>=';
  const open = strict ? '(' : '[';
  const close = strict ? ')' : ']';

  if (disc < 0) {
    const alwaysPos = a > 0;
    return alwaysPos === wantPos ? 'All real numbers (−∞, ∞)' : 'No real solution (∅)';
  }
  if (Math.abs(disc) < 1e-12) {
    const r = -b / (2 * a);
    const rs = Number(r.toFixed(6));
    if (a > 0) {
      if (op === '>=') return 'All real numbers (−∞, ∞)';
      if (op === '>') return `x ≠ ${rs}`;
      if (op === '<=') return `x = ${rs}`;
      return 'No real solution (∅)';
    } else {
      if (op === '<=') return 'All real numbers (−∞, ∞)';
      if (op === '<') return `x ≠ ${rs}`;
      if (op === '>=') return `x = ${rs}`;
      return 'No real solution (∅)';
    }
  }
  const r1 = (-b - Math.sqrt(disc)) / (2 * a);
  const r2 = (-b + Math.sqrt(disc)) / (2 * a);
  const lo = Number(Math.min(r1, r2).toFixed(6));
  const hi = Number(Math.max(r1, r2).toFixed(6));
  const outside = (a > 0 && wantPos) || (a < 0 && !wantPos);
  if (outside) {
    return `x ∈ (−∞, ${lo}${close} ∪ ${open}${hi}, ∞)`;
  }
  return `x ∈ ${open}${lo}, ${hi}${close}`;
}
