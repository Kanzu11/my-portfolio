import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Clock3, Cpu, Github } from "lucide-react";
import { contactLinks } from "../data/portfolio";

function getAdamaTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "GMT+3";
  }
}

export default function HeroProfileCard() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [localTime, setLocalTime] = useState<string>(() => getAdamaTime());

  useEffect(() => {
    const interval = setInterval(() => {
      setLocalTime(getAdamaTime());
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 200, damping: 24 });
  const mouseYSpring = useSpring(y, { stiffness: 200, damping: 24 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["4deg", "-4deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-4deg", "4deg"]);
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["10%", "90%"]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["10%", "90%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="hero-profile-container">
      <motion.div
        ref={cardRef}
        className="hero-profile-3d-card"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
      >
        <motion.div
          className="hero-profile-glare"
          style={{
            background: useTransform(
              [glareX, glareY],
              ([gx, gy]) =>
                `radial-gradient(circle at ${gx} ${gy}, rgba(255, 255, 255, 0.14) 0%, rgba(240, 163, 91, 0.08) 42%, transparent 72%)`
            ),
          }}
        />

        <div className="hero-profile-halo" />

        <div className="hero-profile-inner">
          <div className="hero-profile-topbar">
            <div className="hero-profile-status">
              <Clock3 size={13} className="hero-clock-icon" aria-hidden="true" />
              <span className="hero-status-text">Adama · {localTime} EAT</span>
            </div>
            <a
              href={contactLinks.github}
              target="_blank"
              rel="noreferrer"
              className="hero-github-pill"
              aria-label="Kanzedin Akmel on GitHub"
            >
              <Github size={12} aria-hidden="true" />
              <span>@Kanzu11</span>
            </a>
          </div>

          <div className="hero-profile-image-wrap">
            <img
              src="/profile.jpg"
              alt="Kanzedin Akmel"
              className="hero-profile-img"
              loading="eager"
            />
            <div className="hero-profile-studio-blend" />
            <div className="hero-profile-vignette" />

            <div className="hero-profile-overlay-badge">
              <span className="badge-name">Web Developer @ CSEC ASTU</span>
              <span className="badge-title">TypeScript · Flutter · Telegram · RAG</span>
            </div>
          </div>

          <div className="hero-profile-details">
            <div className="hero-meta-row">
              <div className="hero-meta-item">
                <Cpu size={13} aria-hidden="true" />
                <span>B.Sc. ECE · ASTU ’28</span>
              </div>
              <div className="hero-meta-item">
                <span>EF SET C1 English</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
