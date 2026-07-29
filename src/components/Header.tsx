import React, { useEffect, useState } from 'react';
import { Sparkles, Sun, Moon, History, Activity } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onToggleHistory: () => void;
  savedSessionsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onToggleHistory,
  savedSessionsCount,
}) => {
  const [apiStatus, setApiStatus] = useState<{ hasKey: boolean; checked: boolean }>({
    hasKey: false,
    checked: false,
  });

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setApiStatus({ hasKey: data.hasApiKey, checked: true }))
      .catch(() => setApiStatus({ hasKey: false, checked: true }));
  }, []);

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              LearnCraft AI
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Interactive AI Study & Knowledge Builder
            </p>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center gap-3">
          {/* API Health Pill */}
          {apiStatus.checked && (
            <div
              className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                apiStatus.hasKey
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800'
              }`}
              title={apiStatus.hasKey ? 'Live Gemini AI Key Active' : 'Running in Offline / Fallback Mode'}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{apiStatus.hasKey ? 'Gemini 2.5 Active' : 'Offline / Smart Fallback'}</span>
            </div>
          )}

          {/* History Drawer Toggle */}
          <button
            onClick={onToggleHistory}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-sm font-medium"
            title="Saved Study Sessions"
          >
            <History className="w-5 h-5 text-indigo-500" />
            <span className="hidden sm:inline">Saved Sets</span>
            {savedSessionsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs font-bold bg-indigo-600 text-white rounded-full">
                {savedSessionsCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};
