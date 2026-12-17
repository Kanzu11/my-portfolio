import type { RagDocument } from "./documentLoader";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "to", "of", "in", "on",
  "at", "for", "with", "by", "from", "as", "into", "about", "what", "which", "how",
  "where", "when", "why", "does", "do", "did", "can", "could", "would", "should", "has", "have",
  "had", "his", "her", "he", "she", "they", "them", "their", "this", "that", "these", "those",
  "and", "or", "but", "not", "so", "if", "it", "its", "me", "my", "you", "your", "tell", "explain",
  "show", "give", "any", "much", "many", "there", "him", "himself", "kanzedin", "akmel",
]);

// Bridges natural visitor paraphrases to the exact terms used in the Knowledge Base
const SEMANTIC_SYNONYMS: Record<string, string[]> = {
  live: ["location", "adama", "ethiopia"],
  lives: ["location", "adama", "ethiopia"],
  living: ["location", "adama", "ethiopia"],
  based: ["location", "adama", "ethiopia"],
  city: ["location", "adama", "ethiopia"],
  country: ["location", "ethiopia"],
  from: ["location", "adama", "ethiopia"],
  reside: ["location", "adama", "ethiopia"],
  who: ["summary", "developer", "student", "astu", "role"],
  bio: ["summary", "developer", "student", "astu", "experience"],
  intro: ["summary", "developer", "student", "astu"],
  background: ["summary", "experience", "education", "astu"],
  study: ["education", "astu", "electrical", "electronics", "engineering"],
  studies: ["education", "astu", "electrical", "electronics", "engineering"],
  studying: ["education", "astu", "electrical", "electronics", "engineering"],
  school: ["education", "university", "astu"],
  college: ["education", "university", "astu"],
  university: ["education", "astu", "adama"],
  major: ["education", "electrical", "electronics", "engineering"],
  degree: ["education", "astu", "engineering"],
  graduate: ["education", "2028", "astu"],
  graduation: ["education", "2028", "astu"],
  speak: ["english", "c1", "ef", "proficiency"],
  speaks: ["english", "c1", "ef", "proficiency"],
  fluent: ["english", "c1", "ef", "proficiency"],
  communication: ["english", "c1", "ef", "proficiency"],
  english: ["english", "c1", "ef", "proficiency"],
  hire: ["contact", "email", "phone", "linkedin", "github", "remote"],
  reach: ["contact", "email", "phone", "linkedin", "github"],
  talk: ["contact", "email", "phone", "linkedin"],
  contact: ["contact", "email", "phone", "linkedin", "github"],
  call: ["phone", "+251994152120"],
  mail: ["email", "kanzedinakmel0@gmail.com"],
  job: ["experience", "codveda", "csec", "astumsj", "developer"],
  jobs: ["experience", "codveda", "csec", "astumsj", "developer"],
  work: ["experience", "codveda", "csec", "astumsj", "remote"],
  worked: ["experience", "codveda", "csec", "astumsj", "remote"],
  career: ["experience", "codveda", "csec", "astumsj"],
  intern: ["experience", "codveda", "remote"],
  internship: ["experience", "codveda", "remote"],
  company: ["codveda", "csec", "astumsj"],
  backend: ["skills", "node.js", "express", "mongodb", "rest", "api", "jwt"],
  backends: ["skills", "node.js", "express", "mongodb", "rest", "api", "jwt"],
  frontend: ["skills", "react", "javascript", "html5", "css3"],
  fullstack: ["full-stack", "react", "node.js", "express", "mongodb"],
  "full-stack": ["full-stack", "react", "node.js", "express", "mongodb"],
  tech: ["skills", "technologies", "python", "javascript", "react", "node.js", "mongodb"],
  stack: ["skills", "technologies", "python", "javascript", "react", "node.js", "mongodb"],
  tool: ["skills", "technologies", "react", "node.js", "mongodb", "python"],
  tools: ["skills", "technologies", "react", "node.js", "mongodb", "python"],
  code: ["programming", "languages", "python", "javascript", "c++", "java"],
  coding: ["programming", "languages", "python", "javascript", "c++", "java"],
  language: ["programming", "languages", "python", "javascript", "c++", "java"],
  languages: ["programming", "languages", "python", "javascript", "c++", "java"],
  bot: ["telegram", "werabe", "python", "geolocation", "automation"],
  bots: ["telegram", "werabe", "python", "geolocation", "automation"],
  telegram: ["werabe", "bot", "python", "codveda"],
  delivery: ["werabe", "telegram", "bot", "geolocation", "price"],
  gps: ["geolocation", "location", "werabe"],
  ai: ["rag", "chatbot", "vector", "llm", "pdf", "documents"],
  llm: ["rag", "chatbot", "vector", "pdf", "documents"],
  chatbot: ["rag", "pdf", "vector", "llm", "mongodb"],
  vector: ["rag", "chatbot", "pdf", "search"],
  rag: ["retrieval-augmented", "chatbot", "vector", "pdf", "llm"],
  cert: ["certificates", "ef", "bootcamp", "data", "analysis"],
  certificate: ["certificates", "ef", "bootcamp", "data", "analysis"],
  certificates: ["certificates", "ef", "bootcamp", "data", "analysis"],
  award: ["certificates", "achievements"],
  volunteer: ["volunteering", "campus", "cleanup", "adama"],
  volunteering: ["volunteer", "campus", "cleanup", "adama"],
  cleanup: ["volunteer", "volunteering", "campus"],
  impact: ["achievements", "60%", "40%", "50+", "24/7"],
  result: ["achievements", "60%", "40%", "50+", "24/7"],
  results: ["achievements", "60%", "40%", "50+", "24/7"],
  metric: ["achievements", "60%", "40%", "50+", "24/7"],
  metrics: ["achievements", "60%", "40%", "50+", "24/7"],
  achievement: ["achievements", "60%", "40%", "50+", "24/7"],
  achievements: ["achievements", "60%", "40%", "50+", "24/7"],
  library: ["astumsj", "superadmin", "admin", "40%", "60%"],
  remote: ["codveda", "c1", "multidisciplinary"],
  teamwork: ["collaborated", "5-member", "multidisciplinary", "remote"],
  hardware: ["electronics", "circuit", "communication", "ece"],
  circuit: ["electronics", "circuit", "troubleshooting"],
};

export interface IndexedChunk {
  id: string;
  docId: string;
  docName: string;
  section: string;
  text: string;
}

export interface RagIndex {
  chunks: IndexedChunk[];
  docVectors: Map<string, number>[];
  docNorms: number[];
  idfMap: Map<string, number>;
}

export interface ScoredChunk {
  chunk: IndexedChunk;
  score: number;
  matchedTerms: string[];
  passedGate: boolean;
}

export interface AnswerCitation {
  index: number;
  chunkId: string;
  docName: string;
  section: string;
  score: number;
}

export interface RagResult {
  query: string;
  allScored: ScoredChunk[];
  topChunks: ScoredChunk[];
  grounded: boolean;
  answerText: string;
  citations: AnswerCitation[];
}

function stemToken(token: string): string {
  if (token.length <= 4) return token;
  if (token.endsWith("ies") && token.length > 5) return `${token.slice(0, -3)}y`;
  if (token.endsWith("ing") && token.length > 6) return token.slice(0, -3);
  if (token.endsWith("ed") && token.length > 5) return token.slice(0, -2);
  if (token.endsWith("es") && token.length > 5) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) return token.slice(0, -1);
  return token;
}

function extractRawWords(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\u1200-\u137f+#.-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

export function tokenize(input: string): string[] {
  return extractRawWords(input).map(stemToken);
}

function splitLongText(text: string, maxLen = 460): string[] {
  if (text.length <= maxLen) return [text];
  const sentences = text.split(/(?<=[.!?])\s+|\n+/);
  const out: string[] = [];
  let buf = "";

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if (buf && buf.length + trimmed.length + 1 > maxLen) {
      out.push(buf.trim());
      buf = trimmed;
    } else {
      buf = buf ? `${buf} ${trimmed}` : trimmed;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

export function chunkDocument(doc: Pick<RagDocument, "id" | "name" | "content">): IndexedChunk[] {
  const lines = doc.content.replace(/\r\n/g, "\n").split("\n");
  let currentSection = "Overview";
  let paragraphLines: string[] = [];
  const rawBlocks: { section: string; text: string }[] = [];

  const flushParagraph = () => {
    const joined = paragraphLines.join(" ").replace(/\s+/g, " ").trim();
    paragraphLines = [];
    if (!joined) return;
    for (const part of splitLongText(joined, 460)) {
      rawBlocks.push({ section: currentSection, text: part });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      currentSection = headingMatch[1].trim();
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    const isBullet = /^[-*•]\s+/.test(trimmed);
    const cleanedLine = trimmed.replace(/^[-*•]\s+/, "");
    if (isBullet && paragraphLines.join(" ").length > 260) {
      flushParagraph();
    }
    paragraphLines.push(cleanedLine);
  }
  flushParagraph();

  const merged: { section: string; text: string }[] = [];
  for (const block of rawBlocks) {
    const prev = merged[merged.length - 1];
    if (prev && prev.section === block.section && (prev.text.length < 90 || block.text.length < 70)) {
      prev.text = `${prev.text} ${block.text}`.trim();
    } else {
      merged.push({ ...block });
    }
  }

  return merged.map((block, idx) => ({
    id: `${doc.id}::${idx}`,
    docId: doc.id,
    docName: doc.name,
    section: block.section,
    text: block.text,
  }));
}

export function buildRagIndex(docs: RagDocument[]): RagIndex {
  const activeDocs = docs.filter((d) => d.content.trim().length > 0);
  const chunks: IndexedChunk[] = [];

  for (const doc of activeDocs) {
    chunks.push(...chunkDocument(doc));
  }

  if (chunks.length === 0) {
    return {
      chunks: [],
      docVectors: [],
      docNorms: [],
      idfMap: new Map(),
    };
  }

  const df = new Map<string, number>();
  const rawDocs = chunks.map((chunk) => {
    const tf = new Map<string, number>();
    for (const tok of tokenize(chunk.text)) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    for (const tok of tokenize(chunk.section)) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1.4);
    }
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
    return tf;
  });

  const idfMap = new Map<string, number>();
  const N = chunks.length;
  for (const [term, count] of df.entries()) {
    idfMap.set(term, Math.log((N + 1) / (count + 0.6)) + 0.8);
  }

  const docVectors: Map<string, number>[] = [];
  const docNorms: number[] = [];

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

  return {
    chunks,
    docVectors,
    docNorms,
    idfMap,
  };
}

function matchConversationalMessage(cleanQuery: string): string | null {
  const normalized = cleanQuery
    .toLowerCase()
    .replace(/[!?.]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return null;

  if (
    /^(hi+|hey+|hello+|yo+|selam|salam|good\s+(morning|afternoon|evening)|how\s+are\s+you(\s+doing)?|what'?s\s+up|whats\s+up|howdy)(\s+(there|ai|bot|assistant))?$/.test(
      normalized
    )
  ) {
    return "Hi! Ask me anything about Kanzedin's work, skills, experience, or how to get in touch.";
  }

  if (/^(thanks|thank\s+you|thx|ty|appreciate\s+it|nice|cool|awesome|great|ok|okay)$/.test(normalized)) {
    return "You're welcome! Let me know if you'd like to ask anything else about Kanzedin or his projects.";
  }

  if (/^(bye|goodbye|see\s+you|see\s+ya|take\s+care)$/.test(normalized)) {
    return "Take care! You can also reach Kanzedin directly at kanzedinakmel0@gmail.com.";
  }

  if (/^(who\s+are\s+you|what\s+are\s+you|what\s+can\s+you\s+do|help)$/.test(normalized)) {
    return "I'm Kanzedin's portfolio assistant. I can answer questions about his background, technical stack, experience, projects, and contact details.";
  }

  return null;
}

/**
 * Semantic + lexical document retrieval.
 * Uses SEMANTIC_SYNONYMS so natural paraphrases match relevant sections cleanly.
 */
export function queryDocumentRag(
  index: RagIndex,
  query: string,
  topK = 3,
  threshold = 0.2
): RagResult {
  const cleanQuery = query.trim();
  const conversationalReply = matchConversationalMessage(cleanQuery);
  if (conversationalReply) {
    return {
      query: cleanQuery,
      allScored: [],
      topChunks: [],
      grounded: true,
      answerText: conversationalReply,
      citations: [],
    };
  }

  const rawWords = extractRawWords(cleanQuery);
  const baseTokens = rawWords.map(stemToken);

  if (index.chunks.length === 0) {
    return {
      query: cleanQuery,
      allScored: [],
      topChunks: [],
      grounded: false,
      answerText:
        "That specific detail isn't listed in Kanzedin's profile—you can ask about his projects, tech stack, or experience, or reach him directly at kanzedinakmel0@gmail.com.",
      citations: [],
    };
  }

  const qVec = new Map<string, number>();
  const expandedTokens = new Set<string>(baseTokens);

  for (let i = 0; i < rawWords.length; i++) {
    const raw = rawWords[i];
    const stemmed = baseTokens[i];
    const idf = index.idfMap.get(stemmed) ?? 1.5;
    qVec.set(stemmed, (qVec.get(stemmed) ?? 0) + idf);

    const syns = SEMANTIC_SYNONYMS[raw] ?? SEMANTIC_SYNONYMS[stemmed];
    if (syns) {
      for (const syn of syns) {
        const synStem = stemToken(syn.toLowerCase());
        expandedTokens.add(synStem);
        const synIdf = index.idfMap.get(synStem) ?? 1.1;
        qVec.set(synStem, (qVec.get(synStem) ?? 0) + 0.55 * synIdf);
      }
    }
  }

  let qSumSq = 0;
  for (const w of qVec.values()) qSumSq += w * w;
  const qNorm = Math.sqrt(qSumSq) || 1;

  const scoredRaw: ScoredChunk[] = index.chunks.map((chunk, i) => {
    const dVec = index.docVectors[i];
    const dNorm = index.docNorms[i];
    let dot = 0;
    const matched = new Set<string>();

    for (const [term, qWeight] of qVec.entries()) {
      const dWeight = dVec.get(term);
      if (dWeight) {
        dot += qWeight * dWeight;
        matched.add(term);
      } else if (term.length >= 4) {
        for (const [dTerm, dw] of dVec.entries()) {
          if (dTerm.startsWith(term) || term.startsWith(dTerm)) {
            dot += qWeight * dw * 0.6;
            matched.add(dTerm);
            break;
          }
        }
      }
    }

    const cosine = qSumSq > 0 ? dot / (qNorm * dNorm) : 0;
    const denom = Math.max(1, baseTokens.length);
    const coverageRatio = Math.min(1, matched.size / denom);
    const hasEnoughCoverage = baseTokens.length <= 2 ? matched.size >= 1 : matched.size >= 2 || cosine >= 0.35;

    const calibrated =
      matched.size === 0 || cosine === 0
        ? 0.03
        : Math.min(
            0.97,
            Number((Math.pow(cosine, 0.66) * 0.72 + coverageRatio * 0.25).toFixed(2))
          );

    return {
      chunk,
      score: calibrated,
      matchedTerms: Array.from(matched).slice(0, 6),
      passedGate: calibrated >= threshold && hasEnoughCoverage,
    };
  });

  const allScored = [...scoredRaw].sort((a, b) => b.score - a.score);
  const passing = allScored.filter((s) => s.passedGate);
  const topChunks = passing.slice(0, topK);
  const grounded = topChunks.length > 0;

  let answerText = "";
  const citations: AnswerCitation[] = [];

  if (!grounded) {
    answerText =
      "That specific detail isn't listed in Kanzedin's profile—you can ask about his projects, tech stack, or experience, or reach him directly at kanzedinakmel0@gmail.com.";
  } else {
    const parts: string[] = [];
    const seenSentences = new Set<string>();
    const rankTermPool = Array.from(expandedTokens);

    topChunks.forEach((item, idx) => {
      const num = idx + 1;
      citations.push({
        index: num,
        chunkId: item.chunk.id,
        docName: item.chunk.docName,
        section: item.chunk.section,
        score: item.score,
      });

      const sentences = item.chunk.text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 10);
      if (sentences.length === 0) {
        parts.push(item.chunk.text);
        return;
      }

      const rankedSentences = sentences
        .map((s) => {
          const low = s.toLowerCase();
          let hits = 0;
          for (const tok of rankTermPool) {
            if (low.includes(tok)) hits++;
          }
          for (const m of item.matchedTerms) {
            if (low.includes(m.toLowerCase())) hits += 0.5;
          }
          return { s: s.trim(), hits };
        })
        .sort((a, b) => b.hits - a.hits);

      const chosen: string[] = [];
      for (const candidate of rankedSentences) {
        if (!seenSentences.has(candidate.s)) {
          seenSentences.add(candidate.s);
          chosen.push(candidate.s);
          if (chosen.length >= (idx === 0 ? 2 : 1)) break;
        }
      }

      if (chosen.length > 0) {
        parts.push(chosen.join(" "));
      }
    });

    answerText = parts.join(" ");
  }

  return {
    query: cleanQuery,
    allScored,
    topChunks,
    grounded,
    answerText,
    citations,
  };
}

/**
 * Selects a generous set of ranked + core profile chunks for Gemini so it can
 * naturally understand paraphrases, cross-section questions, and follow-ups.
 */
export function selectChunksForLlm(
  index: RagIndex,
  query: string,
  maxChunks = 24
): IndexedChunk[] {
  if (index.chunks.length <= maxChunks) {
    return index.chunks;
  }

  const ranked = queryDocumentRag(index, query, maxChunks, 0.01);
  const selected = new Map<string, IndexedChunk>();

  for (const item of ranked.allScored) {
    if (selected.size >= maxChunks - 2) break;
    selected.set(item.chunk.id, item.chunk);
  }

  // Ensure core identity & summary chunks are always included for general questions
  for (const chunk of index.chunks) {
    if (selected.size >= maxChunks) break;
    const sec = chunk.section.toLowerCase();
    if (sec.includes("identity") || sec.includes("summary")) {
      selected.set(chunk.id, chunk);
    }
  }

  return Array.from(selected.values());
}
