import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { compileFunction, formatNumber } from '../math/engine';
import type { AngleUnit, MemoryMap } from '../math/types';

interface GraphPanelProps {
  angleUnit: AngleUnit;
  memory: MemoryMap;
  initialExpr?: string;
}

export const GraphPanel: React.FC<GraphPanelProps> = ({ angleUnit, memory, initialExpr }) => {
  const [fx, setFx] = useState(initialExpr && initialExpr.includes('x') ? initialExpr : 'sin(x)');
  const [gx, setGx] = useState('0.25*x^2 - 1');
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [tableStart, setTableStart] = useState('-4');
  const [tableEnd, setTableEnd] = useState('4');
  const [tableStep, setTableStep] = useState('1');
  const [hoverX, setHoverX] = useState<number | null>(null);

  const fFn = useMemo(() => compileFunction(fx, angleUnit, memory), [fx, angleUnit, memory]);
  const gFn = useMemo(() => compileFunction(gx, angleUnit, memory), [gx, angleUnit, memory]);

  const width = 460;
  const height = 240;

  const { fPath, gPath, yMin, yMax, sx, sy, ix, iy } = useMemo(() => {
    const samples = 240;
    const ptsF: Array<{ x: number; y: number }> = [];
    const ptsG: Array<{ x: number; y: number }> = [];
    let loY = Infinity;
    let hiY = -Infinity;

    for (let i = 0; i <= samples; i++) {
      const xv = xMin + ((xMax - xMin) * i) / samples;
      const yf = fFn(xv);
      const yg = gx.trim() ? gFn(xv) : NaN;
      ptsF.push({ x: xv, y: yf });
      ptsG.push({ x: xv, y: yg });
      if (Number.isFinite(yf) && Math.abs(yf) < 1e4) {
        if (yf < loY) loY = yf;
        if (yf > hiY) hiY = yf;
      }
      if (Number.isFinite(yg) && Math.abs(yg) < 1e4) {
        if (yg < loY) loY = yg;
        if (yg > hiY) hiY = yg;
      }
    }

    if (!Number.isFinite(loY) || !Number.isFinite(hiY)) {
      loY = -5;
      hiY = 5;
    }
    if (Math.abs(hiY - loY) < 1e-4) {
      loY -= 2;
      hiY += 2;
    }
    const padY = (hiY - loY) * 0.14;
    const y0 = loY - padY;
    const y1 = hiY + padY;

    const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const toSvgY = (y: number) => height - ((y - y0) / (y1 - y0)) * height;
    const invX = (px: number) => xMin + (px / width) * (xMax - xMin);
    const invY = (py: number) => y1 - (py / height) * (y1 - y0);

    const buildPath = (pts: Array<{ x: number; y: number }>) => {
      let d = '';
      let penDown = false;
      let prevPy = 0;
      for (const p of pts) {
        if (!Number.isFinite(p.y)) {
          penDown = false;
          continue;
        }
        const px = toSvgX(p.x);
        const py = toSvgY(p.y);
        if (py < -200 || py > height + 200) {
          penDown = false;
          continue;
        }
        if (!penDown || Math.abs(py - prevPy) > height * 0.85) {
          d += `M ${px.toFixed(1)} ${py.toFixed(1)} `;
          penDown = true;
        } else {
          d += `L ${px.toFixed(1)} ${py.toFixed(1)} `;
        }
        prevPy = py;
      }
      return d;
    };

    return {
      fPath: buildPath(ptsF),
      gPath: gx.trim() ? buildPath(ptsG) : '',
      yMin: y0,
      yMax: y1,
      sx: toSvgX,
      sy: toSvgY,
      ix: invX,
      iy: invY,
    };
  }, [fFn, gFn, gx, xMin, xMax]);

  const tableRows = useMemo(() => {
    const start = parseFloat(tableStart);
    const end = parseFloat(tableEnd);
    const step = parseFloat(tableStep);
    if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(step) || step <= 0) return [];
    const rows: Array<{ x: number; fx: number; gx: number | null }> = [];
    let count = 0;
    for (let x = start; x <= end + 1e-9 && count < 60; x += step, count++) {
      rows.push({
        x: Number(x.toPrecision(8)),
        fx: fFn(x),
        gx: gx.trim() ? gFn(x) : null,
      });
    }
    return rows;
  }, [tableStart, tableEnd, tableStep, fFn, gFn, gx]);

  const zoom = (factor: number) => {
    const mid = (xMin + xMax) / 2;
    const half = ((xMax - xMin) / 2) * factor;
    setXMin(Number((mid - half).toPrecision(4)));
    setXMax(Number((mid + half).toPrecision(4)));
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    setHoverX(ix(px));
  };

  const hoverFy = hoverX !== null ? fFn(hoverX) : NaN;
  const hoverGy = hoverX !== null && gx.trim() ? gFn(hoverX) : NaN;
  const xAxisY = sy(0);
  const yAxisX = sx(0);

  // Clean axis grid lines
  const gridTicksX = Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) * i) / 4);
  const gridTicksY = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);
  void iy;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-blue-700 dark:text-sky-400">f(x)</span>
          <input
            type="text"
            value={fx}
            onChange={(e) => setFx(e.target.value)}
            placeholder="e.g. sin(x)"
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs focus:outline-none focus:border-blue-600"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">g(x) (optional)</span>
          <input
            type="text"
            value={gx}
            onChange={(e) => setGx(e.target.value)}
            placeholder="e.g. x^2/4 - 1"
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs focus:outline-none focus:border-amber-500"
          />
        </label>
      </div>

      {/* Interactive SVG Plot */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
          <span>
            x ∈ [{xMin}, {xMax}] · {angleUnit}
          </span>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => zoom(0.65)} aria-label="Zoom in" className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"><ZoomIn className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => zoom(1.5)} aria-label="Zoom out" className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"><ZoomOut className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => { setXMin(-10); setXMax(10); }} aria-label="Reset zoom" className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"><RotateCcw className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1219] overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverX(null)}
            className="w-full h-56 block cursor-crosshair touch-none"
          >
            {/* Grid */}
            {gridTicksX.map((t, i) => (
              <line key={`gx-${i}`} x1={sx(t)} x2={sx(t)} y1={0} y2={height} stroke="currentColor" strokeOpacity={0.07} />
            ))}
            {gridTicksY.map((t, i) => (
              <line key={`gy-${i}`} x1={0} x2={width} y1={sy(t)} y2={sy(t)} stroke="currentColor" strokeOpacity={0.07} />
            ))}
            {/* Axes */}
            {xAxisY >= 0 && xAxisY <= height && (
              <line x1={0} x2={width} y1={xAxisY} y2={xAxisY} stroke="currentColor" strokeOpacity={0.35} strokeWidth="1" />
            )}
            {yAxisX >= 0 && yAxisX <= width && (
              <line x1={yAxisX} x2={yAxisX} y1={0} y2={height} stroke="currentColor" strokeOpacity={0.35} strokeWidth="1" />
            )}
            {/* Curves */}
            {fPath && <path d={fPath} fill="none" stroke="#2563EB" strokeWidth="2.2" />}
            {gPath && <path d={gPath} fill="none" stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />}
            {/* Crosshair probe */}
            {hoverX !== null && (
              <>
                <line x1={sx(hoverX)} x2={sx(hoverX)} y1={0} y2={height} stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
                {Number.isFinite(hoverFy) && sy(hoverFy) >= 0 && sy(hoverFy) <= height && (
                  <circle cx={sx(hoverX)} cy={sy(hoverFy)} r="4" fill="#2563EB" stroke="white" strokeWidth="1.5" />
                )}
                {Number.isFinite(hoverGy) && sy(hoverGy) >= 0 && sy(hoverGy) <= height && (
                  <circle cx={sx(hoverX)} cy={sy(hoverGy)} r="4" fill="#D97706" stroke="white" strokeWidth="1.5" />
                )}
              </>
            )}
          </svg>
          {hoverX !== null && (
            <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-slate-900/85 text-white text-[10px] font-mono-tabular pointer-events-none">
              x={hoverX.toFixed(3)} · f={Number.isFinite(hoverFy) ? formatNumber(hoverFy) : '—'}
              {gx.trim() && ` · g=${Number.isFinite(hoverGy) ? formatNumber(hoverGy) : '—'}`}
            </div>
          )}
        </div>
      </div>

      {/* Casio-style Value Table */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-0.5"><span className="text-[10px] text-slate-500">Start</span><input type="number" step="any" value={tableStart} onChange={(e) => setTableStart(e.target.value)} className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
          <label className="flex flex-col gap-0.5"><span className="text-[10px] text-slate-500">End</span><input type="number" step="any" value={tableEnd} onChange={(e) => setTableEnd(e.target.value)} className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
          <label className="flex flex-col gap-0.5"><span className="text-[10px] text-slate-500">Step</span><input type="number" step="any" value={tableStep} onChange={(e) => setTableStep(e.target.value)} className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 font-mono-tabular text-xs" /></label>
        </div>
        <div className="max-h-48 overflow-y-auto thin-scroll border border-slate-200 dark:border-slate-800 rounded-lg">
          <table className="w-full text-xs font-mono-tabular">
            <thead className="bg-slate-100 dark:bg-slate-800/80 sticky top-0">
              <tr>
                <th className="py-1.5 px-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">x</th>
                <th className="py-1.5 px-2.5 text-right font-semibold text-blue-700 dark:text-sky-400">f(x)</th>
                {gx.trim() && <th className="py-1.5 px-2.5 text-right font-semibold text-amber-700 dark:text-amber-400">g(x)</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {tableRows.map((row, idx) => (
                <tr key={`${row.x}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">{row.x}</td>
                  <td className="py-1.5 px-2.5 text-right text-slate-900 dark:text-white">{Number.isFinite(row.fx) ? formatNumber(row.fx) : 'Error'}</td>
                  {gx.trim() && <td className="py-1.5 px-2.5 text-right text-slate-900 dark:text-white">{row.gx !== null && Number.isFinite(row.gx) ? formatNumber(row.gx) : 'Error'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
