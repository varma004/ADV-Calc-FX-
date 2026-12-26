import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MODE_META, type CalcMode } from '../math/types';

const MODE_ORDER: CalcMode[] = [
  'CALC',
  'COMPLEX',
  'BASE_N',
  'MATRIX',
  'VECTOR',
  'STAT',
  'DIST',
  'EQUATION',
  'TABLE',
  'RATIO',
  'INEQUALITY',
  'FINANCE',
  'NUMBER',
];

export const ModePickerModal: React.FC<{
  open: boolean;
  current: CalcMode;
  onSelect: (mode: CalcMode) => void;
  onClose: () => void;
}> = ({ open, current, onSelect, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#111722] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 max-h-[84vh] overflow-y-auto thin-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Calculator Mode (13 Modes)</h2>
          <button type="button" onClick={onClose} aria-label="Close modes" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {MODE_ORDER.map((m) => {
            const meta = MODE_META[m];
            const active = m === current;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  onSelect(m);
                  onClose();
                }}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-slate-50 dark:bg-[#171F2C] border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                }`}
              >
                <div className={`text-sm font-semibold ${active ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                  {meta.label}
                </div>
                <div className={`text-[11px] mt-0.5 leading-snug ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {meta.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface OptnItem {
  label: string;
  token: string;
  desc: string;
  cat: 'Calculus' | 'Trig & Hyp' | 'Special' | 'Number' | 'Complex' | 'Stats' | 'Angle';
}

const OPTN_ITEMS: OptnItem[] = [
  // Calculus
  { label: '∫(f,a,b)', token: 'int(', desc: 'Definite integral (Simpson)', cat: 'Calculus' },
  { label: 'd/dx(f,x₀)', token: 'deriv(', desc: 'First derivative (5-point)', cat: 'Calculus' },
  { label: 'd²/dx²(f,x₀)', token: 'deriv2(', desc: 'Second derivative', cat: 'Calculus' },
  { label: 'lim(f,x₀)', token: 'limit(', desc: 'Two-sided numerical limit', cat: 'Calculus' },
  { label: 'Σ(f,a,b)', token: 'sum(', desc: 'Summation series', cat: 'Calculus' },
  { label: 'Π(f,a,b)', token: 'prod(', desc: 'Product series', cat: 'Calculus' },
  { label: 'solve(f,x₀)', token: 'solve(', desc: 'Newton-Raphson root finder', cat: 'Calculus' },
  // Trig & Hyperbolic
  { label: 'csc(', token: 'csc(', desc: 'Cosecant 1/sin', cat: 'Trig & Hyp' },
  { label: 'sec(', token: 'sec(', desc: 'Secant 1/cos', cat: 'Trig & Hyp' },
  { label: 'cot(', token: 'cot(', desc: 'Cotangent cos/sin', cat: 'Trig & Hyp' },
  { label: 'csc⁻¹(', token: 'acsc(', desc: 'Inverse cosecant', cat: 'Trig & Hyp' },
  { label: 'sec⁻¹(', token: 'asec(', desc: 'Inverse secant', cat: 'Trig & Hyp' },
  { label: 'cot⁻¹(', token: 'acot(', desc: 'Inverse cotangent', cat: 'Trig & Hyp' },
  { label: 'atan2(y,x)', token: 'atan2(', desc: '2-argument arctangent', cat: 'Trig & Hyp' },
  { label: 'sinc(', token: 'sinc(', desc: 'sin(x)/x cardinal sine', cat: 'Trig & Hyp' },
  { label: 'hypot(a,b)', token: 'hypot(', desc: '√(a² + b² + …)', cat: 'Trig & Hyp' },
  { label: 'sinh(', token: 'sinh(', desc: 'Hyperbolic sine', cat: 'Trig & Hyp' },
  { label: 'cosh(', token: 'cosh(', desc: 'Hyperbolic cosine', cat: 'Trig & Hyp' },
  { label: 'tanh(', token: 'tanh(', desc: 'Hyperbolic tangent', cat: 'Trig & Hyp' },
  { label: 'csch(', token: 'csch(', desc: 'Hyperbolic cosecant', cat: 'Trig & Hyp' },
  { label: 'sech(', token: 'sech(', desc: 'Hyperbolic secant', cat: 'Trig & Hyp' },
  { label: 'coth(', token: 'coth(', desc: 'Hyperbolic cotangent', cat: 'Trig & Hyp' },
  { label: 'sinh⁻¹(', token: 'asinh(', desc: 'Inverse hyp sine', cat: 'Trig & Hyp' },
  { label: 'cosh⁻¹(', token: 'acosh(', desc: 'Inverse hyp cosine', cat: 'Trig & Hyp' },
  { label: 'tanh⁻¹(', token: 'atanh(', desc: 'Inverse hyp tangent', cat: 'Trig & Hyp' },
  { label: 'csch⁻¹(', token: 'acsch(', desc: 'Inverse hyp cosecant', cat: 'Trig & Hyp' },
  { label: 'sech⁻¹(', token: 'asech(', desc: 'Inverse hyp secant', cat: 'Trig & Hyp' },
  { label: 'coth⁻¹(', token: 'acoth(', desc: 'Inverse hyp cotangent', cat: 'Trig & Hyp' },
  // Special
  { label: 'Γ(x)', token: 'gamma(', desc: 'Gamma function', cat: 'Special' },
  { label: 'lnΓ(x)', token: 'lgamma(', desc: 'Log-Gamma function', cat: 'Special' },
  { label: 'β(a,b)', token: 'beta(', desc: 'Beta function', cat: 'Special' },
  { label: 'erf(x)', token: 'erf(', desc: 'Gauss error function', cat: 'Special' },
  { label: 'erfc(x)', token: 'erfc(', desc: 'Complementary error fn', cat: 'Special' },
  { label: 'log₂(x)', token: 'log2(', desc: 'Base-2 logarithm', cat: 'Special' },
  { label: 'logₐ(b,x)', token: 'logBase(', desc: 'Custom-base logarithm', cat: 'Special' },
  { label: 'ʸ√(n,x)', token: 'nthRoot(', desc: 'nth root of x', cat: 'Special' },
  // Number Theory
  { label: 'n!!', token: '!!', desc: 'Double factorial', cat: 'Number' },
  { label: 'GCD(...)', token: 'gcd(', desc: 'Greatest common divisor', cat: 'Number' },
  { label: 'LCM(...)', token: 'lcm(', desc: 'Least common multiple', cat: 'Number' },
  { label: 'Mod(a,b)', token: 'mod(', desc: 'Positive modulo', cat: 'Number' },
  { label: 'totient(n)', token: 'totient(', desc: 'Euler φ(n) function', cat: 'Number' },
  { label: 'isPrime(n)', token: 'isPrime(', desc: '1 if prime, 0 otherwise', cat: 'Number' },
  { label: 'fib(n)', token: 'fib(', desc: 'nth Fibonacci number', cat: 'Number' },
  { label: 'Int(x)', token: 'int(', desc: 'Truncate decimal', cat: 'Number' },
  { label: 'Intg / floor', token: 'floor(', desc: 'Round down integer', cat: 'Number' },
  { label: 'ceil(x)', token: 'ceil(', desc: 'Round up integer', cat: 'Number' },
  { label: 'frac(x)', token: 'frac(', desc: 'Fractional part', cat: 'Number' },
  { label: 'round(x,d)', token: 'round(', desc: 'Round to d decimals', cat: 'Number' },
  { label: 'sign(x)', token: 'sign(', desc: '-1, 0, or +1', cat: 'Number' },
  { label: 'clamp(x,l,h)', token: 'clamp(', desc: 'Constrain to [l, h]', cat: 'Number' },
  // Complex
  { label: 'Abs(', token: 'abs(', desc: 'Modulus / absolute value', cat: 'Complex' },
  { label: 'arg(', token: 'arg(', desc: 'Phase angle argument', cat: 'Complex' },
  { label: 'Conjg(', token: 'conjg(', desc: 'Complex conjugate', cat: 'Complex' },
  { label: 'ReP(', token: 'rep(', desc: 'Real component', cat: 'Complex' },
  { label: 'ImP(', token: 'imp(', desc: 'Imaginary component', cat: 'Complex' },
  { label: 'Pol(x,y)', token: 'pol(', desc: 'Rect → Polar (r, θ)', cat: 'Complex' },
  { label: 'Rec(r,θ)', token: 'rec(', desc: 'Polar → Rect (x, y)', cat: 'Complex' },
  // Stats & Random
  { label: 'mean(...)', token: 'mean(', desc: 'Arithmetic mean', cat: 'Stats' },
  { label: 'median(...)', token: 'median(', desc: 'Median value', cat: 'Stats' },
  { label: 'stdev(...)', token: 'stdev(', desc: 'Sample std deviation', cat: 'Stats' },
  { label: 'var(...)', token: 'var(', desc: 'Sample variance', cat: 'Stats' },
  { label: 'total(...)', token: 'total(', desc: 'Sum of list', cat: 'Stats' },
  { label: 'min(...)', token: 'min(', desc: 'Minimum value', cat: 'Stats' },
  { label: 'max(...)', token: 'max(', desc: 'Maximum value', cat: 'Stats' },
  { label: 'Ran#', token: 'ran()', desc: 'Random 0 to 1', cat: 'Stats' },
  { label: 'RanInt(a,b)', token: 'ranInt(', desc: 'Random integer', cat: 'Stats' },
  // Angle
  { label: 'deg(rad)', token: 'deg(', desc: 'Radians → Degrees', cat: 'Angle' },
  { label: 'rad(deg)', token: 'rad(', desc: 'Degrees → Radians', cat: 'Angle' },
  { label: 'grad(rad)', token: 'grad(', desc: 'Radians → Gradians', cat: 'Angle' },
  { label: 'dms(d,m,s)', token: 'dms(', desc: 'DMS → Decimal deg', cat: 'Angle' },
];

export const OptnModal: React.FC<{
  open: boolean;
  onInsert: (token: string) => void;
  onClose: () => void;
}> = ({ open, onInsert, onClose }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string>('All');
  const cats = ['All', 'Calculus', 'Trig & Hyp', 'Special', 'Number', 'Complex', 'Stats', 'Angle'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPTN_ITEMS.filter((item) => {
      const matchCat = cat === 'All' || item.cat === cat;
      const matchQ = !q || item.label.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.token.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [query, cat]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#111722] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 max-h-[84vh] flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Function Catalog ({OPTN_ITEMS.length} Functions)</h2>
          <button type="button" onClick={onClose} aria-label="Close catalog" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search functions (gamma, erf, limit, gcd, stdev...)"
            className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171F2C] pl-8 pr-3 text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto thin-scroll pb-1">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                cat === c ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 overflow-y-auto thin-scroll pr-1">
          {filtered.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onInsert(item.token);
                onClose();
              }}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#171F2C] hover:border-blue-500/60 text-left cursor-pointer transition-colors"
            >
              <div className="font-mono-tabular text-xs font-semibold text-blue-700 dark:text-sky-400">{item.label}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
