import { useState } from "react";
import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router";
import { contactLinks } from "../data/portfolio";
import { useResumeModal } from "../context/ResumeModalContext";

export default function Footer() {
  const { openResume } = useResumeModal();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactLinks.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${contactLinks.email}`;
    }
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-intro">
          <Link to="/" className="brand">
            <span>Kanzedin Akmel</span>
          </Link>
          <p>
            Full-stack, Flutter mobile &amp; AI developer studying Electronics Engineering at ASTU in Adama, Ethiopia.
          </p>
          <div className="footer-email-row">
            <a href={`mailto:${contactLinks.email}`} className="footer-email">
              {contactLinks.email} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="footer-copy-btn"
              title="Copy email address"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        <div className="footer-nav-columns">
          <div className="footer-links">
            <p className="footer-label">Pages</p>
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/about">About</Link>
            <Link to="/contacts">Contact</Link>
          </div>

          <div className="footer-links">
            <p className="footer-label">Links</p>
            <a href={contactLinks.github} target="_blank" rel="noreferrer">
              <Github size={16} aria-hidden="true" /> GitHub
            </a>
            <a href={contactLinks.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={16} aria-hidden="true" /> LinkedIn
            </a>
            <a href={`mailto:${contactLinks.email}`}>
              <Mail size={16} aria-hidden="true" /> Email
            </a>
            <button
              type="button"
              onClick={openResume}
              className="footer-resume-link"
            >
              <FileText size={16} aria-hidden="true" /> Resume
            </button>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Kanzedin Akmel</span>
        <span>Adama, Ethiopia · GMT+3</span>
      </div>
    </footer>
  );
}
