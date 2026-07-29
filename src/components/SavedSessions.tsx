import React from 'react';
import { StudySession } from '../types/study';
import { History, X, Trash2, Calendar, BookOpen, ArrowRight, Download } from 'lucide-react';

interface SavedSessionsProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: StudySession[];
  onSelectSession: (session: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
}

export const SavedSessions: React.FC<SavedSessionsProps> = ({
  isOpen,
  onClose,
  sessions,
  onSelectSession,
  onDeleteSession,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const handleExportSession = (session: StudySession) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(session, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `study-session-${session.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Saved Study Sessions
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <BookOpen className="w-10 h-10 mx-auto opacity-50" />
              <p className="text-sm font-medium">No saved study sessions yet.</p>
              <p className="text-xs">Generated study packs will automatically save here.</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-400 dark:hover:border-indigo-600 transition group space-y-2"
              >
                <div className="flex items-start justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {session.studySet.title || session.topic}
                  </h4>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleExportSession(session)}
                      className="p-1 text-slate-400 hover:text-indigo-600 transition"
                      title="Export Session JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteSession(session.id)}
                      className="p-1 text-slate-400 hover:text-red-600 transition"
                      title="Delete Session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3 h-3" />
                    {new Date(session.createdAt).toLocaleDateString()}
                  </span>
                  <span>•</span>
                  <span>{session.studySet.flashcards?.length || 0} Flashcards</span>
                </div>

                <button
                  onClick={() => {
                    onSelectSession(session);
                    onClose();
                  }}
                  className="w-full mt-2 py-1.5 px-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs hover:bg-indigo-600 hover:text-white transition flex items-center justify-center gap-1"
                >
                  <span>Load Study Session</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {sessions.length > 0 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={onClearAll}
              className="w-full py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition border border-red-200 dark:border-red-800/60"
            >
              Clear All Saved Sessions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
