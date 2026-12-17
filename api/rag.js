const DEFAULT_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = [
  "You are a warm, helpful, personal portfolio assistant answering visitor questions about Kanzedin Akmel.",
  "Follow these guidelines:",
  "1. For greetings (like 'hi', 'hello', 'hey', 'selam', 'how are you'), thanks, goodbyes, or questions about what you can help with, respond naturally, warmly, and concisely, and invite the visitor to ask about Kanzedin's work, skills, experience, or contact info.",
  "2. Understand natural phrasing, synonyms, paraphrases, and follow-up questions—do NOT require exact wording from the document (for example, 'where does he live' corresponds to his Location, 'can he build backends' corresponds to Node.js/Express/MongoDB, and 'tell me about him' synthesizes his summary, experience, and projects).",
  "3. Write naturally and conversationally in your own words (2-4 concise sentences). Do not copy-paste robotic headings unless needed.",
  "4. Answer factual questions ONLY using facts supported by the provided Knowledge Base passages and prior conversation. Never invent or assume unmentioned details (such as favorite movies, sports teams, salary, age, or external trivia).",
  '5. If a factual question genuinely is not covered in the Knowledge Base, reply concisely starting with "I don\'t know." (for example: "I don\'t know—that isn\'t mentioned in Kanzedin\'s profile.").',
].join("\n");

/**
 * Generates a natural, document-grounded answer via Google Gemini REST API.
 * Used both by the Vercel serverless function and the local Vite dev middleware.
 */
export async function generateGroundedAnswer({
  query,
  chunks,
  history,
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
}) {
  const startedAt = Date.now();
  const cleanQuery = typeof query === "string" ? query.trim().slice(0, 600) : "";

  if (!cleanQuery) {
    return {
      status: 400,
      body: { error: "Query is required." },
    };
  }

  let totalContextChars = 0;
  const safeChunks = [];
  if (Array.isArray(chunks)) {
    for (const c of chunks.slice(0, 16)) {
      if (!c || typeof c.text !== "string" || !c.text.trim()) continue;
      const text = c.text.trim().slice(0, 1200);
      if (totalContextChars + text.length > 9000) break;
      totalContextChars += text.length;
      safeChunks.push({
        index: safeChunks.length + 1,
        docName: typeof c.docName === "string" ? c.docName.slice(0, 120) : "document",
        section: typeof c.section === "string" ? c.section.slice(0, 120) : "Section",
        text,
      });
    }
  }

  if (safeChunks.length === 0) {
    return {
      status: 200,
      body: {
        answer: "I don't know. That isn't covered in Kanzedin's profile.",
        grounded: false,
        provider: "gate",
        model: null,
        latencyMs: 0,
      },
    };
  }

  const trimmedKey = typeof apiKey === "string" ? apiKey.trim() : "";
  if (!trimmedKey || trimmedKey === "your_gemini_api_key_here") {
    return {
      status: 503,
      body: {
        error: "GEMINI_API_KEY is not configured.",
        fallback: true,
      },
    };
  }

  const cleanModel = (typeof model === "string" && model.trim()) || DEFAULT_MODEL;

  const contextBlock = safeChunks
    .map((c) => `[${c.index}] ${c.section}\n${c.text}`)
    .join("\n\n");

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-4)
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.text.trim().slice(0, 500) }],
        }))
    : [];

  const contents = [
    ...safeHistory,
    {
      role: "user",
      parts: [
        {
          text: `Knowledge Base Passages:\n${contextBlock}\n\nVisitor Question: ${cleanQuery}`,
        },
      ],
    },
  ];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cleanModel
  )}:generateContent?key=${encodeURIComponent(trimmedKey)}`;

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 450,
        },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return {
        status: 502,
        body: {
          error: `Gemini API error (${upstream.status}): ${errText.slice(0, 200)}`,
          fallback: true,
        },
      };
    }

    const payload = await upstream.json();
    const parts = payload?.candidates?.[0]?.content?.parts;
    const rawAnswer = Array.isArray(parts)
      ? parts
          .map((p) => (typeof p?.text === "string" ? p.text : ""))
          .join("")
          .trim()
      : "";

    if (!rawAnswer) {
      return {
        status: 502,
        body: {
          error: "Gemini returned an empty response.",
          fallback: true,
        },
      };
    }

    const grounded = !/^i\s+don['’]?t\s+know\b/i.test(rawAnswer);

    return {
      status: 200,
      body: {
        answer: rawAnswer,
        grounded,
        provider: "gemini",
        model: cleanModel,
        latencyMs: Math.max(1, Date.now() - startedAt),
      },
    };
  } catch (err) {
    return {
      status: 502,
      body: {
        error: err instanceof Error ? err.message : "Failed to reach Gemini API.",
        fallback: true,
      },
    };
  }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: "Invalid JSON body." });
      return;
    }
  }

  const result = await generateGroundedAnswer({
    query: body?.query,
    chunks: body?.chunks,
    history: body?.history,
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
  });

  res.status(result.status).json(result.body);
}
