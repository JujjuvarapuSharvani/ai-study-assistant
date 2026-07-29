import React, { useState } from 'react';
import { Sparkles, BookOpen, XCircle, FileText, Zap } from 'lucide-react';

interface InputFormProps {
  onGenerate: (topic: string, count: number) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const SAMPLE_TOPICS = [
  { label: '🌿 Photosynthesis & Cell Respiration', text: 'Photosynthesis converts light energy into chemical energy stored in glucose. Light-dependent reactions occur in thylakoid membranes, producing ATP and NADPH. Calvin cycle uses CO2, ATP, and NADPH in stroma to synthesize G3P/glucose.' },
  { label: '⚡ JavaScript Event Loop', text: 'JavaScript is single-threaded using an event loop. Call stack executes synchronous code. Asynchronous tasks (Promises, setTimeout) queue in Microtask Queue (Promises) and Macrotask Queue (timers). Microtasks take priority.' },
  { label: '🌍 World War II Turning Points', text: 'Key turning points of WWII include Battle of Stalingrad (1942-1943), Battle of Midway (1942), D-Day Normandy invasion (June 6, 1944), and the atomic bombings of Hiroshima and Nagasaki leading to Allied victory in 1945.' },
  { label: '⚛️ Quantum Physics Basics', text: 'Quantum physics describes nature at atomic scales. Key principles include Wave-Particle Duality (light/electrons exhibit both wave and particle properties), Heisenberg Uncertainty Principle, and Quantum Entanglement.' },
];

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, onCancel, isLoading }) => {
  const [topicText, setTopicText] = useState('');
  const [cardCount, setCardCount] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicText.trim() || isLoading) return;
    onGenerate(topicText.trim(), cardCount);
  };

  const handleSelectSample = (sampleText: string) => {
    setTopicText(sampleText);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200/80 dark:border-slate-800 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Study Source Material or Topic
          </h2>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
          Free-form Text Input
        </span>
      </div>

      {/* Preset Buttons */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" /> Quick Samples (Click to load):
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_TOPICS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample.text)}
              disabled={isLoading}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700/60 transition-colors text-left"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <textarea
            value={topicText}
            onChange={(e) => setTopicText(e.target.value)}
            disabled={isLoading}
            placeholder="Paste your raw study notes, lecture outline, article text, or type any subject (e.g. 'Newtonian Mechanics', 'React Hooks Lifecycle')..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-y text-sm font-medium"
          />
        </div>

        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          {/* Card Count Selector */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <FileText className="w-4 h-4 text-indigo-500" /> Cards:
            </span>
            <div className="flex gap-1">
              {[3, 5, 8].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCardCount(num)}
                  disabled={isLoading}
                  className={`px-3 py-1 text-xs rounded-lg font-bold border transition-colors ${
                    cardCount === num
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {isLoading ? (
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold text-sm border border-red-200 dark:border-red-800/60 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancel Request</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!topicText.trim()}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate Study Pack</span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
