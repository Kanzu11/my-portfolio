import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Github, Layers, Send, X } from "lucide-react";
import type { PortfolioProject } from "../data/portfolio";
import ProjectVisual from "./ProjectVisual";

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export default function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div className="project-modal-portal">
          <motion.div
            className="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.aside
            className="project-modal-sheet"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: "spring", damping: 28, stiffness: 310 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} technical breakdown`}
          >
            <div className="project-modal-header">
              <div>
                <p className="eyebrow">
                  {project.number} / {project.category} · {project.year}
                </p>
                <h2>{project.title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="resume-modal-close"
                aria-label="Close project details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="project-modal-body">
              <div className="project-modal-visual">
                <ProjectVisual project={project} />
              </div>

              <div className="project-modal-overview">
                <p className="project-modal-summary">{project.summary}</p>
                <p className="project-modal-outcome">{project.outcome}</p>
              </div>

              <div className="project-modal-section">
                <h3>
                  <Layers size={15} aria-hidden="true" /> System architecture
                </h3>
                <dl className="architecture-grid">
                  {project.architecture.map((row) => (
                    <div key={row.layer} className="architecture-row">
                      <dt>{row.layer}</dt>
                      <dd>{row.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="project-modal-section">
                <h3>
                  <CheckCircle2 size={15} aria-hidden="true" /> What was built
                </h3>
                <ul className="project-highlights-list">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="project-modal-section">
                <p className="eyebrow">Technology stack</p>
                <ul className="tag-list">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="project-modal-footer">
              <div className="project-modal-actions">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noreferrer"
                    className="button button-primary"
                  >
                    {project.live.includes("t.me") ? "Open in Telegram" : "Live deployment"}{" "}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                {project.bot && (
                  <a
                    href={project.bot}
                    target="_blank"
                    rel="noreferrer"
                    className="button button-quiet"
                  >
                    <Send size={15} aria-hidden="true" /> Telegram Bot
                  </a>
                )}
                {project.code && (
                  <a
                    href={project.code}
                    target="_blank"
                    rel="noreferrer"
                    className={project.live ? "button button-quiet" : "button button-primary"}
                  >
                    <Github size={16} aria-hidden="true" /> View source on GitHub
                  </a>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
