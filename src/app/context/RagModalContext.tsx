import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, Terminal, X } from "lucide-react";
import RagWorkbench from "../components/RagWorkbench";

interface RagModalContextType {
  isOpen: boolean;
  openRag: () => void;
  closeRag: () => void;
}

const RagModalContext = createContext<RagModalContextType | undefined>(undefined);

export function RagModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const openRag = () => setIsOpen(true);
  const closeRag = () => setIsOpen(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <RagModalContext.Provider value={{ isOpen, openRag, closeRag }}>
      {children}

      {/* Small Floating Circular RAG Trigger at Bottom-Right */}
      <div className="rag-fab-wrap">
        {!isOpen && <span className="rag-fab-tooltip">Ask CV &amp; Docs</span>}
        <motion.button
          type="button"
          className={`rag-fab-button ${isOpen ? "is-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          aria-label={isOpen ? "Close document RAG assistant" : "Open document & CV RAG assistant"}
          aria-expanded={isOpen}
          title="Ask CV & Uploaded Docs (Ctrl+K)"
        >
          {!isOpen && <span className="rag-fab-dot" aria-hidden="true" />}
          {isOpen ? <X size={20} /> : <Sparkles size={20} />}
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="rag-modal-portal">
            <motion.div
              className="project-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={closeRag}
            />
            <motion.div
              className="rag-modal-dialog"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ type: "spring", damping: 28, stiffness: 310 }}
              role="dialog"
              aria-modal="true"
              aria-label="Document & CV X-Ray RAG"
            >
              <div className="rag-modal-header">
                <div className="rag-modal-title-group">
                  <span className="resume-modal-icon">
                    <Terminal size={17} />
                  </span>
                  <div>
                    <h3>Document &amp; CV RAG · Strict Grounding</h3>
                    <span>Answers only from your CV or uploaded files — says “I don’t know” otherwise</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeRag}
                  className="resume-modal-close"
                  aria-label="Close RAG modal"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="rag-modal-scroll">
                <RagWorkbench />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </RagModalContext.Provider>
  );
}

export function useRagModal() {
  const ctx = useContext(RagModalContext);
  if (!ctx) {
    throw new Error("useRagModal must be used within a RagModalProvider");
  }
  return ctx;
}
