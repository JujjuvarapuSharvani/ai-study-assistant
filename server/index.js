import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Helper to initialize Google Generative AI SDK if API key exists
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

// Clean markdown code blocks from AI string
function cleanJsonOutput(text) {
  let cleaned = text.trim();
  // Remove markdown code blocks if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/i, '').replace(/\s*```$/i, '');
  }
  return cleaned;
}

// Generates fallback mock response when API key is missing or for quick local testing
function generateFallbackStudyData(topic, count = 5) {
  const cleanTopic = topic ? topic.trim() : "General Science";
  return {
    title: `Mastery Guide: ${cleanTopic}`,
    summary: `Structured study module covering core concepts, interactive flashcards, self-assessment quiz, and key milestone checklist for ${cleanTopic}.`,
    flashcards: [
      {
        id: "fc-1",
        question: `What is the fundamental core concept of ${cleanTopic}?`,
        answer: `${cleanTopic} involves key mechanisms, standard rules, and domain principles essential for foundational mastery.`,
        difficulty: "easy"
      },
      {
        id: "fc-2",
        question: `How do primary components interact in ${cleanTopic}?`,
        answer: "Components coordinate sequentially to optimize efficiency and maintain equilibrium within the overall system.",
        difficulty: "medium"
      },
      {
        id: "fc-3",
        question: `What common misconceptions exist regarding ${cleanTopic}?`,
        answer: "A frequent misstep is assuming static behavior, whereas it operates dynamically across varying environmental conditions.",
        difficulty: "medium"
      },
      {
        id: "fc-4",
        question: `What advanced application relies directly on ${cleanTopic}?`,
        answer: "Modern high-performance implementations leverage these baseline principles for automated scaling and fault tolerance.",
        difficulty: "hard"
      },
      {
        id: "fc-5",
        question: `How is performance or accuracy evaluated in ${cleanTopic}?`,
        answer: "By comparing actual outputs against benchmark metrics using statistical validation and error profiling.",
        difficulty: "hard"
      }
    ].slice(0, Math.max(3, count)),
    quiz: [
      {
        id: "qz-1",
        question: `Which of the following best describes ${cleanTopic}?`,
        options: [
          `A structured system of principles and behaviors related to ${cleanTopic}`,
          "An outdated unverified hypothesis with no real-world application",
          "A localized random process without reproducible rules",
          "A mathematical constant used exclusively in planetary motion"
        ],
        correctAnswerIndex: 0,
        explanation: `${cleanTopic} is defined as a structured framework of verified domain principles.`
      },
      {
        id: "qz-2",
        question: "When evaluating key trade-offs, what factor is most critical?",
        options: [
          "Ignoring edge-case constraints",
          "Balancing throughput, reliability, and systemic resource cost",
          "Maximizing short-term verbosity",
          "Disregarding historical metrics"
        ],
        correctAnswerIndex: 1,
        explanation: "Optimal design always balances output efficiency with resource consumption and fault management."
      },
      {
        id: "qz-3",
        question: "True or False: System outcomes are entirely deterministic under all boundary conditions.",
        options: [
          "True",
          "False"
        ],
        correctAnswerIndex: 1,
        explanation: "Fluctuations and external variables introduce stochastic elements under extreme conditions."
      }
    ],
    checklist: [
      { id: "ck-1", concept: `Understand core definition of ${cleanTopic}`, category: "Fundamentals" },
      { id: "ck-2", concept: "Identify primary inputs, transformations, and outputs", category: "Architecture" },
      { id: "ck-3", concept: "Analyze edge cases and failure recovery strategies", category: "Advanced" },
      { id: "ck-4", concept: "Apply concepts to real-world problem scenarios", category: "Practical" }
    ],
    metadata: {
      generatedAt: new Date().toISOString(),
      topic: cleanTopic,
      estimatedTimeMinutes: 15,
      isMockFallback: true
    }
  };
}

const SYSTEM_PROMPT = `You are an expert AI educational content generator.
You MUST output ONLY valid JSON matching the exact JSON schema requested below, with NO extra commentary, introductory text, or markdown explanations.

JSON SCHEMA REQUIREMENT:
{
  "title": "string",
  "summary": "string",
  "flashcards": [
    {
      "id": "string",
      "question": "string",
      "answer": "string",
      "difficulty": "easy" | "medium" | "hard"
    }
  ],
  "quiz": [
    {
      "id": "string",
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswerIndex": number,
      "explanation": "string"
    }
  ],
  "checklist": [
    {
      "id": "string",
      "concept": "string",
      "category": "string"
    }
  ],
  "metadata": {
    "generatedAt": "ISO Date String",
    "topic": "string",
    "estimatedTimeMinutes": number
  }
}`;

// Endpoint to generate study material
app.post('/api/generate', async (req, res) => {
  const { topic, mode = 'standard', count = 5 } = req.body;

  if (!topic || typeof topic !== 'string' || !topic.trim()) {
    return res.status(400).json({ error: 'Please provide a non-empty topic or study notes.' });
  }

  const ai = getAiClient();

  if (!ai) {
    console.log(`[API Notice] No GEMINI_API_KEY found. Returning mock study data for: "${topic.trim()}"`);
    const fallbackData = generateFallbackStudyData(topic, count);
    return res.json(fallbackData);
  }

  try {
    const model = ai.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      }
    });

    const userPrompt = `Generate a complete study pack based on the following topic/notes:

"${topic.trim()}"

Generate ${count} flashcards, 3-5 quiz questions (mix of multiple-choice and True/False), and 4 key concept checklist items. Ensure clear, high quality explanations. Output strictly pure JSON.`;

    const result = await model.generateContent(userPrompt);
    const response = await result.response;
    const rawText = response.text() || '';
    const cleanedText = cleanJsonOutput(rawText);

    try {
      const parsedJson = JSON.parse(cleanedText);
      return res.json(parsedJson);
    } catch (parseError) {
      console.error('[API JSON Error] Raw text failed parsing:', cleanedText);
      return res.status(200).json({
        rawOutput: cleanedText,
        parseWarning: 'Raw JSON required client sanitization',
        ...generateFallbackStudyData(topic, count)
      });
    }

  } catch (error) {
    console.error('[API Gemini Error]:', error.message || error);
    return res.status(500).json({
      error: 'Failed to generate study materials from AI provider.',
      details: error.message || 'Unknown LLM Error',
      fallbackData: generateFallbackStudyData(topic, count)
    });
  }
});

// Endpoint for refinement loop
app.post('/api/refine', async (req, res) => {
  const { existingData, instruction } = req.body;

  if (!existingData || !instruction) {
    return res.status(400).json({ error: 'Missing existing study data or refinement instruction.' });
  }

  const ai = getAiClient();

  if (!ai) {
    const updated = JSON.parse(JSON.stringify(existingData));
    updated.summary += ` [Refined: ${instruction}]`;
    updated.flashcards.push({
      id: `fc-ref-${Date.now()}`,
      question: `Refinement Question: ${instruction}`,
      answer: "Dynamic answer generated based on follow-up instruction.",
      difficulty: "medium"
    });
    return res.json(updated);
  }

  try {
    const model = ai.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      }
    });

    const userPrompt = `Here is an existing study JSON dataset:
${JSON.stringify(existingData, null, 2)}

User refinement request: "${instruction}"

Modify the JSON dataset according to the instruction. Keep the exact same JSON schema. Output ONLY valid JSON.`;

    const result = await model.generateContent(userPrompt);
    const response = await result.response;
    const cleanedText = cleanJsonOutput(response.text() || '');
    const parsedJson = JSON.parse(cleanedText);
    return res.json(parsedJson);
  } catch (error) {
    console.error('[API Refine Error]:', error.message || error);
    return res.status(500).json({
      error: 'Failed to refine study data.',
      details: error.message || 'LLM Refinement Error'
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'),
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 LearnCraft AI Backend running on http://localhost:${PORT}`);
});
