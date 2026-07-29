import React, { useState } from 'react';
import { SlidersHorizontal, Send, Sparkles, Loader2 } from 'lucide-react';

interface RefineBarProps {
  onRefine: (instruction: string) => void;
  isRefining: boolean;
}

const QUICK_SUGGESTIONS = [
  "Add 2 harder flashcards with detailed explanations",
  "Simplify answers for beginner level",
  "Add 3 more multiple choice quiz questions",
  "Add practical real-world application checklist items"
];

export const RefineBar: React.FC<RefineBarProps> = ({ onRefine, isRefining }) => {
  const [instruction, setInstruction] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || isRefining) return;
    onRefine(instruction.trim());
    setInstruction('');
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-indigo-900/60 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-1.5">
              <span>AI Refinement Loop</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-mono">Stretch Goal</span>
            </h3>
            <p className="text-xs text-slate-400">
              Refine or modify this study set with follow-up prompts without losing your current progress.
            </p>
          </div>
        </div>
      </div>

      {/* Suggestion Chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_SUGGESTIONS.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setInstruction(chip)}
            disabled={isRefining}
            className="text-xs px-2.5 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-800/60 transition text-left flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>{chip}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          disabled={isRefining}
          placeholder="Type follow-up refinement prompt (e.g. 'Add a question about memory management')..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/80 text-white placeholder-slate-500 border border-indigo-800/80 focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-medium"
        />

        <button
          type="submit"
          disabled={!instruction.trim() || isRefining}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1.5 shrink-0"
        >
          {isRefining ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Refining...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Apply Edit</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
