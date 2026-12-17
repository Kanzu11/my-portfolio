import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Award, BriefcaseBusiness, Code2, FileText, GraduationCap, Users } from "lucide-react";
import Reveal from "../app/components/Reveal";
import SectionHeading from "../app/components/SectionHeading";
import { credentials, skills } from "../app/data/portfolio";
import { useResumeModal } from "../app/context/ResumeModalContext";

export default function About() {
  const shouldReduceMotion = useReducedMotion();
  const { openResume } = useResumeModal();

  return (
    <main className="site-main page-main about-main">
      <motion.section
        className="page-intro about-intro"
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="eyebrow">About</p>
        <h1>Engineering student. Full-stack &amp; mobile builder.</h1>
        <p>
          I’m Kanzedin Akmel. I study Electronics &amp; Communication Engineering at ASTU, work as a web developer at
          CSEC ASTU, and ship practical web apps, Flutter Android apps, Telegram Mini Apps, and RAG systems.
        </p>
      </motion.section>

      <section className="about-story section-block">
        <Reveal className="story-main">
          <p className="eyebrow">Background</p>
          <h2>How I got into software.</h2>
          <div className="story-copy">
            <p>
              I’m based in Adama, Ethiopia, studying at Adama Science and Technology University. Engineering trained
              me to respect constraints—power, latency, edge cases—and to test assumptions before shipping. That
              mindset shapes every product I build.
            </p>
            <p>
              My web engineering path kicked off during an intensive ASTUMSJ bootcamp where a five-person team built a
              full-stack library management platform from scratch. Since then I’ve completed a remote full-stack
              internship at Codveda Technologies, joined CSEC ASTU as a web developer, and shipped products spanning
              geospatial dispatch (CarGO), Ethiopian P2P crypto escrow (Fetan-P2P), explainable RAG hiring tools
              (TalentLens AI), e-commerce Telegram suites (PulseStore), and 100% offline Amharic payment voice apps
              (CBE Audio Notifier).
            </p>
            <p>
              I focus on owning the entire loop: clean TypeScript &amp; React/Next.js frontends, Flutter mobile UIs,
              Node.js/PostgreSQL/MongoDB backends, Telegram bots &amp; Mini Apps, and transparent AI retrieval pipelines.
            </p>
          </div>
        </Reveal>

        <Reveal className="about-manifesto" delay={0.1}>
          <div className="about-portrait-wrap">
            <img
              src="/profile.jpg"
              alt="Portrait of Kanzedin Akmel"
              className="about-portrait-img"
            />
            <div className="hero-profile-studio-blend" />
            <div className="about-portrait-badge">
              <span className="portrait-status-dot" />
              <span>Open to work</span>
            </div>
          </div>
          <dl className="about-facts">
            <div>
              <dt>Based in</dt>
              <dd>Adama, Ethiopia</dd>
            </div>
            <div>
              <dt>Studying</dt>
              <dd>ECE at ASTU, 2023 – 2028</dd>
            </div>
            <div>
              <dt>Currently</dt>
              <dd>Web Developer at CSEC ASTU</dd>
            </div>
            <div>
              <dt>English</dt>
              <dd>
                <a
                  href="https://cert.efset.org/9XcoLE"
                  target="_blank"
                  rel="noreferrer"
                  className="about-fact-link"
                  title="Official EF SET Certificate | Kanzedin Akmel"
                >
                  C1 (EF SET) <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={openResume}
            className="about-resume-cta"
          >
            <FileText size={15} aria-hidden="true" />
            View resume
          </button>
        </Reveal>
      </section>

      <section className="section-block timeline-section">
        <Reveal>
          <SectionHeading
            eyebrow="Experience"
            title={<>Work and <em>education.</em></>}
            description="Most recent first."
          />
        </Reveal>
        <div className="timeline">
          <Reveal className="timeline-item" delay={0.05}>
            <div className="timeline-icon"><Code2 size={20} aria-hidden="true" /></div>
            <div className="timeline-date">2026 — Present</div>
            <div className="timeline-content">
              <p className="timeline-type">Experience · Adama</p>
              <h3>Full-stack Web Developer — CSEC ASTU</h3>
              <p>
                Designing and shipping full-stack web platforms and AI developer tools for the ASTU Computer Science
                &amp; Engineering Club—including the CSE-DEV Knowledge AI RAG platform with Groq Llama 3.3, Voyage AI
                embeddings, Google OAuth 2.0, and role-based admin workflows.
              </p>
            </div>
          </Reveal>
          <Reveal className="timeline-item" delay={0.1}>
            <div className="timeline-icon"><BriefcaseBusiness size={20} aria-hidden="true" /></div>
            <div className="timeline-date">2026</div>
            <div className="timeline-content">
              <p className="timeline-type">Internship · Remote</p>
              <h3>Full-stack Web Development Intern — Codveda Technologies</h3>
              <p>
                Completed a remote full-stack internship building responsive React interfaces, RESTful Node.js/Express
                APIs, JWT authentication flows, and MongoDB/PostgreSQL data integrations in distributed team sprints.
              </p>
            </div>
          </Reveal>
          <Reveal className="timeline-item" delay={0.15}>
            <div className="timeline-icon"><Users size={20} aria-hidden="true" /></div>
            <div className="timeline-date">2025</div>
            <div className="timeline-content">
              <p className="timeline-type">Bootcamp · Adama</p>
              <h3>Full-stack Web Development Bootcamp — ASTUMSJ</h3>
              <p>
                Three-week intensive program. Collaborated with a five-person team to build and deploy a role-based
                library management system using React, Jotai, Node.js, Express, and MongoDB, cutting manual catalog
                handling by roughly 60%.
              </p>
            </div>
          </Reveal>
          <Reveal className="timeline-item" delay={0.2}>
            <div className="timeline-icon"><GraduationCap size={20} aria-hidden="true" /></div>
            <div className="timeline-date">2023 — 2028</div>
            <div className="timeline-content">
              <p className="timeline-type">Education</p>
              <h3>B.Sc. Electronics &amp; Communication Engineering</h3>
              <p>Adama Science and Technology University · Circuit design, signals &amp; systems, C++ · Expected June 2028</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-block skills-section">
        <Reveal>
          <SectionHeading
            eyebrow="Skills"
            title={<>What I <em>work with.</em></>}
          />
        </Reveal>
        <div className="skills-grid">
          {skills.map((skill, index) => (
            <Reveal className="skill-panel" key={skill.label} delay={index * 0.06}>
              <span className="skill-index">0{index + 1}</span>
              <h3>{skill.label}</h3>
              <ul>
                {skill.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-block credentials-section">
        <Reveal>
          <SectionHeading
            eyebrow="Credentials & Practice"
            title={<>Verified <em>proof.</em></>}
          />
        </Reveal>
        <div className="credentials-grid">
          {credentials.map((cred) => (
            <a
              key={cred.title}
              href={cred.url}
              target="_blank"
              rel="noreferrer"
              className="credential-card"
            >
              <span className="credential-icon"><Award size={18} aria-hidden="true" /></span>
              <div>
                <h3>{cred.title}</h3>
                <p>{cred.issuer}</p>
              </div>
              <ArrowUpRight size={17} aria-hidden="true" className="credential-arrow" />
            </a>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="closing-cta closing-cta-quiet">
          <div>
            <p className="eyebrow">Get in touch</p>
            <h2>Have a role or a project in mind? I’d like to hear about it.</h2>
          </div>
          <Link to="/contacts" className="button button-light">
            Contact me <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      </Reveal>
    </main>
  );
}
