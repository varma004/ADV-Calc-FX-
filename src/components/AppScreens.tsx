import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Copy,
  Download,
  Info,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HomeScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCalc: () => void;
  onOpenGuide: () => void;
  onOpenAbout: () => void;
  onOpenInstall: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  onToggleTheme,
  onOpenCalc,
  onOpenGuide,
  onOpenAbout,
  onOpenInstall,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleInstall = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    onOpenInstall();
  };

  return (
    <div className="min-h-[100dvh] bg-[#E9EEF4] dark:bg-[#06090F] text-slate-900 dark:text-slate-100 flex items-center justify-center sm:p-6">
      {/* Android-Proportioned App Shell */}
      <div className="w-full min-h-[100dvh] sm:min-h-0 sm:max-w-[420px] sm:rounded-[34px] bg-gradient-to-b from-[#F8FAFC] via-[#EEF2F7] to-[#E2E8F0] dark:from-[#161D29] dark:via-[#101621] dark:to-[#0A0F17] sm:border sm:border-white/80 sm:dark:border-slate-700/70 sm:shadow-[0_28px_70px_-20px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.85)] sm:dark:shadow-[0_32px_80px_-22px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col justify-between px-6 py-6 pt-safe pb-safe">
        {/* Top Utility Strip */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono-tabular font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
            fx-991 Pro
          </span>
          <div className="flex items-center gap-2">
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstall}
                title="Install app on phone"
                aria-label="Install app"
                className="h-9 px-3 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 hover:bg-slate-300/80 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark theme"
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 hover:bg-slate-300/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center Hero Branding + 3 Primary Android Menu Buttons */}
        <div className="flex-1 flex flex-col justify-center py-10 gap-10">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-[24px] bg-slate-900 dark:bg-[#0B1018] border border-slate-700/60 shadow-[0_14px_30px_-10px_rgba(15,23,42,0.45)] flex items-center justify-center overflow-hidden mb-5">
              <img src="/icon.svg" alt="ADV Calc FX app icon" className="w-16 h-16" />
            </div>
            <h1 className="text-[1.75rem] font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
              ADV Calc FX
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Precision math, graphing &amp; solvers — works offline
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            {/* 1. Open Calculator */}
            <button
              type="button"
              onClick={onOpenCalc}
              className="calc-key w-full h-[64px] px-4 rounded-2xl bg-gradient-to-b from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white border border-blue-500/60 shadow-[0_3px_0_#1e3a8a,0_12px_24px_-10px_rgba(37,99,235,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-[15px] font-bold leading-tight">Open Calculator</div>
                  <div className="text-[11px] text-blue-100 mt-0.5">13 modes · 70+ scientific functions</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 opacity-85 shrink-0" />
            </button>

            {/* 2. User Guide */}
            <button
              type="button"
              onClick={onOpenGuide}
              className="calc-key w-full h-[60px] px-4 rounded-2xl bg-white dark:bg-[#1A2230] hover:bg-slate-50 dark:hover:bg-[#202A3B] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700/70 shadow-[0_2px_0_#cbd5e1,0_6px_16px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_2px_0_#090d14,0_8px_20px_-10px_rgba(0,0,0,0.6)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-[15px] font-semibold leading-tight">User Guide</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">How to use keys, modes &amp; formulas</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </button>

            {/* 3. About */}
            <button
              type="button"
              onClick={onOpenAbout}
              className="calc-key w-full h-[60px] px-4 rounded-2xl bg-white dark:bg-[#1A2230] hover:bg-slate-50 dark:hover:bg-[#202A3B] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700/70 shadow-[0_2px_0_#cbd5e1,0_6px_16px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_2px_0_#090d14,0_8px_20px_-10px_rgba(0,0,0,0.6)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-[15px] font-semibold leading-tight">About</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Developer &amp; contact details</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Calm Footer Note */}
        <div className="text-center text-[11px] font-mono-tabular text-slate-500 dark:text-slate-500">
          v1.0 · Ready for offline use
        </div>
      </div>
    </div>
  );
};

interface SubScreenProps {
  title: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  children: React.ReactNode;
}

const AndroidSubShell: React.FC<SubScreenProps> = ({
  title,
  theme,
  onToggleTheme,
  onBack,
  children,
}) => (
  <div className="min-h-[100dvh] bg-[#E9EEF4] dark:bg-[#06090F] text-slate-900 dark:text-slate-100 flex items-start sm:items-center justify-center sm:p-6">
    <div className="w-full min-h-[100dvh] sm:min-h-0 sm:max-h-[840px] sm:max-w-[440px] sm:rounded-[34px] bg-white dark:bg-[#101621] sm:border sm:border-slate-200 sm:dark:border-slate-700/70 sm:shadow-[0_28px_70px_-20px_rgba(15,23,42,0.38)] sm:dark:shadow-[0_32px_80px_-22px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden">
      {/* Android Top App Bar */}
      <header className="sticky top-0 z-10 h-[56px] shrink-0 bg-white/95 dark:bg-[#101621]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 flex items-center justify-between pt-safe">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to home"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold tracking-tight text-slate-950 dark:text-white">{title}</h1>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto thin-scroll p-5 pb-safe">
        {children}
      </div>
    </div>
  </div>
);

export const UserGuideScreen: React.FC<{
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenCalc: () => void;
}> = ({ theme, onToggleTheme, onBack, onOpenCalc }) => {
  const sections = [
    {
      title: '1. Basic Arithmetic, Powers & Smart %',
      items: [
        'Use +, −, ×, ÷, ^, and parentheses. Implicit multiplication like 2(3+4) or 2π works automatically.',
        'Percentage follows Casio rules: 100 + 10% = 110, 100 − 10% = 90, 200 × 15% = 30, and 200 ÷ 50% = 400.',
        'Powers & roots: x², x³ (SHIFT), xʸ, x⁻¹, √(, ∛( (SHIFT), and ʸ√(n, x) — e.g. nthRoot(3, 27) = 3.',
        'Tap S↔D after = to cycle between decimal, exact fraction (e.g. 3/4), and mixed fraction. Tap °′″, ENG, or FACT under the result to convert.',
      ],
    },
    {
      title: '2. Cursor Navigation & History Arrows',
      items: [
        'Use Left (←) and Right (→) to move inside an expression and edit any digit or symbol.',
        'Use Up (↑) and Down (↓) to step back and forward through previous calculations.',
        'Tap DEL to remove one character, AC to clear the screen, and Ans to reuse the last answer.',
      ],
    },
    {
      title: '3. SHIFT, ALPHA, Function Banks & OPTN',
      items: [
        'Tap SHIFT (amber) to run the gold label printed above any scientific key (e.g. sin⁻¹, x³, nPr, FACT, RCL).',
        'Tap ALPHA (green) to use green labels and variables A–F, x, y, M, and GCD/LCM.',
        'Scroll the Quick / Trig/Hyp / Calculus / Number / Complex / Stats / Vars strip above the keys for instant access to 80+ functions.',
        'Tap OPTN to search all 70+ advanced functions by name or category.',
      ],
    },
    {
      title: '4. Trigonometry, Hyperbolic & Logarithms',
      items: [
        'Tap DEG / RAD / GRAD on the display status bar to switch angle units.',
        'Standard & reciprocal trig: sin, cos, tan, csc, sec, cot and their inverses (e.g. sin(30) = 0.5 in DEG).',
        'Hyperbolic: sinh, cosh, tanh, csch, sech, coth and inverses (from Trig/Hyp bank or OPTN).',
        'DMS angles: enter 12°30′36″ → 12.51°, or use dms(12, 30, 36), deg(π) = 180, rad(180) = π.',
        'Logs & exponentials: log(1000) = 3, ln(e) = 1, log2(1024) = 10, logBase(3, 81) = 4, 10^(x), exp(x).',
      ],
    },
    {
      title: '5. Calculus, Series & Equation Solver',
      items: [
        'Definite Integral: int(x^2, 0, 3) = 9 (use RAD mode for trig integrals).',
        '1st & 2nd Derivative: deriv(x^3, 2) = 12 · deriv2(x^3, 2) = 12.',
        'Numerical Limit: limit(sin(x)/x, 0) = 1 (use RAD mode).',
        'Summation & Product: sum(x, 1, 10) = 55 · prod(x, 1, 5) = 120.',
        'Root Finder: solve(x^2−9, 1) = 3 (second number is the starting guess).',
      ],
    },
    {
      title: '6. Number Theory, Combinatorics & Special Functions',
      items: [
        'Factorials & counting: 5! = 120, 6!! = 48, 5C2 = 10, 5P2 = 20 (also works with variables like ACB).',
        'Divisibility & sequences: gcd(12, 18, 24) = 6, lcm(4, 6, 8) = 24, mod(17, 5) = 2, totient(12) = 4, isPrime(97) = 1, fib(10) = 55.',
        'Special math: gamma(5) = 24, lgamma(x), beta(2, 3), erf(x), erfc(x), floor, ceil, frac, round(x, d), clamp.',
        'Inline stats: mean(2,4,6), median(1,3,2,9), stdev(...), var(...), total(...), min(...), max(...), ran(), ranInt(1, 6).',
      ],
    },
    {
      title: '7. Complex Numbers & Memory Variables',
      items: [
        'Switch MODE → Complex to compute with i and polar angle ∠ — e.g. (3+4i)(1−2i) = 11 − 2i or 5∠53.13.',
        'Use abs(, arg(, conjg(, rep(, imp(, pol(x, y), and rec(r, θ). Tap r∠θ / a+bi under the result to toggle format.',
        'Store a value with STO + variable (A–F, x, y, M), recall with RCL + variable, and add/subtract memory with M+ / M−.',
      ],
    },
    {
      title: '8. Specialized Calculation Modes (MODE)',
      items: [
        'Base-N: Convert and run AND/OR/XOR/NOT/shifts across DEC, HEX, BIN, and OCT.',
        'Matrix & Vector: Up to 4×4 matrix algebra (det, inverse, transpose, trace, RREF, rank, norm, power) and 2D/3D vector dot, cross, angle, unit, and projection.',
        'Statistics & Distributions: 1-Var stats, 5 regression models (linear, quadratic, log, exp, power), Normal PD/CD/Inv, Binomial, and Poisson.',
        'Equations, Graph, Ratio, Inequality, Finance & Number Theory: Solve 2–4 linear equations, degree 2–4 polynomials, plot f(x)/g(x) with value tables, compute loans/compound interest, and factor integers.',
      ],
    },
  ];

  return (
    <AndroidSubShell title="User Guide" theme={theme} onToggleTheme={onToggleTheme} onBack={onBack}>
      <div className="space-y-5">
        {sections.map((sec) => (
          <section key={sec.title} className="space-y-2 border-b border-slate-100 dark:border-slate-800/80 pb-4 last:border-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{sec.title}</h2>
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {sec.items.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-blue-600 dark:bg-sky-400 shrink-0" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <button
          type="button"
          onClick={onOpenCalc}
          className="calc-key w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Calculator className="w-4 h-4" />
          <span>Open Calculator</span>
        </button>
      </div>
    </AndroidSubShell>
  );
};

export const AboutScreen: React.FC<{
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
}> = ({ theme, onToggleTheme, onBack }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const email = 'svarma0420@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <AndroidSubShell title="About" theme={theme} onToggleTheme={onToggleTheme} onBack={onBack}>
      <div className="space-y-6">
        {/* App Header Card */}
        <div className="flex flex-col items-center text-center py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 dark:bg-[#0B1018] border border-slate-700/60 shadow-md flex items-center justify-center overflow-hidden mb-3">
            <img src="/icon.svg" alt="ADV Calc FX icon" className="w-13 h-13" />
          </div>
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">ADV Calc FX</h2>
          <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400 mt-0.5">
            Version 1.0 · Offline Edition
          </p>
        </div>

        {/* Developer Info */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161E2B] p-4 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-sky-400/10 text-blue-700 dark:text-sky-400 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Developer
            </div>
            <div className="mt-1 text-base font-bold text-slate-950 dark:text-white">
              S.D.S.V.Varma
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161E2B] p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Contact
              </div>
              <a
                href={`mailto:${email}`}
                className="mt-1 block text-sm font-semibold text-blue-700 dark:text-sky-400 hover:underline break-all"
              >
                {email}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label="Copy email address"
            title="Copy email"
            className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111722] text-slate-700 dark:text-slate-200 hover:border-blue-500 flex items-center gap-1 text-xs font-medium shrink-0 cursor-pointer transition-colors"
          >
            {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* App Details */}
        <div className="space-y-2.5 pt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <p>
            ADV Calc FX brings a complete scientific calculator, graphing studio, matrix &amp; vector engine, statistical regression, equation solver, finance tools, and unit converter into one fast offline-ready mobile app.
          </p>
        </div>
      </div>
    </AndroidSubShell>
  );
};
