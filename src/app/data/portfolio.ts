export type ProjectDomain = "web" | "ai" | "mobile" | "telegram";

export type ProjectPreviewType =
  | "cargo"
  | "fetan"
  | "cbe"
  | "cse-dev"
  | "werabe"
  | "library"
  | "pulse-ws"
  | "briefly";

export type ArchitectureLayer = {
  layer: string;
  detail: string;
};

export type PortfolioProject = {
  id: string;
  number: string;
  domain: ProjectDomain;
  category: string;
  year: string;
  featured: boolean;
  title: string;
  summary: string;
  outcome: string;
  metrics?: string;
  stack: string[];
  live?: string;
  bot?: string;
  code?: string;
  image?: string;
  imageMode?: "landscape" | "mobile" | "logo";
  previewType?: ProjectPreviewType;
  highlights: string[];
  architecture: ArchitectureLayer[];
};

export const projectDomainFilters: { id: "all" | ProjectDomain; label: string }[] = [
  { id: "all", label: "All builds" },
  { id: "web", label: "Full-stack & Web" },
  { id: "ai", label: "AI & RAG" },
  { id: "mobile", label: "Mobile · Flutter" },
  { id: "telegram", label: "Telegram & Fintech" },
];

export const projects: PortfolioProject[] = [
  {
    id: "cargo",
    number: "01",
    domain: "web",
    category: "Geospatial PWA · Full-stack",
    year: "2026",
    featured: true,
    title: "CarGO — Fleet & Landmark Dispatch",
    summary:
      "A mobile-first ride-hailing, Bajaj, and local fleet dispatch PWA built for Ethiopia, paired with a full-viewport 3D geospatial operations command center.",
    outcome:
      "Supports real browser GPS with simulated fallback, bilingual English/Amharic UI, upfront locked ETB fares, and Android Trusted Web Activity (TWA) packaging.",
    metrics: "3D vector maps · EN / አማ · Vitest tested",
    stack: ["Next.js 16", "React 19", "TypeScript", "MapLibre GL", "Zustand", "Tailwind CSS", "Vitest"],
    live: "https://car-go-pearl.vercel.app/",
    code: "https://github.com/Kanzu11/CarGO",
    previewType: "cargo",
    highlights: [
      "Rider & single-device Driver workflows with landmark-first pickup crosshair tuned for Ethiopian addresses.",
      "Full-viewport /dispatch command center with live 3D fleet tracking, tier filters, telemetry inspector, and dispatch interventions.",
      "Upfront locked ETB fares across Bajaj, Economy, Minivan, and Cargo tiers with Cash, Telebirr, and CBE Birr toggles.",
      "Zero-API-key MapLibre GL v6 3D vector basemaps + DEM terrain and swappable Mock / WebSocket transport layer.",
    ],
    architecture: [
      { layer: "Frontend & PWA", detail: "Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS v4, Android TWA ready" },
      { layer: "Geospatial Engine", detail: "MapLibre GL v6 3D vector maps, DEM terrain, follow-cam trip lifecycle, custom vehicle sprites" },
      { layer: "State & Transport", detail: "Zustand fleet store with pluggable Mock / WebSocket transport interface" },
      { layer: "Quality", detail: "Vitest unit & store-flow test suite with strict tsc --noEmit verification" },
    ],
  },
  {
    id: "fetan-p2p",
    number: "02",
    domain: "telegram",
    category: "Fintech · Telegram Mini App",
    year: "2026",
    featured: true,
    title: "Fetan-P2P — Ethiopian P2P Crypto Trading",
    summary:
      "A peer-to-peer cryptocurrency trading platform and Telegram Mini App built for Ethiopia with automated escrow, mandatory KYC, and multi-chain deposit derivation.",
    outcome:
      "Combines a Next.js web app, PostgreSQL/Prisma row-locked escrow state machine, HD wallet derivation (BEP-20, TRC-20, TON), and real-time Telegram + SMTP alerts.",
    metrics: "BEP-20 · TRC-20 · TON · Automated Escrow",
    stack: ["Next.js 14", "TypeScript", "Prisma", "PostgreSQL", "ethers", "Telegraf", "Telegram Mini App", "Zod"],
    live: "https://fetan-p2p.vercel.app/",
    code: "https://github.com/Kanzu11/Fetan-P2P",
    previewType: "fetan",
    highlights: [
      "Non-custodial HD public-key deposit address derivation across BEP-20, TRC-20, and TON networks.",
      "Atomic escrow state machine (lock, pay, release, cancel, dispute) backed by PostgreSQL/Prisma row locking.",
      "Mandatory buyer and seller KYC verification, live ETB/USDT rate bounds (CBE & Telebirr), and bilingual English/Amharic UI.",
      "Integrated Telegram Bot & Mini App WebApp SDK with real-time SSE/WebSocket updates and admin dispute tools.",
    ],
    architecture: [
      { layer: "Web & i18n", detail: "Next.js 14 App Router, React 18, bilingual English / Amharic (አማርኛ) UI, live price ticker" },
      { layer: "Escrow & Data", detail: "PostgreSQL + Prisma schema (users, offers, orders, KYC, tickets) with atomic row-locking store" },
      { layer: "Crypto & Payouts", detail: "ethers-based deterministic HD address derivation (BEP-20 / TRC-20 / TON) & isolated payout engine" },
      { layer: "Telegram & Realtime", detail: "Telegraf bot webhook bridge, Telegram Mini App SDK, SSE/WebSocket gateway & Nodemailer SMTP" },
    ],
  },
  {
    id: "talent-lense",
    number: "03",
    domain: "ai",
    category: "AI · Explainable RAG",
    year: "2026",
    featured: true,
    title: "TalentLens AI — Transparent RAG Resume Screener",
    summary:
      "An explainable AI recruiting dashboard that parses PDF/DOCX resumes into section-aware chunks, scores candidates against weighted rubrics, and verifies every quote to exact CV line numbers.",
    outcome:
      "Replaces black-box AI match scores with MongoDB Atlas 768-d Vector Search, line-level citation verification, tailored interview prep guides, and PDF review exports.",
    metrics: "768-d Vector Search · Verified CV Line Citations",
    stack: ["React 19", "TypeScript", "Node.js", "Express", "MongoDB Atlas", "Vector Search", "Zod", "Vitest"],
    live: "https://talent-lense.vercel.app/",
    code: "https://github.com/Kanzu11/Talent-Lense",
    image: "/projects/talent-lense.jpg",
    imageMode: "landscape",
    highlights: [
      "Section-aware PDF and DOCX parsing indexed as 768-dimensional embeddings in MongoDB Atlas Vector Search.",
      "Weighted must-have and nice-to-have hiring rubric with deterministic scoring math validated via Zod schemas.",
      "Split-pane citation inspector that checks every AI-quoted claim against exact CV line numbers to stop hallucinations.",
      "Provider-agnostic AI backend (Gemini, OpenAI, deterministic Mock) with Vitest + Supertest integration coverage.",
    ],
    architecture: [
      { layer: "Client App", detail: "React 19, Vite, TypeScript, Tailwind CSS v4, Split-Pane Citation Inspector & Rubric Builder" },
      { layer: "Backend API", detail: "Node.js, Express, TypeScript, PDF/DOCX ingestion pipeline & PDF report generation" },
      { layer: "RAG & Vector DB", detail: "MongoDB Atlas Vector Search (768-d embeddings), citation verifier & multi-provider AI abstraction" },
      { layer: "Testing", detail: "Vitest unit tests + Supertest API integration suite with seeded PDF/DOCX resumes" },
    ],
  },
  {
    id: "pulse-store",
    number: "04",
    domain: "web",
    category: "E-Commerce · Telegram Ops",
    year: "2026",
    featured: true,
    title: "PulseStore — Commerce & Telegram Admin Suite",
    summary:
      "A full-stack e-commerce storefront paired with a real-time Telegram Mini App and command bot for inventory control, order tracking, and store telemetry.",
    outcome:
      "Live web storefront on Vercel, Express/Prisma/PostgreSQL API on Render, and an operational Telegram admin bot (@pulsestorbot) managing catalog and orders.",
    metrics: "Live storefront · Live API · Telegram Admin Bot",
    stack: ["React", "TypeScript", "Node.js", "Express", "Prisma", "PostgreSQL", "Zustand", "Telegram Mini App"],
    live: "https://puls-store.vercel.app/",
    bot: "https://t.me/pulsestorbot",
    code: "https://github.com/Kanzu11/Puls-Store",
    image: "/projects/pulse-store.png",
    imageMode: "landscape",
    highlights: [
      "Three decoupled workspaces: Customer React storefront, Express/Prisma REST backend, and Telegram Admin Mini App.",
      "End-to-end cart drawer, checkout, customer order history, and JWT authentication managed with Zustand.",
      "Telegram Mini App for live revenue telemetry, inventory updates, and instant order dispatch alerts.",
      "PostgreSQL schema modeled with Prisma ORM plus transactional email notifications.",
    ],
    architecture: [
      { layer: "Web Storefront", detail: "React 18, TypeScript, Vite, Tailwind CSS, Zustand (Auth, Cart, Notifications)" },
      { layer: "Backend & ORM", detail: "Node.js, Express, Prisma ORM, PostgreSQL (User, Category, Product, Order, OrderItem)" },
      { layer: "Telegram Suite", detail: "Telegram Admin Mini App + @pulsestorbot command bot for live store operations" },
      { layer: "Deployment", detail: "Vercel frontend + Render backend API with health checks" },
    ],
  },
  {
    id: "cbe-notifier",
    number: "05",
    domain: "mobile",
    category: "Mobile · Offline Voice AI",
    year: "2026",
    featured: true,
    title: "CBE Audio Notifier & Expense Tracker",
    summary:
      "A 100% offline Android app for Ethiopian merchants that reads incoming Commercial Bank of Ethiopia (CBE) SMS payment alerts and announces received ETB amounts in spoken Amharic.",
    outcome:
      "Zero cloud dependency or mobile data required: parses CBE SMS locally, speaks Amharic numbers at configurable speeds (1.0x–1.4x), and tracks daily cash flow in SQLite.",
    metrics: "100% Offline Amharic Voice · Zero Cloud Cost",
    stack: ["Flutter", "Dart", "Android SMS", "Offline Amharic TTS", "SQLite"],
    code: "https://github.com/Kanzu11/CBE-notifier",
    previewType: "cbe",
    highlights: [
      "Custom 100% offline Amharic voice engine converting arbitrary ETB credit amounts into clear spoken Amharic.",
      "Automatic CBE / 127 / CBE-BIRR SMS parser extracting amount, payer name, account, and balance while ignoring debits.",
      "High-priority heads-up payment alerts built for noisy retail shops so merchants never miss a customer transfer.",
      "Built-in merchant expense tracker (inventory, rent, utilities) calculating Total Received, Spent, and Net Balance locally.",
    ],
    architecture: [
      { layer: "Mobile UI", detail: "Flutter 3 & Dart Android application with instant payment banner and cash-flow dashboard" },
      { layer: "SMS Ingestion", detail: "On-device CBE SMS listener, regex credit parser, custom sender filter & inbox scanner" },
      { layer: "Audio Engine", detail: "Offline Amharic number-to-speech concatenative audio engine with 1.0x / 1.25x / 1.4x playback" },
      { layer: "Local Storage", detail: "Privacy-first SQLite & SharedPreferences with zero external network calls" },
    ],
  },
  {
    id: "cse-dev",
    number: "06",
    domain: "ai",
    category: "AI · Full-stack RAG",
    year: "2026",
    featured: true,
    title: "Knowledge AI Platform (CSE-DEV)",
    summary:
      "A full-stack RAG document chat platform where admins upload PDF knowledge bases and users ask grounded questions powered by Groq Llama 3.3 and Voyage AI embeddings.",
    outcome:
      "Live deployment with Google OAuth 2.0 + JWT auth, three-tier RBAC (Super Admin, Admin, User), PDF ingestion, and MongoDB-backed conversation history.",
    metrics: "50+ docs indexed · Llama-3.3-70B · Voyage-2",
    stack: ["React", "Node.js", "Express", "MongoDB", "Groq Llama 3.3", "Voyage AI", "Google OAuth", "JWT"],
    live: "https://cse-dev.vercel.app/",
    code: "https://github.com/Kanzu11/CSE-DEV",
    previewType: "cse-dev",
    highlights: [
      "PDF document ingestion & vectorization using Voyage AI (voyage-2) embeddings paired with Groq Llama-3.3-70B inference.",
      "Dual authentication supporting Email/Password JWT login and Passport.js Google OAuth 2.0.",
      "Three-role access control separating Super Admin settings, Admin document uploads, and User chat sessions.",
      "Animated React + Tailwind interface built with Framer Motion and GSAP.",
    ],
    architecture: [
      { layer: "Frontend", detail: "React (Vite), Tailwind CSS, Framer Motion, GSAP, Axios, React Router" },
      { layer: "Backend & Auth", detail: "Node.js, Express, MongoDB/Mongoose, Passport.js Google OAuth 2.0, JWT, pdf-parse" },
      { layer: "AI Pipeline", detail: "Voyage AI (voyage-2) document embeddings + Groq Cloud Llama-3.3-70B grounded generation" },
      { layer: "Access Control", detail: "Role-based middleware for Super Admin, Admin, and User permissions" },
    ],
  },
  {
    id: "werabe-delivery-bot",
    number: "07",
    domain: "telegram",
    category: "Telegram Bot · Automation",
    year: "2025 — Present",
    featured: false,
    title: "Werabe Delivery Bot",
    summary:
      "A 24/7 on-demand delivery bot running on Telegram that captures customer GPS pins, calculates distance-based delivery prices automatically, and logs exact drop-off locations.",
    outcome:
      "Automates local delivery intake and order routing around the clock in Python without manual dispatch overhead.",
    metrics: "24/7 live operations on Telegram",
    stack: ["Python", "Telegram Bot API", "GPS Geolocation", "Pricing Automation"],
    live: "https://t.me/Worabewbot",
    image: "/projects/delivery.jpg",
    imageMode: "logo",
    previewType: "werabe",
    highlights: [
      "Captures native Telegram GPS coordinates directly from customers for accurate local drop-off routing.",
      "Automatic delivery fee calculation based on location coordinates and route distance.",
      "Continuous 24/7 automated order intake replacing slow back-and-forth phone dispatch.",
    ],
    architecture: [
      { layer: "Bot Interface", detail: "Python + Telegram Bot API conversational flow with inline location sharing" },
      { layer: "Pricing & Geo", detail: "Coordinate capture, distance calculation, and deterministic ETB fare quoting" },
      { layer: "Operations", detail: "Persistent 24/7 bot service routing verified drop-off pins to delivery operators" },
    ],
  },
  {
    id: "ledger-go",
    number: "08",
    domain: "mobile",
    category: "Mobile · Flutter Analytics",
    year: "2026",
    featured: false,
    title: "Ledger Go — Expense Tracker",
    summary:
      "A responsive Flutter personal finance app with interactive fl_chart spend trends, automatic weekly/monthly reports, progressive budget alerts, and a native Kotlin home widget.",
    outcome:
      "Tracks net balance, week-over-week spend deltas, savings rates, and threshold alerts (80% warning / 100% exceeded) with one-tap quick-add shortcuts.",
    metrics: "fl_chart analytics · Native Kotlin widget",
    stack: ["Flutter", "Dart", "fl_chart", "Kotlin Widget", "Local Storage"],
    code: "https://github.com/Kanzu11/Expense-tracker-",
    image: "/projects/ledger-go.jpg",
    imageMode: "mobile",
    highlights: [
      "Interactive curved spend-trend line charts and segmented category pie charts powered by fl_chart.",
      "Automated Weekly Monday reports with Week-over-Week comparisons and monthly savings-rate summaries.",
      "Progressive budget alert banners triggering at 80% warning and 100%+ limit breach.",
      "Native Kotlin integration backing a quick-add Android home screen widget.",
    ],
    architecture: [
      { layer: "UI & Charts", detail: "Flutter dark interface with fl_chart trend/category visualizations & bottom-sheet entry" },
      { layer: "Analytics Engine", detail: "Weekly Monday WoW aggregation, monthly savings-rate calculator & budget thresholds" },
      { layer: "Native Bridge", detail: "Kotlin home-screen widget preferences sync for one-tap expense logging" },
    ],
  },
  {
    id: "flavorcraft",
    number: "09",
    domain: "mobile",
    category: "Mobile · Flutter & Firebase",
    year: "2026",
    featured: false,
    title: "FlavorCraft — Flutter Recipe App",
    summary:
      "A fast Flutter recipe mobile application combining Firebase Auth & Cloud Messaging with Dio networking, GoRouter navigation, and offline Hive favorites.",
    outcome:
      "Delivers daily featured recipes, interactive ingredient checklists, and full offline access to saved favorites.",
    metrics: "Offline-first Hive · Firebase Auth & FCM",
    stack: ["Flutter", "Dart", "Firebase Auth", "FCM", "Dio", "Hive", "GoRouter"],
    code: "https://github.com/Kanzu11/Recipe-mobile-app",
    image: "/projects/flavorcraft.jpg",
    imageMode: "mobile",
    highlights: [
      "Firebase Authentication and Firebase Cloud Messaging push notifications integrated cleanly with Provider state.",
      "Offline-first favorites cache built with Hive so saved recipes and checklists stay available without internet.",
      "Structured API layer with Dio and declarative deep-link navigation via GoRouter.",
    ],
    architecture: [
      { layer: "App & Routing", detail: "Flutter 3.41+, Dart 3.11+, Provider state management, GoRouter navigation" },
      { layer: "Networking & Cache", detail: "Dio HTTP client paired with Hive local NoSQL store for offline favorites" },
      { layer: "Cloud Services", detail: "Firebase Auth for accounts + Firebase Cloud Messaging (FCM) notifications" },
    ],
  },
  {
    id: "pulse-chat",
    number: "10",
    domain: "web",
    category: "Real-Time · WebSockets",
    year: "2026",
    featured: false,
    title: "Pulse — Real-Time WebSocket Chat",
    summary:
      "A bidirectional messaging app built with Express, Socket.IO, and React 19 featuring multi-tab rooms, Telegram-style delivery/seen ticks, batched presence, and typing indicators.",
    outcome:
      "Demonstrates production WebSocket patterns: emit acknowledgments, user-scoped rooms, unread notifications, lazy history loading, and resilient auto-reconnect.",
    metrics: "Socket.IO · Multi-tab rooms · Seen receipts",
    stack: ["React 19", "Express", "Socket.IO", "Node.js", "Vite"],
    code: "https://github.com/Kanzu11/Pulse-chat-web-socket-project-",
    previewType: "pulse-ws",
    highlights: [
      "Bidirectional Socket.IO messaging with emit + server acknowledgments and user-scoped multi-tab rooms.",
      "Telegram-style single-tick delivered and double-blue-tick seen message receipts.",
      "Batched online presence sync, ephemeral typing indicators, unread notification clicks, and auto-reconnect.",
    ],
    architecture: [
      { layer: "WebSocket Server", detail: "Node.js, Express, Socket.IO with user:{userId} room routing & batched presence" },
      { layer: "Realtime Client", detail: "React 19, Vite, socket.io-client with lazy history pagination & auto-reconnect" },
    ],
  },
  {
    id: "briefly-ai",
    number: "11",
    domain: "ai",
    category: "AI · Python API & Bot",
    year: "2026",
    featured: false,
    title: "Briefly AI — Multi-Scale Summarizer",
    summary:
      "A zero-hallucination text summarization service powered by Gemini 2.5 Flash across three compression scales (Super Short, Short, Medium) exposed as both a Flask REST API and Telegram bot.",
    outcome:
      "Security-hardened with a sliding-window rate limiter, 50k-character input guards, strict HTTP security headers, and automated unit tests.",
    metrics: "3 compression scales · Rate-limited REST + Bot",
    stack: ["Python", "Flask", "Gemini 2.5 Flash", "Telegram Bot", "REST API"],
    code: "https://github.com/Kanzu11/ai-text-summarize-bot",
    previewType: "briefly",
    highlights: [
      "Three factual compression levels (Super Short 60–75% cut, Short 35–50%, Medium 25–35%) preserving figures and dates.",
      "Dual interfaces sharing one engine: POST /api/summarize Flask REST endpoint and interactive Telegram inline keyboard bot.",
      "Hardened with sliding-window DoS rate limiting, strict security headers, input validation, and unit tests.",
    ],
    architecture: [
      { layer: "AI Engine", detail: "Python + Google Gemini 2.5 Flash prompt guardrails enforcing factual fidelity" },
      { layer: "Interfaces", detail: "Flask REST API (app.py) + Telegram Bot (telegram_bot.py) with inline scale selectors" },
      { layer: "Hardening", detail: "In-memory sliding-window rate limiter, 50k char cap, security headers & test_summarizer.py" },
    ],
  },
  {
    id: "library-system",
    number: "12",
    domain: "web",
    category: "Full-stack · Team project",
    year: "2025",
    featured: false,
    title: "Library Management System (ASTUMSJ)",
    summary:
      "A role-based library platform with Superadmin, Admin, and Student dashboards for catalog search, borrowing, membership checks, and payment receipt verification.",
    outcome:
      "Built with a five-person team during the ASTUMSJ bootcamp, cutting manual catalog and borrowing paperwork by roughly 60%.",
    metrics: "~60% less manual handling · 5-person team",
    stack: ["React", "Jotai", "Tailwind CSS", "Node.js", "Express", "MongoDB"],
    live: "https://library-management-system-frontend-phi.vercel.app/",
    code: "https://github.com/Kanzu11/Library-Management-System-Frontend",
    previewType: "library",
    highlights: [
      "Three-tier role-based access (Superadmin, Admin, Student) secured with JWT authentication.",
      "Catalog search & filtering, borrow/return lifecycle with membership checks, and payment screenshot uploads.",
      "Built collaboratively across frontend and backend in a 5-engineer ASTUMSJ bootcamp sprint and deployed on Vercel.",
    ],
    architecture: [
      { layer: "Frontend", detail: "React, Tailwind CSS, Jotai atomic state management, Axios, React Router" },
      { layer: "Backend & Data", detail: "Node.js, Express, MongoDB REST API with JWT RBAC & approval workflows" },
    ],
  },
];

export const skills = [
  {
    label: "Full-stack web",
    items: ["TypeScript", "React & Next.js", "Node.js & Express", "PostgreSQL & Prisma", "MongoDB", "Socket.IO", "MapLibre GL"],
  },
  {
    label: "Mobile & Telegram",
    items: ["Flutter & Dart", "Telegram Mini Apps", "Telegram Bot API (Telegraf / Python)", "Firebase & Hive", "PWA / Android TWA"],
  },
  {
    label: "AI, RAG & Systems",
    items: ["RAG & Vector Search", "MongoDB Atlas Vector Search", "Groq / Gemini / Voyage AI", "Python & Flask", "C++ & Circuit Design"],
  },
];

export const credentials = [
  {
    title: "EF SET English — C1 Advanced",
    issuer: "EF Standard English Test",
    url: "https://cert.efset.org/9XcoLE",
  },
  {
    title: "Full-Stack Web Development Bootcamp",
    issuer: "ASTUMSJ · 3-week intensive",
    url: "https://github.com/Kanzu11/ASTUMSJ-Bootcamp",
  },
  {
    title: "Competitive Programming & DSA",
    issuer: "CSEC CPD · LeetCode · HackerRank",
    url: "https://github.com/Kanzu11/CSEC_CPD",
  },
];

export const contactLinks = {
  email: "kanzedinakmel0@gmail.com",
  phone: "+251994152120",
  telegram: "https://t.me/Worabewbot",
  linkedin: "https://linkedin.com/in/kanzedin-akmel-78128328b",
  github: "https://github.com/Kanzu11",
};
