import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageSquare, X } from "lucide-react";
import RagWorkbench from "../components/RagWorkbench";

interface RagModalContextType {
  isOpen: boolean;
  openRag: () => void;
  closeRag: () => void;
}

const RagModalContext = createContext<RagModalContextType | undefined>(undefined);

export function RagModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const openRag = () => {
    setIsOpen(true);
    setHintDismissed(true);
  };
  const closeRag = () => setIsOpen(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  return (
    <RagModalContext.Provider value={{ isOpen, openRag, closeRag }}>
      {children}

      <div className="rag-fab-root">
        <AnimatePresence>
          {isOpen && (
            <motion.section
              className="rag-popover"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10, scale: shouldReduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 8, scale: shouldReduceMotion ? 1 : 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-label="Ask about Kanzedin"
            >
              <div className="rag-popover-header">
                <div>
                  <h3>Ask about Kanzedin</h3>
                  <span>Grounded in his profile &amp; projects</span>
                </div>
                <button
                  type="button"
                  onClick={closeRag}
                  className="rag-popover-close"
                  aria-label="Close chat"
                >
                  <X size={16} />
                </button>
              </div>
              <RagWorkbench />
            </motion.section>
          )}
        </AnimatePresence>

        <div className="rag-fab-row">
          {!isOpen && !hintDismissed && (
            <div className="rag-fab-hint">
              <button
                type="button"
                className="rag-fab-hint-trigger"
                onClick={openRag}
              >
                Ask AI about Kanzedin
              </button>
              <button
                type="button"
                className="rag-fab-hint-dismiss"
                onClick={() => setHintDismissed(true)}
                aria-label="Dismiss suggestion"
              >
                <X size={12} />
              </button>
            </div>
          )}

          <button
            type="button"
            className={`rag-fab-button ${isOpen ? "is-open" : ""}`}
            onClick={() => {
              setIsOpen((prev) => !prev);
              setHintDismissed(true);
            }}
            aria-label={isOpen ? "Close AI assistant" : "Ask AI about Kanzedin"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={19} /> : <MessageSquare size={19} />}
          </button>
        </div>
      </div>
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
