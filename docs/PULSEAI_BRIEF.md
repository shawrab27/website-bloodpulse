# PulseAI planning brief (paste into a new Claude chat; planning only, no code yet)
Reply in Bangla, short and in easy words. Never assume; ask one question at a time.
Project: BloodPulse, a blood donation platform for Bangladesh. Flutter app + web app, Django REST backend, Neon Postgres with pgvector, Firebase, OpenStreetMap, Render free tier now (VPS later). PulseAI exists: Gemini API with RAG. It calls itself PulseAI only. No money now.
Goal: PulseAI that works like a helpful human assistant, agentic as well as knowledge based:
1. Open an account by voice (Bangla), reading back details and asking confirmation
2. Fare and route from home to hospital (admin-updated BRTC fares; OpenStreetMap)
3. Report analysis (photo/PDF, enhance low quality, follow-up questions)
4. Donation eligibility check (age 18-65, 90 days; final decision by a doctor)
5. Emergency updates
6. MCP tools, web search, RAG
Needed: permissions per tool using the signed-in user's identity, confirmation before any action, prompt-injection and PII protection, no diagnosis claims, emergency actions never delayed, cost and rate limits, tracing, evals, Release 1 vs later split.
Deliver: feature table (value, risk, cost, effort), architecture, tool list, phases.
