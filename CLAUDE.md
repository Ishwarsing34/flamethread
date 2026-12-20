# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Flamethread (formerly Wittyr): enter a Reddit username, the backend pulls their comments, an LLM generates a roast plus yes/no questions, and the frontend presents it as a chat-style story. Two separate packages live in one repo: a Next.js frontend (root) and a Hono/Mongoose backend (`backend/`). There is no git history here and no frontend test suite.

## Commands

Frontend (repo root):
- `npm run dev` — Next dev server on http://localhost:3000
- `npm run build` / `npm start` / `npm run lint`

Backend (`cd backend`, has its own `package.json` and `npm install`):
- `npm start` — `nodemon server.js` on port 3003 (binds 127.0.0.1)
- `npm test` — Node built-in runner (`node --test`); external calls are mocked, no network
- Single file: `node --test test/codex.test.js`

Backend needs `backend/.env` (loaded by `backend/config.js`). Required: `DATABASE_URL` (MongoDB; server exits without it). Optional: `CODEX_BASE_URL`/`CODEX_API_KEY`/`CODEX_MODEL`/`CODEX_TIMEOUT_MS`, `GEMINI`, `OPENROUTER_API_KEY`, `API_KEYS`, `REDDIT_CLIENT_ID[2]`/`REDDIT_CLIENT_SECRET[2]`, `ARCTIC_SHIFT_BASE_URL`.

## Architecture

**Frontend → backend wiring:** the root `config.json` `url` is the backend base URL used by `app/page.jsx`, `app/roast/page.jsx` and `components/UsernameForm.jsx`. It points at production (`https://api.siddz.com/wittyr`); change it to `http://localhost:3003` for local work (don't commit that). Backend CORS allowlist is in `backend/server.js`.

**Request flow:** `POST /api/responses` (`backend/routes/response.js`) → rate limit (5 per 40 min per IP, via `x-forwarded-for`) plus a per-day global quota (`services/dailyRoastLimit.js`, reserved before work and released on failure) → fetch comments/profile (`services/redditApi.js`) → LLM → save in the `Roast` model. The frontend then loads `GET /api/roast/:username` (polls while generation is pending) and `POST /api/roast/:username/seen`.

**Provider fallback chains (key to understand before editing):**
- Data: Reddit OAuth (two credential sets) → Arctic Shift archive (`services/arcticShift.js`) when Reddit is suspended, rate limited or unreachable.
- AI (`getAIResponse` in `routes/response.js`): Codex (`services/codex.js`, only if configured) → Gemini keys from `GEMINI` (shuffled) → OpenRouter → `API_KEYS` Google keys.

**Frontend:** Next 15 App Router, React 19, Tailwind v4, shadcn-style `components/ui`, Lenis smooth scroll, sonner toasts. Pages are `app/page.jsx` (landing/form) and `app/roast/page.jsx` (chat/typewriter results). `@/` alias is set in `jsconfig.json`.

## Gotchas

- README is partly stale: it claims Next 14, react-i18next, and `public/locales`, but none of that is in use. `next.config.mjs` declares Pages-style `i18n` locales plus rewrites, and there is no `public/` directory.
- `socket.io`/`socket.io-client` are dependencies but not wired into the server code.
- Backend is ESM (`"type": "module"`); imports need `.js` extensions.
