import React from 'react';
import { BarChart3, Brain, Target, ShieldCheck } from 'lucide-react';

interface MasteryChartProps {
  totalFlashcards: number;
  masteredCardsCount: number;
  quizScore?: { correct: number; total: number };
  checklistTotal: number;
  checklistCompleted: number;
}

export const MasteryChart: React.FC<MasteryChartProps> = ({
  totalFlashcards,
  masteredCardsCount,
  quizScore,
  checklistTotal,
  checklistCompleted,
}) => {
  const flashcardPct = totalFlashcards > 0 ? Math.round((masteredCardsCount / totalFlashcards) * 100) : 0;
  const quizPct = quizScore && quizScore.total > 0 ? Math.round((quizScore.correct / quizScore.total) * 100) : 0;
  const checklistPct = checklistTotal > 0 ? Math.round((checklistCompleted / checklistTotal) * 100) : 0;

  const overallMastery = Math.round(
    (flashcardPct * 0.4) + (quizPct * 0.4) + (checklistPct * 0.2)
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Topic Mastery Analytics
          </h3>
        </div>

        <span className="text-xs px-2.5 py-0.5 rounded-full font-extrabold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
          Overall {overallMastery}% Mastered
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Flashcards */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" fill="transparent" />
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-blue-500" fill="transparent" strokeDasharray={138} strokeDashoffset={138 - (138 * flashcardPct) / 100} strokeLinecap="round" />
            </svg>
            <Brain className="w-5 h-5 text-blue-600 absolute" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Flashcards</span>
            <span className="text-base font-extrabold text-slate-900 dark:text-slate-100">{masteredCardsCount}/{totalFlashcards}</span>
            <span className="text-[10px] text-slate-400 block font-mono">({flashcardPct}% learned)</span>
          </div>
        </div>

        {/* Metric 2: Quiz Score */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" fill="transparent" />
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-indigo-500" fill="transparent" strokeDasharray={138} strokeDashoffset={138 - (138 * quizPct) / 100} strokeLinecap="round" />
            </svg>
            <Target className="w-5 h-5 text-indigo-600 absolute" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Quiz Accuracy</span>
            <span className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              {quizScore ? `${quizScore.correct}/${quizScore.total}` : 'Not taken'}
            </span>
            <span className="text-[10px] text-slate-400 block font-mono">({quizPct}% score)</span>
          </div>
        </div>

        {/* Metric 3: Checklist */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" fill="transparent" />
              <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="4" className="text-emerald-500" fill="transparent" strokeDasharray={138} strokeDashoffset={138 - (138 * checklistPct) / 100} strokeLinecap="round" />
            </svg>
            <ShieldCheck className="w-5 h-5 text-emerald-600 absolute" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Checklist</span>
            <span className="text-base font-extrabold text-slate-900 dark:text-slate-100">{checklistCompleted}/{checklistTotal}</span>
            <span className="text-[10px] text-slate-400 block font-mono">({checklistPct}% verified)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
