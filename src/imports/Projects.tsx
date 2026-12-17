import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Github } from "lucide-react";
import ProjectCard from "../app/components/ProjectCard";
import Reveal from "../app/components/Reveal";
import SectionHeading from "../app/components/SectionHeading";
import { contactLinks, projectDomainFilters, projects, type ProjectDomain } from "../app/data/portfolio";

export default function Projects() {
  const shouldReduceMotion = useReducedMotion();
  const [activeDomain, setActiveDomain] = useState<"all" | ProjectDomain>("all");

  const filteredProjects = useMemo(() => {
    if (activeDomain === "all") return projects;
    return projects.filter((p) => p.domain === activeDomain);
  }, [activeDomain]);

  return (
    <main className="site-main page-main">
      <motion.section
        className="page-intro"
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="eyebrow">Work / Selected archive</p>
        <h1>Things I’ve built.</h1>
        <p>
          A curated selection of full-stack web platforms, Flutter mobile apps, Telegram Mini Apps &amp; bots, and
          explainable AI/RAG tools—with more builds, experiments, and private work ongoing. Click any card to inspect
          its architecture.
        </p>
      </motion.section>

      <section className="section-block page-projects-section">
        <Reveal>
          <SectionHeading
            eyebrow="Selected highlights"
            title={<>Featured <em>builds.</em></>}
            description="Filter by domain or click any build to read its system architecture, highlights, and source links."
          />
        </Reveal>

        <div className="project-filter-bar" role="tablist" aria-label="Filter projects by domain">
          {projectDomainFilters.map((filter) => {
            const isActive = activeDomain === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveDomain(filter.id)}
                className={`project-filter-pill ${isActive ? "is-active" : ""}`}
              >
                {isActive && (
                  <motion.span
                    className="project-filter-bg"
                    layoutId="project-filter-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="project-filter-label">{filter.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div layout={!shouldReduceMotion} className="project-grid project-grid-all">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              featured={activeDomain === "all" && index === 0}
            />
          ))}
        </motion.div>

        <Reveal className="more-on-github-bar">
          <div>
            <p className="eyebrow">Beyond this list</p>
            <p className="more-on-github-copy">
              This page highlights selected work—additional prototypes, competitive programming repos, and ongoing
              builds live on GitHub.
            </p>
          </div>
          <a
            href={contactLinks.github}
            target="_blank"
            rel="noreferrer"
            className="button button-quiet"
          >
            <Github size={16} aria-hidden="true" /> Browse GitHub <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </Reveal>
      </section>

      <Reveal className="working-style">
        <div className="working-style-lead">
          <p className="eyebrow">How I work</p>
          <h2>How I approach a new project.</h2>
        </div>
        <div className="working-style-list">
          <article>
            <span>01</span>
            <div>
              <h3>Design for real local constraints</h3>
              <p>
                Offline Android voice playback, landmark-based pickup pins, Amharic/English localization, and low-latency
                mobile UIs come from designing around how people actually use software on the ground.
              </p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h3>Keep architecture &amp; state predictable</h3>
              <p>
                Strict TypeScript schemas, atomic database transactions, role-based auth, and verifiable AI citations so
                systems stay debuggable when features grow.
              </p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h3>Ship, test, and iterate fast</h3>
              <p>
                Back core flows with Vitest/Supertest, deploy live early on Vercel/Render/Telegram, and refine based on
                real device testing.
              </p>
            </div>
          </article>
        </div>
      </Reveal>

      <Reveal>
        <section className="project-availability">
          <CheckCircle2 size={24} aria-hidden="true" />
          <div>
            <p className="eyebrow">Open to work</p>
            <h2>Looking for a full-stack, mobile, or AI engineer?</h2>
          </div>
          <Link to="/contacts" className="text-link">Get in touch <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
      </Reveal>
    </main>
  );
}
