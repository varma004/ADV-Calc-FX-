import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Download, Pin, Search, Trash2 } from 'lucide-react';
import { SCIENTIFIC_CONSTANTS, UNIT_CATEGORIES } from '../math/constants';
import { formatNumber } from '../math/engine';
import type { HistoryItem, MemoryMap } from '../math/types';

export const HistoryPanel: React.FC<{
  history: HistoryItem[];
  onReuseExpr: (expr: string) => void;
  onReuseResult: (val: string) => void;
  onTogglePin: (id: string) => void;
  onClear: () => void;
}> = ({ history, onReuseExpr, onReuseResult, onTogglePin, onClear }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? history.filter(
          (h) =>
            h.expression.toLowerCase().includes(q) ||
            h.resultText.toLowerCase().includes(q)
        )
      : history;
    return [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.timestamp - a.timestamp);
  }, [history, query]);

  const exportCsv = () => {
    const rows = ['Timestamp,Mode,Angle,Expression,Result'];
    for (const h of history) {
      const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
      rows.push([new Date(h.timestamp).toISOString(), h.mode, h.angleUnit, esc(h.expression), esc(h.resultText)].join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adv-calc-fx-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history..."
            className="w-full h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] pl-8 pr-2.5 text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
        {history.length > 0 && (
          <>
            <button type="button" onClick={exportCsv} title="Export CSV" aria-label="Export history as CSV" className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center">
              <Download className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={onClear} title="Clear history" aria-label="Clear history" className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-rose-500/10 hover:text-rose-600 cursor-pointer flex items-center">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          {history.length === 0 ? 'Calculations you evaluate appear here and persist offline.' : 'No matching entries.'}
        </div>
      ) : (
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
          {filtered.map((item) => (
            <div key={item.id} className="py-2.5 flex items-start justify-between gap-2 group">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onReuseExpr(item.expression)}
                  className="block text-left w-full font-mono-tabular text-xs text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-sky-300 truncate cursor-pointer"
                >
                  {item.expression}
                </button>
                <button
                  type="button"
                  onClick={() => onReuseResult(item.resultText)}
                  className="block text-left w-full font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 truncate mt-0.5 cursor-pointer"
                >
                  = {item.resultText}
                </button>
                <div className="mt-0.5 text-[10px] text-slate-400 font-mono-tabular">
                  {item.angleUnit} · {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTogglePin(item.id)}
                aria-label={item.pinned ? 'Unpin entry' : 'Pin entry'}
                className={`p-1.5 rounded cursor-pointer transition-colors ${
                  item.pinned ? 'text-amber-600 dark:text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ConstantsPanel: React.FC<{ onInsert: (token: string) => void }> = ({ onInsert }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string>('All');

  const categories = ['All', 'Universal', 'Atomic', 'Electromagnetic', 'Physico-Chemical'];
  const list = SCIENTIFIC_CONSTANTS.filter((c) => {
    const matchCat = cat === 'All' || c.category === cat;
    const q = query.trim().toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search constants (c, h, G, Boltzmann...)"
          className="w-full h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] pl-8 pr-2.5 text-xs focus:outline-none focus:border-blue-600"
        />
      </div>
      <div className="flex items-center gap-1 overflow-x-auto thin-scroll pb-1">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              cat === c
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
        {list.map((c) => (
          <button
            key={c.symbol}
            type="button"
            onClick={() => onInsert(c.token)}
            className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/40 px-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-mono-tabular text-sm font-bold text-blue-700 dark:text-sky-400">{c.symbol}</span>
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{c.name}</span>
              </div>
              <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 mt-0.5">
                {c.displayValue} {c.unit}
              </div>
            </div>
            <span className="text-[10px] font-medium text-slate-400 shrink-0">Insert</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export const UnitConverterPanel: React.FC<{ onSendToCalc: (val: string) => void }> = ({ onSendToCalc }) => {
  const [catId, setCatId] = useState(UNIT_CATEGORIES[0].id);
  const cat = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];
  const [fromId, setFromId] = useState(cat.units[0].id);
  const [toId, setToId] = useState(cat.units[1].id);
  const [inputVal, setInputVal] = useState('1');

  const handleCatChange = (id: string) => {
    setCatId(id);
    const next = UNIT_CATEGORIES.find((c) => c.id === id) ?? UNIT_CATEGORIES[0];
    setFromId(next.units[0].id);
    setToId(next.units[1]?.id ?? next.units[0].id);
  };

  const fromUnit = cat.units.find((u) => u.id === fromId) ?? cat.units[0];
  const toUnit = cat.units.find((u) => u.id === toId) ?? cat.units[1] ?? cat.units[0];

  const numericIn = parseFloat(inputVal);
  const outNum = Number.isFinite(numericIn) ? toUnit.fromBase(fromUnit.toBase(numericIn)) : NaN;
  const outFormatted = Number.isFinite(outNum) ? formatNumber(outNum) : '—';

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <div className="space-y-4">
      <select
        value={catId}
        onChange={(e) => handleCatChange(e.target.value)}
        className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 text-xs font-semibold"
      >
        {UNIT_CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-500">From</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-3 font-mono-tabular text-sm focus:outline-none focus:border-blue-600"
            />
            <select
              value={fromUnit.id}
              onChange={(e) => setFromId(e.target.value)}
              className="w-36 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 text-xs"
            >
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={swap}
            aria-label="Swap units"
            className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-500">To</label>
          <div className="flex gap-2 items-center">
            <div className="flex-1 h-10 rounded-lg bg-slate-100 dark:bg-[#141A24] border border-slate-200 dark:border-slate-800 px-3 flex items-center font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white overflow-x-auto">
              {outFormatted}
            </div>
            <select
              value={toUnit.id}
              onChange={(e) => setToId(e.target.value)}
              className="w-36 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2 text-xs"
            >
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {Number.isFinite(outNum) && (
        <button
          type="button"
          onClick={() => onSendToCalc(String(Number(outNum.toPrecision(12))))}
          className="w-full h-9 rounded-lg bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          Insert {outFormatted} into Calculator
        </button>
      )}
    </div>
  );
};

export const MemoryPanel: React.FC<{
  memory: MemoryMap;
  onRecall: (key: keyof MemoryMap) => void;
  onUpdate: (key: keyof MemoryMap, val: number) => void;
  onClearAll: () => void;
}> = ({ memory, onRecall, onUpdate, onClearAll }) => {
  const keys: Array<keyof MemoryMap> = ['A', 'B', 'C', 'D', 'E', 'F', 'x', 'y', 'M', 'Ans', 'PreAns'];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">Stored variables (persisted locally)</span>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
        {keys.map((k) => {
          const val = (memory[k] as number) ?? 0;
          return (
            <div key={k} className="py-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onRecall(k)}
                className="w-14 text-left font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
              >
                {k}
              </button>
              <input
                type="number"
                step="any"
                value={val}
                onChange={(e) => {
                  const n = parseFloat(e.target.value);
                  onUpdate(k, Number.isNaN(n) ? 0 : n);
                }}
                className="flex-1 h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs text-right"
              />
              <button
                type="button"
                onClick={() => onRecall(k)}
                className="text-[11px] font-medium text-blue-700 dark:text-sky-400 hover:underline cursor-pointer px-1.5"
              >
                Use
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
