import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, ChevronDown, ChevronUp, Terminal } from 'lucide-react';

interface ErrorDisplayProps {
  errorMsg: string;
  rawOutput?: string;
  onRetry: () => void;
  warnings?: string[];
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  errorMsg,
  rawOutput,
  onRetry,
  warnings,
}) => {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <div className="bg-red-50/80 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-2xl p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-red-100 dark:bg-red-900/60 rounded-xl text-red-600 dark:text-red-400 shrink-0">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <h3 className="text-base font-bold text-red-900 dark:text-red-200">
              AI Generation Issue Detected
            </h3>
            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
              {errorMsg}
            </p>
          </div>

          {/* Warnings List */}
          {warnings && warnings.length > 0 && (
            <div className="bg-red-100/60 dark:bg-red-900/40 p-3 rounded-lg text-xs font-mono text-red-800 dark:text-red-300 space-y-1">
              <span className="font-bold block text-red-900 dark:text-red-200">Diagnostic Details:</span>
              {warnings.map((w, idx) => (
                <div key={idx}>• {w}</div>
              ))}
            </div>
          )}

          {/* Raw Output Accordion */}
          {rawOutput && (
            <div>
              <button
                onClick={() => setShowRaw(!showRaw)}
                className="flex items-center gap-1.5 text-xs font-semibold text-red-800 dark:text-red-300 hover:underline"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{showRaw ? 'Hide raw model output' : 'Inspect raw model output'}</span>
                {showRaw ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showRaw && (
                <pre className="mt-2 p-3 bg-slate-900 text-slate-100 text-xs font-mono rounded-xl overflow-x-auto max-h-48 whitespace-pre-wrap border border-slate-800">
                  {rawOutput}
                </pre>
              )}
            </div>
          )}

          {/* Retry Action */}
          <div className="pt-2">
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Generation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
