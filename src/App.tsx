import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ChevronRight,
  Download,
  History,
  LineChart,
  Moon,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { AboutScreen, HomeScreen, UserGuideScreen } from './components/AppScreens';
import { CalcDisplay } from './components/CalcDisplay';
import { CalcKeypad, type KeyAction } from './components/CalcKeypad';
import { GraphPanel } from './components/GraphPanel';
import {
  ConstantsPanel,
  HistoryPanel,
  MemoryPanel,
  UnitConverterPanel,
} from './components/InspectorPanels';
import { ModePickerModal, OptnModal } from './components/ModeDrawer';
import { BaseNModePanel } from './components/modes/BaseNMode';
import {
  EquationModePanel,
  InequalityModePanel,
  RatioModePanel,
} from './components/modes/EquationRatioModes';
import { FinanceModePanel, NumberTheoryModePanel } from './components/modes/FinanceNumberModes';
import { MatrixModePanel, VectorModePanel } from './components/modes/MatrixVectorModes';
import { DistModePanel, StatsModePanel } from './components/modes/StatsDistModes';
import { PWAInstallPanel } from './components/PWAInstallPanel';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { evaluateExpression } from './math/engine';
import {
  DEFAULT_MEMORY,
  DEFAULT_SETTINGS,
  MODE_META,
  type AngleUnit,
  type CalcMode,
  type CalcSettings,
  type EvalResult,
  type HistoryItem,
  type InspectorTab,
  type MemoryMap,
  type NumberFormat,
  type ResultView,
} from './math/types';
import { triggerKeyFeedback } from './utils/feedback';

const STORAGE_KEYS = {
  history: 'calcufx_history_v1',
  memory: 'calcufx_memory_v1',
  settings: 'calcufx_settings_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<CalcSettings>(() =>
    loadJson<CalcSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [memory, setMemory] = useState<MemoryMap>(() =>
    loadJson<MemoryMap>(STORAGE_KEYS.memory, DEFAULT_MEMORY)
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

  const [mode, setMode] = useState<CalcMode>('CALC');
  const [expression, setExpression] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [resultView, setResultView] = useState<ResultView>('DEC');
  const [justEvaluated, setJustEvaluated] = useState(false);

  const [shiftActive, setShiftActive] = useState(false);
  const [alphaActive, setAlphaActive] = useState(false);
  const [stoActive, setStoActive] = useState(false);
  const [rclActive, setRclActive] = useState(false);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);

  const [appScreen, setAppScreen] = useState<'home' | 'calc' | 'guide' | 'about'>('home');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('history');
  const [modeModalOpen, setModeModalOpen] = useState(false);
  const [optnModalOpen, setOptnModalOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<'calc' | 'graph' | 'tools' | 'install'>('calc');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Persist state locally for offline resilience
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)); } catch { /* ignore */ }
  }, [settings]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.memory, JSON.stringify(memory)); } catch { /* ignore */ }
  }, [memory]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 120))); } catch { /* ignore */ }
  }, [history]);

  // Apply Tailwind v4 .dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const livePreview = useMemo(() => {
    if (!settings.showLivePreview || !expression.trim() || justEvaluated) return null;
    if (expression.includes('x') && !expression.includes('int(') && !expression.includes('deriv(') && !expression.includes('sum(') && !expression.includes('prod(') && !expression.includes('solve(')) {
      return null;
    }
    const r = evaluateExpression(expression, settings, memory, mode === 'COMPLEX');
    return r.ok ? r : null;
  }, [expression, settings, memory, mode, justEvaluated]);

  const clearModifiers = useCallback(() => {
    setShiftActive(false);
    setAlphaActive(false);
    setStoActive(false);
    setRclActive(false);
  }, []);

  const insertToken = useCallback(
    (token: string) => {
      const isOperator = ['+', '−', '-', '×', '*', '÷', '/', '^', '^2', '^3', '^(-1)', '!', '%'].includes(token);
      if (justEvaluated) {
        if (isOperator && result?.ok) {
          const next = `Ans${token}`;
          setExpression(next);
          setCursorPos(next.length);
        } else {
          setExpression(token);
          setCursorPos(token.length);
        }
        setJustEvaluated(false);
        setResult(null);
        setResultView('DEC');
      } else {
        setExpression((prev) => prev.slice(0, cursorPos) + token + prev.slice(cursorPos));
        setCursorPos((pos) => pos + token.length);
      }
      setHistoryIdx(-1);
    },
    [cursorPos, justEvaluated, result]
  );

  const handleEvaluate = useCallback(() => {
    const targetExpr = expression.trim();
    if (!targetExpr) return;
    triggerKeyFeedback(settings.haptics, settings.sound, 'eq');
    const res = evaluateExpression(targetExpr, settings, memory, mode === 'COMPLEX');
    setResult(res);
    setJustEvaluated(true);
    setResultView(res.isComplex && settings.complexPolar ? 'POLAR' : 'DEC');
    clearModifiers();

    if (res.ok) {
      setMemory((prev) => ({
        ...prev,
        PreAns: prev.Ans,
        Ans: res.value ?? prev.Ans,
        AnsComplex: res.complex,
      }));
      const entry: HistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression: targetExpr,
        resultText: res.formatted,
        resultValue: res.value ?? null,
        resultComplex: res.complex,
        mode,
        angleUnit: settings.angleUnit,
        timestamp: Date.now(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 120));
    }
  }, [expression, settings, memory, mode, clearModifiers]);

  const handleMemoryVarKey = useCallback(
    (varName: string) => {
      const k = varName as keyof MemoryMap;
      if (stoActive) {
        const val = justEvaluated && result?.ok && result.value !== undefined
          ? result.value
          : evaluateExpression(expression || '0', settings, memory, false).value;
        if (val !== undefined && Number.isFinite(val)) {
          setMemory((prev) => ({ ...prev, [k]: val }));
          setResult({ ok: true, value: val, formatted: `${varName} ← ${val}` });
          setJustEvaluated(true);
        }
        clearModifiers();
        return;
      }
      if (rclActive) {
        const v = memory[k];
        if (typeof v === 'number') {
          insertToken(String(v));
        }
        clearModifiers();
        return;
      }
      insertToken(varName);
      clearModifiers();
    },
    [stoActive, rclActive, justEvaluated, result, expression, settings, memory, insertToken, clearModifiers]
  );

  const handleKey = useCallback(
    (action: KeyAction) => {
      if (action.kind === 'shift') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        setShiftActive((s) => !s);
        setAlphaActive(false);
        return;
      }
      if (action.kind === 'alpha') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        setAlphaActive((a) => !a);
        setShiftActive(false);
        return;
      }
      if (action.kind === 'sto') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        setStoActive((s) => !s);
        setRclActive(false);
        setShiftActive(false);
        return;
      }
      if (action.kind === 'rcl') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        setRclActive((r) => !r);
        setStoActive(false);
        setShiftActive(false);
        return;
      }
      if (action.kind === 'eval') {
        handleEvaluate();
        return;
      }
      if (action.kind === 'ac') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'clear');
        setExpression('');
        setCursorPos(0);
        setResult(null);
        setResultView('DEC');
        setJustEvaluated(false);
        clearModifiers();
        return;
      }
      if (action.kind === 'del') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'clear');
        if (justEvaluated) {
          setJustEvaluated(false);
          setResult(null);
          return;
        }
        if (cursorPos > 0) {
          setExpression((prev) => prev.slice(0, cursorPos - 1) + prev.slice(cursorPos));
          setCursorPos((p) => Math.max(0, p - 1));
        }
        clearModifiers();
        return;
      }
      if (action.kind === 'left') {
        setJustEvaluated(false);
        setCursorPos((p) => Math.max(0, p - 1));
        return;
      }
      if (action.kind === 'right') {
        setJustEvaluated(false);
        setCursorPos((p) => Math.min(expression.length, p + 1));
        return;
      }
      if (action.kind === 'up') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        if (history.length > 0) {
          const nextIdx = Math.min(history.length - 1, historyIdx + 1);
          setHistoryIdx(nextIdx);
          const expr = history[nextIdx].expression;
          setExpression(expr);
          setCursorPos(expr.length);
          setJustEvaluated(false);
          setResult(null);
        }
        return;
      }
      if (action.kind === 'down') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        if (historyIdx >= 0) {
          const nextIdx = historyIdx - 1;
          setHistoryIdx(nextIdx);
          if (nextIdx < 0) {
            setExpression('');
            setCursorPos(0);
          } else {
            const expr = history[nextIdx].expression;
            setExpression(expr);
            setCursorPos(expr.length);
          }
          setJustEvaluated(false);
          setResult(null);
        }
        return;
      }
      if (action.kind === 'sd') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        if (result?.ok) {
          setResultView((prev) => {
            if (result.isComplex || mode === 'COMPLEX') return prev === 'POLAR' ? 'RECT' : 'POLAR';
            if (prev === 'DEC' && result.exact) return 'FRAC';
            if (prev === 'FRAC' && result.mixed) return 'MIXED';
            return 'DEC';
          });
        }
        clearModifiers();
        return;
      }
      if (action.kind === 'fact') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        if (result?.ok && result.fact) {
          setResultView((prev) => (prev === 'FACT' ? 'DEC' : 'FACT'));
        }
        clearModifiers();
        return;
      }
      if (action.kind === 'eng') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        if (result?.ok && result.eng) {
          setResultView((prev) => (prev === 'ENG' ? 'DEC' : 'ENG'));
        }
        clearModifiers();
        return;
      }
      if (action.kind === 'mplus' || action.kind === 'mminus') {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        const val = justEvaluated && result?.ok && result.value !== undefined
          ? result.value
          : evaluateExpression(expression || '0', settings, memory, false).value;
        if (val !== undefined && Number.isFinite(val)) {
          const delta = action.kind === 'mplus' ? val : -val;
          setMemory((prev) => ({ ...prev, M: prev.M + delta }));
        }
        clearModifiers();
        return;
      }
      if (action.kind === 'mem' && action.value) {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        handleMemoryVarKey(action.value);
        return;
      }
      if (action.kind === 'insert' && action.value) {
        triggerKeyFeedback(settings.haptics, settings.sound, 'tap');
        insertToken(action.value);
        clearModifiers();
      }
    },
    [
      settings,
      handleEvaluate,
      clearModifiers,
      justEvaluated,
      cursorPos,
      expression,
      result,
      mode,
      memory,
      history,
      historyIdx,
      insertToken,
      handleMemoryVarKey,
    ]
  );

  // Physical keyboard support for desktop users
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (appScreen !== 'calc') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (modeModalOpen || optnModalOpen) {
        if (e.key === 'Escape') {
          setModeModalOpen(false);
          setOptnModalOpen(false);
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key >= '0' && e.key <= '9') {
        insertToken(e.key);
      } else if (e.key === '.') {
        insertToken('.');
      } else if (e.key === '+') {
        insertToken('+');
      } else if (e.key === '-') {
        insertToken('−');
      } else if (e.key === '*') {
        insertToken('×');
      } else if (e.key === '/') {
        e.preventDefault();
        insertToken('÷');
      } else if (['^', '(', ')', ',', '!', '%'].includes(e.key)) {
        insertToken(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey({ kind: 'del' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleKey({ kind: 'ac' });
      } else if (e.key === 'ArrowLeft') {
        handleKey({ kind: 'left' });
      } else if (e.key === 'ArrowRight') {
        handleKey({ kind: 'right' });
      } else if (e.key === 'ArrowUp' && history.length > 0) {
        e.preventDefault();
        const nextIdx = Math.min(history.length - 1, historyIdx + 1);
        setHistoryIdx(nextIdx);
        setExpression(history[nextIdx].expression);
        setCursorPos(history[nextIdx].expression.length);
        setJustEvaluated(false);
      } else if (e.key === 'ArrowDown' && historyIdx >= 0) {
        e.preventDefault();
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        if (nextIdx < 0) {
          setExpression('');
          setCursorPos(0);
        } else {
          setExpression(history[nextIdx].expression);
          setCursorPos(history[nextIdx].expression.length);
        }
      } else if (e.key === 'p') {
        insertToken('π');
      } else if (e.key === 'e' || e.key === 'i' || e.key === 'x' || e.key === 'y') {
        insertToken(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appScreen, modeModalOpen, optnModalOpen, insertToken, handleEvaluate, handleKey, history, historyIdx]);

  const cycleAngle = () => {
    const order: AngleUnit[] = ['DEG', 'RAD', 'GRAD'];
    setSettings((s) => ({ ...s, angleUnit: order[(order.indexOf(s.angleUnit) + 1) % order.length] }));
  };

  const cycleFormat = () => {
    const order: NumberFormat[] = ['NORM', 'FIX', 'SCI', 'ENG'];
    setSettings((s) => ({ ...s, numberFormat: order[(order.indexOf(s.numberFormat) + 1) % order.length] }));
  };

  const handleModeSelect = (next: CalcMode) => {
    setMode(next);
    if (next === 'TABLE') {
      setInspectorTab('graph');
      setMobileSheet('graph');
    } else if (next !== 'CALC' && next !== 'COMPLEX') {
      setMobileSheet('calc');
    }
  };

  const handleInstallAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setInspectorTab('install');
    setMobileSheet('install');
  };

  const isDedicatedMode = !['CALC', 'COMPLEX', 'TABLE'].includes(mode);

  const renderDedicatedMode = () => {
    switch (mode) {
      case 'MATRIX':
        return <MatrixModePanel />;
      case 'VECTOR':
        return <VectorModePanel />;
      case 'STAT':
        return <StatsModePanel />;
      case 'DIST':
        return <DistModePanel />;
      case 'EQUATION':
        return <EquationModePanel />;
      case 'BASE_N':
        return <BaseNModePanel />;
      case 'RATIO':
        return <RatioModePanel />;
      case 'INEQUALITY':
        return <InequalityModePanel />;
      case 'FINANCE':
        return <FinanceModePanel />;
      case 'NUMBER':
        return <NumberTheoryModePanel />;
      default:
        return null;
    }
  };

  const renderInspectorBody = () => {
    switch (inspectorTab) {
      case 'history':
        return (
          <HistoryPanel
            history={history}
            onReuseExpr={(expr) => {
              setExpression(expr);
              setCursorPos(expr.length);
              setJustEvaluated(false);
              setResult(null);
              setMobileSheet('calc');
            }}
            onReuseResult={(val) => {
              insertToken(val);
              setMobileSheet('calc');
            }}
            onTogglePin={(id) =>
              setHistory((prev) => prev.map((h) => (h.id === id ? { ...h, pinned: !h.pinned } : h)))
            }
            onClear={() => setHistory([])}
          />
        );
      case 'graph':
        return <GraphPanel angleUnit={settings.angleUnit} memory={memory} initialExpr={expression} />;
      case 'constants':
        return (
          <ConstantsPanel
            onInsert={(token) => {
              insertToken(token);
              setMode((m) => (m === 'CALC' || m === 'COMPLEX' ? m : 'CALC'));
              setMobileSheet('calc');
            }}
          />
        );
      case 'units':
        return (
          <UnitConverterPanel
            onSendToCalc={(val) => {
              insertToken(val);
              setMode('CALC');
              setMobileSheet('calc');
            }}
          />
        );
      case 'memory':
        return (
          <MemoryPanel
            memory={memory}
            onRecall={(k) => {
              insertToken(String(memory[k] ?? 0));
              setMobileSheet('calc');
            }}
            onUpdate={(k, val) => setMemory((prev) => ({ ...prev, [k]: val }))}
            onClearAll={() => setMemory(DEFAULT_MEMORY)}
          />
        );
      case 'install':
        return (
          <PWAInstallPanel
            history={history}
            memory={memory}
            settings={settings}
            onImportBackup={(data) => {
              if (Array.isArray(data.history)) setHistory(data.history);
              if (data.memory) setMemory((prev) => ({ ...prev, ...data.memory }));
              if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
            }}
          />
        );
    }
  };

  const toggleTheme = () =>
    setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  const openInstallFromMenu = () => {
    setInspectorTab('install');
    setMobileSheet('install');
    setAppScreen('calc');
  };

  if (appScreen === 'home') {
    return (
      <HomeScreen
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        onOpenCalc={() => {
          setAppScreen('calc');
          setMobileSheet('calc');
        }}
        onOpenGuide={() => setAppScreen('guide')}
        onOpenAbout={() => setAppScreen('about')}
        onOpenInstall={openInstallFromMenu}
      />
    );
  }

  if (appScreen === 'guide') {
    return (
      <UserGuideScreen
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        onBack={() => setAppScreen('home')}
        onOpenCalc={() => {
          setAppScreen('calc');
          setMobileSheet('calc');
        }}
      />
    );
  }

  if (appScreen === 'about') {
    return (
      <AboutScreen
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        onBack={() => setAppScreen('home')}
      />
    );
  }

  const lockMobileCalc = mobileSheet === 'calc' && !isDedicatedMode;

  return (
    <div
      className={`bg-[#E9EEF4] dark:bg-[#06090F] text-slate-900 dark:text-slate-100 flex flex-col ${
        lockMobileCalc ? 'h-[100dvh] overflow-hidden lg:min-h-[100dvh] lg:h-auto lg:overflow-visible' : 'min-h-[100dvh]'
      }`}
    >
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-[46px] lg:h-[50px] shrink-0 bg-[#E9EEF4]/90 dark:bg-[#06090F]/90 backdrop-blur-md border-b border-slate-300/70 dark:border-slate-800/70 px-3 lg:px-8 flex items-center justify-between gap-8 pt-safe">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setAppScreen('home')}
            title="Back to Home"
            aria-label="Back to Home"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-300/60 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('CALC');
              setMobileSheet('calc');
            }}
            className="text-[15px] lg:text-base font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            ADV Calc FX
          </button>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
          {([
            ['CALC', 'Calculate'],
            ['TABLE', 'Graph'],
            ['MATRIX', 'Matrix'],
            ['STAT', 'Stats'],
            ['EQUATION', 'Equations'],
          ] as Array<[CalcMode, string]>).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => handleModeSelect(m)}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                mode === m
                  ? 'text-slate-950 dark:text-white font-semibold underline decoration-blue-600 dark:decoration-sky-400 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleInstallAction}
          className="h-7 lg:h-8 px-3 lg:px-3.5 rounded-lg bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-[0_1px_0_rgba(30,58,138,0.5)]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isInstalled ? 'App' : 'Install'}</span>
        </button>
      </header>

      {/* Main Responsive Workspace */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-start lg:justify-center lg:gap-8 ${
          lockMobileCalc
            ? 'px-2 pt-1.5 pb-[56px] min-h-0 lg:px-8 lg:py-5 lg:pb-6'
            : 'px-3 pt-3 pb-[68px] lg:px-8 lg:py-5 lg:pb-6 gap-4'
        }`}
      >
        {/* Left Column: Sculpted Handheld Mobile-Screen Scientific Instrument */}
        <section
          className={`w-full lg:w-[432px] xl:w-[444px] shrink-0 flex flex-col relative ${
            mobileSheet !== 'calc' ? 'hidden lg:flex' : 'flex'
          } ${lockMobileCalc ? 'h-full min-h-0 lg:h-auto' : 'lg:h-auto'}`}
        >
          {/* Mobile inline view when a specialized mode like Matrix / Stats / Base-N is active */}
          {isDedicatedMode && (
            <div className="lg:hidden rounded-2xl border border-slate-300/80 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{MODE_META[mode].label}</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{MODE_META[mode].description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('CALC')}
                  className="text-xs font-semibold text-blue-700 dark:text-sky-400 whitespace-nowrap cursor-pointer"
                >
                  Back to Calc
                </button>
              </div>
              {renderDedicatedMode()}
            </div>
          )}

          {/* Sculpted Hardware Chassis Body */}
          <div
            className={`relative flex flex-col gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-[24px] lg:rounded-[30px] bg-gradient-to-b from-[#EDF1F6] via-[#E1E7EF] to-[#D4DCE6] dark:from-[#202938] dark:via-[#151C27] dark:to-[#0E131B] border border-white/80 dark:border-slate-700/70 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.32),0_2px_6px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_28px_64px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.09)] max-h-full overflow-y-auto no-scrollbar lg:max-h-none lg:overflow-visible ${
              isDedicatedMode ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Hardware Nameplate, Mode Trigger, Utility Icons & Miniature Solar Cell Bar */}
            <div className="flex items-center justify-between gap-2 px-1 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex flex-col leading-none shrink-0">
                  <span className="text-[11px] font-extrabold tracking-[0.06em] uppercase text-slate-900 dark:text-white">
                    ADV Calc FX
                  </span>
                  <span className="text-[8.5px] font-mono-tabular tracking-wider text-slate-500 dark:text-slate-400">
                    fx-991 Pro
                  </span>
                </div>

                <span className="h-4 w-px bg-slate-300 dark:bg-slate-700/80 shrink-0" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setModeModalOpen(true)}
                  className="flex items-center gap-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer whitespace-nowrap truncate"
                  title="Switch calculator mode"
                >
                  <span>{MODE_META[mode].shortLabel}</span>
                  <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Iconic 4-cell Solar Panel Accent */}
                <div
                  className="hidden sm:grid grid-cols-4 w-12 h-3.5 rounded-[3px] overflow-hidden border border-slate-400/50 dark:border-slate-700 bg-gradient-to-b from-[#2b303a] to-[#1a1d24] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                  aria-hidden="true"
                >
                  <span className="border-r border-slate-600/40" />
                  <span className="border-r border-slate-600/40" />
                  <span className="border-r border-slate-600/40" />
                  <span />
                </div>

                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, sound: !s.sound }))}
                  title={settings.sound ? 'Mute key sound' : 'Enable key sound'}
                  aria-label="Toggle key sound"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700/60 cursor-pointer transition-colors"
                >
                  {settings.sound ? <Volume2 className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen((o) => !o)}
                  title="Display & precision settings"
                  aria-label="Calculator settings"
                  className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                    settingsOpen
                      ? 'bg-slate-900 dark:bg-sky-500/20 text-white dark:text-sky-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}
                  title="Toggle light/dark theme"
                  aria-label="Toggle theme"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700/60 cursor-pointer transition-colors"
                >
                  {settings.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Overlay Settings Popover (keeps keypad fixed in place) */}
            {settingsOpen && (
              <div className="absolute top-11 left-2.5 right-2.5 sm:left-3.5 sm:right-3.5 z-20 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111722] p-3.5 space-y-3 text-xs shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">Display Settings</span>
                  <button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close settings" className="cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white"><X className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-500 dark:text-slate-400">Angle Unit</span>
                    <select
                      value={settings.angleUnit}
                      onChange={(e) => setSettings((s) => ({ ...s, angleUnit: e.target.value as AngleUnit }))}
                      className="h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#171F2C] text-slate-900 dark:text-slate-100 px-2"
                    >
                      <option value="DEG">Degrees (DEG)</option>
                      <option value="RAD">Radians (RAD)</option>
                      <option value="GRAD">Gradians (GRAD)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-500 dark:text-slate-400">Number Format</span>
                    <select
                      value={settings.numberFormat}
                      onChange={(e) => setSettings((s) => ({ ...s, numberFormat: e.target.value as NumberFormat }))}
                      className="h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#171F2C] text-slate-900 dark:text-slate-100 px-2"
                    >
                      <option value="NORM">Normal</option>
                      <option value="FIX">Fixed Decimals (FIX)</option>
                      <option value="SCI">Scientific (SCI)</option>
                      <option value="ENG">Engineering (ENG)</option>
                    </select>
                  </label>
                </div>
                {(settings.numberFormat === 'FIX' || settings.numberFormat === 'SCI') && (
                  <label className="flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Digits: {settings.digits}</span>
                    <input
                      type="range"
                      min={0}
                      max={9}
                      value={settings.digits}
                      onChange={(e) => setSettings((s) => ({ ...s, digits: Number(e.target.value) }))}
                      className="flex-1 accent-blue-600"
                    />
                  </label>
                )}
                <div className="flex items-center justify-between gap-3 pt-1 flex-wrap text-slate-700 dark:text-slate-200">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showLivePreview}
                      onChange={(e) => setSettings((s) => ({ ...s, showLivePreview: e.target.checked }))}
                      className="accent-blue-600"
                    />
                    <span>Live preview</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.haptics}
                      onChange={(e) => setSettings((s) => ({ ...s, haptics: e.target.checked }))}
                      className="accent-blue-600"
                    />
                    <span>Haptics</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.complexPolar}
                      onChange={(e) => setSettings((s) => ({ ...s, complexPolar: e.target.checked }))}
                      className="accent-blue-600"
                    />
                    <span>r∠θ default</span>
                  </label>
                </div>
              </div>
            )}

            <CalcDisplay
              expression={expression}
              cursorPos={cursorPos}
              onCursorChange={setCursorPos}
              result={result}
              livePreview={livePreview}
              resultView={resultView}
              onResultViewChange={setResultView}
              shiftActive={shiftActive}
              alphaActive={alphaActive}
              stoActive={stoActive}
              rclActive={rclActive}
              settings={settings}
              onCycleAngle={cycleAngle}
              onCycleFormat={cycleFormat}
              memory={memory}
              mode={mode}
              justEvaluated={justEvaluated}
            />
            <CalcKeypad
              shiftActive={shiftActive}
              alphaActive={alphaActive}
              onKey={handleKey}
              onOpenModes={() => setModeModalOpen(true)}
              onOpenOptn={() => setOptnModalOpen(true)}
            />
          </div>
        </section>

        {/* Right Column (Desktop): Dedicated Solver OR Inspector Tabs */}
        <section
          className={`flex-1 min-w-0 max-w-2xl flex flex-col gap-4 ${
            mobileSheet === 'calc' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Dedicated Mode Solver Panel on Desktop */}
          {isDedicatedMode && (
            <div className="hidden lg:block rounded-2xl border border-slate-300/70 dark:border-slate-800 bg-white dark:bg-[#10151D] p-5 space-y-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)]">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">{MODE_META[mode].label}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{MODE_META[mode].description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('CALC')}
                  className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Close Mode
                </button>
              </div>
              {renderDedicatedMode()}
            </div>
          )}

          {/* Inspector Utility Tabs (History, Graph, Constants, Units, Memory, Install) */}
          <div className="rounded-2xl border border-slate-300/70 dark:border-slate-800 bg-white dark:bg-[#10151D] p-4 sm:p-5 flex flex-col gap-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)]">
            <div className="flex items-center gap-1 overflow-x-auto thin-scroll border-b border-slate-200 dark:border-slate-800 pb-2">
              {([
                ['history', 'History'],
                ['graph', 'Graph'],
                ['constants', 'Constants'],
                ['units', 'Units'],
                ['memory', 'Memory'],
                ['install', 'Install'],
              ] as Array<[InspectorTab, string]>).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInspectorTab(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    inspectorTab === tab
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="min-h-[260px] lg:max-h-[calc(100dvh-210px)] max-h-[600px] overflow-y-auto thin-scroll pr-1">
              {renderInspectorBody()}
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Tab Navigation (Thumb Zone) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#F4F6F9]/95 dark:bg-[#0A0E16]/95 backdrop-blur-md border-t border-slate-300/80 dark:border-slate-800 grid grid-cols-4 h-[52px] pb-safe">
        {([
          { id: 'calc', label: 'Calc', icon: Calculator, onTap: () => setMobileSheet('calc') },
          { id: 'graph', label: 'Graph', icon: LineChart, onTap: () => { setInspectorTab('graph'); setMobileSheet('graph'); } },
          { id: 'tools', label: 'History', icon: History, onTap: () => { if (!['history', 'constants', 'units', 'memory'].includes(inspectorTab)) setInspectorTab('history'); setMobileSheet('tools'); } },
          { id: 'install', label: 'Install', icon: Download, onTap: () => { setInspectorTab('install'); setMobileSheet('install'); } },
        ] as const).map((item) => {
          const Icon = item.icon;
          const active = mobileSheet === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onTap}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-blue-700 dark:text-sky-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Offline Status Banner */}
      {!isOnline && (
        <div className="fixed bottom-16 lg:bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white shadow-md">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline Mode — All math runs locally</span>
        </div>
      )}

      {/* Mode Picker & Function Catalog Modals */}
      <ModePickerModal
        open={modeModalOpen}
        current={mode}
        onSelect={handleModeSelect}
        onClose={() => setModeModalOpen(false)}
      />
      <OptnModal
        open={optnModalOpen}
        onInsert={(tok) => {
          insertToken(tok);
          setMobileSheet('calc');
        }}
        onClose={() => setOptnModalOpen(false)}
      />
    </div>
  );
}
