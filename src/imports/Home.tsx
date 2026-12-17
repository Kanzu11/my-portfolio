import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowRight, FileText, MapPin } from "lucide-react";
import ProjectCard from "../app/components/ProjectCard";
import Reveal from "../app/components/Reveal";
import SectionHeading from "../app/components/SectionHeading";
import HeroProfileCard from "../app/components/HeroProfileCard";
import RagWorkbench from "../app/components/RagWorkbench";
import { useResumeModal } from "../app/context/ResumeModalContext";
import { projects, skills } from "../app/data/portfolio";

const headline = ["I build web apps,", "mobile tools, and", "explainable AI."];

export default function Home() {
  const shouldReduceMotion = useReducedMotion();
  const { openResume } = useResumeModal();

  const featuredProjects = projects.filter((project) => project.featured);
  const liveCount = projects.filter((project) => project.live || project.bot).length;

  return (
    <main className="site-main home-main">
      <section className="hero-section">
        <div className="hero-copy">
          <motion.div
            className="availability-pill"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="status-dot" />
            Open to full-stack, mobile &amp; AI roles
          </motion.div>

          <h1 className="hero-title" aria-label="I build web apps, mobile tools, and explainable AI.">
            {headline.map((line, index) => (
              <span className="hero-title-line" key={line}>
                <motion.span
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 54, rotate: shouldReduceMotion ? 0 : 1.5 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.01 : 0.68,
                    delay: shouldReduceMotion ? 0 : 0.1 + index * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.52, delay: shouldReduceMotion ? 0 : 0.48 }}
          >
            I’m Kanzedin Akmel, an Electronics Engineering student at ASTU and full-stack developer at CSEC ASTU. I
            ship production web platforms, Flutter Android apps, Telegram Mini Apps, and grounded RAG systems built
            for real-world constraints.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.52, delay: shouldReduceMotion ? 0 : 0.58 }}
          >
            <Link to="/projects" className="button button-primary">
              See my work <ArrowDownRight size={18} aria-hidden="true" />
            </Link>
            <button type="button" onClick={openResume} className="button button-quiet">
              <FileText size={16} aria-hidden="true" /> View resume
            </button>
            <Link to="/contacts" className="button button-ghost">
              Get in touch
            </Link>
          </motion.div>

          <motion.div
            className="hero-location"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.45, delay: shouldReduceMotion ? 0 : 0.72 }}
          >
            <MapPin size={15} aria-hidden="true" />
            Adama, Ethiopia · GMT+3 · EU / MENA / Remote overlap
          </motion.div>
        </div>

        <motion.div
          className="hero-profile-wrap"
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: shouldReduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.72, delay: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroProfileCard />
        </motion.div>
      </section>

      <Reveal className="proof-strip proof-strip-hero">
        <div>
          <strong>{projects.length}</strong>
          <span>real builds across web, Flutter mobile, Telegram &amp; RAG</span>
        </div>
        <div>
          <strong>{liveCount}</strong>
          <span>live deployments on Vercel, Render &amp; Telegram</span>
        </div>
        <div>
          <strong>EN · አማ</strong>
          <span>bilingual &amp; offline-capable software engineered for local constraints</span>
        </div>
      </Reveal>

      <section className="section-block work-section">
        <Reveal>
          <SectionHeading
            eyebrow="01 / Selected work"
            title={<>Flagship <em>projects.</em></>}
            description="Geospatial dispatch PWAs, P2P fintech & Telegram Mini Apps, explainable RAG pipelines, and offline Flutter tools. Click any card to inspect its architecture."
            action={
              <Link className="text-link all-work-link" to="/projects">
                All {projects.length} projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <div className="project-grid project-grid-home">
          {featuredProjects.map((project, index) => (
            <ProjectCard project={project} featured={index === 0} key={project.id} />
          ))}
        </div>
      </section>

      <section id="ask-rag" className="section-block rag-home-section">
        <Reveal>
          <SectionHeading
            eyebrow="02 / Interactive RAG"
            title={<>Ask my <em>portfolio.</em></>}
            description="A live client-side retrieval workbench over 16 indexed chunks from my repositories and resume. Watch query vectorization, cosine retrieval in 2D space, and anti-hallucination gating happen in real time."
          />
        </Reveal>
        <Reveal delay={0.08}>
          <RagWorkbench />
        </Reveal>
      </section>

      <section className="section-block capability-section">
        <Reveal className="capability-copy">
          <p className="eyebrow">03 / Capabilities</p>
          <h2>Full-stack web, mobile, and grounded AI.</h2>
          <p className="section-description">
            Most of my work lives in TypeScript, React/Next.js, Flutter/Dart, Node.js, and Python. Studying
            Electronics &amp; Communication Engineering trained me to think in clean interfaces and failure modes—a
            habit that carries straight into escrow state machines, vector search, and offline mobile apps.
          </p>
          <Link className="text-link" to="/about">
            More about me <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>

        <Reveal className="capability-groups" delay={0.1}>
          {skills.map((skill, index) => (
            <article className="capability-group" key={skill.label}>
              <div className="capability-number">0{index + 1}</div>
              <h3>{skill.label}</h3>
              <p>{skill.items.join(" · ")}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <Reveal>
        <section className="closing-cta">
          <div>
            <p className="eyebrow">Hiring, or have a project?</p>
            <h2>Tell me what you’re building.</h2>
          </div>
          <Link to="/contacts" className="button button-light">
            Get in touch <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      </Reveal>
    </main>
  );
}
