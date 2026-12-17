import { knowledgeChunks, type KnowledgeChunk } from "./knowledgeBase";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "to", "of", "in", "on",
  "at", "for", "with", "by", "from", "as", "into", "about", "what", "which", "who", "how",
  "where", "when", "why", "does", "do", "did", "can", "could", "would", "should", "has", "have",
  "had", "his", "her", "he", "she", "they", "them", "their", "this", "that", "these", "those",
  "and", "or", "but", "not", "so", "if", "it", "its", "me", "my", "you", "your", "tell", "explain",
  "show", "give", "built", "build", "made", "make", "work", "works", "working", "used", "using",
  "use", "kanzedin", "akmel", "portfolio", "project", "projects", "app", "apps",
]);

// Lightweight semantic synonym bridge for realistic domain recall without an external API key
const CONCEPT_EXPANSIONS: Record<string, string[]> = {
  crypto: ["cryptocurrency", "p2p", "escrow", "blockchain", "usdt", "ethers", "bep-20", "trc-20", "ton", "fetan"],
  blockchain: ["crypto", "escrow", "ethers", "bep-20", "trc-20", "ton", "fetan"],
  web3: ["crypto", "ethers", "escrow", "fetan", "ton"],
  escrow: ["fetan", "p2p", "kyc", "postgresql", "prisma", "dispute"],
  taxi: ["cargo", "bajaj", "ride", "dispatch", "fleet", "maplibre", "fare"],
  bajaj: ["cargo", "ride", "dispatch", "fleet", "maplibre", "etb"],
  map: ["maplibre", "3d", "geospatial", "cargo", "gps", "dispatch", "landmark"],
  maps: ["maplibre", "3d", "geospatial", "cargo", "gps", "dispatch"],
  fare: ["fares", "etb", "pricing", "cargo", "werabe", "telebirr"],
  fares: ["fare", "etb", "pricing", "cargo", "werabe", "telebirr"],
  mobile: ["flutter", "dart", "android", "cbe", "ledger", "flavorcraft", "offline"],
  android: ["flutter", "dart", "cbe", "kotlin", "twa", "offline", "sms"],
  flutter: ["dart", "mobile", "cbe", "ledger", "flavorcraft", "firebase", "hive"],
  voice: ["audio", "amharic", "offline", "cbe", "tts", "speech"],
  amharic: ["bilingual", "ethiopia", "cargo", "fetan", "cbe", "voice"],
  bank: ["cbe", "sms", "payment", "telebirr", "offline", "etb"],
  rag: ["vector", "embeddings", "retrieval", "talentlens", "cse-dev", "citation", "hallucination", "llm"],
  ai: ["rag", "llm", "gemini", "groq", "llama", "voyage", "talentlens", "cse-dev", "briefly"],
  hallucination: ["hallucinations", "citation", "citations", "talentlens", "briefly", "rag", "verified"],
  hallucinations: ["hallucination", "citation", "citations", "talentlens", "briefly", "rag", "verified"],
  resume: ["cv", "talentlens", "citations", "pdf", "docx", "rubric", "experience"],
  telegram: ["bot", "mini app", "telegraf", "fetan", "pulsestore", "werabe", "briefly"],
  bot: ["telegram", "werabe", "briefly", "pulsestore", "fetan", "python"],
  realtime: ["websocket", "websockets", "socket.io", "pulse", "presence", "typing"],
  websocket: ["socket.io", "pulse", "realtime", "chat", "ticks"],
  chat: ["pulse", "socket.io", "cse-dev", "chatbot", "messaging"],
  store: ["pulsestore", "ecommerce", "cart", "checkout", "inventory", "prisma"],
  ecommerce: ["pulsestore", "storefront", "cart", "orders", "prisma"],
  remote: ["overlap", "timezone", "gmt+3", "europe", "eu", "mena", "availability", "codveda"],
  europe: ["eu", "gmt+3", "overlap", "remote", "timezone", "availability"],
  european: ["eu", "europe", "gmt+3", "overlap", "remote", "timezone"],
  timezone: ["gmt+3", "adama", "overlap", "remote", "availability"],
  hire: ["hiring", "available", "availability", "contact", "email", "remote", "open"],
  contact: ["email", "phone", "github", "linkedin", "availability"],
  experience: ["csec", "codveda", "intern", "internship", "astumsj", "bootcamp", "roles"],
  education: ["astu", "ece", "electronics", "degree", "2028", "english", "c1"],
  english: ["c1", "ef set", "certificate", "bilingual"],
  library: ["astumsj", "books", "jotai", "60%", "superadmin", "bootcamp"],
  summarize: ["briefly", "summarizer", "gemini", "flask", "python"],
};

export interface ScoredChunk {
  chunk: KnowledgeChunk;
  score: number; // 0..0.99 cosine-like normalized score
  matchedTerms: string[];
  passedGate: boolean;
}

export interface AnswerCitation {
  index: number;
  chunkId: string;
  source: string;
  title: string;
  score: number;
  projectId?: string;
}

export interface RagResult {
  query: string;
  queryTokens: string[];
  embeddingBars: number[]; // 24 normalized heights (0.12..1.0)
  queryCoords: [number, number];
  allScored: ScoredChunk[];
  topChunks: ScoredChunk[];
  grounded: boolean;
  answerText: string;
  citations: AnswerCitation[];
  timings: {
    embedMs: number;
    retrieveMs: number;
    totalMs: number;
  };
}

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\u1200-\u137f+#.-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

// Precompute document term bags and IDF weights once at module load
const docVectors: Map<string, number>[] = [];
const docNorms: number[] = [];
const idfMap = new Map<string, number>();

(function buildIndex() {
  const df = new Map<string, number>();
  const rawDocs = knowledgeChunks.map((chunk) => {
    const tf = new Map<string, number>();
    const bodyTokens = tokenize(`${chunk.title} ${chunk.text}`);
    for (const tok of bodyTokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    // Curated keywords get higher structural weight
    for (const kw of chunk.keywords) {
      for (const tok of tokenize(kw)) {
        tf.set(tok, (tf.get(tok) ?? 0) + 2.4);
      }
    }
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
    return tf;
  });

  const N = knowledgeChunks.length;
  for (const [term, count] of df.entries()) {
    idfMap.set(term, Math.log((N + 1) / (count + 0.6)) + 0.8);
  }

  for (const tf of rawDocs) {
    const vec = new Map<string, number>();
    let sumSq = 0;
    for (const [term, count] of tf.entries()) {
      const w = (1 + Math.log(count)) * (idfMap.get(term) ?? 1);
      vec.set(term, w);
      sumSq += w * w;
    }
    docVectors.push(vec);
    docNorms.push(Math.sqrt(sumSq) || 1);
  }
})();

function hashTokenToBucket(token: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < token.length; i++) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildEmbeddingBars(tokens: string[], rawQuery: string): number[] {
  const dims = 24;
  const acc = new Array<number>(dims).fill(0);
  const sourceTokens = tokens.length > 0 ? tokens : rawQuery.toLowerCase().split(/\s+/).filter(Boolean);

  for (let idx = 0; idx < sourceTokens.length; idx++) {
    const tok = sourceTokens[idx];
    for (let d = 0; d < dims; d++) {
      const h = hashTokenToBucket(tok, d * 31 + 7);
      const signed = ((h % 1000) / 500) - 1;
      acc[d] += signed * (1 / Math.sqrt(sourceTokens.length));
    }
  }

  const maxAbs = Math.max(...acc.map((v) => Math.abs(v)), 0.001);
  return acc.map((v) => {
    const normalized = Math.abs(v) / maxAbs;
    return Number((0.16 + normalized * 0.84).toFixed(3));
  });
}

export function runPortfolioRag(query: string, topK = 3, threshold = 0.24): RagResult {
  const t0 = performance.now();
  const cleanQuery = query.trim();
  const baseTokens = tokenize(cleanQuery);
  const queryLower = cleanQuery.toLowerCase();

  // Build weighted query vector (exact tokens = 1.0, semantic expansions = 0.48)
  const qVec = new Map<string, number>();
  for (const tok of baseTokens) {
    const idf = idfMap.get(tok) ?? 1.4;
    qVec.set(tok, (qVec.get(tok) ?? 0) + 1.0 * idf);

    const expanded = CONCEPT_EXPANSIONS[tok];
    if (expanded) {
      for (const syn of expanded) {
        for (const synTok of tokenize(syn)) {
          const synIdf = idfMap.get(synTok) ?? 1.1;
          qVec.set(synTok, (qVec.get(synTok) ?? 0) + 0.45 * synIdf);
        }
      }
    }
  }

  let qSumSq = 0;
  for (const w of qVec.values()) qSumSq += w * w;
  const qNorm = Math.sqrt(qSumSq) || 1;
  const embeddingBars = buildEmbeddingBars(baseTokens, cleanQuery);

  const tEmbed = performance.now();

  // Cosine similarity + exact phrase / prefix recall
  const scoredRaw: ScoredChunk[] = knowledgeChunks.map((chunk, i) => {
    const dVec = docVectors[i];
    const dNorm = docNorms[i];
    let dot = 0;
    const matched = new Set<string>();

    for (const [term, qWeight] of qVec.entries()) {
      const dWeight = dVec.get(term);
      if (dWeight) {
        dot += qWeight * dWeight;
        if (baseTokens.includes(term)) {
          matched.add(term);
        }
      } else if (term.length >= 4 && baseTokens.includes(term)) {
        // Gentle prefix match for stems like "embed" -> "embeddings", "encrypt" -> "crypto"
        for (const [dTerm, dw] of dVec.entries()) {
          if (dTerm.startsWith(term) || term.startsWith(dTerm)) {
            dot += qWeight * dw * 0.55;
            matched.add(dTerm);
            break;
          }
        }
      }
    }

    let cosine = qSumSq > 0 ? dot / (qNorm * dNorm) : 0;

    // Direct title or keyword exact substring boost (weighted by term rarity)
    let exactBoost = 0;
    for (const kw of chunk.keywords) {
      const kwLower = kw.toLowerCase();
      if (kwLower.length >= 3 && queryLower.includes(kwLower)) {
        const rarity = Math.min(2.6, idfMap.get(kwLower) ?? 1.6);
        exactBoost += 0.055 * rarity;
        matched.add(kw);
      }
    }
    if (queryLower.includes(chunk.id.split("-")[0]) && chunk.id.split("-")[0].length >= 3) {
      exactBoost += 0.2;
    }

    // Calibrate into realistic cosine display range [0.00..0.97]
    const calibrated =
      cosine === 0 && exactBoost === 0
        ? 0.04
        : Math.min(0.97, Number((Math.pow(cosine, 0.68) * 0.78 + Math.min(exactBoost, 0.42)).toFixed(2)));

    return {
      chunk,
      score: calibrated,
      matchedTerms: Array.from(matched).slice(0, 6),
      passedGate: calibrated >= threshold,
    };
  });

  const allScored = [...scoredRaw].sort((a, b) => b.score - a.score);
  const passing = allScored.filter((s) => s.score >= threshold);
  const topChunks = passing.slice(0, topK);
  const grounded = topChunks.length > 0;

  // Compute query beacon position in 2D semantic space
  let queryCoords: [number, number] = [50, 92]; // Unmapped out-of-domain bottom edge
  if (grounded) {
    let wx = 0;
    let wy = 0;
    let wTotal = 0;
    for (const item of topChunks) {
      const weight = Math.pow(item.score, 2);
      wx += item.chunk.coords[0] * weight;
      wy += item.chunk.coords[1] * weight;
      wTotal += weight;
    }
    queryCoords = [
      Math.max(10, Math.min(90, Number((wx / wTotal).toFixed(1)))),
      Math.max(12, Math.min(88, Number((wy / wTotal).toFixed(1)))),
    ];
  }

  const tRetrieve = performance.now();

  // Build grounded extractive synthesis with inline citations (zero hallucination)
  let answerText = "";
  const citations: AnswerCitation[] = [];

  if (!grounded) {
    const highest = allScored[0]?.score ?? 0;
    answerText =
      `Grounding gate blocked generation: the closest indexed chunk scored ${highest.toFixed(2)}, which is below your ${threshold.toFixed(2)} cosine threshold. ` +
      `This portfolio RAG only answers from verified facts in Kanzedin’s projects, resume, and GitHub repositories—never guessing or fabricating personal details. ` +
      `Try asking about CarGO, Fetan-P2P, TalentLens AI, PulseStore, CBE Audio Notifier, his stack, or remote availability.`;
  } else {
    const parts: string[] = [];
    topChunks.forEach((item, idx) => {
      const num = idx + 1;
      citations.push({
        index: num,
        chunkId: item.chunk.id,
        source: item.chunk.source,
        title: item.chunk.title,
        score: item.score,
        projectId: item.chunk.projectId,
      });

      if (idx === 0) {
        parts.push(`${item.chunk.summaryLine} [${num}]`);
      } else {
        // Pull the most relevant sentence from supporting chunks
        const sentences = item.chunk.text.split(/(?<=[.!?])\s+/);
        let bestSentence = item.chunk.summaryLine;
        let bestHits = -1;
        for (const s of sentences) {
          const sLow = s.toLowerCase();
          let hits = 0;
          for (const tok of baseTokens) {
            if (sLow.includes(tok)) hits++;
          }
          if (hits > bestHits) {
            bestHits = hits;
            bestSentence = s;
          }
        }
        parts.push(`${bestSentence} [${num}]`);
      }
    });

    answerText = parts.join(" ");
  }

  return {
    query: cleanQuery,
    queryTokens: baseTokens,
    embeddingBars,
    queryCoords,
    allScored,
    topChunks,
    grounded,
    answerText,
    citations,
    timings: {
      embedMs: Math.max(0.4, Number((tEmbed - t0).toFixed(1))),
      retrieveMs: Math.max(0.3, Number((tRetrieve - tEmbed).toFixed(1))),
      totalMs: Math.max(0.8, Number((performance.now() - t0).toFixed(1))),
    },
  };
}
