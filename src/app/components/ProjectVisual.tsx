import {
  AudioLines,
  BookOpen,
  Bot,
  CheckCheck,
  Database,
  Lock,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { PortfolioProject } from "../data/portfolio";

type ProjectVisualProps = {
  project: PortfolioProject;
};

export default function ProjectVisual({ project }: ProjectVisualProps) {
  const statusLabel = project.live
    ? project.live.includes("t.me")
      ? "Live Bot"
      : "Live"
    : project.bot
      ? "Live + Bot"
      : project.year;

  // 1. Real desktop/landscape screenshot in minimal window frame
  if (project.image && project.imageMode === "landscape") {
    return (
      <div className="project-visual is-screenshot" aria-hidden="true">
        <div className="project-visual-bar">
          <span className="visual-index">{project.number}</span>
          <span className="visual-status">
            {project.live ? <i className="visual-live-dot" /> : null}
            {statusLabel}
          </span>
        </div>
        <div className="visual-browser-frame">
          <div className="visual-browser-chrome">
            <span />
            <span />
            <span />
            <small>{project.live ? project.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : `github.com/Kanzu11/${project.code?.split("/").pop() ?? project.id}`}</small>
          </div>
          <img
            src={project.image}
            alt=""
            className="visual-screenshot-img"
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  // 2. Real mobile screenshot framed cleanly in a dark device bezel + specs
  if (project.image && project.imageMode === "mobile") {
    return (
      <div className="project-visual is-mobile-showcase" aria-hidden="true">
        <div className="project-visual-bar">
          <span className="visual-index">{project.number}</span>
          <span className="visual-status">{statusLabel}</span>
        </div>
        <div className="visual-mobile-stage">
          <div className="visual-phone-frame">
            <div className="visual-phone-notch" />
            <img
              src={project.image}
              alt=""
              className="visual-phone-img"
              loading="lazy"
            />
          </div>
          <div className="visual-mobile-specs">
            <span className="visual-spec-pill">Flutter · Dart</span>
            {project.metrics ? <p>{project.metrics}</p> : null}
          </div>
        </div>
      </div>
    );
  }

  // 3. Real brand logo + live workflow preview (Werabe Delivery Bot)
  if (project.previewType === "werabe" && project.image) {
    return (
      <div className="project-visual is-schematic" aria-hidden="true">
        <div className="project-visual-bar">
          <span className="visual-index">{project.number}</span>
          <span className="visual-status">
            <i className="visual-live-dot" /> Live 24/7 Bot
          </span>
        </div>
        <div className="visual-werabe-stage">
          <img src={project.image} alt="" className="visual-brand-logo" loading="lazy" />
          <div className="visual-werabe-flow">
            <div className="visual-mini-chip">
              <MapPin size={12} /> GPS Pin Captured
            </div>
            <div className="visual-mini-chip is-accent">
              <Bot size={12} /> Auto ETB Fare Quoted
            </div>
            <div className="visual-mini-meta">t.me/Worabewbot · Python</div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Bespoke dark architectural UI schematics (no generic AI art)
  return (
    <div className="project-visual is-schematic" aria-hidden="true">
      <div className="project-visual-bar">
        <span className="visual-index">{project.number}</span>
        <span className="visual-status">
          {project.live ? <i className="visual-live-dot" /> : null}
          {statusLabel}
        </span>
      </div>

      {project.previewType === "cargo" && (
        <div className="schematic-stage schematic-cargo">
          <svg className="schematic-map-svg" viewBox="0 0 360 140" fill="none">
            <path d="M18 112 C 74 96, 98 44, 168 58 S 258 92, 336 30" stroke="rgba(240,163,91,0.85)" strokeWidth="2" strokeDasharray="5 4" />
            <path d="M10 38 L350 38 M10 78 L350 78 M10 118 L350 118 M70 10 L70 132 M168 10 L168 132 M266 10 L266 132" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <circle cx="18" cy="112" r="5" fill="#f0a35b" />
            <circle cx="168" cy="58" r="7" fill="rgba(240,163,91,0.22)" stroke="#f0a35b" strokeWidth="1.5" />
            <circle cx="168" cy="58" r="2.5" fill="#f4f5f7" />
            <circle cx="336" cy="30" r="5" fill="#4ade80" />
          </svg>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">
              <Navigation size={12} /> /dispatch · 3D MapLibre
            </span>
            <span className="visual-mini-chip">Bajaj · Economy · Cargo</span>
            <span className="visual-mini-chip">EN / አማ</span>
          </div>
        </div>
      )}

      {project.previewType === "fetan" && (
        <div className="schematic-stage schematic-fetan">
          <div className="schematic-pipeline">
            <span className="pipe-node is-done"><ShieldCheck size={12} /> KYC</span>
            <span className="pipe-arrow" />
            <span className="pipe-node is-active"><Lock size={12} /> Escrow Lock</span>
            <span className="pipe-arrow" />
            <span className="pipe-node">ETB Paid</span>
            <span className="pipe-arrow" />
            <span className="pipe-node">Release</span>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">BEP-20 · TRC-20 · TON</span>
            <span className="visual-mini-chip">Telegram Mini App</span>
          </div>
        </div>
      )}

      {project.previewType === "cbe" && (
        <div className="schematic-stage schematic-cbe">
          <div className="cbe-alert-mock">
            <div className="cbe-alert-head">
              <span className="visual-live-dot" />
              <span>CBE Credit SMS · Offline</span>
              <strong>+1,450 ETB</strong>
            </div>
            <div className="cbe-voice-row">
              <AudioLines size={15} className="cbe-voice-icon" />
              <span>“አንድ ሺህ አራት መቶ ሃምሳ ብር ገብቷል”</span>
            </div>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">100% Offline Amharic Voice</span>
            <span className="visual-mini-chip">SQLite Cash Flow</span>
          </div>
        </div>
      )}

      {project.previewType === "cse-dev" && (
        <div className="schematic-stage schematic-rag">
          <div className="schematic-pipeline">
            <span className="pipe-node">PDF Chunks</span>
            <span className="pipe-arrow" />
            <span className="pipe-node is-active"><Database size={12} /> Voyage-2</span>
            <span className="pipe-arrow" />
            <span className="pipe-node is-done">Llama 3.3 70B</span>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">cse-dev.vercel.app</span>
            <span className="visual-mini-chip">OAuth 2.0 · RBAC</span>
          </div>
        </div>
      )}

      {project.previewType === "library" && (
        <div className="schematic-stage schematic-library">
          <div className="schematic-pipeline">
            <span className="pipe-node is-active"><BookOpen size={12} /> Superadmin</span>
            <span className="pipe-node">Admin</span>
            <span className="pipe-node">Student</span>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">~60% less manual handling</span>
            <span className="visual-mini-chip">JWT · Jotai · MongoDB</span>
          </div>
        </div>
      )}

      {project.previewType === "pulse-ws" && (
        <div className="schematic-stage schematic-ws">
          <div className="ws-bubble-stack">
            <div className="ws-bubble is-in">Room user:42 connected · typing…</div>
            <div className="ws-bubble is-out">
              Emit ACK received <CheckCheck size={13} />
            </div>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">Socket.IO Bidirectional</span>
            <span className="visual-mini-chip">Presence &amp; Receipts</span>
          </div>
        </div>
      )}

      {project.previewType === "briefly" && (
        <div className="schematic-stage schematic-briefly">
          <div className="schematic-pipeline">
            <span className="pipe-node is-active"><Sparkles size={12} /> Super Short</span>
            <span className="pipe-node">Short</span>
            <span className="pipe-node">Medium</span>
          </div>
          <div className="schematic-overlay-row">
            <span className="visual-mini-chip is-accent">Gemini 2.5 Flash</span>
            <span className="visual-mini-chip">Flask REST + Telegram Bot</span>
          </div>
        </div>
      )}
    </div>
  );
}
