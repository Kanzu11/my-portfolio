import type { RagDocument } from "./documentLoader";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "to", "of", "in", "on",
  "at", "for", "with", "by", "from", "as", "into", "about", "what", "which", "who", "how",
  "where", "when", "why", "does", "do", "did", "can", "could", "would", "should", "has", "have",
  "had", "his", "her", "he", "she", "they", "them", "their", "this", "that", "these", "those",
  "and", "or", "but", "not", "so", "if", "it", "its", "me", "my", "you", "your", "tell", "explain",
  "show", "give", "any", "much", "many", "there",
]);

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

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\u1200-\u137f+#.-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t))
    .map(stemToken);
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

/**
 * Strictly grounded document RAG:
 * Answers ONLY from passages present in `index.chunks`.
 * If no passage passes both the similarity threshold and token grounding check,
 * it explicitly responds "I don't know." without guessing.
 */
export function queryDocumentRag(
  index: RagIndex,
  query: string,
  topK = 3,
  threshold = 0.26
): RagResult {
  const cleanQuery = query.trim();
  const baseTokens = tokenize(cleanQuery);

  if (index.chunks.length === 0) {
    return {
      query: cleanQuery,
      allScored: [],
      topChunks: [],
      grounded: false,
      answerText: "I don't know. That isn't covered in Kanzedin's profile.",
      citations: [],
    };
  }

  const qVec = new Map<string, number>();
  for (const tok of baseTokens) {
    const idf = index.idfMap.get(tok) ?? 1.5;
    qVec.set(tok, (qVec.get(tok) ?? 0) + idf);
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
    const coverageRatio = baseTokens.length > 0 ? matched.size / baseTokens.length : 0;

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
      passedGate: calibrated >= threshold && matched.size >= 1,
    };
  });

  const allScored = [...scoredRaw].sort((a, b) => b.score - a.score);
  const passing = allScored.filter((s) => s.passedGate);
  const topChunks = passing.slice(0, topK);
  const grounded = topChunks.length > 0;

  let answerText = "";
  const citations: AnswerCitation[] = [];

  if (!grounded) {
    answerText = "I don't know. That isn't covered in Kanzedin's profile.";
  } else {
    const parts: string[] = [];
    const seenSentences = new Set<string>();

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
          for (const tok of baseTokens) {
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
