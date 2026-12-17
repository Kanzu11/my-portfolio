const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];
const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "models/gemini-2.5-flash"]);

const SYSTEM_INSTRUCTION = [
  "You are Kanzedin Akmel's friendly, intelligent portfolio assistant.",
  "Your job is to search across Kanzedin's Knowledge Base and project details and answer every visitor question helpfully and naturally:",
  "1. Greetings, small talk, or meta questions (like 'hi', 'hello', 'how are you', 'who are you'): respond warmly and briefly, and invite them to ask about Kanzedin's projects, skills, experience, or contact info.",
  "2. Questions about Kanzedin (his work, stack, education, role fit, or capabilities like 'can he build a SaaS backend?', 'does he build mobile apps?', 'where does he live?'): reason across all provided passages—including his projects, skills, and experience—and synthesize a clear, accurate, conversational answer in 2-4 sentences.",
  "3. Write in clean plain text without markdown bold (**), italics (*), or bullet lists.",
  "4. General technical questions (like 'what is RAG?' or 'what is MERN?'): explain concisely and connect it to Kanzedin's relevant experience if present in the context.",
  "5. Never fabricate private or unmentioned personal facts about Kanzedin (such as exact salary expectations, favorite sports team/movie, age, or street address). If a specific personal detail genuinely isn't in the provided passages, say so politely and naturally (for example: \"That detail isn't listed in Kanzedin's profile—you can reach him directly at kanzedinakmel0@gmail.com.\") instead of sounding robotic.",
].join("\n");

/**
 * Generates a helpful, document-grounded answer via Google Gemini REST API.
 * Automatically falls back across active Flash models if an older model ID returns 404.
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
    for (const c of chunks.slice(0, 24)) {
      if (!c || typeof c.text !== "string" || !c.text.trim()) continue;
      const text = c.text.trim().slice(0, 1400);
      if (totalContextChars + text.length > 14000) break;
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
        answer:
          "That detail isn't listed in Kanzedin's profile—you can reach him directly at kanzedinakmel0@gmail.com.",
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

  const requestedModel = typeof model === "string" ? model.trim() : "";
  const candidateModels = Array.from(
    new Set(
      [
        requestedModel && !DEPRECATED_MODELS.has(requestedModel) ? requestedModel : DEFAULT_MODEL,
        ...FALLBACK_MODELS,
      ].filter(Boolean)
    )
  );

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
          text: `Kanzedin Akmel Knowledge Base & Projects:\n${contextBlock}\n\nVisitor Question: ${cleanQuery}`,
        },
      ],
    },
  ];

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    contents,
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 500,
    },
  });

  let lastError = "Failed to reach Gemini API.";

  for (const activeModel of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      activeModel
    )}:generateContent?key=${encodeURIComponent(trimmedKey)}`;

    try {
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: requestBody,
      });

      if (!upstream.ok) {
        const errText = await upstream.text();
        lastError = `Gemini API error (${upstream.status}): ${errText.slice(0, 200)}`;
        if (upstream.status === 404) {
          continue;
        }
        return {
          status: 502,
          body: {
            error: lastError,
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
        lastError = "Gemini returned an empty response.";
        continue;
      }

      const isMissingDetail =
        /^i\s+don['’]?t\s+know\b/i.test(rawAnswer) ||
        /^that\s+(specific\s+)?detail\s+isn['’]?t\s+(listed|mentioned|covered)/i.test(rawAnswer);

      return {
        status: 200,
        body: {
          answer: rawAnswer,
          grounded: !isMissingDetail,
          provider: "gemini",
          model: activeModel,
          latencyMs: Math.max(1, Date.now() - startedAt),
        },
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Failed to reach Gemini API.";
      return {
        status: 502,
        body: {
          error: lastError,
          fallback: true,
        },
      };
    }
  }

  return {
    status: 502,
    body: {
      error: lastError,
      fallback: true,
    },
  };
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
