import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { AngleUnit, CalcMode, CalcSettings, EvalResult, MemoryMap, ResultView } from '../math/types';
import { MODE_META } from '../math/types';

interface CalcDisplayProps {
  expression: string;
  cursorPos: number;
  onCursorChange: (pos: number) => void;
  result: EvalResult | null;
  livePreview: EvalResult | null;
  resultView: ResultView;
  onResultViewChange: (view: ResultView) => void;
  shiftActive: boolean;
  alphaActive: boolean;
  stoActive: boolean;
  rclActive: boolean;
  settings: CalcSettings;
  onCycleAngle: () => void;
  onCycleFormat: () => void;
  memory: MemoryMap;
  mode: CalcMode;
  justEvaluated: boolean;
}

function prettyExpr(s: string): string {
  return s
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−')
    .replace(/\bsqrt\(/g, '√(')
    .replace(/\bcbrt\(/g, '∛(')
    .replace(/\bnthRoot\(/g, 'ʸ√(')
    .replace(/\bacsch\(/g, 'csch⁻¹(')
    .replace(/\basech\(/g, 'sech⁻¹(')
    .replace(/\bacoth\(/g, 'coth⁻¹(')
    .replace(/\basinh\(/g, 'sinh⁻¹(')
    .replace(/\bacosh\(/g, 'cosh⁻¹(')
    .replace(/\batanh\(/g, 'tanh⁻¹(')
    .replace(/\bacsc\(/g, 'csc⁻¹(')
    .replace(/\basec\(/g, 'sec⁻¹(')
    .replace(/\bacot\(/g, 'cot⁻¹(')
    .replace(/\basin\(/g, 'sin⁻¹(')
    .replace(/\bacos\(/g, 'cos⁻¹(')
    .replace(/\batan\(/g, 'tan⁻¹(')
    .replace(/\bderiv2\(/g, 'd²/dx²(')
    .replace(/\bderiv\(/g, 'd/dx(')
    .replace(/\bgamma\(/g, 'Γ(')
    .replace(/\bconjg\(/g, 'Conjg(')
    .replace(/\bint\(/g, '∫(')
    .replace(/\bsum\(/g, 'Σ(')
    .replace(/\bprod\(/g, 'Π(')
    .replace(/\blogBase\(/g, 'logₐ(')
    .replace(/\blog2\(/g, 'log₂(')
    .replace(/\bpi\b/g, 'π');
}

export const CalcDisplay: React.FC<CalcDisplayProps> = ({
  expression,
  cursorPos,
  result,
  livePreview,
  resultView,
  onResultViewChange,
  shiftActive,
  alphaActive,
  stoActive,
  rclActive,
  settings,
  onCycleAngle,
  onCycleFormat,
  memory,
  mode,
  justEvaluated,
}) => {
  const [copied, setCopied] = useState(false);
  const exprScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (exprScrollRef.current) {
      exprScrollRef.current.scrollLeft = exprScrollRef.current.scrollWidth;
    }
  }, [expression, cursorPos]);

  const displayedResultText = (() => {
    if (!result) return '';
    if (!result.ok) return result.error ?? 'Syntax Error';
    switch (resultView) {
      case 'FRAC':
        return result.exact ?? result.formatted;
      case 'MIXED':
        return result.mixed ?? result.exact ?? result.formatted;
      case 'DMS':
        return result.dms ?? result.formatted;
      case 'ENG':
        return result.eng ?? result.formatted;
      case 'FACT':
        return result.fact ?? result.formatted;
      case 'POLAR':
        return result.polar ?? result.formatted;
      case 'RECT':
        return result.rect ?? result.formatted;
      default:
        return result.formatted;
    }
  })();

  const handleCopy = async () => {
    const text = displayedResultText || expression;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore clipboard errors
    }
  };

  const beforeCursor = prettyExpr(expression.slice(0, cursorPos));
  const afterCursor = prettyExpr(expression.slice(cursorPos));

  const formatSizeClass =
    displayedResultText.length > 22
      ? 'text-base sm:text-lg'
      : displayedResultText.length > 14
        ? 'text-xl sm:text-2xl'
        : 'text-[2rem] sm:text-[2.25rem]';

  const hasExact = !!result?.ok && (!!result.exact || !!result.mixed);
  const hasDms = !!result?.ok && !result.isComplex && !!result.dms && result.dms !== 'N/A';
  const hasFact = !!result?.ok && !result.isComplex && !!result.fact && result.fact !== 'Integers (2 to 10¹²)';
  const hasComplexAlt = !!result?.ok && (mode === 'COMPLEX' || result.isComplex);

  const angleTitle: Record<AngleUnit, string> = {
    DEG: 'Degrees (tap to switch)',
    RAD: 'Radians (tap to switch)',
    GRAD: 'Gradians (tap to switch)',
  };

  return (
    /* Recessed Hardware Bezel Frame */
    <div className="p-[3px] rounded-2xl bg-gradient-to-b from-slate-300 via-slate-200 to-slate-300 dark:from-[#06080D] dark:via-[#0B1018] dark:to-[#1E2736] shadow-[inset_0_2px_6px_rgba(0,0,0,0.16)] dark:shadow-[inset_0_3px_10px_rgba(0,0,0,0.75)] shrink-0">
      {/* Ultra-High-Contrast Pure Tailwind Screen */}
      <div className="bg-white dark:bg-[#090D14] rounded-[13px] px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between min-h-[108px] sm:min-h-[132px] border border-slate-200/80 dark:border-slate-800/90 transition-colors">
        {/* Top Status Line */}
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular tracking-wider select-none">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onCycleAngle}
              title={angleTitle[settings.angleUnit]}
              className="font-bold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-sky-300 cursor-pointer"
            >
              {settings.angleUnit}
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onCycleFormat}
              title="Number format (tap to cycle)"
              className="font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-300 cursor-pointer"
            >
              {settings.numberFormat === 'FIX' || settings.numberFormat === 'SCI'
                ? `${settings.numberFormat} ${settings.digits}`
                : settings.numberFormat}
            </button>
            {mode !== 'CALC' && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <span className="font-bold text-blue-700 dark:text-sky-400">{MODE_META[mode].shortLabel}</span>
              </>
            )}
            {shiftActive && <span className="font-bold text-amber-600 dark:text-amber-300">S</span>}
            {alphaActive && <span className="font-bold text-emerald-600 dark:text-emerald-300">A</span>}
            {stoActive && <span className="font-bold text-blue-700 dark:text-sky-300">STO</span>}
            {rclActive && <span className="font-bold text-blue-700 dark:text-sky-300">RCL</span>}
            {memory.M !== 0 && <span className="font-bold text-slate-700 dark:text-slate-200">M</span>}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy display value"
            title="Copy result"
            className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer px-1 py-0.5"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span className="text-[10px] font-medium">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Expression Line */}
        <div
          ref={exprScrollRef}
          className={`mt-1.5 overflow-x-auto no-scrollbar whitespace-nowrap font-mono-tabular leading-tight tracking-tight min-h-[2rem] flex items-center ${
            justEvaluated
              ? 'text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400'
              : 'text-2xl sm:text-[1.6rem] font-semibold text-slate-950 dark:text-white'
          }`}
        >
          {expression ? (
            <span className="inline-flex items-center">
              <span>{beforeCursor}</span>
              <span
                className={`inline-block w-[2px] h-[1.12em] align-middle mx-[1px] rounded-full bg-blue-600 dark:bg-sky-400 ${
                  justEvaluated ? 'opacity-20' : 'animate-pulse'
                }`}
                aria-hidden="true"
              />
              <span>{afterCursor}</span>
            </span>
          ) : (
            <span className="text-slate-300 dark:text-slate-600">0</span>
          )}
        </div>

        {/* Live Preview & Final Readout */}
        <div className="mt-1 flex flex-col items-end justify-end gap-0.5 min-h-[2.4rem]">
          {!justEvaluated && settings.showLivePreview && livePreview?.ok && expression.trim() && (
            <div className="text-sm font-mono-tabular font-medium text-blue-700 dark:text-sky-300 truncate max-w-full">
              = {livePreview.formatted}
            </div>
          )}

          {result && (
            <div
              className={`w-full text-right font-mono-tabular font-bold tracking-tight leading-none break-all ${formatSizeClass} ${
                result.ok
                  ? 'text-slate-950 dark:text-white'
                  : 'text-rose-600 dark:text-rose-400 text-sm sm:text-base'
              }`}
            >
              {displayedResultText}
            </div>
          )}

          {/* Format Conversions Row (S<->D, DMS, ENG, FACT, Polar/Rect) */}
          {result?.ok && (hasExact || hasDms || hasFact || hasComplexAlt || result.eng) && (
            <div className="mt-1 flex items-center justify-end gap-2.5 flex-wrap text-[10px] font-mono-tabular">
              {resultView !== 'DEC' && (
                <button
                  type="button"
                  onClick={() => onResultViewChange('DEC')}
                  className="font-semibold text-blue-700 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  DEC
                </button>
              )}
              {hasExact && (
                <button
                  type="button"
                  onClick={() =>
                    onResultViewChange(
                      resultView === 'FRAC' && result.mixed ? 'MIXED' : resultView === 'FRAC' ? 'DEC' : 'FRAC'
                    )
                  }
                  className={`cursor-pointer ${
                    resultView === 'FRAC' || resultView === 'MIXED'
                      ? 'font-bold text-blue-700 dark:text-sky-300 underline'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {resultView === 'MIXED' ? 'Mixed' : `Frac ${result.exact}`}
                </button>
              )}
              {hasDms && (
                <button
                  type="button"
                  onClick={() => onResultViewChange(resultView === 'DMS' ? 'DEC' : 'DMS')}
                  className={`cursor-pointer ${
                    resultView === 'DMS'
                      ? 'font-bold text-blue-700 dark:text-sky-300 underline'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  °′″
                </button>
              )}
              {!result.isComplex && result.eng && (
                <button
                  type="button"
                  onClick={() => onResultViewChange(resultView === 'ENG' ? 'DEC' : 'ENG')}
                  className={`cursor-pointer ${
                    resultView === 'ENG'
                      ? 'font-bold text-blue-700 dark:text-sky-300 underline'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  ENG
                </button>
              )}
              {hasFact && (
                <button
                  type="button"
                  onClick={() => onResultViewChange(resultView === 'FACT' ? 'DEC' : 'FACT')}
                  className={`cursor-pointer ${
                    resultView === 'FACT'
                      ? 'font-bold text-blue-700 dark:text-sky-300 underline'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  FACT
                </button>
              )}
              {hasComplexAlt && (
                <button
                  type="button"
                  onClick={() => onResultViewChange(resultView === 'POLAR' ? 'RECT' : 'POLAR')}
                  className="font-semibold text-blue-700 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {resultView === 'POLAR' ? 'a+bi' : 'r∠θ'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
