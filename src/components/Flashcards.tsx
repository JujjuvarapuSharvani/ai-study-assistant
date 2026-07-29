import React, { useState, useEffect } from 'react';
import { Flashcard } from '../types/study';
import { ChevronLeft, ChevronRight, RotateCw, CheckCircle, Brain, Sparkles, Filter } from 'lucide-react';

interface FlashcardsProps {
  cards: Flashcard[];
  masteredIds: string[];
  onToggleMastered: (id: string) => void;
}

export const Flashcards: React.FC<FlashcardsProps> = ({
  cards,
  masteredIds,
  onToggleMastered,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'unmastered' | 'mastered'>('all');

  // Filter cards based on mastery status
  const filteredCards = cards.filter((card) => {
    if (filterMode === 'mastered') return masteredIds.includes(card.id);
    if (filterMode === 'unmastered') return !masteredIds.includes(card.id);
    return true;
  });

  // Clamp current index when filter changes
  useEffect(() => {
    if (currentIndex >= filteredCards.length) {
      setCurrentIndex(Math.max(0, filteredCards.length - 1));
    }
    setIsFlipped(false);
  }, [filterMode, filteredCards.length, currentIndex]);

  // Keyboard shortcut listener (Space = Flip, Left/Right = Prev/Next)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement).tagName.toLowerCase())) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, filteredCards.length]);

  if (!cards || cards.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <Brain className="w-12 h-12 text-slate-400 mx-auto mb-2" />
        <p className="text-slate-500 font-medium">No flashcards available in this set.</p>
      </div>
    );
  }

  const currentCard = filteredCards[currentIndex] || cards[0];
  const isMastered = masteredIds.includes(currentCard.id);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev < filteredCards.length - 1 ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : filteredCards.length - 1));
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Interactive Flashcard Deck
          </h3>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
            {currentIndex + 1} of {filteredCards.length}
          </span>
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center gap-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <button
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              filterMode === 'all'
                ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            All ({cards.length})
          </button>
          <button
            onClick={() => setFilterMode('unmastered')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              filterMode === 'unmastered'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Learning ({cards.length - masteredIds.length})
          </button>
          <button
            onClick={() => setFilterMode('mastered')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              filterMode === 'mastered'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Mastered ({masteredIds.length})
          </button>
        </div>
      </div>

      {/* 3D Flip Card Container */}
      {filteredCards.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {filterMode === 'mastered' ? 'No mastered cards yet!' : 'All cards mastered! Great job! 🎉'}
          </h4>
          <p className="text-xs text-slate-500 mt-1">Switch filter back to "All" to review again.</p>
        </div>
      ) : (
        <div className="relative perspective-1000 min-h-[280px]">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className={`w-full min-h-[280px] cursor-pointer transition-transform duration-500 transform-style-3d relative rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between select-none ${
              isFlipped ? '[transform:rotateY(180deg)]' : ''
            }`}
          >
            {/* Front Card (Question) */}
            <div
              className={`w-full h-full flex flex-col justify-between backface-hidden ${
                isFlipped ? 'hidden' : 'block'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Question Side
                </span>
                <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                  currentCard.difficulty === 'easy'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : currentCard.difficulty === 'hard'
                    ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {currentCard.difficulty}
                </span>
              </div>

              <div className="my-auto py-6 text-center">
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {currentCard.question}
                </h4>
                <p className="text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                  <RotateCw className="w-3.5 h-3.5" /> Click or press <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px]">Space</kbd> to flip answer
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-xs text-slate-400">Card ID: {currentCard.id}</span>
                {isMastered && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Mastered
                  </span>
                )}
              </div>
            </div>

            {/* Back Card (Answer) */}
            <div
              className={`w-full h-full flex flex-col justify-between backface-hidden [transform:rotateY(180deg)] ${
                isFlipped ? 'block' : 'hidden'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Answer Side
                </span>
                <span className="text-xs font-medium text-slate-400">Press Space to Flip Back</span>
              </div>

              <div className="my-auto py-6 text-center">
                <p className="text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {currentCard.answer}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onToggleMastered(currentCard.id)}
                  className={`px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    isMastered
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{isMastered ? 'Marked Mastered' : 'Mark as Mastered'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Navigation Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <button
          onClick={handlePrev}
          disabled={filteredCards.length <= 1}
          className="flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs disabled:opacity-40 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="text-xs text-slate-500 font-mono hidden sm:block">
          Use <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">←</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">→</kbd> to navigate
        </div>

        <button
          onClick={handleNext}
          disabled={filteredCards.length <= 1}
          className="flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-bold text-xs disabled:opacity-40 transition shadow-md"
        >
          <span>Next Card</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
