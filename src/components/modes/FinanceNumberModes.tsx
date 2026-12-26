import React, { useMemo, useState } from 'react';
import { formatNumber, primeFactorize } from '../../math/engine';
import { gcd, lcm } from '../../math/engine';

export const FinanceModePanel: React.FC = () => {
  const [sub, setSub] = useState<'compound' | 'loan' | 'percent'>('loan');

  // Compound interest
  const [principal, setPrincipal] = useState('10000');
  const [rate, setRate] = useState('7.5');
  const [years, setYears] = useState('10');
  const [compFreq, setCompFreq] = useState('12');

  // Loan / Mortgage
  const [loanAmt, setLoanAmt] = useState('250000');
  const [loanRate, setLoanRate] = useState('6.5');
  const [loanYears, setLoanYears] = useState('30');

  // Tip / Discount / Margin / Tax
  const [baseAmt, setBaseAmt] = useState('120');
  const [pctVal, setPctVal] = useState('18');
  const [pctMode, setPctMode] = useState<'tip' | 'discount' | 'tax' | 'margin'>('discount');

  const compoundRes = useMemo(() => {
    const P = Number(principal), r = Number(rate) / 100, t = Number(years), n = Number(compFreq);
    if (!Number.isFinite(P) || !Number.isFinite(r) || !Number.isFinite(t) || n <= 0) return null;
    const fv = P * Math.pow(1 + r / n, n * t);
    const interest = fv - P;
    const eay = (Math.pow(1 + r / n, n) - 1) * 100;
    return { fv, interest, eay };
  }, [principal, rate, years, compFreq]);

  const loanRes = useMemo(() => {
    const P = Number(loanAmt), apr = Number(loanRate) / 100, y = Number(loanYears);
    const n = Math.round(y * 12);
    const i = apr / 12;
    if (P <= 0 || n <= 0) return null;
    const pmt = i === 0 ? P / n : (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    const totalPaid = pmt * n;
    const totalInterest = totalPaid - P;
    return { pmt, totalPaid, totalInterest, n };
  }, [loanAmt, loanRate, loanYears]);

  const pctRes = useMemo(() => {
    const A = Number(baseAmt), p = Number(pctVal) / 100;
    if (!Number.isFinite(A) || !Number.isFinite(p)) return null;
    if (pctMode === 'discount') {
      const save = A * p;
      return { primaryLabel: 'Final Price', primary: A - save, secondaryLabel: 'You Save', secondary: save };
    }
    if (pctMode === 'tip' || pctMode === 'tax') {
      const add = A * p;
      return { primaryLabel: 'Total', primary: A + add, secondaryLabel: pctMode === 'tip' ? 'Tip Amount' : 'Tax Amount', secondary: add };
    }
    if (p >= 1) return null;
    const price = A / (1 - p);
    return { primaryLabel: 'Selling Price', primary: price, secondaryLabel: 'Gross Profit', secondary: price - A };
  }, [baseAmt, pctVal, pctMode]);

  const inputCls =
    'h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-2.5 font-mono-tabular text-xs focus:outline-none focus:border-blue-600';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
        {([
          ['loan', 'Loan / PMT'],
          ['compound', 'Compound'],
          ['percent', 'Discount / Margin'],
        ] as const).map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              sub === k ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {sub === 'loan' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Loan Amount</span><input type="number" value={loanAmt} onChange={(e) => setLoanAmt(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">APR (%)</span><input type="number" step="0.01" value={loanRate} onChange={(e) => setLoanRate(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Years</span><input type="number" step="any" value={loanYears} onChange={(e) => setLoanYears(e.target.value)} className={inputCls} /></label>
          </div>
          {loanRes && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono-tabular">
              <div><div className="text-[10px] text-slate-500">Monthly Payment</div><div className="text-xl font-bold text-blue-700 dark:text-sky-400">{loanRes.pmt.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
              <div><div className="text-[10px] text-slate-500">Total Interest</div><div className="text-sm font-semibold text-slate-900 dark:text-white">{loanRes.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
              <div><div className="text-[10px] text-slate-500">Total Paid ({loanRes.n} mo)</div><div className="text-sm font-semibold text-slate-900 dark:text-white">{loanRes.totalPaid.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
            </div>
          )}
        </div>
      )}

      {sub === 'compound' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Principal</span><input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Annual Rate (%)</span><input type="number" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Years</span><input type="number" step="any" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Comp/Year</span>
              <select value={compFreq} onChange={(e) => setCompFreq(e.target.value)} className={inputCls}>
                <option value="1">Annual (1)</option>
                <option value="4">Quarterly (4)</option>
                <option value="12">Monthly (12)</option>
                <option value="365">Daily (365)</option>
              </select>
            </label>
          </div>
          {compoundRes && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 grid grid-cols-3 gap-3 font-mono-tabular">
              <div><div className="text-[10px] text-slate-500">Future Value</div><div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{compoundRes.fv.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
              <div><div className="text-[10px] text-slate-500">Interest Earned</div><div className="text-sm font-semibold text-slate-900 dark:text-white">{compoundRes.interest.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
              <div><div className="text-[10px] text-slate-500">Effective APY</div><div className="text-sm font-semibold text-slate-900 dark:text-white">{compoundRes.eay.toFixed(3)}%</div></div>
            </div>
          )}
        </div>
      )}

      {sub === 'percent' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Mode</span>
              <select value={pctMode} onChange={(e) => setPctMode(e.target.value as typeof pctMode)} className={inputCls}>
                <option value="discount">Discount</option>
                <option value="tax">Sales Tax / GST</option>
                <option value="tip">Tip</option>
                <option value="margin">Profit Margin</option>
              </select>
            </label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">{pctMode === 'margin' ? 'Cost' : 'Amount'}</span><input type="number" step="any" value={baseAmt} onChange={(e) => setBaseAmt(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1"><span className="text-[11px] text-slate-500">Percent (%)</span><input type="number" step="any" value={pctVal} onChange={(e) => setPctVal(e.target.value)} className={inputCls} /></label>
          </div>
          {pctRes && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 grid grid-cols-2 gap-3 font-mono-tabular">
              <div><div className="text-[10px] text-slate-500">{pctRes.primaryLabel}</div><div className="text-xl font-bold text-slate-900 dark:text-white">{formatNumber(pctRes.primary)}</div></div>
              <div><div className="text-[10px] text-slate-500">{pctRes.secondaryLabel}</div><div className="text-sm font-semibold text-blue-700 dark:text-sky-400">{formatNumber(pctRes.secondary)}</div></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const NumberTheoryModePanel: React.FC = () => {
  const [nInput, setNInput] = useState('360');
  const [multiInput, setMultiInput] = useState('24, 36, 60');

  const analysis = useMemo(() => {
    const n = Math.floor(Math.abs(Number(nInput)));
    if (!Number.isFinite(n) || n < 2 || n > 1e9) {
      return { error: 'Enter an integer between 2 and 1,000,000,000' };
    }
    const divisors: number[] = [];
    for (let d = 1; d * d <= n && divisors.length < 120; d++) {
      if (n % d === 0) {
        divisors.push(d);
        if (d !== n / d) divisors.push(n / d);
      }
    }
    divisors.sort((a, b) => a - b);

    // Euler's totient
    let phi = n, tmp = n;
    for (let p = 2; p * p <= tmp; p++) {
      if (tmp % p === 0) {
        while (tmp % p === 0) tmp /= p;
        phi -= phi / p;
      }
    }
    if (tmp > 1) phi -= phi / tmp;

    // Collatz stopping steps
    let c = n, steps = 0;
    while (c !== 1 && steps < 500) {
      c = c % 2 === 0 ? c / 2 : 3 * c + 1;
      steps++;
    }

    const isPrime = divisors.length === 2;
    return {
      n,
      isPrime,
      factors: primeFactorize(n),
      divisors,
      divCount: divisors.length,
      phi: Math.round(phi),
      collatzSteps: c === 1 ? steps : '500+',
      hex: n.toString(16).toUpperCase(),
      bin: n.toString(2),
    };
  }, [nInput]);

  const multiRes = useMemo(() => {
    const nums = multiInput
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map((v) => Math.abs(Math.round(Number(v))))
      .filter((v) => Number.isFinite(v) && v > 0);
    if (nums.length < 2) return null;
    return {
      gcdVal: nums.reduce((a, b) => gcd(a, b)),
      lcmVal: nums.reduce((a, b) => lcm(a, b)),
    };
  }, [multiInput]);

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Analyze Integer n</span>
        <input
          type="number"
          value={nInput}
          onChange={(e) => setNInput(e.target.value)}
          className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-3 font-mono-tabular text-sm"
        />
      </label>

      {'error' in analysis ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{analysis.error}</p>
      ) : (
        <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3 font-mono-tabular text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><div className="text-[10px] text-slate-500">Prime Factorization</div><div className="text-sm font-bold text-blue-700 dark:text-sky-400">{analysis.factors}</div></div>
            <div><div className="text-[10px] text-slate-500">Primality</div><div className="text-sm font-semibold">{analysis.isPrime ? 'Prime' : 'Composite'}</div></div>
            <div><div className="text-[10px] text-slate-500">Euler φ(n)</div><div className="text-sm font-semibold">{analysis.phi}</div></div>
            <div><div className="text-[10px] text-slate-500">Collatz Steps</div><div className="text-sm font-semibold">{analysis.collatzSteps}</div></div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 mb-1">Divisors ({analysis.divCount})</div>
            <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed break-words">
              {analysis.divisors.join(', ')}
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 dark:text-slate-400">
            <span>HEX: <strong className="text-slate-900 dark:text-white">{analysis.hex}</strong></span>
            <span>BIN: <strong className="text-slate-900 dark:text-white break-all">{analysis.bin}</strong></span>
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Multi-Number GCD & LCM</span>
          <input
            type="text"
            value={multiInput}
            onChange={(e) => setMultiInput(e.target.value)}
            placeholder="e.g. 24, 36, 60"
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141A24] px-3 font-mono-tabular text-xs"
          />
        </label>
        {multiRes && (
          <div className="flex gap-6 font-mono-tabular text-sm">
            <span>GCD: <strong className="text-blue-700 dark:text-sky-400">{multiRes.gcdVal}</strong></span>
            <span>LCM: <strong className="text-emerald-700 dark:text-emerald-400">{multiRes.lcmVal}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
};
