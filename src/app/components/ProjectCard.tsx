import { ArrowUpRight, Github, Layers, Send } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { PortfolioProject } from "../data/portfolio";
import { useProjectModal } from "../context/ProjectModalContext";
import ProjectVisual from "./ProjectVisual";

type ProjectCardProps = {
  project: PortfolioProject;
  featured?: boolean;
};

export default function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { openProject } = useProjectModal();
  const visibleStack = project.stack.slice(0, 5);
  const extraCount = project.stack.length - visibleStack.length;

  return (
    <motion.article
      layout={!shouldReduceMotion}
      className={`project-card ${featured ? "is-featured" : ""}`}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: shouldReduceMotion ? 0.01 : 0.48, ease: [0.22, 1, 0.36, 1] }}
      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
    >
      <button
        type="button"
        className="project-visual-trigger"
        onClick={() => openProject(project)}
        aria-label={`Inspect architecture and details for ${project.title}`}
      >
        <ProjectVisual project={project} />
      </button>

      <div className="project-content">
        <div className="project-copy">
          <div className="project-meta-head">
            <p className="project-category">{project.category}</p>
            <span className="project-year">{project.year}</span>
          </div>
          <h3>
            <button
              type="button"
              className="project-title-btn"
              onClick={() => openProject(project)}
            >
              {project.title}
            </button>
          </h3>
          <p className="project-summary">{project.summary}</p>
          <p className="project-outcome">{project.outcome}</p>
        </div>

        <ul className="tag-list" aria-label={`${project.title} technology stack`}>
          {visibleStack.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
          {extraCount > 0 ? <li className="tag-more">+{extraCount}</li> : null}
        </ul>

        <div className="project-links">
          <button
            type="button"
            className="text-link project-detail-trigger"
            onClick={() => openProject(project)}
          >
            <Layers size={15} aria-hidden="true" /> Architecture
          </button>

          {project.live ? (
            <a href={project.live} target="_blank" rel="noreferrer" className="text-link">
              {project.live.includes("t.me") ? "Open Bot" : "Live"}{" "}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ) : null}

          {project.bot ? (
            <a href={project.bot} target="_blank" rel="noreferrer" className="text-link">
              <Send size={14} aria-hidden="true" /> Bot
            </a>
          ) : null}

          {project.code ? (
            <a href={project.code} target="_blank" rel="noreferrer" className="text-link">
              <Github size={15} aria-hidden="true" /> Code
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
