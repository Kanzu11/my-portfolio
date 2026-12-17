# Kanzedin Akmel — Portfolio

Personal developer portfolio showcasing full-stack web applications, Flutter mobile apps, Telegram Mini Apps & bots, and a floating document/CV-grounded X-Ray RAG assistant.

**Live:** [kanzedin-akmel.vercel.app](https://kanzedin-akmel.vercel.app/)

## Stack

- React 18 · TypeScript · Vite 6
- React Router v7 (BrowserRouter + Vercel SPA rewrites)
- Framer Motion (animations, spring dock indicator, RAG pipeline transitions)
- `pdfjs-dist` (lazy-loaded client-side PDF extraction for uploaded CV/docs)
- Custom dark editorial CSS + Tailwind CSS v4
- Interactive HiDPI 3D wireframe & starfield canvas background

## Updating RAG Documents / CV

- **Permanently in repo:** Drop any `.md` or `.txt` files (such as your CV or notes) into `src/app/rag/docs/`. Vite automatically bundles and indexes them on build.
- **Live in browser:** Click the floating circle button at the bottom-right, click **Upload CV / Docs**, and upload `.pdf`, `.md`, or `.txt` files. Questions are answered strictly from active documents—if the answer isn't in them, the engine replies `"I don't know."`

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```
