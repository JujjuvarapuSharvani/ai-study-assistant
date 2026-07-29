import React from 'react';
import { ChecklistItem } from '../types/study';
import { CheckSquare, Square, ListChecks, Award } from 'lucide-react';

interface ConceptChecklistProps {
  items: ChecklistItem[];
  completedIds: string[];
  onToggleItem: (id: string) => void;
}

export const ConceptChecklist: React.FC<ConceptChecklistProps> = ({
  items,
  completedIds,
  onToggleItem,
}) => {
  if (!items || items.length === 0) return null;

  const total = items.length;
  const completedCount = completedIds.length;
  const percentage = Math.round((completedCount / total) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Key Concepts Mastery Checklist
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {completedCount}/{total} ({percentage}%)
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
        <div
          className="bg-emerald-500 h-full transition-all duration-500 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Checklist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {items.map((item) => {
          const isDone = completedIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => onToggleItem(item.id)}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-start gap-3 transition ${
                isDone
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-200'
                  : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
              }`}
            >
              <button className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">
                {isDone ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-slate-400" />}
              </button>

              <div className="flex-1 min-w-0">
                <span className={`text-xs font-semibold block leading-snug ${isDone ? 'line-through opacity-80' : ''}`}>
                  {item.concept}
                </span>
                <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                  {item.category}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {percentage === 100 && (
        <div className="p-3 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          <span>All Core Concepts Verified! Topic Mastered!</span>
        </div>
      )}
    </div>
  );
};
