# ⚡ LearnCraft AI - Interactive Study & Knowledge Assistant

> **Frontend Internship Assignment**  
> Build a React web application that transforms free-form text input into reliable, interactive components using LLM structured outputs with bulletproof failure handling.

---

## 🌟 Features Overview

- **Interactive 3D Flashcards**: 3D flip card animations, difficulty ratings, self-assessment mastery tracking, and keyboard shortcuts (`Space` to flip, `←` / `→` to navigate).
- **Knowledge Quiz Engine**: Interactive multiple-choice & True/False quiz with instant feedback, explanations, and **Re-test Wrong Answers** mode.
- **Concept Checklist**: Interactive progress checklist tracking topic mastery.
- **Topic Mastery Analytics Chart**: Visual SVG gauge dashboard calculating overall mastery score.
- **Refinement Loop (Stretch Goal)**: Send follow-up prompts to edit or expand existing study sets without regenerating from scratch.
- **Saved Sessions (Stretch Goal)**: Automatically persists study sessions in `localStorage` with JSON export support.
- **Dark & Light Mode**: Accessible, responsive high-contrast styling with Tailwind CSS.

---

## 🛡️ Failure & Bad Output Handling (Core Focus)

LLMs often return unpredictable or malformed data. LearnCraft AI employs a multi-tiered resilience pipeline:

1. **JSON Sanitization & Repair Pipeline (`src/utils/jsonParser.ts`)**:
   - Automatically strips markdown fences (```` ```json ````).
   - Fixes common LLM syntax flaws (trailing commas before `}` or `]`, dangling brackets).

2. **Zod Runtime Schema Validation & Graceful Fallbacks (`src/types/study.ts`)**:
   - Validates incoming data shapes against `StudySetSchema`.
   - If fields are missing, invalid, or wrong types (e.g. string instead of number for `correctAnswerIndex`), Zod automatically applies safe defaults rather than throwing runtime errors.

3. **Race Condition Prevention (`src/utils/api.ts`)**:
   - Uses `AbortController` and monotonically increasing Request IDs.
   - When a user submits rapid consecutive queries, pending previous requests are aborted, ensuring stale network responses **never** overwrite newer state.

4. **API Key Security & Backend Proxy (`server/index.js`)**:
   - Model calls are routed through an Express backend proxy. The Gemini API key is stored strictly on the server side (`.env`) and never shipped to client browser bundles.
   - Includes a built-in **Smart Offline Fallback Mode** if no API key is set, allowing instant local testing without setup errors.

---

## 🚀 Local Setup Instructions

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### Steps

1. **Clone / Navigate to project folder**:
   ```bash
   cd scratch/ai-study-assistant
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional for Live Gemini API)**:
   Create a `.env` file based on `.env.example`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3001
   ```
   *(If no API key is supplied, the app automatically runs in Smart Fallback mode).*

4. **Start Development Application**:
   ```bash
   npm run dev
   ```
   This concurrently runs the Express API backend (`http://localhost:3001`) and Vite React frontend (`http://localhost:3000`).

---

## 🤖 AI Usage Note

AI tools (Google Gemini 2.5 Flash API and Antigravity Coding Assistant) were utilized to assist in:
- **Data Schema Design**: Formulating optimal TypeScript interfaces and Zod validation schemas for study materials.
- **CSS Animation Helpers**: Generating 3D CSS perspective transform utilities for flashcard flipping.
- **Edge-case Test Scenarios**: Crafting malformed JSON test fixtures to verify resilience.

All core architecture, failure handling logic, race condition prevention, and component state flows were thoroughly verified and implemented with full understanding.

---

## ⏳ Time Spent & Known Limitations

- **Time Spent**: ~4.5 hours.
- **Known Limitations**:
  - Offline fallback generates generic domain questions if network is disconnected.
  - Large text inputs (>5,000 words) are truncated server-side to adhere to optimal context token limits.
