import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Eye, FileText, Menu, Terminal, X } from "lucide-react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { useResumeModal } from "../context/ResumeModalContext";
import { useRagModal } from "../context/RagModalContext";

const navigation = [
  { label: "Home", path: "/" },
  { label: "Work", path: "/projects" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contacts" },
];

export default function Header() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const { openResume } = useResumeModal();
  const { openRag } = useRagModal();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isCurrent = (path: string) => location.pathname === path;

  return (
    <>
      <header className="centered-floating-header" role="banner">
        <div className="liquid-glass-dock">
          {/* Brand Mark */}
          <Link
            to="/"
            className="dock-brand"
            aria-label="Kanzedin Akmel home"
          >
            <span className="dock-brand-name">Kanzedin Akmel</span>
          </Link>

          <span className="dock-separator desktop-only-separator" aria-hidden="true" />

          {/* Desktop Nav Links */}
          <nav className="dock-nav" aria-label="Primary navigation">
            {navigation.map((item) => {
              const active = isCurrent(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`dock-nav-item ${active ? "is-active" : ""}`}
                >
                  {active && (
                    <motion.span
                      className="dock-active-pill"
                      layoutId="dock-active-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="dock-nav-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <span className="dock-separator desktop-only-separator" aria-hidden="true" />

          {/* Live X-Ray RAG Trigger */}
          <button
            type="button"
            onClick={openRag}
            className="dock-rag-btn"
            title="Ask My Portfolio (Ctrl+K / ⌘K)"
          >
            <Terminal size={13} aria-hidden="true" />
            <span>Ask RAG</span>
            <kbd className="dock-kbd">⌘K</kbd>
          </button>

          {/* In-Browser Resume Button */}
          <button
            type="button"
            onClick={openResume}
            className="dock-resume-btn"
            title="View resume"
          >
            <Eye size={14} className="dock-resume-icon" aria-hidden="true" />
            <span>Resume</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="dock-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mobile-liquid-glass-menu"
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mobile-menu-links">
                {navigation.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`mobile-menu-link ${isCurrent(item.path) ? "is-active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className="mobile-menu-footer mobile-menu-footer-grid">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openRag();
                  }}
                  className="mobile-menu-rag-btn"
                >
                  <Terminal size={15} aria-hidden="true" />
                  <span>Ask RAG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openResume();
                  }}
                  className="mobile-menu-resume-btn"
                >
                  <FileText size={15} aria-hidden="true" />
                  <span>Resume</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Top reading scroll progress indicator */}
      <motion.div
        className="scroll-progress-line"
        style={{ scaleX: scrollYProgress }}
        aria-hidden="true"
      />
    </>
  );
}
