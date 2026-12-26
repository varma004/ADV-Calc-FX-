import React, { useMemo, useState } from 'react';
import { formatBaseN, parseBaseN, type BaseKind } from '../../math/advancedModes';

export const BaseNModePanel: React.FC = () => {
  const [base, setBase] = useState<BaseKind>(10);
  const [inputA, setInputA] = useState('255');
  const [inputB, setInputB] = useState('15');
  const [op, setOp] = useState<'NONE' | 'AND' | 'OR' | 'XOR' | 'XNOR' | 'NOT' | 'NEG' | 'ADD' | 'SUB' | 'SHL' | 'SHR'>('NONE');

  const computed = useMemo(() => {
    try {
      const a = parseBaseN(inputA, base);
      const b = parseBaseN(inputB, base);
      let res = a;
      switch (op) {
        case 'AND': res = a & b; break;
        case 'OR': res = a | b; break;
        case 'XOR': res = a ^ b; break;
        case 'XNOR': res = ~(a ^ b); break;
        case 'NOT': res = ~a; break;
        case 'NEG': res = -a; break;
        case 'ADD': res = (a + b) | 0; break;
        case 'SUB': res = (a - b) | 0; break;
        case 'SHL': res = a << (b & 31); break;
        case 'SHR': res = a >>> (b & 31); break;
        default: res = a;
      }
      return { val: res | 0 };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid Base-N value' };
    }
  }, [base, inputA, inputB, op]);

  const bases: Array<{ b: BaseKind; label: string }> = [
    { b: 10, label: 'DEC' },
    { b: 16, label: 'HEX' },
    { b: 2, label: 'BIN' },
    { b: 8, label: 'OCT' },
  ];

  const handleBaseSwitch = (next: BaseKind) => {
    try {
      const a = parseBaseN(inputA, base);
      const b = parseBaseN(inputB, base);
      setInputA(formatBaseN(a, next).replace(/\s+/g, ''));
      setInputB(formatBaseN(b, next).replace(/\s+/g, ''));
    } catch {
      // keep raw
    }
    setBase(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        {bases.map(({ b, label }) => (
          <button
            key={b}
            type="button"
            onClick={() => handleBaseSwitch(b)}
            className={`px-3 py-1.5 text-xs font-mono-tabular font-semibold rounded-md cursor-pointer ${
              base === b ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-500">Operand A (Base {base})</span>
          <input
            type="text"
            value={inputA}
            onChange={(e) => setInputA(e.target.value.toUpperCase())}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-500">Operand B (Base {base})</span>
          <input
            type="text"
            value={inputB}
            onChange={(e) => setInputB(e.target.value.toUpperCase())}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['NONE', 'AND', 'OR', 'XOR', 'XNOR', 'NOT', 'NEG', 'ADD', 'SUB', 'SHL', 'SHR'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setOp(k)}
            className={`px-2.5 py-1 text-[11px] font-mono-tabular font-semibold rounded-md border cursor-pointer ${
              op === k
                ? 'bg-blue-700 text-white border-blue-700'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {k === 'NONE' ? 'Convert A' : k}
          </button>
        ))}
      </div>

      {'error' in computed ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{computed.error}</p>
      ) : (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 font-mono-tabular text-xs">
          {bases.map(({ b, label }) => (
            <div key={b} className="flex items-start justify-between gap-3 py-1 border-b border-slate-100 dark:border-slate-800/60 last:border-0">
              <span className="text-slate-500 font-semibold shrink-0">{label}</span>
              <span className="text-right font-semibold text-slate-900 dark:text-white break-all">
                {formatBaseN(computed.val, b)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
