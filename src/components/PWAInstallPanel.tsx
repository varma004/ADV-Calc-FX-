import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, Upload, Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { CalcSettings, HistoryItem, MemoryMap } from '../math/types';

interface PWAInstallPanelProps {
  history: HistoryItem[];
  memory: MemoryMap;
  settings: CalcSettings;
  onImportBackup: (data: { history?: HistoryItem[]; memory?: MemoryMap; settings?: CalcSettings }) => void;
}

export const PWAInstallPanel: React.FC<PWAInstallPanelProps> = ({
  history,
  memory,
  settings,
  onImportBackup,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isMacSafari, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleInstallClick = async () => {
    const ok = await install();
    if (ok) {
      setStatusMsg('ADV Calc FX has been installed on your device.');
    }
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'ADV Calc FX',
      exportedAt: new Date().toISOString(),
      history,
      memory,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adv-calc-fx-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      onImportBackup(parsed);
      setStatusMsg('Backup restored successfully.');
    } catch {
      setStatusMsg('Could not read backup file. Choose a valid ADV Calc FX JSON export.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Primary Install Action */}
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
            <img src="/icon.svg" alt="ADV Calc FX icon" className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Install ADV Calc FX on Your Phone</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Full-screen standalone app with complete offline calculation — no app store required.
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Installed and running in standalone mode.</span>
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full h-11 rounded-xl bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            Install App Now
          </button>
        ) : (
          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
            {isIOS ? (
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                  iPhone / iPad (Safari)
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li>Open this page in <strong>Safari</strong> (not inside another app).</li>
                  <li>Tap the <strong>Share</strong> icon in the toolbar.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> — ADV Calc FX launches full-screen offline.</li>
                </ol>
              </div>
            ) : isAndroid ? (
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                  Android (Chrome / Edge / Brave)
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li>Tap the <strong>three-dot menu</strong> in the top right corner.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>Confirm <strong>Install</strong> to place ADV Calc FX on your home screen.</li>
                </ol>
              </div>
            ) : isMacSafari ? (
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="font-semibold text-slate-900 dark:text-white">macOS Safari</div>
                <p className="text-slate-600 dark:text-slate-400">
                  Open <strong>File → Add to Dock</strong> in Safari to install ADV Calc FX as a desktop app.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <div className="font-semibold text-slate-900 dark:text-white">Install on Phone or Desktop</div>
                <p>
                  <strong>Android / Desktop Chrome or Edge:</strong> Open the browser menu (⋮) and choose <strong>Install ADV Calc FX</strong> (or click the install icon in the address bar).
                </p>
                <p>
                  <strong>iPhone / iPad Safari:</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Offline Status */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex items-center gap-2.5 text-xs">
        {isOnline ? (
          <>
            <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-slate-700 dark:text-slate-300">
              Online · Cached automatically for offline use.
            </span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-amber-700 dark:text-amber-300 font-medium">
              Offline Mode · All calculations continue working locally.
            </span>
          </>
        )}
      </div>

      {/* Local Data Backup & Restore */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2.5">
        <div className="text-xs font-semibold text-slate-900 dark:text-white">Backup History & Memory</div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex-1 h-9 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 h-9 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Restore JSON
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
        </div>
        {statusMsg && (
          <p className="text-[11px] font-medium text-blue-700 dark:text-sky-400">{statusMsg}</p>
        )}
      </div>
    </div>
  );
};
