import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Download,
  FileText,
  FolderOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
} from "lucide-react";
import {
  extractTextFromFile,
  loadRepoDocuments,
  loadStoredUploads,
  saveStoredUploads,
  type RagDocument,
} from "../rag/documentLoader";
import { buildRagIndex, queryDocumentRag, type RagResult } from "../rag/ragEngine";

type PipelineStage = 0 | 1 | 2 | 3;

interface LlmSynthesisState {
  answer: string;
  grounded: boolean;
  providerLabel: string;
  latencyMs?: number;
}

const SUGGESTED_QUESTIONS: { label: string; query: string; isGuardrail?: boolean }[] = [
  { label: "Primary expertise", query: "What is Kanzedin Akmel's primary area of expertise?" },
  { label: "AI & RAG experience", query: "What AI and RAG experience does Kanzedin have?" },
  { label: "Measurable impact", query: "What measurable results has Kanzedin achieved in software projects?" },
  { label: "Certificates & volunteering", query: "What certificates and volunteer service does Kanzedin have?" },
  {
    label: "Test: favorite club?",
    query: "What is Kanzedin's favorite football club and movie?",
    isGuardrail: true,
  },
];

function highlightMatches(text: string, matchedTerms: string[]) {
  if (!matchedTerms.length) return text;
  const escaped = matchedTerms
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return text;
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={`${part}-${i}`} className="rag-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function RagWorkbench() {
  const shouldReduceMotion = useReducedMotion();

  const [documents, setDocuments] = useState<RagDocument[]>(() => [
    ...loadRepoDocuments(),
    ...loadStoredUploads(),
  ]);
  const [showDocsManager, setShowDocsManager] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [ingestingNote, setIngestingNote] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [inputValue, setInputValue] = useState(SUGGESTED_QUESTIONS[0].query);
  const [activeQuery, setActiveQuery] = useState(SUGGESTED_QUESTIONS[0].query);
  const [topK, setTopK] = useState(3);
  const [threshold, setThreshold] = useState(0.26);
  const [runNonce, setRunNonce] = useState(0);

  const [stage, setStage] = useState<PipelineStage>(3);
  const [isCallingApi, setIsCallingApi] = useState(false);
  const [llmState, setLlmState] = useState<LlmSynthesisState | null>(null);
  const [streamedChars, setStreamedChars] = useState<number>(9999);
  const [hoveredChunkId, setHoveredChunkId] = useState<string | null>(null);
  const [expandedChunkId, setExpandedChunkId] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    saveStoredUploads(documents);
  }, [documents]);

  const index = useMemo(() => buildRagIndex(documents), [documents]);

  const result: RagResult = useMemo(
    () => queryDocumentRag(index, activeQuery, topK, threshold),
    [index, activeQuery, topK, threshold]
  );

  const chunkCountByDoc = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of index.chunks) {
      map.set(c.docId, (map.get(c.docId) ?? 0) + 1);
    }
    return map;
  }, [index.chunks]);

  // Run animated 3-stage pipeline + optional Gemini /api/rag synthesis
  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const controller = new AbortController();
    setLlmState(null);
    setIsCallingApi(false);

    if (shouldReduceMotion) {
      setStage(3);
      setStreamedChars(result.answerText.length);
    } else {
      setStage(1);
      setStreamedChars(0);
      const t1 = window.setTimeout(() => setStage(2), 250);
      const t2 = window.setTimeout(() => setStage(3), 620);
      timersRef.current.push(t1, t2);
    }

    if (result.grounded && result.topChunks.length > 0) {
      setIsCallingApi(true);
      fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          query: result.query,
          chunks: result.topChunks.map((item) => ({
            docName: item.chunk.docName,
            section: item.chunk.section,
            text: item.chunk.text,
          })),
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`API ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (controller.signal.aborted) return;
          if (typeof data?.answer === "string" && data.answer.trim()) {
            setLlmState({
              answer: data.answer.trim(),
              grounded: data.grounded !== false,
              providerLabel: data.model ? String(data.model) : "Gemini",
              latencyMs: typeof data.latencyMs === "number" ? data.latencyMs : undefined,
            });
          } else {
            setLlmState({
              answer: result.answerText,
              grounded: result.grounded,
              providerLabel: "Local Grounded",
            });
          }
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setLlmState({
            answer: result.answerText,
            grounded: result.grounded,
            providerLabel: "Local Grounded",
          });
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsCallingApi(false);
          }
        });
    }

    return () => {
      controller.abort();
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [activeQuery, runNonce, shouldReduceMotion, result]);

  const effectiveAnswer = llmState ? llmState.answer : result.answerText;
  const effectiveGrounded = llmState ? llmState.grounded : result.grounded;

  // Smooth character streaming once Stage 3 + synthesis is ready
  useEffect(() => {
    if (stage < 3 || isCallingApi) return;
    if (shouldReduceMotion) {
      setStreamedChars(effectiveAnswer.length);
      return;
    }

    setStreamedChars(0);
    const total = effectiveAnswer.length;
    const step = Math.max(4, Math.ceil(total / 32));
    const interval = window.setInterval(() => {
      setStreamedChars((prev) => {
        if (prev + step >= total) {
          window.clearInterval(interval);
          return total;
        }
        return prev + step;
      });
    }, 18);

    return () => window.clearInterval(interval);
  }, [stage, isCallingApi, effectiveAnswer, shouldReduceMotion]);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const files = Array.from(fileList);
    const added: RagDocument[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const lower = file.name.toLowerCase();
      const allowed =
        lower.endsWith(".pdf") ||
        lower.endsWith(".md") ||
        lower.endsWith(".txt") ||
        lower.endsWith(".csv") ||
        lower.endsWith(".json") ||
        file.type === "application/pdf" ||
        file.type.startsWith("text/");

      if (!allowed) {
        errors.push(`Unsupported file "${file.name}". Upload .pdf, .md, or .txt.`);
        continue;
      }

      try {
        setIngestingNote(`Parsing ${file.name} → Chunking passages → Indexing vectors...`);
        const text = await extractTextFromFile(file);
        added.push({
          id: `upload:${file.name}:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          content: text,
          sourceType: "upload",
          enabled: true,
          uploadedAt: Date.now(),
          sizeBytes: new Blob([text]).size,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to read "${file.name}".`);
      }
    }

    setIngestingNote(null);

    if (added.length > 0) {
      setDocuments((prev) => [...prev, ...added]);
      setShowDocsManager(true);
      setRunNonce((n) => n + 1);
    }

    if (errors.length > 0) {
      setUploadError(errors.join(" "));
    }
  };

  const toggleDocEnabled = (id: string) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d)));
    setRunNonce((n) => n + 1);
  };

  const removeUploadedDoc = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setRunNonce((n) => n + 1);
  };

  const clearAllDocs = () => {
    setDocuments((prev) =>
      prev
        .filter((d) => d.sourceType === "repo")
        .map((d) => ({ ...d, enabled: false }))
    );
    setRunNonce((n) => n + 1);
  };

  const restoreRepoDocs = () => {
    const repoFresh = loadRepoDocuments();
    setDocuments((prev) => {
      const uploads = prev.filter((d) => d.sourceType === "upload");
      return [...repoFresh, ...uploads];
    });
    setRunNonce((n) => n + 1);
  };

  const exportDocMarkdown = (doc: RagDocument) => {
    const baseName = doc.name.replace(/\.[^.]+$/, "");
    const mdContent = `# ${baseName}\n\n${doc.content}\n`;
    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${baseName}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (!cleaned) return;
    setActiveQuery(cleaned);
    setRunNonce((n) => n + 1);
    setExpandedChunkId(null);
  };

  const handlePresetClick = (q: string) => {
    setInputValue(q);
    setActiveQuery(q);
    setRunNonce((n) => n + 1);
    setExpandedChunkId(null);
  };

  const topChunkIds = useMemo(
    () => new Set(result.topChunks.map((c) => c.chunk.id)),
    [result.topChunks]
  );

  const hoveredScoredChunk = useMemo(
    () => (hoveredChunkId ? result.allScored.find((s) => s.chunk.id === hoveredChunkId) ?? null : null),
    [hoveredChunkId, result.allScored]
  );

  const visibleAnswer = effectiveAnswer.slice(0, streamedChars);
  const isWaitingResponse = stage < 3 || isCallingApi;
  const isStreaming = !isWaitingResponse && streamedChars < effectiveAnswer.length;

  return (
    <div
      className={`rag-workbench is-compact ${isDragging ? "is-dragging" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        void processFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.md,.txt,.csv,.json"
        className="sr-only"
        onChange={(e) => {
          void processFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Document & Knowledge Base Manager Bar */}
      <div className="rag-docs-bar">
        <div className="rag-docs-status">
          <FileText size={14} className="rag-docs-icon" aria-hidden="true" />
          <span>
            <strong>{index.activeDocCount}</strong> {index.activeDocCount === 1 ? "document" : "documents"} ·{" "}
            <strong>{index.chunks.length}</strong> chunks indexed
          </span>
        </div>

        <div className="rag-docs-actions">
          <button
            type="button"
            className="rag-docs-upload-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={13} aria-hidden="true" />
            <span>Upload CV / Docs</span>
          </button>

          <button
            type="button"
            className={`rag-icon-btn ${showDocsManager ? "is-active" : ""}`}
            onClick={() => setShowDocsManager((s) => !s)}
            aria-expanded={showDocsManager}
          >
            <FolderOpen size={14} aria-hidden="true" />
            <span>Manage ({documents.length})</span>
          </button>
        </div>
      </div>

      {/* Live Upload / Error Feedback */}
      <AnimatePresence>
        {ingestingNote && (
          <motion.div
            className="rag-ingest-banner"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            <span className="rag-ingest-dot" />
            <span>{ingestingNote}</span>
          </motion.div>
        )}
        {uploadError && (
          <motion.div
            className="rag-error-banner"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>{uploadError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Document Manager & Dropzone */}
      <AnimatePresence initial={false}>
        {showDocsManager && (
          <motion.div
            className="rag-docs-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="rag-docs-drawer-head">
              <p>
                Drop <code>.pdf</code>, <code>.md</code>, or <code>.txt</code> files anywhere here to test them
                live. The engine only answers from checked documents—never from outside memory.
              </p>
              <div className="rag-docs-bulk">
                <button type="button" onClick={restoreRepoDocs} className="rag-mini-action">
                  Restore KB
                </button>
                <button type="button" onClick={clearAllDocs} className="rag-mini-action is-danger">
                  Clear all
                </button>
              </div>
            </div>

            <div className="rag-docs-list">
              {documents.map((doc) => {
                const chunks = chunkCountByDoc.get(doc.id) ?? 0;
                return (
                  <div key={doc.id} className={`rag-doc-row ${doc.enabled ? "" : "is-disabled"}`}>
                    <label className="rag-doc-toggle">
                      <input
                        type="checkbox"
                        checked={doc.enabled}
                        onChange={() => toggleDocEnabled(doc.id)}
                      />
                      <span className="rag-doc-name">{doc.name}</span>
                    </label>

                    <span className={`rag-doc-badge ${doc.sourceType === "upload" ? "is-upload" : ""}`}>
                      {doc.sourceType === "upload" ? "Uploaded" : "Knowledge Base"}
                    </span>

                    <span className="rag-doc-meta">
                      {doc.enabled ? `${chunks} chunks` : "disabled"} · {formatBytes(doc.sizeBytes)}
                    </span>

                    {doc.sourceType === "upload" && (
                      <div className="rag-doc-btns">
                        <button
                          type="button"
                          onClick={() => exportDocMarkdown(doc)}
                          title="Export extracted text as .md"
                          className="rag-doc-icon-btn"
                        >
                          <Download size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeUploadedDoc(doc.id)}
                          title="Remove document"
                          className="rag-doc-icon-btn is-danger"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Query Console Bar */}
      <div className="rag-console-top">
        <form className="rag-search-form" onSubmit={handleSubmit}>
          <Search size={17} className="rag-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question about Kanzedin's Knowledge Base or uploaded docs..."
            aria-label="Ask questions grounded in uploaded documents"
            className="rag-search-input"
          />
          <button
            type="button"
            onClick={() => setShowControls((s) => !s)}
            className={`rag-icon-btn ${showControls ? "is-active" : ""}`}
            title="Tune Top-K & similarity gate"
            aria-expanded={showControls}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Tune</span>
          </button>
          <button
            type="button"
            onClick={() => setRunNonce((n) => n + 1)}
            className="rag-icon-btn"
            title="Replay animated RAG trace"
            aria-label="Replay pipeline animation"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
          <button type="submit" className="rag-submit-btn">
            <span>Ask</span>
            <Search size={14} aria-hidden="true" />
          </button>
        </form>

        {/* Suggested Queries */}
        <div className="rag-preset-row" aria-label="Example questions">
          {SUGGESTED_QUESTIONS.map((preset) => {
            const isSelected = activeQuery === preset.query;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetClick(preset.query)}
                className={`rag-preset-chip ${isSelected ? "is-selected" : ""} ${
                  preset.isGuardrail ? "is-guardrail" : ""
                }`}
              >
                {preset.isGuardrail ? <AlertTriangle size={12} aria-hidden="true" /> : null}
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Collapsible Hyperparameter Controls */}
        <AnimatePresence initial={false}>
          {showControls && (
            <motion.div
              className="rag-controls-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
            >
              <div className="rag-control-group">
                <span className="rag-control-label">Top-K Chunks</span>
                <div className="rag-topk-pills">
                  {[2, 3, 4].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTopK(k)}
                      className={topK === k ? "is-active" : ""}
                    >
                      K={k}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rag-control-group rag-threshold-group">
                <label htmlFor="rag-gate-slider" className="rag-control-label">
                  Grounding Gate: <strong>{threshold.toFixed(2)}</strong>
                </label>
                <input
                  id="rag-gate-slider"
                  type="range"
                  min={0.14}
                  max={0.68}
                  step={0.02}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="rag-range-slider"
                />
                <span className="rag-control-hint">
                  If no document chunk passes this score, it answers “I don’t know.”
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live 3-Stage Animated Signal Pipeline Bar */}
      <div className="rag-pipeline-bar" aria-label="RAG execution stages">
        <div className={`rag-stage-node ${stage >= 1 ? "is-active" : ""}`}>
          <Cpu size={14} aria-hidden="true" />
          <div>
            <strong>01 · Embed Query</strong>
            <small>{result.queryTokens.length} tokens · {result.timings.embedMs}ms</small>
          </div>
        </div>

        <div className="rag-stage-wire" aria-hidden="true">
          <motion.span
            className="rag-stage-wire-fill"
            initial={false}
            animate={{ scaleX: stage >= 2 ? 1 : 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, ease: "easeOut" }}
          />
        </div>

        <div className={`rag-stage-node ${stage >= 2 ? "is-active" : ""}`}>
          <Database size={14} aria-hidden="true" />
          <div>
            <strong>02 · Vector Search</strong>
            <small>{index.chunks.length} doc chunks · {result.timings.retrieveMs}ms</small>
          </div>
        </div>

        <div className="rag-stage-wire" aria-hidden="true">
          <motion.span
            className={`rag-stage-wire-fill ${!effectiveGrounded && stage >= 3 && !isCallingApi ? "is-blocked" : ""}`}
            initial={false}
            animate={{ scaleX: stage >= 3 ? 1 : 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.32, ease: "easeOut" }}
          />
        </div>

        <div
          className={`rag-stage-node ${
            stage >= 3
              ? isCallingApi
                ? "is-active"
                : effectiveGrounded
                  ? "is-grounded"
                  : "is-blocked"
              : ""
          }`}
        >
          {isCallingApi ? (
            <Sparkles size={14} aria-hidden="true" />
          ) : effectiveGrounded ? (
            <CheckCircle2 size={14} aria-hidden="true" />
          ) : (
            <AlertTriangle size={14} aria-hidden="true" />
          )}
          <div>
            <strong>
              03 · {isCallingApi ? "Gemini Grounding" : effectiveGrounded ? "Document Answer" : "I Don't Know"}
            </strong>
            <small>
              {isCallingApi
                ? "synthesizing from passages"
                : effectiveGrounded
                  ? `${result.topChunks.length} cited passages`
                  : `below ${threshold.toFixed(2)} gate`}
            </small>
          </div>
        </div>
      </div>

      {/* Main X-Ray Split Grid */}
      <div className="rag-xray-grid">
        {/* LEFT: Embedding Sparkline + 2D Vector Space Map */}
        <div className="rag-xray-left">
          <div className="rag-panel-card rag-embed-card">
            <div className="rag-panel-head">
              <span className="rag-panel-label">
                <Terminal size={13} aria-hidden="true" /> Query Vector Projection
              </span>
              <span className="rag-panel-meta">dim: 24 · norm: 1.00</span>
            </div>

            <div className="rag-vector-bars" aria-hidden="true">
              {result.embeddingBars.map((val, idx) => (
                <motion.span
                  key={idx}
                  className="rag-vector-bar"
                  initial={false}
                  animate={{
                    scaleY: stage >= 1 ? val : 0.15,
                    opacity: stage >= 1 ? 0.35 + val * 0.65 : 0.2,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 22,
                    delay: shouldReduceMotion ? 0 : idx * 0.01,
                  }}
                />
              ))}
            </div>

            <div className="rag-token-strip">
              {result.queryTokens.length > 0 ? (
                result.queryTokens.slice(0, 8).map((tok) => (
                  <span key={tok} className="rag-token-pill">
                    {tok}
                  </span>
                ))
              ) : (
                <span className="rag-token-pill is-muted">no searchable tokens</span>
              )}
            </div>
          </div>

          <div className="rag-panel-card rag-map-card">
            <div className="rag-panel-head">
              <span className="rag-panel-label">2D Document Chunk Space</span>
              <span className="rag-panel-meta">{index.chunks.length} active nodes</span>
            </div>

            <div className="rag-svg-wrap">
              <svg
                viewBox="-6 2 112 96"
                className="rag-vector-svg"
                role="img"
                aria-label="2D vector map showing query proximity to active document chunks"
              >
                {[20, 40, 60, 80].map((v) => (
                  <g key={v}>
                    <line x1={v} y1="4" x2={v} y2="96" stroke="rgba(255,255,255,0.045)" strokeWidth="0.35" />
                    <line x1="4" y1={v} x2="96" y2={v} stroke="rgba(255,255,255,0.045)" strokeWidth="0.35" />
                  </g>
                ))}

                {/* Animated cosine vector beams */}
                {stage >= 2 &&
                  result.topChunks.map((item, idx) => {
                    const isFocused = hoveredChunkId === item.chunk.id;
                    return (
                      <motion.line
                        key={`beam-${item.chunk.id}-${runNonce}`}
                        x1={result.queryCoords[0]}
                        y1={result.queryCoords[1]}
                        x2={item.chunk.coords[0]}
                        y2={item.chunk.coords[1]}
                        stroke={isFocused ? "#fff4e6" : "#f0a35b"}
                        strokeWidth={isFocused ? 1.15 : 0.7}
                        strokeOpacity={isFocused ? 0.95 : 0.65}
                        strokeDasharray="1.8 1.2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.42,
                          delay: shouldReduceMotion ? 0 : idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    );
                  })}

                {/* Active Document Chunk Nodes */}
                {result.allScored.map((item) => {
                  const isTop = topChunkIds.has(item.chunk.id);
                  const isHovered = hoveredChunkId === item.chunk.id;
                  const rankIndex = result.topChunks.findIndex((t) => t.chunk.id === item.chunk.id);
                  return (
                    <g
                      key={item.chunk.id}
                      className="rag-node-group"
                      onMouseEnter={() => setHoveredChunkId(item.chunk.id)}
                      onMouseLeave={() => setHoveredChunkId(null)}
                      onClick={() =>
                        setExpandedChunkId((prev) => (prev === item.chunk.id ? null : item.chunk.id))
                      }
                    >
                      {isTop && stage >= 2 && (
                        <motion.circle
                          cx={item.chunk.coords[0]}
                          cy={item.chunk.coords[1]}
                          r={isHovered ? 4.4 : 3.4}
                          fill="rgba(240, 163, 91, 0.2)"
                          stroke="#f0a35b"
                          strokeWidth="0.45"
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.28 }}
                        />
                      )}
                      <circle
                        cx={item.chunk.coords[0]}
                        cy={item.chunk.coords[1]}
                        r={isTop && stage >= 2 ? 1.9 : isHovered ? 1.8 : 1.25}
                        fill={
                          isTop && stage >= 2
                            ? isHovered
                              ? "#ffffff"
                              : "#f0a35b"
                            : isHovered
                              ? "#c8ccd3"
                              : "rgba(200, 204, 211, 0.35)"
                        }
                      />
                      {isTop && stage >= 2 && (
                        <text
                          x={item.chunk.coords[0] > 70 ? item.chunk.coords[0] - 3.8 : item.chunk.coords[0] + 3.8}
                          y={item.chunk.coords[1] + 1.1}
                          textAnchor={item.chunk.coords[0] > 70 ? "end" : "start"}
                          className={`rag-node-tag ${isHovered ? "is-hovered" : ""}`}
                        >
                          [{rankIndex + 1}] {item.score.toFixed(2)}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Query Beacon */}
                <motion.g
                  initial={false}
                  animate={{
                    x: result.queryCoords[0],
                    y: result.queryCoords[1],
                  }}
                  transition={{ type: "spring", stiffness: 150, damping: 20 }}
                >
                  {!shouldReduceMotion && (
                    <motion.circle
                      cx={0}
                      cy={0}
                      r={5.2}
                      fill="none"
                      stroke={effectiveGrounded ? "#f0a35b" : "#f87171"}
                      strokeWidth="0.5"
                      animate={{ r: [2.4, 6.2], opacity: [0.85, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <circle
                    cx={0}
                    cy={0}
                    r={2.2}
                    fill={effectiveGrounded ? "#f4f5f7" : "#f87171"}
                    stroke={effectiveGrounded ? "#f0a35b" : "#fca5a5"}
                    strokeWidth="0.8"
                  />
                  <text x={0} y={-4} textAnchor="middle" className="rag-query-beacon-label">
                    {effectiveGrounded ? "QUERY" : "NO MATCH"}
                  </text>
                </motion.g>
              </svg>
            </div>

            <div className="rag-map-hud" aria-live="polite">
              {hoveredScoredChunk ? (
                <>
                  <span className="rag-map-hud-src">{hoveredScoredChunk.chunk.docName}</span>
                  <span className="rag-map-hud-title">{hoveredScoredChunk.chunk.section}</span>
                  <strong className={hoveredScoredChunk.passedGate ? "is-pass" : "is-low"}>
                    cos {hoveredScoredChunk.score.toFixed(2)}
                  </strong>
                </>
              ) : (
                <span className="rag-map-hud-hint">
                  Hover any chunk node to inspect document source · Click to read passage
                </span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Grounded Answer + Retrieved Passages */}
        <div className="rag-xray-right">
          <div
            className={`rag-panel-card rag-answer-card ${
              isWaitingResponse ? "" : effectiveGrounded ? "is-grounded" : "is-blocked"
            }`}
          >
            <div className="rag-panel-head">
              <span className="rag-panel-label">
                {isWaitingResponse ? (
                  <>
                    <Sparkles size={14} className="rag-docs-icon" aria-hidden="true" />
                    Synthesizing From Documents
                  </>
                ) : effectiveGrounded ? (
                  <>
                    <CheckCircle2 size={14} className="rag-ok-icon" aria-hidden="true" />
                    Document-Grounded Answer
                  </>
                ) : (
                  <>
                    <AlertTriangle size={14} className="rag-block-icon" aria-hidden="true" />
                    Not Found In Documents
                  </>
                )}
              </span>

              <span className="rag-provider-badge">
                {isWaitingResponse
                  ? isCallingApi
                    ? "synthesizing via Gemini..."
                    : "retrieving..."
                  : llmState
                    ? `${llmState.providerLabel}${llmState.latencyMs ? ` · ${llmState.latencyMs}ms` : ""}`
                    : `Local Gate · ${result.timings.totalMs}ms`}
              </span>
            </div>

            <div className="rag-answer-body" aria-live="polite">
              {isWaitingResponse ? (
                <div className="rag-skeleton-lines" aria-label="Searching documents">
                  <span style={{ width: "92%" }} />
                  <span style={{ width: "76%" }} />
                  <span style={{ width: "58%" }} />
                </div>
              ) : (
                <p className="rag-answer-text">
                  {visibleAnswer}
                  {isStreaming ? <span className="rag-cursor" aria-hidden="true" /> : null}
                </p>
              )}
            </div>

            {!isWaitingResponse && effectiveGrounded && result.citations.length > 0 && (
              <div className="rag-citations-row">
                <span className="rag-citations-prefix">Sources:</span>
                {result.citations.map((cit) => (
                  <button
                    key={cit.chunkId}
                    type="button"
                    className={`rag-citation-chip ${hoveredChunkId === cit.chunkId ? "is-hovered" : ""}`}
                    onMouseEnter={() => setHoveredChunkId(cit.chunkId)}
                    onMouseLeave={() => setHoveredChunkId(null)}
                    onClick={() =>
                      setExpandedChunkId((prev) => (prev === cit.chunkId ? null : cit.chunkId))
                    }
                    title={`Expand ${cit.docName} — ${cit.section}`}
                  >
                    <strong>[{cit.index}]</strong>
                    <span>{cit.docName} · {cit.section}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rag-panel-card rag-chunks-card">
            <div className="rag-panel-head">
              <span className="rag-panel-label">
                Retrieved Passages ({result.topChunks.length} / {topK})
              </span>
              <span className="rag-panel-meta">gate ≥ {threshold.toFixed(2)}</span>
            </div>

            <div className="rag-chunk-list">
              {(result.grounded ? result.topChunks : result.allScored.slice(0, 2)).map((item, idx) => {
                const isExpanded = expandedChunkId === item.chunk.id;
                const isHovered = hoveredChunkId === item.chunk.id;
                const passed = item.passedGate;
                return (
                  <motion.div
                    key={item.chunk.id}
                    layout={!shouldReduceMotion}
                    className={`rag-chunk-item ${isHovered ? "is-hovered" : ""} ${
                      passed ? "is-passed" : "is-rejected"
                    }`}
                    onMouseEnter={() => setHoveredChunkId(item.chunk.id)}
                    onMouseLeave={() => setHoveredChunkId(null)}
                  >
                    <button
                      type="button"
                      className="rag-chunk-header"
                      onClick={() => setExpandedChunkId(isExpanded ? null : item.chunk.id)}
                      aria-expanded={isExpanded}
                    >
                      <div className="rag-chunk-title-wrap">
                        <span className="rag-chunk-rank">{passed ? `[${idx + 1}]` : "×"}</span>
                        <div>
                          <strong>{item.chunk.section}</strong>
                          <small>{item.chunk.docName}</small>
                        </div>
                      </div>

                      <div className="rag-chunk-score-wrap">
                        <div className="rag-score-track" aria-hidden="true">
                          <motion.span
                            className="rag-score-fill"
                            initial={false}
                            animate={{ width: `${Math.round(item.score * 100)}%` }}
                            transition={{ duration: shouldReduceMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                        <span className="rag-score-num">{item.score.toFixed(2)}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          className="rag-chunk-passage"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <p>{highlightMatches(item.chunk.text, item.matchedTerms)}</p>
                          {item.matchedTerms.length > 0 && (
                            <div className="rag-chunk-passage-footer">
                              <div className="rag-matched-terms">
                                {item.matchedTerms.slice(0, 6).map((m) => (
                                  <span key={m}>{m}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}

              {index.chunks.length === 0 && (
                <div className="rag-empty-chunks">
                  No active documents. Upload a CV/document (.pdf, .md, .txt) above or click Manage → Restore KB.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
