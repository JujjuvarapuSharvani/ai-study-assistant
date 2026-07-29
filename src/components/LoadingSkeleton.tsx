import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, ShieldCheck, FileCheck } from 'lucide-react';

const LOADING_STEPS = [
  'Connecting to AI API backend...',
  'Extracting key domain concepts & topic hierarchy...',
  'Formulating interactive 3D flashcards...',
  'Constructing multiple-choice & True/False quiz questions...',
  'Executing Zod schema validation & JSON sanitization...'
];

export const LoadingSkeleton: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
      {/* Progress Header */}
      <div className="flex flex-col items-center justify-center text-center space-y-3">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <Sparkles className="w-5 h-5 text-indigo-500 absolute -top-1 -right-1 animate-bounce" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Synthesizing Interactive Study Engine
          </h3>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-1 flex items-center justify-center gap-1.5">
            <FileCheck className="w-3.5 h-3.5" />
            <span>{LOADING_STEPS[currentStep]}</span>
          </p>
        </div>
      </div>

      {/* Step Indicators */}
      <div className="space-y-2 max-w-md mx-auto">
        {LOADING_STEPS.map((step, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 text-xs p-2 rounded-lg transition-colors ${
              idx === currentStep
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800'
                : idx < currentStep
                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                : 'text-slate-400 dark:text-slate-600'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${
              idx === currentStep ? 'bg-blue-600 animate-ping' : idx < currentStep ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
            }`} />
            <span>{step}</span>
            {idx < currentStep && <ShieldCheck className="w-3.5 h-3.5 ml-auto text-emerald-500" />}
          </div>
        ))}
      </div>

      {/* Animated Skeleton Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse p-4 space-y-3">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-full mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
};
