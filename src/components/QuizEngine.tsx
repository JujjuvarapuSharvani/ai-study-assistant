import React, { useState } from 'react';
import { QuizQuestion } from '../types/study';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Award, ArrowRight, Lightbulb } from 'lucide-react';

interface QuizEngineProps {
  questions: QuizQuestion[];
  onCompleteQuiz?: (score: { correct: number; total: number }) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ questions, onCompleteQuiz }) => {
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [retestOnlyWrong, setRetestOnlyWrong] = useState(false);
  const [wrongQuestionIds, setWrongQuestionIds] = useState<string[]>([]);

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
        No quiz questions generated for this topic.
      </div>
    );
  }

  // Current active list (either full deck or wrong questions deck)
  const currentDeck = retestOnlyWrong
    ? questions.filter((q) => wrongQuestionIds.includes(q.id))
    : questions;

  const currentQ = currentDeck[activeQuestionIndex] || currentDeck[0];
  const isSelected = userAnswers[currentQ?.id] !== undefined;
  const selectedAnswer = userAnswers[currentQ?.id];

  const handleSelectOption = (optionIndex: number) => {
    if (submitted && !retestOnlyWrong) return; // Locked once final submitted unless retesting
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIndex,
    }));
  };

  const handleNextQuestion = () => {
    if (activeQuestionIndex < currentDeck.length - 1) {
      setActiveQuestionIndex((prev) => prev + 1);
    } else {
      // Finished all questions in current deck
      evaluateQuizResults();
    }
  };

  const evaluateQuizResults = () => {
    setSubmitted(true);
    const wrongIds: string[] = [];
    let correctCount = 0;

    questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswerIndex) {
        correctCount++;
      } else {
        wrongIds.push(q.id);
      }
    });

    setWrongQuestionIds(wrongIds);
    onCompleteQuiz?.({ correct: correctCount, total: questions.length });
  };

  const handleStartRetest = () => {
    setRetestOnlyWrong(true);
    setActiveQuestionIndex(0);
    // Reset answers only for wrong questions
    setUserAnswers((prev) => {
      const copy = { ...prev };
      wrongQuestionIds.forEach((id) => delete copy[id]);
      return copy;
    });
    setSubmitted(false);
  };

  const handleResetFullQuiz = () => {
    setRetestOnlyWrong(false);
    setActiveQuestionIndex(0);
    setUserAnswers({});
    setSubmitted(false);
    setWrongQuestionIds([]);
  };

  // Score summary calculations
  const totalCorrect = questions.filter((q) => userAnswers[q.id] === q.correctAnswerIndex).length;
  const percentage = Math.round((totalCorrect / questions.length) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Interactive Knowledge Test
          </h3>
          {retestOnlyWrong && (
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              Re-testing Wrong Answers Mode
            </span>
          )}
        </div>

        <span className="text-xs font-mono text-slate-400">
          Question {activeQuestionIndex + 1} of {currentDeck.length}
        </span>
      </div>

      {/* Quiz Completion View */}
      {submitted && activeQuestionIndex === currentDeck.length - 1 && (
        <div className="p-6 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mx-auto shadow-inner">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              Quiz Completed!
            </h4>
            <p className="text-sm text-slate-500 mt-1">
              You scored <span className="font-bold text-indigo-600 dark:text-indigo-400">{totalCorrect}</span> out of{' '}
              <span className="font-bold">{questions.length}</span> ({percentage}%)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {wrongQuestionIds.length > 0 && (
              <button
                onClick={handleStartRetest}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Re-test {wrongQuestionIds.length} Wrong Answers</span>
              </button>
            )}

            <button
              onClick={handleResetFullQuiz}
              className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Entire Quiz</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Question View */}
      {currentQ && (
        <div className="space-y-4">
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {currentQ.question}
          </h4>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQ.options.map((optionText, optIdx) => {
              const isOptionSelected = selectedAnswer === optIdx;
              const isCorrect = optIdx === currentQ.correctAnswerIndex;
              const showResult = isSelected;

              let btnStyle = "border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 text-slate-800 dark:text-slate-200 hover:border-indigo-400";
              if (showResult) {
                if (isCorrect) {
                  btnStyle = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold";
                } else if (isOptionSelected) {
                  btnStyle = "border-red-500 bg-red-50 dark:bg-red-950/60 text-red-900 dark:text-red-200 font-bold";
                }
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  disabled={isSelected && submitted && !retestOnlyWrong}
                  className={`w-full p-4 rounded-xl border text-left flex items-start justify-between gap-3 text-sm font-medium transition-all ${btnStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{optionText}</span>
                  </div>

                  {showResult && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {showResult && isOptionSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {isSelected && (
            <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-200">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Explanation & Insight:</span>
              </div>
              <p className="text-blue-800 dark:text-blue-300 leading-relaxed pl-5">
                {currentQ.explanation}
              </p>
            </div>
          )}

          {/* Next Action */}
          <div className="flex items-center justify-end pt-2">
            <button
              onClick={handleNextQuestion}
              disabled={!isSelected}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              <span>{activeQuestionIndex === currentDeck.length - 1 ? 'Finish Quiz' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
