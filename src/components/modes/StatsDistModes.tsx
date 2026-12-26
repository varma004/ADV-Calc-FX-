import React, { useMemo, useState } from 'react';
import {
  binomialCD,
  binomialPD,
  calcOneVarStats,
  exponentialRegression,
  inverseNormalCDF,
  linearRegression,
  logarithmicRegression,
  normalCDF,
  normalPDF,
  poissonCD,
  poissonPD,
  powerRegression,
  quadraticRegression,
} from '../../math/advancedModes';
import { formatNumber } from '../../math/engine';

export const StatsModePanel: React.FC = () => {
  const [sub, setSub] = useState<'1var' | '2var'>('1var');
  const [raw1, setRaw1] = useState('12, 15, 18, 22, 22, 25, 29, 34, 38');
  const [rawPairs, setRawPairs] = useState('1, 2.1\n2, 3.9\n3, 6.2\n4, 8.1\n5, 9.8\n6, 12.4');
  const [regType, setRegType] = useState<'linear' | 'quad' | 'log' | 'exp' | 'power'>('linear');
  const [predictX, setPredictX] = useState('7');

  const stats1 = useMemo(() => {
    try {
      const vals = raw1
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map(Number);
      if (vals.some(Number.isNaN)) return { error: 'Enter valid comma-separated numbers' };
      return { data: calcOneVarStats(vals) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Stats Error' };
    }
  }, [raw1]);

  const reg2 = useMemo(() => {
    try {
      const lines = rawPairs
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const xs: number[] = [];
      const ys: number[] = [];
      for (const l of lines) {
        const parts = l.split(/[\s,;]+/).map(Number);
        if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
          return { error: 'Each line must have an x, y pair' };
        }
        xs.push(parts[0]);
        ys.push(parts[1]);
      }
      const res =
        regType === 'linear'
          ? linearRegression(xs, ys)
          : regType === 'quad'
            ? quadraticRegression(xs, ys)
            : regType === 'log'
              ? logarithmicRegression(xs, ys)
              : regType === 'exp'
                ? exponentialRegression(xs, ys)
                : powerRegression(xs, ys);
      return { data: res, xs, ys };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Regression Error' };
    }
  }, [rawPairs, regType]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setSub('1var')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            sub === '1var' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          1-Variable
        </button>
        <button
          type="button"
          onClick={() => setSub('2var')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
            sub === '2var' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          2-Var Regression
        </button>
      </div>

      {sub === '1var' ? (
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Data values (comma or space separated)</span>
            <textarea
              rows={2}
              value={raw1}
              onChange={(e) => setRaw1(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] p-2.5 font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
            />
          </label>
          {stats1.error && <p className="text-xs text-rose-600 dark:text-rose-400">{stats1.error}</p>}
          {stats1.data && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2.5 gap-x-4 border-t border-slate-200 dark:border-slate-800 pt-3 font-mono-tabular text-xs">
              {[
                ['n', stats1.data.n],
                ['x̄ (Mean)', formatNumber(stats1.data.mean)],
                ['Σx', formatNumber(stats1.data.sumX)],
                ['Σx²', formatNumber(stats1.data.sumX2)],
                ['σx (Pop SD)', formatNumber(stats1.data.popStd)],
                ['sx (Sam SD)', formatNumber(stats1.data.samStd)],
                ['σ²x (Pop Var)', formatNumber(stats1.data.popVar)],
                ['s²x (Sam Var)', formatNumber(stats1.data.samVar)],
                ['Mode', stats1.data.mode],
                ['Min', formatNumber(stats1.data.min)],
                ['Q1', formatNumber(stats1.data.q1)],
                ['Median', formatNumber(stats1.data.median)],
                ['Q3', formatNumber(stats1.data.q3)],
                ['Max', formatNumber(stats1.data.max)],
              ].map(([k, v]) => (
                <div key={String(k)}>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{k}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{v}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400">One x, y pair per line</span>
            <select
              value={regType}
              onChange={(e) => setRegType(e.target.value as typeof regType)}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs"
            >
              <option value="linear">Linear (y = a + bx)</option>
              <option value="quad">Quadratic (y = a + bx + cx²)</option>
              <option value="log">Logarithmic (y = a + b·ln x)</option>
              <option value="exp">Exponential (y = a·eᵇˣ)</option>
              <option value="power">Power (y = a·xᵇ)</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={rawPairs}
            onChange={(e) => setRawPairs(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] p-2.5 font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
          />
          {reg2.error && <p className="text-xs text-rose-600 dark:text-rose-400">{reg2.error}</p>}
          {reg2.data && (
            <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="font-mono-tabular text-sm font-semibold text-blue-700 dark:text-sky-300 break-all">
                {reg2.data.equation}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-tabular text-xs">
                <div><div className="text-[10px] text-slate-500">r</div><div className="font-semibold">{reg2.data.r.toFixed(6)}</div></div>
                <div><div className="text-[10px] text-slate-500">r²</div><div className="font-semibold">{reg2.data.r2.toFixed(6)}</div></div>
                <div><div className="text-[10px] text-slate-500">Predict x</div>
                  <input
                    type="number"
                    value={predictX}
                    onChange={(e) => setPredictX(e.target.value)}
                    className="w-20 h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-1.5 text-xs"
                  />
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">ŷ</div>
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                    {formatNumber(reg2.data.predict(parseFloat(predictX) || 0))}
                  </div>
                </div>
              </div>
              {/* Compact SVG Scatter + Regression Line */}
              <RegressionPlot xs={reg2.xs!} ys={reg2.ys!} predict={reg2.data.predict} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RegressionPlot: React.FC<{ xs: number[]; ys: number[]; predict: (x: number) => number }> = ({ xs, ys, predict }) => {
  const w = 340;
  const h = 140;
  const pad = 20;
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const sx = (x: number) => pad + ((x - minX) / spanX) * (w - pad * 2);
  const sy = (y: number) => h - pad - ((y - minY) / spanY) * (h - pad * 2);
  const path = Array.from({ length: 40 }, (_, i) => {
    const x = minX + (spanX * i) / 39;
    return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(predict(x)).toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 rounded-lg bg-slate-100/80 dark:bg-[#0E131B] border border-slate-200 dark:border-slate-800">
      <path d={path} fill="none" stroke="#2563EB" strokeWidth="2" />
      {xs.map((x, i) => (
        <circle key={i} cx={sx(x)} cy={sy(ys[i])} r="3.5" fill="#F59E0B" />
      ))}
    </svg>
  );
};

export const DistModePanel: React.FC = () => {
  const [kind, setKind] = useState<'normalPD' | 'normalCD' | 'invNormal' | 'binomPD' | 'binomCD' | 'poisPD' | 'poisCD'>('normalCD');
  const [x, setX] = useState('1.96');
  const [lower, setLower] = useState('-1.96');
  const [upper, setUpper] = useState('1.96');
  const [mu, setMu] = useState('0');
  const [sigma, setSigma] = useState('1');
  const [area, setArea] = useState('0.95');
  const [trials, setTrials] = useState('10');
  const [prob, setProb] = useState('0.5');
  const [lambda, setLambda] = useState('3');

  const computed = useMemo(() => {
    try {
      switch (kind) {
        case 'normalPD':
          return { label: 'f(x)', val: normalPDF(Number(x), Number(mu), Number(sigma)) };
        case 'normalCD': {
          const lo = Number(lower);
          const hi = Number(upper);
          if (lo > hi) return { error: 'Lower bound must be ≤ Upper bound' };
          return {
            label: 'P(lower ≤ X ≤ upper)',
            val: normalCDF(hi, Number(mu), Number(sigma)) - normalCDF(lo, Number(mu), Number(sigma)),
          };
        }
        case 'invNormal':
          return { label: 'x (cutoff)', val: inverseNormalCDF(Number(area), Number(mu), Number(sigma)) };
        case 'binomPD':
          return { label: 'P(X = k)', val: binomialPD(Math.round(Number(x)), Math.round(Number(trials)), Number(prob)) };
        case 'binomCD':
          return { label: 'P(X ≤ k)', val: binomialCD(Math.round(Number(x)), Math.round(Number(trials)), Number(prob)) };
        case 'poisPD':
          return { label: 'P(X = k)', val: poissonPD(Math.round(Number(x)), Number(lambda)) };
        case 'poisCD':
          return { label: 'P(X ≤ k)', val: poissonCD(Math.round(Number(x)), Number(lambda)) };
      }
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Parameter Error' };
    }
  }, [kind, x, lower, upper, mu, sigma, area, trials, prob, lambda]);

  const field = (label: string, val: string, set: (v: string) => void) => (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{label}</span>
      <input
        type="number"
        step="any"
        value={val}
        onChange={(e) => set(e.target.value)}
        className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
      />
    </label>
  );

  return (
    <div className="space-y-4">
      <select
        value={kind}
        onChange={(e) => setKind(e.target.value as typeof kind)}
        className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 text-xs font-medium"
      >
        <option value="normalPD">Normal Probability Density (PD)</option>
        <option value="normalCD">Normal Cumulative Distribution (CD)</option>
        <option value="invNormal">Inverse Normal</option>
        <option value="binomPD">Binomial PD</option>
        <option value="binomCD">Binomial CD</option>
        <option value="poisPD">Poisson PD</option>
        <option value="poisCD">Poisson CD</option>
      </select>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {kind === 'normalPD' && (<>{field('x', x, setX)}{field('Mean (μ)', mu, setMu)}{field('Std Dev (σ)', sigma, setSigma)}</>)}
        {kind === 'normalCD' && (<>{field('Lower', lower, setLower)}{field('Upper', upper, setUpper)}{field('Mean (μ)', mu, setMu)}{field('Std Dev (σ)', sigma, setSigma)}</>)}
        {kind === 'invNormal' && (<>{field('Area (0 < p < 1)', area, setArea)}{field('Mean (μ)', mu, setMu)}{field('Std Dev (σ)', sigma, setSigma)}</>)}
        {(kind === 'binomPD' || kind === 'binomCD') && (<>{field('k (successes)', x, setX)}{field('n (trials)', trials, setTrials)}{field('p (probability)', prob, setProb)}</>)}
        {(kind === 'poisPD' || kind === 'poisCD') && (<>{field('k (events)', x, setX)}{field('Mean (λ)', lambda, setLambda)}</>)}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
        {'error' in computed ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">{computed.error}</p>
        ) : (
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{computed.label}</div>
            <div className="mt-1 text-2xl font-mono-tabular font-semibold text-slate-900 dark:text-white">
              {computed.val.toPrecision(8)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
