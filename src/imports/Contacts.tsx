import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import Reveal from "../app/components/Reveal";
import { contactLinks } from "../app/data/portfolio";

function getEthiopiaStatus() {
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
    const hour = Number(time.split(":")[0]);
    const isWorkingHours = hour >= 8 && hour < 22;
    return {
      time,
      note: isWorkingHours ? "Awake · Usually replies within a few hours" : "Late night in Adama · Replies next morning",
    };
  } catch {
    return { time: "GMT+3", note: "East Africa Time (EAT)" };
  }
}

export default function Contacts() {
  const shouldReduceMotion = useReducedMotion();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [clock, setClock] = useState(() => getEthiopiaStatus());
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [composerFeedback, setComposerFeedback] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setClock(getEthiopiaStatus()), 30_000);
    return () => clearInterval(id);
  }, []);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      // Fallback if clipboard API is restricted
      window.location.href = key === "email" ? `mailto:${value}` : `tel:${value}`;
    }
  };

  const buildFormattedNote = () => {
    const cleanSubject = subject.trim() || "Project / Role Inquiry";
    const cleanName = name.trim() || "Someone from your portfolio";
    const cleanBody = message.trim() || "Hi Kanzedin, I'd like to connect regarding a role or project.";
    return {
      subject: cleanSubject,
      body: `${cleanBody}\n\n— ${cleanName}`,
    };
  };

  const handleOpenMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = buildFormattedNote();
    const url = `mailto:${contactLinks.email}?subject=${encodeURIComponent(formatted.subject)}&body=${encodeURIComponent(formatted.body)}`;
    window.location.href = url;
    setComposerFeedback("Opened in your email client.");
    setTimeout(() => setComposerFeedback(null), 3500);
  };

  const handleCopyDraft = async () => {
    const formatted = buildFormattedNote();
    const text = `To: ${contactLinks.email}\nSubject: ${formatted.subject}\n\n${formatted.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setComposerFeedback("Draft + email copied to clipboard.");
      setTimeout(() => setComposerFeedback(null), 3500);
    } catch {
      setComposerFeedback("Copy failed — use the email link above.");
    }
  };

  return (
    <main className="site-main page-main contact-main">
      <motion.section
        className="page-intro contact-intro"
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="eyebrow">Contact</p>
        <h1>Let’s talk.</h1>
        <p>
          Open to full-stack, Flutter mobile, Telegram Mini App, and AI/RAG engineering roles or contract projects.
          Copy my email in one click or send a quick note below.
        </p>
      </motion.section>

      <section className="contact-layout">
        <Reveal className="contact-links-panel">
          <p className="eyebrow">Direct channels</p>
          <div className="contact-link-list">
            <div className="contact-link-row">
              <a href={`mailto:${contactLinks.email}`} className="contact-link-card">
                <span className="contact-link-icon"><Mail size={20} aria-hidden="true" /></span>
                <span><strong>Email</strong><small>{contactLinks.email}</small></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <button
                type="button"
                className={`copy-inline-btn ${copiedField === "email" ? "is-copied" : ""}`}
                onClick={() => copyText("email", contactLinks.email)}
                aria-label="Copy email address"
              >
                {copiedField === "email" ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="contact-link-row">
              <a href={`tel:${contactLinks.phone}`} className="contact-link-card">
                <span className="contact-link-icon"><Phone size={20} aria-hidden="true" /></span>
                <span><strong>Phone</strong><small>{contactLinks.phone}</small></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <button
                type="button"
                className={`copy-inline-btn ${copiedField === "phone" ? "is-copied" : ""}`}
                onClick={() => copyText("phone", contactLinks.phone)}
                aria-label="Copy phone number"
              >
                {copiedField === "phone" ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedField === "phone" ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <a href={contactLinks.github} target="_blank" rel="noreferrer" className="contact-link-card">
              <span className="contact-link-icon"><Github size={20} aria-hidden="true" /></span>
              <span><strong>GitHub</strong><small>github.com/Kanzu11</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>

            <a href={contactLinks.linkedin} target="_blank" rel="noreferrer" className="contact-link-card">
              <span className="contact-link-icon"><Linkedin size={20} aria-hidden="true" /></span>
              <span><strong>LinkedIn</strong><small>in/kanzedin-akmel</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>

            <a href={contactLinks.telegram} target="_blank" rel="noreferrer" className="contact-link-card">
              <span className="contact-link-icon"><Send size={19} aria-hidden="true" /></span>
              <span><strong>Telegram Live Bot</strong><small>t.me/Worabewbot</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </Reveal>

        <Reveal className="availability-card" delay={0.1}>
          <div className="availability-card-grid" />
          <div className="availability-card-top">
            <span className="availability-live"><i /> Open to work</span>
            <span className="availability-clock">
              <Clock3 size={14} aria-hidden="true" /> {clock.time} EAT
            </span>
          </div>
          <div className="availability-card-copy">
            <p className="eyebrow">Availability</p>
            <h2>Open to new opportunities.</h2>
            <p>
              Based in Adama, Ethiopia (GMT+3) and working remotely with clean daily overlap across Europe, the Middle
              East, and East Africa.
            </p>
            <p className="availability-status-note">{clock.note}</p>
          </div>
          <div className="availability-card-bottom">
            <span><MapPin size={12} aria-hidden="true" /> Adama · GMT+3</span>
            <span>Remote &amp; Contract</span>
          </div>
        </Reveal>
      </section>

      <Reveal className="contact-composer-wrap">
        <form className="contact-composer" onSubmit={handleOpenMailto}>
          <div className="composer-header">
            <p className="eyebrow">Quick message</p>
            <h2>Draft a note directly.</h2>
            <p>
              Opens prefilled in your mail app, or copy the formatted message + address in one click if you prefer
              webmail.
            </p>
          </div>

          <div className="composer-grid">
            <label className="composer-field">
              <span>Your name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex from Acme"
              />
            </label>
            <label className="composer-field">
              <span>Topic</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Full-stack role / Flutter app / RAG project"
              />
            </label>
          </div>

          <label className="composer-field">
            <span>Message</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me a bit about the team, timeline, or problem you're solving..."
            />
          </label>

          <div className="composer-actions">
            <button type="submit" className="button button-primary">
              Open in email app <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" onClick={handleCopyDraft} className="button button-quiet">
              <Copy size={15} aria-hidden="true" /> Copy draft &amp; email
            </button>
            {composerFeedback ? <span className="composer-feedback">{composerFeedback}</span> : null}
          </div>
        </form>
      </Reveal>
    </main>
  );
}
