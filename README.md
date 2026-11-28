# Examined: a question a day

A small, offline-first PWA. Each day it asks one open-ended philosophical question, one with more than one defensible answer. You answer it first with no help. Then it examines your answer the way Socrates (elenchus), Plato (the Forms), and Aristotle (definition, the four causes, the mean, non-contradiction, the syllogism) would, and you write a refined answer. The realist method is how you reason. The app never hands you "the" answer.

- 84 open-ended questions with cited passages from Plato and Aristotle (Stephanus and Bekker numbers)
- **On-device AI tutor**: an open-source model runs in the browser with [WebLLM](https://github.com/mlc-ai/web-llm) over WebGPU (Safari on iOS 26, recent Chrome). It reads your first answer and gives Socratic feedback: what's strong, your hidden assumptions, probing questions, a Platonic and an Aristotelian lens, and a pointer toward the truth. It gives short feedback on your refinement too. No API keys or accounts are needed, and nothing you write leaves the device.
  - Standard: Qwen2.5-1.5B-Instruct (Apache-2.0), q4f16, about 880 MB, a one-time download. This is often too large for Safari on iPhone.
  - Lighter (the default on iPhone): Qwen2.5-0.5B-Instruct (Apache-2.0), about 290 MB
  - Weights come from Hugging Face (`mlc-ai`) and are stored in IndexedDB, so the tutor works offline after that. If a load crashes the tab, the next launch falls back to the lighter tutor or the built-in notes.
  - Without WebGPU, the built-in rule-based examination still runs.
- 10 "tools of thought" lessons, one unlocked per day answered, each with a quick check
- Journal with both answers, the tutor's feedback, current and best streak, and JSON export
- All data lives in `localStorage` on your device. There are no accounts and no backend.

`vendor/web-llm.js` is @mlc-ai/web-llm 0.2.89 (Apache-2.0), bundled. Fonts: Cormorant Garamond and Inter (SIL Open Font License), self-hosted.
