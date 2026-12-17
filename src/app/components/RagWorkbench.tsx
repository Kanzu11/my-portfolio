import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { loadRepoDocuments } from "../rag/documentLoader";
import { buildRagIndex, queryDocumentRag, selectChunksForLlm } from "../rag/ragEngine";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  grounded?: boolean;
  sources?: string[];
}

const STARTER_QUESTIONS = [
  "Who is Kanzedin and where does he live?",
  "What can he build on the backend and with AI?",
  "Tell me about his experience and education",
  "How can I contact him?",
];

export default function RagWorkbench() {
  const index = useMemo(() => buildRagIndex(loadRepoDocuments()), []);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isThinking]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const askQuestion = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isThinking) return;

    abortRef.current?.abort();

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
    };

    const recentHistory = messages.slice(-4).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Select generous semantic + core profile chunks so Gemini understands paraphrases & follow-ups
    const llmChunks = selectChunksForLlm(index, query, 14);
    const localPreview = queryDocumentRag(index, query, 3, 0.2);
    const sectionSources = Array.from(
      new Set(localPreview.topChunks.map((c) => c.chunk.section))
    ).slice(0, 3);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsThinking(true);

    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          query,
          history: recentHistory,
          chunks: llmChunks.map((chunk) => ({
            docName: chunk.docName,
            section: chunk.section,
            text: chunk.text,
          })),
        }),
      });

      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      if (controller.signal.aborted) return;

      const answerText =
        typeof data?.answer === "string" && data.answer.trim()
          ? data.answer.trim()
          : localPreview.answerText;
      const isGrounded = data?.grounded !== false;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: answerText,
          grounded: isGrounded,
          sources: isGrounded && sectionSources.length > 0 ? sectionSources : undefined,
        },
      ]);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: localPreview.answerText,
          grounded: localPreview.grounded,
          sources: localPreview.grounded ? sectionSources : undefined,
        },
      ]);
    } finally {
      if (!controller.signal.aborted) {
        setIsThinking(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  return (
    <div className="rag-chat-body">
      <div ref={listRef} className="rag-chat-messages" aria-live="polite">
        {messages.length === 0 ? (
          <div className="rag-chat-empty">
            <p>
              Ask anything about Kanzedin’s work, skills, or background. If it’s not in his profile, I’ll say I don’t
              know.
            </p>
            <div className="rag-starter-list">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="rag-starter-btn"
                  onClick={() => void askQuestion(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rag-msg ${msg.role === "user" ? "is-user" : "is-assistant"} ${
                msg.grounded === false ? "is-unknown" : ""
              }`}
            >
              <p>{msg.text}</p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="rag-msg-sources">
                  {msg.sources.map((src) => (
                    <span key={src}>{src}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {isThinking && (
          <div className="rag-msg is-assistant is-thinking">
            <p>Thinking…</p>
          </div>
        )}
      </div>

      <form className="rag-chat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Kanzedin..."
          aria-label="Ask a question about Kanzedin"
          disabled={isThinking}
        />
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          aria-label="Send question"
        >
          <ArrowUp size={16} />
        </button>
      </form>
    </div>
  );
}
