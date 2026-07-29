import { parseAndValidateStudySet, ParseResult } from './jsonParser';
import { StudySet } from '../types/study';

let currentRequestId = 0;
let activeAbortController: AbortController | null = null;

export interface FetchStudySetOptions {
  topic: string;
  count?: number;
  mode?: 'standard' | 'deep' | 'quick';
  onProgress?: (msg: string) => void;
}

export interface ApiFetchResult extends ParseResult {
  requestId: number;
  isStale?: boolean;
}

/**
 * Fetches generated study set from API backend with AbortController and race condition guard.
 */
export async function fetchStudySet(options: FetchStudySetOptions): Promise<ApiFetchResult> {
  // Cancel previous active request if still pending
  if (activeAbortController) {
    activeAbortController.abort('New generation request initiated');
  }

  // Increment request counter for race condition tracking
  const requestId = ++currentRequestId;
  activeAbortController = new AbortController();
  const signal = activeAbortController.signal;

  try {
    options.onProgress?.('Sending prompt to backend proxy...');

    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic: options.topic,
        count: options.count || 5,
        mode: options.mode || 'standard',
      }),
      signal,
    });

    // Check if a newer request was dispatched while this was fetching
    if (requestId !== currentRequestId) {
      return {
        requestId,
        isStale: true,
        success: false,
        data: null,
        error: 'Request superseded by a newer query.',
      };
    }

    if (!response.ok) {
      let errorMessage = `Server error (${response.status})`;
      try {
        const errorJson = await response.json();
        if (errorJson.error) errorMessage = errorJson.error;
      } catch {
        // use default error message
      }
      return {
        requestId,
        success: false,
        data: null,
        error: errorMessage,
      };
    }

    options.onProgress?.('Parsing and validating AI structured JSON...');
    const rawData = await response.json();

    // Check race condition again after json body reading
    if (requestId !== currentRequestId) {
      return {
        requestId,
        isStale: true,
        success: false,
        data: null,
        error: 'Request superseded by a newer query.',
      };
    }

    const parseResult = parseAndValidateStudySet(rawData);
    return {
      ...parseResult,
      requestId,
    };

  } catch (err: unknown) {
    // If request was aborted by user or newer request
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        requestId,
        isStale: true,
        success: false,
        data: null,
        error: 'Generation cancelled by user.',
      };
    }

    return {
      requestId,
      success: false,
      data: null,
      error: err instanceof Error ? err.message : 'Network error or backend unreachable.',
    };
  } finally {
    if (requestId === currentRequestId) {
      activeAbortController = null;
    }
  }
}

/**
 * Sends follow-up refinement request to backend API
 */
export async function refineStudySet(
  existingData: StudySet,
  instruction: string
): Promise<ApiFetchResult> {
  const requestId = ++currentRequestId;
  try {
    const response = await fetch('/api/refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ existingData, instruction }),
    });

    if (!response.ok) {
      return {
        requestId,
        success: false,
        data: null,
        error: 'Refinement server error',
      };
    }

    const rawData = await response.json();
    const parseResult = parseAndValidateStudySet(rawData);
    return { ...parseResult, requestId };
  } catch (err) {
    return {
      requestId,
      success: false,
      data: null,
      error: err instanceof Error ? err.message : 'Failed to reach refinement server.',
    };
  }
}

/**
 * Manually abort any currently running request
 */
export function cancelActiveRequest(): void {
  if (activeAbortController) {
    activeAbortController.abort('User manually cancelled request');
    activeAbortController = null;
  }
}
