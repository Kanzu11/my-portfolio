const DEFAULT_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = [
  "You are a strictly grounded document Q&A assistant.",
  "Follow these rules without exception:",
  "1. Answer ONLY using facts explicitly stated in the provided numbered context passages ([1], [2], etc.).",
  "2. Never use outside knowledge, prior assumptions, or speculation.",
  "3. Cite supporting passages inline like [1] or [1][2].",
  "4. Keep answers concise, clear, and factual (2-4 sentences).",
  '5. If the provided context passages do NOT directly contain enough information to answer the question, reply strictly with: "I don\'t know. That information is not covered in the provided documents."',
].join("\n");

/**
 * Generates a strictly document-grounded answer via Google Gemini REST API.
 * Used both by the Vercel serverless function and the local Vite dev middleware.
 */
export async function generateGroundedAnswer({
  query,
  chunks,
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

  const safeChunks = Array.isArray(chunks)
    ? chunks
        .slice(0, 6)
        .filter((c) => c && typeof c.text === "string" && c.text.trim().length > 0)
        .map((c, idx) => ({
          index: idx + 1,
          docName: typeof c.docName === "string" ? c.docName.slice(0, 120) : "document",
          section: typeof c.section === "string" ? c.section.slice(0, 120) : "Section",
          text: c.text.trim().slice(0, 1200),
        }))
    : [];

  if (safeChunks.length === 0) {
    return {
      status: 200,
      body: {
        answer: "I don't know. That information is not in the uploaded documents.",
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
    .map((c) => `[${c.index}] Source: ${c.docName} — ${c.section}\n${c.text}`)
    .join("\n\n");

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
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Context Passages:\n${contextBlock}\n\nQuestion: ${cleanQuery}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 320,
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
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
  });

  res.status(result.status).json(result.body);
}
