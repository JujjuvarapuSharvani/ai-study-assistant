import { z } from 'zod';

export const FlashcardSchema = z.object({
  id: z.string().default(() => `fc-${Math.random().toString(36).substring(2, 9)}`),
  question: z.string().min(1, "Question cannot be empty").default("Default Question"),
  answer: z.string().min(1, "Answer cannot be empty").default("Default Answer"),
  difficulty: z.enum(['easy', 'medium', 'hard']).catch('medium'),
});

export const QuizQuestionSchema = z.object({
  id: z.string().default(() => `qz-${Math.random().toString(36).substring(2, 9)}`),
  question: z.string().min(1, "Quiz question cannot be empty").default("Sample Question"),
  options: z.array(z.string()).min(2, "Must have at least 2 options").catch(["Option A", "Option B"]),
  correctAnswerIndex: z.number().int().nonnegative().catch(0),
  explanation: z.string().default("No explanation provided."),
});

export const ChecklistItemSchema = z.object({
  id: z.string().default(() => `ck-${Math.random().toString(36).substring(2, 9)}`),
  concept: z.string().min(1).default("Core Concept"),
  category: z.string().default("General"),
});

export const StudySetSchema = z.object({
  title: z.string().default("AI Study Module"),
  summary: z.string().default("Generated study content."),
  flashcards: z.array(FlashcardSchema).min(1, "At least 1 flashcard required").catch([]),
  quiz: z.array(QuizQuestionSchema).catch([]),
  checklist: z.array(ChecklistItemSchema).catch([]),
  metadata: z.object({
    generatedAt: z.string().default(() => new Date().toISOString()),
    topic: z.string().default("General Topic"),
    estimatedTimeMinutes: z.number().default(15),
    isMockFallback: z.boolean().optional(),
  }).catch({
    generatedAt: new Date().toISOString(),
    topic: "General Topic",
    estimatedTimeMinutes: 15,
  })
});

export type Flashcard = z.infer<typeof FlashcardSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type StudySet = z.infer<typeof StudySetSchema>;

export interface StudySession {
  id: string;
  createdAt: string;
  topic: string;
  studySet: StudySet;
  userProgress?: {
    flashcardsMastered: string[]; // flashcard IDs
    quizScore?: {
      correct: number;
      total: number;
    };
    completedChecklist: string[]; // checklist IDs
  };
}

export type AppStateMode = 'idle' | 'loading' | 'success' | 'error';
