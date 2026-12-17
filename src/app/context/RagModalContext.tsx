import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Terminal, X } from "lucide-react";
import RagWorkbench from "../components/RagWorkbench";

interface RagModalContextType {
  isOpen: boolean;
  openRag: () => void;
  closeRag: () => void;
}

const RagModalContext = createContext<RagModalContextType | undefined>(undefined);

export function RagModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openRag = () => setIsOpen(true);
  const closeRag = () => setIsOpen(false);

  // Global Cmd+K / Ctrl+K shortcut to open X-Ray RAG anywhere on the site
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
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ type: "spring", damping: 28, stiffness: 310 }}
              role="dialog"
              aria-modal="true"
              aria-label="Ask My Portfolio — X-Ray RAG Inspector"
            >
              <div className="rag-modal-header">
                <div className="rag-modal-title-group">
                  <span className="resume-modal-icon">
                    <Terminal size={17} />
                  </span>
                  <div>
                    <h3>Ask My Portfolio · Live X-Ray RAG</h3>
                    <span>Real-time vector retrieval over 16 indexed portfolio chunks · Zero hallucination</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeRag}
                  className="resume-modal-close"
                  aria-label="Close RAG Inspector"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="rag-modal-scroll">
                <RagWorkbench compact onProjectOpened={closeRag} />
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
