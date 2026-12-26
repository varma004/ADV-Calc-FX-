import React, { useState } from 'react';
import {
  matAdd,
  matDet,
  matFrobenius,
  matInverse,
  matMul,
  matPower,
  matRank,
  matRREF,
  matScale,
  matSub,
  matTrace,
  matTranspose,
  vecAdd,
  vecAngleDeg,
  vecCross,
  vecDot,
  vecMag,
  vecProjection,
  vecSub,
  vecUnit,
  type MatrixData,
} from '../../math/advancedModes';
import { formatNumber } from '../../math/engine';

function makeMatrix(rows: number, cols: number, prev?: MatrixData): MatrixData {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? (r === c ? 1 : 0))
  );
}

export const MatrixModePanel: React.FC = () => {
  const [sizeA, setSizeA] = useState<[number, number]>([3, 3]);
  const [sizeB, setSizeB] = useState<[number, number]>([3, 3]);
  const [matA, setMatA] = useState<MatrixData>([
    [2, 1, 0],
    [1, 3, -1],
    [0, -1, 2],
  ]);
  const [matB, setMatB] = useState<MatrixData>([
    [1, 0, 2],
    [-1, 2, 1],
    [3, 1, 0],
  ]);
  const [scalar, setScalar] = useState('2');
  const [outMatrix, setOutMatrix] = useState<MatrixData | null>(null);
  const [outScalar, setOutScalar] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const resizeA = (r: number, c: number) => {
    setSizeA([r, c]);
    setMatA((prev) => makeMatrix(r, c, prev));
  };
  const resizeB = (r: number, c: number) => {
    setSizeB([r, c]);
    setMatB((prev) => makeMatrix(r, c, prev));
  };

  const run = (opLabel: string, fn: () => { mat?: MatrixData; scalar?: number }) => {
    setError(null);
    setOutMatrix(null);
    setOutScalar(null);
    setLabel(opLabel);
    try {
      const res = fn();
      if (res.mat) setOutMatrix(res.mat);
      if (res.scalar !== undefined) setOutScalar(formatNumber(res.scalar));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Matrix Error');
    }
  };

  const renderGrid = (
    title: string,
    mat: MatrixData,
    setMat: React.Dispatch<React.SetStateAction<MatrixData>>,
    size: [number, number],
    onResize: (r: number, c: number) => void
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
        <div className="flex items-center gap-1 text-xs font-mono-tabular">
          <select
            value={size[0]}
            onChange={(e) => onResize(Number(e.target.value), size[1])}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span className="text-slate-400">×</span>
          <select
            value={size[1]}
            onChange={(e) => onResize(size[0], Number(e.target.value))}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${size[1]}, minmax(0, 1fr))` }}
      >
        {mat.map((row, r) =>
          row.map((val, c) => (
            <input
              key={`${r}-${c}`}
              type="number"
              step="any"
              value={val}
              onChange={(e) => {
                const v = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setMat((prev) => prev.map((rw, ri) => rw.map((cell, ci) => (ri === r && ci === c ? (Number.isNaN(v) ? 0 : v) : cell))));
              }}
              className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 text-center font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {renderGrid('Matrix A', matA, setMatA, sizeA, resizeA)}
        {renderGrid('Matrix B', matB, setMatB, sizeB, resizeB)}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run('A + B', () => ({ mat: matAdd(matA, matB) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">A + B</button>
        <button type="button" onClick={() => run('A − B', () => ({ mat: matSub(matA, matB) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">A − B</button>
        <button type="button" onClick={() => run('A × B', () => ({ mat: matMul(matA, matB) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">A × B</button>
        <button type="button" onClick={() => run('det(A)', () => ({ scalar: matDet(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">det(A)</button>
        <button type="button" onClick={() => run('det(B)', () => ({ scalar: matDet(matB) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">det(B)</button>
        <button type="button" onClick={() => run('A⁻¹', () => ({ mat: matInverse(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">A⁻¹</button>
        <button type="button" onClick={() => run('Aᵀ', () => ({ mat: matTranspose(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">Aᵀ</button>
        <button type="button" onClick={() => run('Tr(A)', () => ({ scalar: matTrace(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">Tr(A)</button>
        <button type="button" onClick={() => run('RREF(A)', () => ({ mat: matRREF(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">RREF(A)</button>
        <button type="button" onClick={() => run('Rank(A)', () => ({ scalar: matRank(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">Rank(A)</button>
        <button type="button" onClick={() => run('‖A‖F', () => ({ scalar: matFrobenius(matA) }))} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">‖A‖F</button>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={scalar}
            onChange={(e) => setScalar(e.target.value)}
            aria-label="Scalar or exponent"
            className="w-14 h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-1.5 text-center font-mono-tabular text-xs"
          />
          <button type="button" onClick={() => { const k = parseFloat(scalar); run(`${Number.isNaN(k) ? 0 : k} · A`, () => ({ mat: matScale(matA, Number.isNaN(k) ? 0 : k) })); }} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">k·A</button>
          <button type="button" onClick={() => { const parsed = parseFloat(scalar); const k = Number.isNaN(parsed) ? 2 : Math.round(parsed); run(`A^${k}`, () => ({ mat: matPower(matA, k) })); }} className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-blue-600/10 hover:border-blue-500/50 cursor-pointer transition-colors">Aᵏ</button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-mono-tabular text-rose-600 dark:text-rose-400">{error}</p>
      )}

      {(outScalar !== null || outMatrix) && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Result · {label}</div>
          {outScalar !== null && (
            <div className="text-2xl font-mono-tabular font-semibold text-slate-900 dark:text-white">{outScalar}</div>
          )}
          {outMatrix && (
            <div
              className="grid gap-1.5 max-w-md"
              style={{ gridTemplateColumns: `repeat(${outMatrix[0].length}, minmax(0, 1fr))` }}
            >
              {outMatrix.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="h-9 rounded-lg bg-slate-100 dark:bg-[#141A24] border border-slate-200 dark:border-slate-800 flex items-center justify-center font-mono-tabular text-xs text-slate-900 dark:text-slate-100"
                  >
                    {formatNumber(val)}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const VectorModePanel: React.FC = () => {
  const [dim, setDim] = useState<2 | 3>(3);
  const [vecA, setVecA] = useState<number[]>([3, -2, 5]);
  const [vecB, setVecB] = useState<number[]>([1, 4, -2]);
  const [outLabel, setOutLabel] = useState('');
  const [outVal, setOutVal] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const aSlice = vecA.slice(0, dim);
  const bSlice = vecB.slice(0, dim);

  const run = (label: string, fn: () => number | number[]) => {
    setError(null);
    setOutLabel(label);
    try {
      const res = fn();
      if (Array.isArray(res)) {
        setOutVal(`(${res.map((n) => formatNumber(n)).join(', ')})`);
      } else {
        setOutVal(formatNumber(res));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Vector Error');
    }
  };

  const labels = ['x (i)', 'y (j)', 'z (k)'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Dimension</span>
        <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
          {([2, 3] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDim(d)}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                dim === d
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {(['Vector A', 'Vector B'] as const).map((name, idx) => {
        const vec = idx === 0 ? vecA : vecB;
        const setVec = idx === 0 ? setVecA : setVecB;
        return (
          <div key={name} className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{name}</div>
            <div className={`grid gap-2 ${dim === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {Array.from({ length: dim }, (_, i) => (
                <label key={i} className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono-tabular text-slate-500">{labels[i]}</span>
                  <input
                    type="number"
                    step="any"
                    value={vec[i] ?? 0}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setVec((prev) => prev.map((x, j) => (j === i ? (Number.isNaN(v) ? 0 : v) : x)));
                    }}
                    className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
                  />
                </label>
              ))}
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run('A + B', () => vecAdd(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">A + B</button>
        <button type="button" onClick={() => run('A − B', () => vecSub(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">A − B</button>
        <button type="button" onClick={() => run('A · B (Dot)', () => vecDot(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">A · B</button>
        <button type="button" onClick={() => run('A × B (Cross)', () => vecCross(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">A × B</button>
        <button type="button" onClick={() => run('|A| (Magnitude)', () => vecMag(aSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">|A|</button>
        <button type="button" onClick={() => run('|B| (Magnitude)', () => vecMag(bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">|B|</button>
        <button type="button" onClick={() => run('Unit(A)', () => vecUnit(aSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">Unit(A)</button>
        <button type="button" onClick={() => run('Angle ∠(A,B) deg', () => vecAngleDeg(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">∠(A,B)</button>
        <button type="button" onClick={() => run('Proj(A onto B)', () => vecProjection(aSlice, bSlice))} className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-blue-600/10 cursor-pointer">Proj(A,B)</button>
      </div>

      {error && <p className="text-xs font-mono-tabular text-rose-600 dark:text-rose-400">{error}</p>}
      {outVal !== null && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">{outLabel}</div>
          <div className="mt-1 text-xl font-mono-tabular font-semibold text-slate-900 dark:text-white break-all">{outVal}</div>
        </div>
      )}
    </div>
  );
};
