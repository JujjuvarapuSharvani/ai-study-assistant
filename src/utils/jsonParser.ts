import { StudySetSchema, StudySet } from '../types/study';

export interface ParseResult {
  success: boolean;
  data: StudySet | null;
  error?: string;
  repaired?: boolean;
  warnings?: string[];
}

/**
 * Sanitizes messy LLM text (markdown backticks, unescaped control chars, trailing commas)
 */
export function sanitizeRawJsonText(rawText: string): string {
  if (!rawText) return '{}';
  let cleaned = rawText.trim();

  // Strip markdown fences
  cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/i, '').trim();

  // Find first '{' and last '}'
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  // Common repair: Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  return cleaned;
}

/**
 * Parses raw LLM JSON with Zod validation and safe fallback recovery.
 */
export function parseAndValidateStudySet(rawInput: unknown): ParseResult {
  const warnings: string[] = [];

  // Case 1: Already an object (from express API JSON response)
  if (typeof rawInput === 'object' && rawInput !== null) {
    const zodValidation = StudySetSchema.safeParse(rawInput);
    if (zodValidation.success) {
      return { success: true, data: zodValidation.data, warnings };
    }

    // Try partial recovery if shape was slightly off
    const rawObj = rawInput as Record<string, unknown>;
    const repairedSet = buildPartialFallback(rawObj, warnings);
    return {
      success: true,
      data: repairedSet,
      repaired: true,
      warnings,
    };
  }

  // Case 2: String input needing parsing
  if (typeof rawInput === 'string') {
    const cleanedText = sanitizeRawJsonText(rawInput);
    try {
      const parsed = JSON.parse(cleanedText);
      const zodValidation = StudySetSchema.safeParse(parsed);
      if (zodValidation.success) {
        return { success: true, data: zodValidation.data, warnings };
      }
      const repairedSet = buildPartialFallback(parsed, warnings);
      return {
        success: true,
        data: repairedSet,
        repaired: true,
        warnings,
      };
    } catch (parseErr) {
      warnings.push(`JSON Syntax Error: ${(parseErr as Error).message}`);
      return {
        success: false,
        data: null,
        error: `Could not parse model output: ${(parseErr as Error).message}`,
        warnings,
      };
    }
  }

  return {
    success: false,
    data: null,
    error: 'Model output was empty or invalid type.',
  };
}

/**
 * Builds a fallback StudySet by extracting valid sub-parts (flashcards, quiz, checklist)
 */
function buildPartialFallback(rawObj: Record<string, unknown>, warnings: string[]): StudySet {
  warnings.push("Input data did not strictly match schema. Applied structural defaults.");

  const title = typeof rawObj.title === 'string' ? rawObj.title : 'Study Module';
  const summary = typeof rawObj.summary === 'string' ? rawObj.summary : 'Generated study set.';

  const rawCards = Array.isArray(rawObj.flashcards) ? rawObj.flashcards : [];
  const flashcards = rawCards.map((card, idx) => {
    const c = typeof card === 'object' && card !== null ? card : {};
    return {
      id: `fc-${idx + 1}`,
      question: typeof c.question === 'string' ? c.question : `Key Question ${idx + 1}`,
      answer: typeof c.answer === 'string' ? c.answer : `Explanation for concept ${idx + 1}`,
      difficulty: (['easy', 'medium', 'hard'].includes(c.difficulty) ? c.difficulty : 'medium') as 'easy' | 'medium' | 'hard',
    };
  });

  // Ensure at least 1 fallback flashcard if array was empty
  if (flashcards.length === 0) {
    flashcards.push({
      id: 'fc-fallback-1',
      question: 'What is the main topic covered in these notes?',
      answer: title,
      difficulty: 'easy',
    });
  }

  const rawQuiz = Array.isArray(rawObj.quiz) ? rawObj.quiz : [];
  const quiz = rawQuiz.map((q, idx) => {
    const item = typeof q === 'object' && q !== null ? q : {};
    const opts = Array.isArray(item.options) && item.options.length >= 2
      ? item.options.map(String)
      : ['True / Yes', 'False / No'];
    return {
      id: `qz-${idx + 1}`,
      question: typeof item.question === 'string' ? item.question : `Quiz Question ${idx + 1}`,
      options: opts,
      correctAnswerIndex: typeof item.correctAnswerIndex === 'number' && item.correctAnswerIndex >= 0 && item.correctAnswerIndex < opts.length
        ? item.correctAnswerIndex
        : 0,
      explanation: typeof item.explanation === 'string' ? item.explanation : 'Correct answer based on study materials.',
    };
  });

  const rawChecklist = Array.isArray(rawObj.checklist) ? rawObj.checklist : [];
  const checklist = rawChecklist.map((ck, idx) => {
    const item = typeof ck === 'object' && ck !== null ? ck : {};
    return {
      id: `ck-${idx + 1}`,
      concept: typeof item.concept === 'string' ? item.concept : `Core Concept ${idx + 1}`,
      category: typeof item.category === 'string' ? item.category : 'General',
    };
  });

  return {
    title,
    summary,
    flashcards,
    quiz,
    checklist,
    metadata: {
      generatedAt: new Date().toISOString(),
      topic: title,
      estimatedTimeMinutes: 15,
      isMockFallback: Boolean(rawObj.isMockFallback),
    },
  };
}
