import React, { useMemo, useState } from 'react';
import {
  solveLinearSystem,
  solvePolynomial,
  solveQuadraticInequality,
} from '../../math/advancedModes';
import { formatComplex, formatNumber } from '../../math/engine';

export const EquationModePanel: React.FC = () => {
  const [sub, setSub] = useState<'simul' | 'poly'>('poly');
  const [unknowns, setUnknowns] = useState<2 | 3 | 4>(2);
  const [degree, setDegree] = useState<2 | 3 | 4>(2);

  const [linMat, setLinMat] = useState<number[][]>([
    [2, 1, 0, 0],
    [1, -3, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]);
  const [linB, setLinB] = useState<number[]>([5, -1, 0, 0]);
  const [polyCoeffs, setPolyCoeffs] = useState<number[]>([1, -5, 6, 0, 0]);

  const simulRes = useMemo(() => {
    try {
      const A = linMat.slice(0, unknowns).map((r) => r.slice(0, unknowns));
      const b = linB.slice(0, unknowns);
      return { values: solveLinearSystem(A, b) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'No unique solution' };
    }
  }, [linMat, linB, unknowns]);

  const polyRes = useMemo(() => {
    try {
      const cs = polyCoeffs.slice(0, degree + 1);
      return { roots: solvePolynomial(cs) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Polynomial Error' };
    }
  }, [polyCoeffs, degree]);

  const vars = ['x', 'y', 'z', 'w'];
  const polyLabels = ['a', 'b', 'c', 'd', 'e'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSub('poly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              sub === 'poly' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Polynomial
          </button>
          <button
            type="button"
            onClick={() => setSub('simul')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              sub === 'simul' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Simultaneous
          </button>
        </div>

        {sub === 'poly' ? (
          <select
            value={degree}
            onChange={(e) => setDegree(Number(e.target.value) as 2 | 3 | 4)}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs"
          >
            <option value={2}>Degree 2 (Quadratic)</option>
            <option value={3}>Degree 3 (Cubic)</option>
            <option value={4}>Degree 4 (Quartic)</option>
          </select>
        ) : (
          <select
            value={unknowns}
            onChange={(e) => setUnknowns(Number(e.target.value) as 2 | 3 | 4)}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs"
          >
            <option value={2}>2 Unknowns</option>
            <option value={3}>3 Unknowns</option>
            <option value={4}>4 Unknowns</option>
          </select>
        )}
      </div>

      {sub === 'poly' ? (
        <div className="space-y-3">
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            {Array.from({ length: degree + 1 }, (_, i) => {
              const p = degree - i;
              return `${polyLabels[i]}${p === 0 ? '' : p === 1 ? 'x' : `x^${p}`}`;
            }).join(' + ')}{' '}
            = 0
          </div>
          <div className={`grid gap-2 ${degree === 2 ? 'grid-cols-3' : degree === 3 ? 'grid-cols-4' : 'grid-cols-5'}`}>
            {Array.from({ length: degree + 1 }, (_, i) => (
              <label key={i} className="flex flex-col gap-1">
                <span className="text-[10px] font-mono-tabular text-slate-500">{polyLabels[i]}</span>
                <input
                  type="number"
                  step="any"
                  value={polyCoeffs[i]}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setPolyCoeffs((prev) => prev.map((c, j) => (j === i ? (Number.isNaN(v) ? 0 : v) : c)));
                  }}
                  className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 text-center font-mono-tabular text-xs"
                />
              </label>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5">
            {polyRes.error ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{polyRes.error}</p>
            ) : (
              polyRes.roots?.map((r, idx) => (
                <div key={idx} className="flex items-center justify-between font-mono-tabular text-sm">
                  <span className="text-slate-500 dark:text-slate-400">x{idx + 1}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatComplex(r).rect}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            {Array.from({ length: unknowns }, (_, r) => (
              <div key={r} className="flex items-center gap-1.5">
                {Array.from({ length: unknowns }, (_, c) => (
                  <div key={c} className="flex items-center gap-1 flex-1 min-w-0">
                    <input
                      type="number"
                      step="any"
                      value={linMat[r][c]}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setLinMat((prev) =>
                          prev.map((row, ri) =>
                            ri === r ? row.map((cell, ci) => (ci === c ? (Number.isNaN(v) ? 0 : v) : cell)) : row
                          )
                        );
                      }}
                      className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-1.5 text-center font-mono-tabular text-xs"
                    />
                    <span className="text-[11px] font-mono-tabular text-slate-500">{vars[c]}</span>
                  </div>
                ))}
                <span className="text-xs font-mono-tabular text-slate-400">=</span>
                <input
                  type="number"
                  step="any"
                  value={linB[r]}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setLinB((prev) => prev.map((cell, ri) => (ri === r ? (Number.isNaN(v) ? 0 : v) : cell)));
                  }}
                  className="w-16 h-9 rounded-lg border border-blue-400/50 dark:border-blue-600/50 bg-white dark:bg-[#141A24] px-1.5 text-center font-mono-tabular text-xs"
                />
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5">
            {simulRes.error ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{simulRes.error}</p>
            ) : (
              simulRes.values?.map((val, idx) => (
                <div key={idx} className="flex items-center justify-between font-mono-tabular text-sm">
                  <span className="text-slate-500 dark:text-slate-400">{vars[idx]}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{formatNumber(val)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const RatioModePanel: React.FC = () => {
  const [form, setForm] = useState<'left' | 'right'>('left');
  const [a, setA] = useState('3');
  const [b, setB] = useState('4');
  const [c, setC] = useState('15');
  const [d, setD] = useState('20');

  const result = useMemo(() => {
    const na = parseFloat(a), nb = parseFloat(b), nc = parseFloat(c), nd = parseFloat(d);
    if (!Number.isFinite(na) || !Number.isFinite(nb)) return 'Enter valid numbers';
    if (form === 'left') {
      if (!Number.isFinite(nd)) return 'Enter valid numbers';
      if (!nb) return 'Division by zero (B = 0)';
      return formatNumber((na * nd) / nb);
    }
    if (!Number.isFinite(nc)) return 'Enter valid numbers';
    if (!na) return 'Division by zero (A = 0)';
    return formatNumber((nb * nc) / na);
  }, [form, a, b, c, d]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        <button type="button" onClick={() => setForm('left')} className={`px-3 py-1.5 text-xs font-mono-tabular font-semibold rounded-md cursor-pointer ${form === 'left' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>A : B = X : D</button>
        <button type="button" onClick={() => setForm('right')} className={`px-3 py-1.5 text-xs font-mono-tabular font-semibold rounded-md cursor-pointer ${form === 'right' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>A : B = C : X</button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">A</span><input type="number" value={a} onChange={(e) => setA(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">B</span><input type="number" value={b} onChange={(e) => setB(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        {form === 'left' ? (
          <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">D</span><input type="number" value={d} onChange={(e) => setD(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        ) : (
          <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">C</span><input type="number" value={c} onChange={(e) => setC(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        )}
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
        <div className="text-xs text-slate-500">Solution X</div>
        <div className="mt-1 text-2xl font-mono-tabular font-semibold text-slate-900 dark:text-white">{result}</div>
      </div>
    </div>
  );
};

export const InequalityModePanel: React.FC = () => {
  const [a, setA] = useState('1');
  const [b, setB] = useState('-3');
  const [c, setC] = useState('-4');
  const [op, setOp] = useState<'>' | '>=' | '<' | '<='>('<=');

  const solution = useMemo(() => {
    try {
      return { text: solveQuadraticInequality(Number(a), Number(b), Number(c), op) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Error' };
    }
  }, [a, b, c, op]);

  return (
    <div className="space-y-4">
      <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
        ax² + bx + c {op} 0
      </div>
      <div className="grid grid-cols-4 gap-2">
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">a</span><input type="number" value={a} onChange={(e) => setA(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">b</span><input type="number" value={b} onChange={(e) => setB(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">c</span><input type="number" value={c} onChange={(e) => setC(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Sign</span>
          <select value={op} onChange={(e) => setOp(e.target.value as typeof op)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs">
            <option value=">">&gt; 0</option>
            <option value=">=">≥ 0</option>
            <option value="<">&lt; 0</option>
            <option value="<=">≤ 0</option>
          </select>
        </label>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
        {'error' in solution ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">{solution.error}</p>
        ) : (
          <div>
            <div className="text-xs text-slate-500">Interval Solution</div>
            <div className="mt-1 text-lg font-mono-tabular font-semibold text-slate-900 dark:text-white">{solution.text}</div>
          </div>
        )}
      </div>
    </div>
  );
};
