# Kanzedin Akmel — Portfolio

Personal developer portfolio showcasing full-stack web applications, Flutter mobile apps, Telegram Mini Apps & bots, and a floating document/CV-grounded X-Ray RAG assistant powered by Gemini on Vercel.

**Live:** [kanzedin-akmel.vercel.app](https://kanzedin-akmel.vercel.app/)

## Stack

- React 18 · TypeScript · Vite 6
- React Router v7 (BrowserRouter + Vercel SPA rewrites)
- Framer Motion (animations, spring dock indicator, RAG pipeline transitions)
- Vercel Serverless `/api/rag` (`api/rag.js`) using Google Gemini (`gemini-2.5-flash`) with strict grounding & `"I don't know."` refusal
- `pdfjs-dist` (lazy-loaded client-side PDF extraction for uploaded CV/docs)
- Interactive HiDPI 3D wireframe & starfield canvas background

## Gemini API & RAG Knowledge Base Setup

1. **Vercel Environment Variables:** In your Vercel project → **Settings → Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-2.5-flash`).
2. **Local development (`.env`):** Copy `.env.example` to `.env` (already created locally and gitignored) and set `GEMINI_API_KEY`. Vite automatically serves `/api/rag` locally during `npm run dev`. If no key is set, the RAG seamlessly falls back to local grounded extraction.
3. **Updating Knowledge Base Docs:** Drop `.md` or `.txt` files into `src/app/rag/docs/` (currently seeded with `Candidate_Knowledge_Base_Kanzedin_Akmel.md`) or upload `.pdf`, `.md`, or `.txt` files live via the bottom-right floating RAG button.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```
