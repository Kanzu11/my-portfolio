import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";
import { clusterMeta, knowledgeChunks, presetRagQueries } from "../rag/knowledgeBase";
import { runPortfolioRag, type RagResult } from "../rag/ragEngine";
import { useProjectModal } from "../context/ProjectModalContext";

interface RagWorkbenchProps {
  compact?: boolean;
  onProjectOpened?: () => void;
}

type PipelineStage = 0 | 1 | 2 | 3;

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

export default function RagWorkbench({ compact = false, onProjectOpened }: RagWorkbenchProps) {
  const shouldReduceMotion = useReducedMotion();
  const { openProject } = useProjectModal();

  const [inputValue, setInputValue] = useState(presetRagQueries[1].query);
  const [activeQuery, setActiveQuery] = useState(presetRagQueries[1].query);
  const [topK, setTopK] = useState(3);
  const [threshold, setThreshold] = useState(0.24);
  const [runNonce, setRunNonce] = useState(0);

  const [stage, setStage] = useState<PipelineStage>(3);
  const [streamedChars, setStreamedChars] = useState<number>(9999);
  const [hoveredChunkId, setHoveredChunkId] = useState<string | null>(null);
  const [expandedChunkId, setExpandedChunkId] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(false);

  const timersRef = useRef<number[]>([]);

  const result: RagResult = useMemo(
    () => runPortfolioRag(activeQuery, topK, threshold),
    [activeQuery, topK, threshold]
  );

  // Trigger animated 3-stage RAG trace whenever query or replay changes
  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (shouldReduceMotion) {
      setStage(3);
      setStreamedChars(result.answerText.length);
      return;
    }

    setStage(1);
    setStreamedChars(0);

    const t1 = window.setTimeout(() => setStage(2), 260);
    const t2 = window.setTimeout(() => setStage(3), 680);
    timersRef.current.push(t1, t2);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [activeQuery, runNonce, shouldReduceMotion, result.answerText.length]);

  // Smooth word-paced streaming once Stage 3 starts
  useEffect(() => {
    if (stage < 3) return;
    if (shouldReduceMotion) {
      setStreamedChars(result.answerText.length);
      return;
    }

    setStreamedChars(0);
    const total = result.answerText.length;
    const step = Math.max(4, Math.ceil(total / 34));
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
  }, [stage, result.answerText, shouldReduceMotion]);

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

  const handleReplay = () => {
    setRunNonce((n) => n + 1);
  };

  const handleOpenProject = (projectId: string) => {
    openProject(projectId);
    onProjectOpened?.();
  };

  const topChunkIds = useMemo(
    () => new Set(result.topChunks.map((c) => c.chunk.id)),
    [result.topChunks]
  );

  const hoveredScoredChunk = useMemo(
    () => (hoveredChunkId ? result.allScored.find((s) => s.chunk.id === hoveredChunkId) ?? null : null),
    [hoveredChunkId, result.allScored]
  );

  const visibleAnswer = result.answerText.slice(0, streamedChars);
  const isStreaming = stage === 3 && streamedChars < result.answerText.length;

  return (
    <div className={`rag-workbench ${compact ? "is-compact" : ""}`}>
      {/* Query Console Bar */}
      <div className="rag-console-top">
        <form className="rag-search-form" onSubmit={handleSubmit}>
          <Search size={17} className="rag-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about CarGO, Fetan-P2P, Flutter apps, RAG stack, or remote overlap..."
            aria-label="Ask Kanzedin's portfolio RAG engine"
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
            onClick={handleReplay}
            className="rag-icon-btn"
            title="Replay animated RAG trace"
            aria-label="Replay pipeline animation"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
          <button type="submit" className="rag-submit-btn">
            <span>Run RAG</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </form>

        {/* Preset Query Chips */}
        <div className="rag-preset-row" aria-label="Example questions">
          {presetRagQueries.map((preset) => {
            const isSelected = activeQuery === preset.query;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetClick(preset.query)}
                className={`rag-preset-chip ${isSelected ? "is-selected" : ""} ${
                  preset.isGuardrailTest ? "is-guardrail" : ""
                }`}
              >
                {preset.isGuardrailTest ? <AlertTriangle size={12} aria-hidden="true" /> : null}
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Collapsible Real RAG Hyperparameter Controls */}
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
                  Similarity Gate: <strong>{threshold.toFixed(2)}</strong>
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
                  Raise above top match to watch anti-hallucination gate block synthesis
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
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.32, ease: "easeOut" }}
          />
        </div>

        <div className={`rag-stage-node ${stage >= 2 ? "is-active" : ""}`}>
          <Database size={14} aria-hidden="true" />
          <div>
            <strong>02 · Cosine Search</strong>
            <small>{knowledgeChunks.length} chunks · top-{topK} · {result.timings.retrieveMs}ms</small>
          </div>
        </div>

        <div className="rag-stage-wire" aria-hidden="true">
          <motion.span
            className={`rag-stage-wire-fill ${!result.grounded && stage >= 3 ? "is-blocked" : ""}`}
            initial={false}
            animate={{ scaleX: stage >= 3 ? 1 : 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.34, ease: "easeOut" }}
          />
        </div>

        <div
          className={`rag-stage-node ${
            stage >= 3 ? (result.grounded ? "is-grounded" : "is-blocked") : ""
          }`}
        >
          {result.grounded ? (
            <CheckCircle2 size={14} aria-hidden="true" />
          ) : (
            <AlertTriangle size={14} aria-hidden="true" />
          )}
          <div>
            <strong>03 · {result.grounded ? "Grounded Answer" : "Gate Blocked"}</strong>
            <small>
              {result.grounded
                ? `${result.topChunks.length} verified sources`
                : `max < ${threshold.toFixed(2)} gate`}
            </small>
          </div>
        </div>
      </div>

      {/* Main X-Ray Split Grid */}
      <div className="rag-xray-grid">
        {/* LEFT: Embedding Sparkline + 2D Vector Space Map */}
        <div className="rag-xray-left">
          {/* Animated Embedding Vector Fingerprint */}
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
                    delay: shouldReduceMotion ? 0 : idx * 0.012,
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
                <span className="rag-token-pill is-muted">no domain tokens</span>
              )}
            </div>
          </div>

          {/* Interactive 2D Semantic Vector Space Plot */}
          <div className="rag-panel-card rag-map-card">
            <div className="rag-panel-head">
              <span className="rag-panel-label">2D Semantic Chunk Space</span>
              <span className="rag-panel-meta">hover or click nodes</span>
            </div>

            <div className="rag-svg-wrap">
              <svg
                viewBox="-6 2 112 96"
                className="rag-vector-svg"
                role="img"
                aria-label="2D vector map showing query proximity to indexed portfolio chunks"
              >
                {/* Background coordinate grid */}
                {[20, 40, 60, 80].map((v) => (
                  <g key={v}>
                    <line x1={v} y1="4" x2={v} y2="96" stroke="rgba(255,255,255,0.045)" strokeWidth="0.35" />
                    <line x1="4" y1={v} x2="96" y2={v} stroke="rgba(255,255,255,0.045)" strokeWidth="0.35" />
                  </g>
                ))}

                {/* Domain cluster labels */}
                {Object.entries(clusterMeta).map(([key, meta]) => (
                  <text
                    key={key}
                    x={meta.center[0]}
                    y={meta.center[1] - 11}
                    textAnchor="middle"
                    className="rag-cluster-label"
                  >
                    {meta.label}
                  </text>
                ))}

                {/* Animated cosine vector beams from Query Beacon to Top-K matches */}
                {stage >= 2 &&
                  result.topChunks.map((item, idx) => {
                    const isFocused = hoveredChunkId === item.chunk.id;
                    return (
                      <g key={`beam-${item.chunk.id}-${runNonce}`}>
                        <motion.line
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
                            duration: shouldReduceMotion ? 0.01 : 0.45,
                            delay: shouldReduceMotion ? 0 : idx * 0.09,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      </g>
                    );
                  })}

                {/* All 16 indexed knowledge chunk nodes */}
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
                          transition={{ duration: 0.3 }}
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

                {/* Live Query Beacon */}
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
                      stroke={result.grounded ? "#f0a35b" : "#f87171"}
                      strokeWidth="0.5"
                      animate={{ r: [2.4, 6.2], opacity: [0.85, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <circle
                    cx={0}
                    cy={0}
                    r={2.2}
                    fill={result.grounded ? "#f4f5f7" : "#f87171"}
                    stroke={result.grounded ? "#f0a35b" : "#fca5a5"}
                    strokeWidth="0.8"
                  />
                  <text x={0} y={-4} textAnchor="middle" className="rag-query-beacon-label">
                    {result.grounded ? "QUERY" : "NO MATCH"}
                  </text>
                </motion.g>
              </svg>
            </div>

            <div className="rag-map-hud" aria-live="polite">
              {hoveredScoredChunk ? (
                <>
                  <span className="rag-map-hud-src">{hoveredScoredChunk.chunk.source}</span>
                  <span className="rag-map-hud-title">{hoveredScoredChunk.chunk.title}</span>
                  <strong className={hoveredScoredChunk.passedGate ? "is-pass" : "is-low"}>
                    cos {hoveredScoredChunk.score.toFixed(2)}
                  </strong>
                </>
              ) : (
                <span className="rag-map-hud-hint">
                  Hover any of the {knowledgeChunks.length} nodes to inspect cosine score · Click to expand passage
                </span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Grounded Synthesis + Expandable Top-K Retrieved Chunks */}
        <div className="rag-xray-right">
          {/* Grounded Answer Output Card */}
          <div className={`rag-panel-card rag-answer-card ${result.grounded ? "is-grounded" : "is-blocked"}`}>
            <div className="rag-panel-head">
              <span className="rag-panel-label">
                {result.grounded ? (
                  <>
                    <CheckCircle2 size={14} className="rag-ok-icon" aria-hidden="true" />
                    Grounded Synthesis
                  </>
                ) : (
                  <>
                    <AlertTriangle size={14} className="rag-block-icon" aria-hidden="true" />
                    Anti-Hallucination Gate Triggered
                  </>
                )}
              </span>
              <span className="rag-panel-meta">
                {stage < 3 ? "retrieving..." : `${result.timings.totalMs}ms local`}
              </span>
            </div>

            <div className="rag-answer-body" aria-live="polite">
              {stage < 3 ? (
                <div className="rag-skeleton-lines" aria-label="Retrieving verified chunks">
                  <span style={{ width: "92%" }} />
                  <span style={{ width: "78%" }} />
                  <span style={{ width: "61%" }} />
                </div>
              ) : (
                <p className="rag-answer-text">
                  {visibleAnswer}
                  {isStreaming ? <span className="rag-cursor" aria-hidden="true" /> : null}
                </p>
              )}
            </div>

            {/* Interactive Citations Row */}
            {stage >= 3 && result.citations.length > 0 && (
              <div className="rag-citations-row">
                <span className="rag-citations-prefix">Sources:</span>
                {result.citations.map((cit) => (
                  <button
                    key={cit.chunkId}
                    type="button"
                    className={`rag-citation-chip ${hoveredChunkId === cit.chunkId ? "is-hovered" : ""}`}
                    onMouseEnter={() => setHoveredChunkId(cit.chunkId)}
                    onMouseLeave={() => setHoveredChunkId(null)}
                    onClick={() => {
                      if (cit.projectId) {
                        handleOpenProject(cit.projectId);
                      } else {
                        setExpandedChunkId((prev) => (prev === cit.chunkId ? null : cit.chunkId));
                      }
                    }}
                    title={cit.projectId ? `Inspect ${cit.title} architecture` : `Expand ${cit.source}`}
                  >
                    <strong>[{cit.index}]</strong>
                    <span>{cit.source}</span>
                    {cit.projectId ? <Layers size={11} aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ranked Retrieved Chunks List */}
          <div className="rag-panel-card rag-chunks-card">
            <div className="rag-panel-head">
              <span className="rag-panel-label">
                Retrieved Context ({result.topChunks.length} / {topK})
              </span>
              <span className="rag-panel-meta">gate ≥ {threshold.toFixed(2)}</span>
            </div>

            <div className="rag-chunk-list">
              {(result.grounded ? result.topChunks : result.allScored.slice(0, 2)).map((item, idx) => {
                const isExpanded = expandedChunkId === item.chunk.id;
                const isHovered = hoveredChunkId === item.chunk.id;
                const passed = item.score >= threshold;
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
                          <strong>{item.chunk.title}</strong>
                          <small>{item.chunk.source}</small>
                        </div>
                      </div>

                      <div className="rag-chunk-score-wrap">
                        <div className="rag-score-track" aria-hidden="true">
                          <motion.span
                            className="rag-score-fill"
                            initial={false}
                            animate={{ width: `${Math.round(item.score * 100)}%` }}
                            transition={{ duration: shouldReduceMotion ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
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
                          <div className="rag-chunk-passage-footer">
                            <div className="rag-matched-terms">
                              {item.matchedTerms.slice(0, 5).map((m) => (
                                <span key={m}>{m}</span>
                              ))}
                            </div>
                            {item.chunk.projectId && (
                              <button
                                type="button"
                                className="rag-inspect-project-btn"
                                onClick={() => handleOpenProject(item.chunk.projectId!)}
                              >
                                <Layers size={12} aria-hidden="true" /> Inspect project
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
