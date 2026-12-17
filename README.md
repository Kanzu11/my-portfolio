# Kanzedin Akmel — Portfolio

Personal developer portfolio showcasing full-stack web applications, Flutter mobile apps, Telegram Mini Apps & bots, and a clean floating Q&A assistant powered by Gemini on Vercel.

**Live:** [kanzedin-akmel.vercel.app](https://kanzedin-akmel.vercel.app/)

## Stack

- React 18 · TypeScript · Vite 6
- React Router v7 (BrowserRouter + Vercel SPA rewrites)
- Framer Motion
- Vercel Serverless `/api/rag` (`api/rag.js`) using Google Gemini (`gemini-2.5-flash`) strictly grounded in `src/app/rag/docs/` with `"I don't know."` refusal
- Interactive HiDPI 3D wireframe & starfield canvas background

## Gemini API & Knowledge Base Setup

1. **Vercel Environment Variables:** In your Vercel project → **Settings → Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-2.5-flash`).
2. **Local development (`.env`):** Copy `.env.example` to `.env` (already created locally and gitignored) and set `GEMINI_API_KEY`. Vite serves `/api/rag` locally during `npm run dev`. If no key is set, the Q&A widget falls back cleanly to local grounded retrieval.
3. **Knowledge Base:** Powered by `src/app/rag/docs/Candidate_Knowledge_Base_Kanzedin_Akmel.md` (and any `.md`/`.txt` files placed in `src/app/rag/docs/`).

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```
