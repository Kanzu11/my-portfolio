import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, ExternalLink, FileText, X, Check, LayoutList, File } from "lucide-react";
import { contactLinks, skills } from "../data/portfolio";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [viewMode, setViewMode] = useState<"pdf" | "summary">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "summary" : "pdf"
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
      if (window.innerWidth < 768) {
        setViewMode("summary");
      }
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleDownload = () => {
    setDownloaded(true);
    const link = document.createElement("a");
    link.href = "/Resume.pdf";
    link.download = "Kanzedin_Akmel_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="resume-modal-portal">
          <motion.div
            className="resume-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            className="resume-modal-dialog"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="Resume Preview"
          >
            <div className="resume-modal-header">
              <div className="resume-modal-fileinfo">
                <span className="resume-modal-icon">
                  <FileText size={18} />
                </span>
                <div>
                  <h3 className="resume-modal-title">Kanzedin_Akmel_Resume.pdf</h3>
                  <span className="resume-modal-subtitle">Full-stack · Mobile · AI</span>
                </div>
              </div>

              <div className="resume-modal-actions">
                <div className="resume-view-switch" role="tablist" aria-label="Resume view mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "pdf"}
                    onClick={() => setViewMode("pdf")}
                    className={viewMode === "pdf" ? "is-active" : ""}
                  >
                    <File size={13} /> PDF
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "summary"}
                    onClick={() => setViewMode("summary")}
                    className={viewMode === "summary" ? "is-active" : ""}
                  >
                    <LayoutList size={13} /> Summary
                  </button>
                </div>

                <a
                  href="/Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resume-action-btn secondary"
                  title="Open the PDF in a new tab"
                >
                  <ExternalLink size={15} />
                  <span>Open</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="resume-action-btn primary"
                  title="Download the PDF"
                >
                  {downloaded ? <Check size={15} /> : <Download size={15} />}
                  <span>{downloaded ? "Downloaded" : "Download"}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="resume-modal-close"
                  aria-label="Close resume preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="resume-modal-content">
              {viewMode === "pdf" ? (
                <object
                  data="/Resume.pdf#view=FitH"
                  type="application/pdf"
                  className="resume-pdf-frame"
                >
                  <iframe
                    src="/Resume.pdf#view=FitH"
                    className="resume-pdf-frame"
                    title="Kanzedin Akmel Resume"
                  >
                    <div className="resume-fallback-notice">
                      <p>Your browser can’t embed the PDF inline.</p>
                      <button
                        type="button"
                        onClick={() => setViewMode("summary")}
                        className="button button-quiet"
                      >
                        Switch to Summary view
                      </button>
                      <a
                        href="/Resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button button-primary"
                      >
                        Open PDF in new tab
                      </a>
                    </div>
                  </iframe>
                </object>
              ) : (
                <div className="resume-summary-view">
                  <div className="resume-summary-top">
                    <div>
                      <h4>Kanzedin Akmel</h4>
                      <p>Full-Stack, Flutter Mobile &amp; AI Developer · Adama, Ethiopia (GMT+3)</p>
                    </div>
                    <div className="resume-summary-meta">
                      <span>{contactLinks.email}</span>
                      <span>github.com/Kanzu11 · EF SET C1</span>
                    </div>
                  </div>

                  <div className="resume-summary-block">
                    <h5>Experience &amp; Education</h5>
                    <ul>
                      <li>
                        <strong>Full-stack Web Developer — CSEC ASTU</strong> (2026 — Present): Building full-stack
                        web platforms and RAG knowledge systems (CSE-DEV).
                      </li>
                      <li>
                        <strong>Full-stack Web Development Intern — Codveda Technologies</strong> (2026 · Remote):
                        Delivered React, Node.js/Express, JWT auth, and API integrations.
                      </li>
                      <li>
                        <strong>ASTUMSJ Full-stack Bootcamp</strong> (2025): Built 3-role Library Management System in
                        a 5-person team (~60% less manual handling).
                      </li>
                      <li>
                        <strong>B.Sc. Electronics &amp; Communication Engineering — ASTU</strong> (2023 — 2028).
                      </li>
                    </ul>
                  </div>

                  <div className="resume-summary-block">
                    <h5>Flagship Builds</h5>
                    <ul>
                      <li><strong>CarGO</strong> — Ethiopian ride-hailing &amp; 3D MapLibre dispatch PWA (Next.js 16, TS, Zustand).</li>
                      <li><strong>Fetan-P2P</strong> — Ethiopian P2P crypto escrow platform &amp; Telegram Mini App (Prisma, PostgreSQL, ethers, Telegraf).</li>
                      <li><strong>TalentLens AI</strong> — Explainable RAG resume screener with 768-d Atlas Vector Search &amp; verified CV line citations.</li>
                      <li><strong>PulseStore</strong> — Full-stack e-commerce storefront + Telegram Admin Mini App &amp; bot.</li>
                      <li><strong>CBE Audio Notifier</strong> — 100% offline Flutter Android app announcing CBE SMS payments in Amharic voice.</li>
                    </ul>
                  </div>

                  <div className="resume-summary-block">
                    <h5>Core Stack</h5>
                    <div className="resume-summary-skills">
                      {skills.map((group) => (
                        <div key={group.label}>
                          <strong>{group.label}:</strong> {group.items.join(", ")}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
