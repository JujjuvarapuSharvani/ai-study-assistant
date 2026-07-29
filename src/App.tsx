import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ErrorDisplay } from './components/ErrorDisplay';
import { Flashcards } from './components/Flashcards';
import { QuizEngine } from './components/QuizEngine';
import { ConceptChecklist } from './components/ConceptChecklist';
import { MasteryChart } from './components/MasteryChart';
import { RefineBar } from './components/RefineBar';
import { SavedSessions } from './components/SavedSessions';
import { fetchStudySet, refineStudySet, cancelActiveRequest } from './utils/api';
import { StudySet, StudySession, AppStateMode } from './types/study';
import { Brain, HelpCircle, ListChecks, BarChart3, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'learncraft_saved_sessions_v1';
const DARK_KEY = 'learncraft_dark_mode';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(DARK_KEY) === 'true';
  });

  const [appState, setAppState] = useState<AppStateMode>('idle');
  const [studySet, setStudySet] = useState<StudySet | null>(null);
  const [currentTopic, setCurrentTopic] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [rawOutput, setRawOutput] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<'cards' | 'quiz' | 'checklist' | 'chart'>('cards');

  // User interactive state
  const [masteredCards, setMasteredCards] = useState<string[]>([]);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number } | undefined>();
  const [completedChecklist, setCompletedChecklist] = useState<string[]>([]);

  // Refinement loop state
  const [isRefining, setIsRefining] = useState<boolean>(false);

  // History sessions
  const [sessions, setSessions] = useState<StudySession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(DARK_KEY, String(darkMode));
  }, [darkMode]);

  // Persist sessions to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  // Handler: Generate study pack
  const handleGenerate = async (topic: string, count: number) => {
    setCurrentTopic(topic);
    setAppState('loading');
    setErrorMessage('');
    setParseWarnings([]);
    setRawOutput(undefined);
    setMasteredCards([]);
    setQuizScore(undefined);
    setCompletedChecklist([]);

    const result = await fetchStudySet({ topic, count });

    // Ignore if request was cancelled or superseded by newer query
    if (result.isStale) return;

    if (result.success && result.data) {
      setStudySet(result.data);
      setAppState('success');
      setActiveTab('cards');
      if (result.warnings) setParseWarnings(result.warnings);

      // Save session automatically
      const newSession: StudySession = {
        id: `session-${Date.now()}`,
        createdAt: new Date().toISOString(),
        topic,
        studySet: result.data,
      };
      setSessions((prev) => [newSession, ...prev.slice(0, 19)]); // Keep last 20
    } else {
      setErrorMessage(result.error || 'Failed to generate valid study set.');
      if (result.warnings) setParseWarnings(result.warnings);
      setAppState('error');
    }
  };

  // Handler: Refine study set
  const handleRefine = async (instruction: string) => {
    if (!studySet) return;
    setIsRefining(true);

    const result = await refineStudySet(studySet, instruction);

    if (result.success && result.data) {
      setStudySet(result.data);
      if (result.warnings) setParseWarnings(result.warnings);
    } else {
      alert(`Refinement notice: ${result.error || 'Could not refine data.'}`);
    }

    setIsRefining(false);
  };

  // Handler: Select saved session
  const handleSelectSession = (session: StudySession) => {
    setStudySet(session.studySet);
    setCurrentTopic(session.topic);
    setMasteredCards(session.userProgress?.flashcardsMastered || []);
    setQuizScore(session.userProgress?.quizScore);
    setCompletedChecklist(session.userProgress?.completedChecklist || []);
    setAppState('success');
  };

  // Toggle flashcard mastery
  const handleToggleMastered = (id: string) => {
    setMasteredCards((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle checklist item completion
  const handleToggleChecklist = (id: string) => {
    setCompletedChecklist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-16">
      {/* Top Header */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onToggleHistory={() => setIsHistoryOpen(true)}
        savedSessionsCount={sessions.length}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Hero Banner / Input Section */}
        <section className="space-y-4">
          {appState === 'idle' && (
            <div className="text-center max-w-2xl mx-auto mb-6 space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-blue-400 dark:to-indigo-300">
                Transform Any Notes Into Interactive Tools
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Paste study notes, lecture outlines, or topics. Our AI converts unpredictable text into reliable, interactive 3D flashcards, quizzes with wrong answer re-tests, and concept checklists.
              </p>
            </div>
          )}

          <InputForm
            onGenerate={handleGenerate}
            onCancel={cancelActiveRequest}
            isLoading={appState === 'loading'}
          />
        </section>

        {/* State Views */}
        {appState === 'loading' && <LoadingSkeleton />}

        {appState === 'error' && (
          <ErrorDisplay
            errorMsg={errorMessage}
            rawOutput={rawOutput}
            warnings={parseWarnings}
            onRetry={() => handleGenerate(currentTopic || 'General Science', 5)}
          />
        )}

        {appState === 'success' && studySet && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Title & Metadata Banner */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
                    {studySet.title}
                  </h2>
                  {studySet.metadata?.isMockFallback && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      Offline Fallback Mode
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  {studySet.summary}
                </p>
              </div>

              {/* Progress Summary Pill */}
              <div className="bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 p-3 rounded-xl flex items-center gap-4 text-xs shrink-0">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block font-semibold">Mastery</span>
                  <span className="font-extrabold text-blue-700 dark:text-blue-300 text-sm">
                    {masteredCards.length}/{studySet.flashcards.length} Cards
                  </span>
                </div>
                <div className="w-px h-8 bg-blue-200 dark:bg-blue-800" />
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block font-semibold">Quiz Score</span>
                  <span className="font-extrabold text-indigo-700 dark:text-indigo-300 text-sm">
                    {quizScore ? `${quizScore.correct}/${quizScore.total}` : 'Unattempted'}
                  </span>
                </div>
              </div>
            </div>

            {/* Warnings Banner if repaired */}
            {parseWarnings.length > 0 && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Notice: Model JSON output required fallback structural sanitization. Rendered safely with zero crashes.</span>
                </span>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('cards')}
                className={`px-5 py-3 font-bold text-xs rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'cards'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Brain className="w-4 h-4" />
                <span>3D Flashcards ({studySet.flashcards?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className={`px-5 py-3 font-bold text-xs rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'quiz'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Knowledge Quiz ({studySet.quiz?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveTab('checklist')}
                className={`px-5 py-3 font-bold text-xs rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'checklist'
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>Concept Checklist ({completedChecklist.length}/{studySet.checklist?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveTab('chart')}
                className={`px-5 py-3 font-bold text-xs rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'chart'
                    ? 'border-violet-600 text-violet-600 dark:text-violet-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Mastery Analytics</span>
              </button>
            </div>

            {/* Tab Views */}
            {activeTab === 'cards' && (
              <Flashcards
                cards={studySet.flashcards}
                masteredIds={masteredCards}
                onToggleMastered={handleToggleMastered}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizEngine
                questions={studySet.quiz}
                onCompleteQuiz={(score) => setQuizScore(score)}
              />
            )}

            {activeTab === 'checklist' && (
              <ConceptChecklist
                items={studySet.checklist}
                completedIds={completedChecklist}
                onToggleItem={handleToggleChecklist}
              />
            )}

            {activeTab === 'chart' && (
              <MasteryChart
                totalFlashcards={studySet.flashcards.length}
                masteredCardsCount={masteredCards.length}
                quizScore={quizScore}
                checklistTotal={studySet.checklist.length}
                checklistCompleted={completedChecklist.length}
              />
            )}

            {/* Refinement Loop (Stretch Goal) */}
            <RefineBar
              onRefine={handleRefine}
              isRefining={isRefining}
            />
          </div>
        )}
      </main>

      {/* Saved Sessions Drawer (Stretch Goal) */}
      <SavedSessions
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={sessions}
        onSelectSession={handleSelectSession}
        onDeleteSession={(id) => setSessions((prev) => prev.filter((s) => s.id !== id))}
        onClearAll={() => setSessions([])}
      />
    </div>
  );
}
