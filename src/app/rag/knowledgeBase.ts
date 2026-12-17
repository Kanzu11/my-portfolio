export type KnowledgeCluster = "web" | "ai" | "mobile" | "telegram" | "profile";

export interface KnowledgeChunk {
  id: string;
  source: string;
  title: string;
  cluster: KnowledgeCluster;
  coords: [number, number]; // 2D semantic projection coordinates (0..100)
  projectId?: string;
  liveUrl?: string;
  codeUrl?: string;
  summaryLine: string;
  text: string;
  keywords: string[];
}

export const clusterMeta: Record<KnowledgeCluster, { label: string; center: [number, number] }> = {
  web: { label: "WEB & DISPATCH", center: [22, 26] },
  ai: { label: "AI & RAG", center: [76, 24] },
  mobile: { label: "MOBILE · FLUTTER", center: [24, 76] },
  telegram: { label: "TELEGRAM & FINTECH", center: [76, 74] },
  profile: { label: "PROFILE & OPS", center: [50, 50] },
};

export const knowledgeChunks: KnowledgeChunk[] = [
  {
    id: "cargo-dispatch",
    source: "cargo.md",
    title: "CarGO — Fleet & Landmark Dispatch",
    cluster: "web",
    coords: [18, 22],
    projectId: "cargo",
    liveUrl: "https://car-go-pearl.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/CarGO",
    summaryLine:
      "CarGO is a mobile-first Ethiopian ride-hailing, Bajaj, and fleet-dispatch PWA with a 3D MapLibre GL /dispatch command center, bilingual English/Amharic UI, and upfront locked ETB fares.",
    text: "CarGO is a mobile-first ride-hailing, Bajaj, and local fleet dispatch PWA built for Ethiopia using Next.js 16, React 19, strict TypeScript, Tailwind CSS v4, Zustand, and MapLibre GL v6 (zero-API-key 3D vector maps + DEM terrain). It includes a Rider & single-device Driver app with real browser GPS + simulated fallback, landmark-first pickup crosshair, bilingual English/Amharic (አማርኛ) UI, upfront locked ETB fares across Bajaj, Economy, Minivan, and Cargo tiers, Cash/Telebirr/CBE Birr toggles, a full-viewport /dispatch live geospatial command center, Vitest tests, and Android TWA support.",
    keywords: [
      "cargo", "bajaj", "ride", "hailing", "dispatch", "fleet", "maplibre", "3d", "map",
      "geospatial", "pwa", "twa", "ethiopia", "amharic", "etb", "fare", "telebirr", "cbe birr",
      "nextjs", "next.js", "zustand", "vitest", "gps", "landmark", "driver", "rider",
    ],
  },
  {
    id: "fetan-p2p",
    source: "fetan-p2p.md",
    title: "Fetan-P2P — Ethiopian P2P Crypto & Escrow",
    cluster: "telegram",
    coords: [78, 70],
    projectId: "fetan-p2p",
    liveUrl: "https://fetan-p2p.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/Fetan-P2P",
    summaryLine:
      "Fetan-P2P is an Ethiopian P2P crypto trading platform and Telegram Mini App featuring deterministic BEP-20/TRC-20/TON address derivation, atomic PostgreSQL escrow, and mandatory KYC.",
    text: "Fetan-P2P (ፈጣን ፒ2ፒ) is a peer-to-peer cryptocurrency trading platform and Telegram Mini App engineered for the Ethiopian market. Built with Next.js 14, TypeScript, Prisma, PostgreSQL, ethers, Telegraf, and Zod. It derives non-custodial HD deposit addresses across BEP-20, TRC-20, and TON networks, runs an atomic row-locked escrow state machine (lock, pay, release, cancel, dispute), enforces buyer/seller KYC, tracks live ETB/USDT pricing with CBE and Telebirr bounds, supports English and Amharic localization, and dispatches real-time Telegram, SSE/WebSocket, and SMTP alerts.",
    keywords: [
      "fetan", "p2p", "crypto", "cryptocurrency", "blockchain", "escrow", "kyc", "usdt",
      "bep-20", "trc-20", "ton", "ethers", "wallet", "hd", "telegraf", "telegram", "mini app",
      "prisma", "postgresql", "postgres", "fintech", "amharic", "telebirr", "cbe", "dispute",
    ],
  },
  {
    id: "talentlens-rag",
    source: "talent-lense.md",
    title: "TalentLens AI — Transparent RAG Screener",
    cluster: "ai",
    coords: [80, 20],
    projectId: "talent-lense",
    liveUrl: "https://talent-lense.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/Talent-Lense",
    summaryLine:
      "TalentLens AI screens PDF/DOCX resumes with MongoDB Atlas 768-d Vector Search, weighted rubrics, and line-number verified citations that block unverified AI claims.",
    text: "TalentLens AI is a transparent RAG resume screener and tailored interview prep dashboard built with React 19, TypeScript, Node.js, Express, MongoDB Atlas Vector Search (768-dimensional embeddings), Zod, and Vitest/Supertest. Instead of opaque match percentages, it parses PDF and DOCX resumes into section-aware chunks, evaluates candidates on a weighted must-have/nice-to-have rubric, verifies every quoted citation against exact CV line numbers to stop hallucinations, and generates technical, gap-probing, and behavioral interview guides with PDF exports. It uses a provider-agnostic AI layer supporting Gemini, OpenAI, and deterministic mocks.",
    keywords: [
      "talentlens", "talent-lense", "rag", "resume", "screener", "recruiting", "hiring",
      "mongodb", "atlas", "vector", "search", "768", "embeddings", "citation", "citations",
      "hallucination", "anti-hallucination", "pdf", "docx", "interview", "rubric", "gemini", "openai", "vitest",
    ],
  },
  {
    id: "pulsestore-ops",
    source: "puls-store.md",
    title: "PulseStore — Commerce & Telegram Ops",
    cluster: "web",
    coords: [30, 32],
    projectId: "pulse-store",
    liveUrl: "https://puls-store.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/Puls-Store",
    summaryLine:
      "PulseStore pairs a live React/TypeScript storefront and Express/Prisma/PostgreSQL backend with a real-time Telegram Admin Mini App and @pulsestorbot command bot.",
    text: "PulseStore is a full-stack e-commerce storefront and real-time Telegram operations suite split into three decoupled workspaces: a React/TypeScript/Zustand customer storefront live on Vercel (puls-store.vercel.app), an Express/Prisma/PostgreSQL REST backend on Render, and a Telegram Admin Mini App + bot (@pulsestorbot) for live revenue telemetry, inventory control, catalog edits, and instant order dispatch.",
    keywords: [
      "pulsestore", "puls-store", "ecommerce", "e-commerce", "store", "storefront", "cart",
      "checkout", "prisma", "postgresql", "render", "vercel", "telegram", "admin", "mini app",
      "inventory", "orders", "zustand", "pulsestorbot",
    ],
  },
  {
    id: "cbe-notifier",
    source: "cbe-notifier.md",
    title: "CBE Audio Notifier — Offline Amharic Voice",
    cluster: "mobile",
    coords: [20, 74],
    projectId: "cbe-notifier",
    codeUrl: "https://github.com/Kanzu11/CBE-notifier",
    summaryLine:
      "CBE Audio Notifier is a 100% offline Flutter Android app that reads incoming Commercial Bank of Ethiopia SMS alerts and announces received ETB amounts in spoken Amharic.",
    text: "CBE Audio Notifier & Expense Tracker is a 100% offline Flutter and Dart Android app built for Ethiopian merchants and shop owners. It listens for incoming Commercial Bank of Ethiopia (CBE / 127 / CBE-BIRR) SMS credit notifications, parses the received amount, payer, and balance while ignoring debits, immediately speaks the amount in clear offline Amharic voice at 1.0x–1.4x speed with zero internet required, triggers high-priority heads-up banners for noisy shops, and tracks daily business expenses and net cash flow locally in SQLite.",
    keywords: [
      "cbe", "notifier", "audio", "voice", "amharic", "offline", "flutter", "dart", "android",
      "mobile", "sms", "bank", "merchant", "payment", "etb", "sqlite", "expense", "tts", "speech", "ethiopia",
    ],
  },
  {
    id: "csedev-rag",
    source: "cse-dev.md",
    title: "Knowledge AI Platform (CSE-DEV)",
    cluster: "ai",
    coords: [70, 32],
    projectId: "cse-dev",
    liveUrl: "https://cse-dev.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/CSE-DEV",
    summaryLine:
      "CSE-DEV is a live full-stack RAG document platform powered by Groq Llama-3.3-70B, Voyage AI (voyage-2) embeddings, Google OAuth 2.0, JWT, and 3-role RBAC.",
    text: "Knowledge AI Platform (CSE-DEV, live at cse-dev.vercel.app) is a full-stack RAG chat platform built with React, Vite, Tailwind CSS, Framer Motion, GSAP, Node.js, Express, and MongoDB. Admins upload PDF knowledge bases that are vectorized via Voyage AI (voyage-2) and answered through Groq Cloud Llama-3.3-70B-versatile. Security includes Email/Password JWT login, Passport.js Google OAuth 2.0, and three-tier Role-Based Access Control (Super Admin, Admin, User), indexing 50+ documents.",
    keywords: [
      "cse-dev", "knowledge", "rag", "chatbot", "pdf", "groq", "llama", "voyage", "embeddings",
      "oauth", "google", "passport", "jwt", "rbac", "mongodb", "express", "react", "csec", "documents",
    ],
  },
  {
    id: "werabe-bot",
    source: "werabe-bot.md",
    title: "Werabe Delivery Bot — 24/7 GPS Dispatch",
    cluster: "telegram",
    coords: [84, 82],
    projectId: "werabe-delivery-bot",
    liveUrl: "https://t.me/Worabewbot",
    summaryLine:
      "Werabe Delivery Bot (@Worabewbot) is a live 24/7 Python Telegram delivery bot that captures customer GPS pins, calculates distance-based prices automatically, and saves drop-off locations.",
    text: "Werabe Delivery Bot (live at t.me/Worabewbot) is a production 24/7 on-demand local delivery bot written in Python with the Telegram Bot API. Customers share native Telegram GPS location pins, the bot calculates automatic distance-based delivery pricing in ETB, and persists exact drop-off coordinates to streamline order dispatch without manual phone back-and-forth.",
    keywords: [
      "werabe", "worabewbot", "delivery", "telegram", "bot", "python", "gps", "location",
      "geolocation", "pricing", "price", "automation", "24/7", "dispatch",
    ],
  },
  {
    id: "ledger-go",
    source: "ledger-go.md",
    title: "Ledger Go — Flutter Expense Analytics",
    cluster: "mobile",
    coords: [32, 84],
    projectId: "ledger-go",
    codeUrl: "https://github.com/Kanzu11/Expense-tracker-",
    summaryLine:
      "Ledger Go is a Flutter finance tracker with fl_chart trend/pie charts, automated Monday week-over-week reports, 80%/100% budget alerts, and a native Kotlin home widget.",
    text: "Ledger Go is a dark-themed Flutter expense and income tracker featuring fl_chart curved spend-trend line graphs and segmented category pie charts, automatic Weekly Monday Week-over-Week comparison reports, Monthly savings-rate summaries, progressive budget alert banners at 80% warning and 100%+ breach thresholds, and native Kotlin integration syncing a one-tap quick-add Android home screen widget.",
    keywords: [
      "ledger", "expense", "tracker", "flutter", "dart", "fl_chart", "charts", "analytics",
      "budget", "alerts", "kotlin", "widget", "finance", "mobile", "savings",
    ],
  },
  {
    id: "flavorcraft-app",
    source: "flavorcraft.md",
    title: "FlavorCraft — Flutter & Firebase Recipe App",
    cluster: "mobile",
    coords: [14, 86],
    projectId: "flavorcraft",
    codeUrl: "https://github.com/Kanzu11/Recipe-mobile-app",
    summaryLine:
      "FlavorCraft is a Flutter mobile recipe app built with Firebase Auth, Cloud Messaging (FCM), Dio networking, GoRouter deep links, and offline Hive favorites.",
    text: "FlavorCraft is a responsive Flutter 3.41+ and Dart 3.11+ mobile recipe application featuring daily highlighted recipes, interactive cooking checklists, Firebase Authentication, Firebase Cloud Messaging push notifications, Dio networking, GoRouter navigation, Provider state management, and offline-first saved favorites persisted locally with Hive.",
    keywords: [
      "flavorcraft", "recipe", "flutter", "dart", "firebase", "fcm", "dio", "hive",
      "gorouter", "offline", "mobile", "food", "provider",
    ],
  },
  {
    id: "pulse-ws",
    source: "pulse-chat.md",
    title: "Pulse — Real-Time Socket.IO Chat",
    cluster: "web",
    coords: [14, 36],
    projectId: "pulse-chat",
    codeUrl: "https://github.com/Kanzu11/Pulse-chat-web-socket-project-",
    summaryLine:
      "Pulse is a real-time React 19 + Express + Socket.IO chat app with multi-tab user rooms, emit acknowledgments, single/double delivery & seen ticks, presence, and typing states.",
    text: "Pulse is a full-stack real-time messaging project built with React 19, Vite, Node.js, Express, and Socket.IO. It implements bidirectional messaging with emit + server acknowledgments, multi-tab user-scoped rooms (user:{userId}), Telegram-style delivered (single tick) and seen (double blue ticks) receipts, batched presence sync, typing indicators, lazy history pagination, and automatic reconnection.",
    keywords: [
      "pulse", "chat", "websocket", "websockets", "socket.io", "realtime", "real-time",
      "messaging", "presence", "typing", "ticks", "receipts", "express", "react",
    ],
  },
  {
    id: "briefly-ai",
    source: "briefly-ai.md",
    title: "Briefly AI — Multi-Scale Summarizer",
    cluster: "ai",
    coords: [86, 36],
    projectId: "briefly-ai",
    codeUrl: "https://github.com/Kanzu11/ai-text-summarize-bot",
    summaryLine:
      "Briefly AI is a zero-hallucination Python/Flask + Telegram summarization engine powered by Gemini 2.5 Flash across three compression scales with sliding-window rate limiting.",
    text: "Briefly AI is a factual text summarization service powered by Google Gemini 2.5 Flash across three compression levels: Super Short (60–75% cut), Short (35–50%), and Medium (25–35%), strictly preserving numbers, dates, and entities without speculation. It exposes both a hardened Flask REST API (POST /api/summarize with sliding-window rate limiting, 50k char validation, and security headers) and an interactive Telegram bot with inline keyboard selectors, backed by unit tests.",
    keywords: [
      "briefly", "summarize", "summarizer", "gemini", "python", "flask", "rest", "api",
      "telegram", "bot", "rate limit", "security", "hallucination", "ai", "nlp",
    ],
  },
  {
    id: "library-astumsj",
    source: "library-system.md",
    title: "Library Management System (ASTUMSJ)",
    cluster: "web",
    coords: [34, 16],
    projectId: "library-system",
    liveUrl: "https://library-management-system-frontend-phi.vercel.app/",
    codeUrl: "https://github.com/Kanzu11/Library-Management-System-Frontend",
    summaryLine:
      "Built in a 5-person ASTUMSJ team, the Library Management System provides Superadmin, Admin, and Student JWT dashboards and cut manual catalog handling by ~60%.",
    text: "Library Management System (live at library-management-system-frontend-phi.vercel.app) was built with a five-person team during the ASTUMSJ full-stack bootcamp using React, Tailwind CSS, Jotai, Node.js, Express, and MongoDB. It supports three JWT-protected roles (Superadmin, Admin, Student), catalog search & filtering, membership-verified book borrowing/returns, and payment receipt uploads, reducing manual data handling by roughly 60%.",
    keywords: [
      "library", "astumsj", "bootcamp", "team", "books", "superadmin", "admin", "student",
      "jotai", "react", "nodejs", "mongodb", "60%", "rbac", "borrow",
    ],
  },
  {
    id: "experience-roles",
    source: "resume#experience",
    title: "Work Experience — CSEC ASTU & Codveda",
    cluster: "profile",
    coords: [48, 44],
    summaryLine:
      "Kanzedin currently works as a Full-stack Web Developer at CSEC ASTU (2026–Present) and completed a remote Full-stack Internship at Codveda Technologies (2026).",
    text: "Experience timeline: (1) Full-stack Web Developer at CSEC ASTU (2026 — Present, Adama): building student and community full-stack platforms and AI tools including the CSE-DEV Knowledge AI RAG platform. (2) Full-stack Web Development Intern at Codveda Technologies (2026, Remote — Completed): delivered responsive React interfaces, Node.js/Express REST endpoints, JWT authentication, and database integrations in remote sprints. (3) ASTUMSJ Full-stack Web Development Bootcamp (2025): 3-week intensive team build of the Library Management System.",
    keywords: [
      "experience", "work", "job", "csec", "astu", "codveda", "intern", "internship",
      "bootcamp", "astumsj", "history", "roles", "career", "background", "resume",
    ],
  },
  {
    id: "skills-stack",
    source: "resume#skills",
    title: "Technical Stack & Core Domains",
    cluster: "profile",
    coords: [56, 56],
    summaryLine:
      "Core stack spans TypeScript, React/Next.js, Node.js/Express, PostgreSQL/Prisma, MongoDB Atlas Vector Search, Flutter/Dart, Python/Flask, Telegram Mini Apps, and C++.",
    text: "Core engineering stack: Web & Backend — TypeScript, JavaScript, React 18/19, Next.js 14/16, Node.js, Express, PostgreSQL, Prisma, MongoDB, Socket.IO, Zustand, Jotai, MapLibre GL, Vitest. Mobile & Telegram — Flutter, Dart, Firebase Auth & FCM, Hive, Dio, GoRouter, Native Kotlin Widgets, Telegraf, Telegram Bot API, Telegram Mini Apps (WebApp SDK), PWA/Android TWA. AI & Systems — RAG pipelines, MongoDB Atlas Vector Search, Voyage AI, Groq Llama 3.3, Gemini 2.5 Flash, Python, Flask, C++, and Electronics Circuit Design.",
    keywords: [
      "skills", "stack", "tech", "technologies", "languages", "frameworks", "typescript",
      "javascript", "react", "nextjs", "nodejs", "python", "flutter", "dart", "mongodb",
      "postgresql", "prisma", "telegram", "rag", "c++", "java", "docker", "testing",
    ],
  },
  {
    id: "education-credentials",
    source: "resume#education",
    title: "Education, ECE & English C1",
    cluster: "profile",
    coords: [42, 58],
    summaryLine:
      "Studying B.Sc. Electronics & Communication Engineering at ASTU (2023–2028) with certified EF SET C1 Advanced English proficiency and active DSA/CP practice.",
    text: "Kanzedin Akmel is studying B.Sc. in Electronics & Communication Engineering (ECE) at Adama Science and Technology University (ASTU), expected graduation June 2028. Engineering coursework covers circuit design, testing, signals, and C++. He holds an officially verified EF SET C1 Advanced English certificate (cert.efset.org/9XcoLE) and maintains active competitive programming repositories on GitHub (CSEC_CPD, LeetCode, HackerRank).",
    keywords: [
      "education", "university", "degree", "astu", "adama", "ece", "electronics", "engineering",
      "hardware", "circuit", "english", "c1", "ef set", "certificate", "leetcode", "competitive", "dsa", "algorithms", "2028",
    ],
  },
  {
    id: "availability-contact",
    source: "profile#availability",
    title: "Availability, Remote Overlap & Contact",
    cluster: "profile",
    coords: [54, 42],
    summaryLine:
      "Based in Adama, Ethiopia (GMT+3 / EAT), open to remote full-stack, Flutter mobile, Telegram, and AI/RAG roles with strong EU/MENA/East Africa timezone overlap.",
    text: "Kanzedin Akmel is based in Adama, Ethiopia (GMT+3 / East Africa Time) and is actively open to remote full-stack, backend, Flutter mobile, Telegram Mini App, and AI/RAG engineering roles, internships, and contract projects. GMT+3 offers direct working-hour overlap with teams across Europe (CET/UK), the Middle East, and East Africa. Reach him directly at kanzedinakmel0@gmail.com, +251994152120, github.com/Kanzu11, or linkedin.com/in/kanzedin-akmel-78128328b.",
    keywords: [
      "available", "availability", "hire", "hiring", "open", "remote", "timezone", "gmt+3",
      "europe", "eu", "mena", "middle east", "africa", "ethiopia", "adama", "contact",
      "email", "phone", "linkedin", "github", "contract", "freelance", "role", "overlap",
    ],
  },
];

export const presetRagQueries: { label: string; query: string; isGuardrailTest?: boolean }[] = [
  {
    label: "CarGO maps & fares",
    query: "How does CarGO handle Ethiopian 3D maps and upfront fares?",
  },
  {
    label: "RAG & anti-hallucination",
    query: "Explain his RAG projects and how he prevents AI hallucinations",
  },
  {
    label: "Offline Flutter & mobile",
    query: "What Flutter and offline Amharic mobile apps has he built?",
  },
  {
    label: "Fetan-P2P crypto escrow",
    query: "How does Fetan-P2P handle crypto escrow, KYC, and Telegram?",
  },
  {
    label: "Remote & experience",
    query: "What is his experience and can he overlap with European remote teams?",
  },
  {
    label: "Test hallucination gate",
    query: "What is Kanzedin's favorite football club and movie?",
    isGuardrailTest: true,
  },
];
