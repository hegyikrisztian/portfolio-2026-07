"use client";
import { useReveal } from "@/hooks";
import styles from "./Projects.module.css";

interface ProjectLink {
  label: string;
  href: string;
}

interface Project {
  number: string;
  title: string;
  company: string;
  tags: string[];
  description: string;
  links?: ProjectLink[];
  nda?: boolean;
}

const projects: Project[] = [
  {
    number: "01",
    title: "Internal Document Management Web Application",
    company: "Robert Bosch Elektronika Kft.",
    tags: ["React", "JavaScript", "Material UI", "Python", "Flask", "MongoDB"],
    description:
      "Starting as the sole frontend developer, I later took full responsibility for the entire system. The application supports over 500 colleagues daily, replacing dated legacy workflows. Complex multi-system integrations required tracking and solving issues across a number of interconnected applications.",
    nda: true,
  },
  {
    number: "02",
    title: "Internal Change Management Web Application",
    company: "Robert Bosch Elektronika Kft.",
    tags: ["React", "TypeScript", "Vite", "Zustand", "Zod", "TanStack Query", "TanStack Table", "Material UI", "Python", "Flask", "MongoDB"],
    description:
      "Primarily frontend-focused, currently in roll-out at one area and supporting 5–10 engineers daily. The standout technical challenge was dynamically rendering an undefined JSON structure in a checkbox-based interface — I designed and implemented functionality to save, edit, and efficiently manage this structure while keeping the system flexible at scale.",
    nda: true,
  },
  {
    number: "03",
    title: "Small Web-Based Game",
    company: "Hobby project",
    tags: ["JavaScript", "Three.js", "GSAP", "Cannon.js", "HTML", "CSS"],
    description:
      "A winter-themed browser game where the player collects and delivers presents before the timer runs out. Built in native JavaScript with Three.js, the project involved setting up player physics, modelling a custom map, and designing the game loop from scratch.",
    links: [
      { label: "Live app", href: "https://santa-minigame.vercel.app" },
      { label: "GitHub", href: "https://github.com/hegyikrisztian/threejs-journey-challange-christmas" },
    ],
  },
];

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { ref, visible } = useReveal<HTMLElement>();
  return (
    <article
      ref={ref}
      className={`${styles.card} reveal ${visible ? "visible" : ""}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className={styles.cardMeta}>
        <span className={styles.number}>{project.number}</span>
        {project.nda && <span className={styles.ndaBadge}>NDA</span>}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardHeader}>
          <div>
            <h3>{project.title}</h3>
            {project.company && (
              <span className={styles.company}>{project.company}</span>
            )}
          </div>
          {!project.nda && project.links && (
            <div className={styles.linkGroup}>
              {project.links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={styles.arrow} aria-label={l.label}>
                  <span className={styles.linkLabel}>{l.label}</span> →
                </a>
              ))}
            </div>
          )}
        </div>

        {project.description && (
          <p className={styles.desc}>{project.description}</p>
        )}

        {project.tags.length > 0 && (
          <div className={styles.tags}>
            {project.tags.map((t) => <span key={t}>{t}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  const { ref, visible } = useReveal<HTMLDivElement>();

  return (
    <section id="projects" className={styles.projects}>
      <div className={styles.container}>
        <div
          ref={ref}
          className={`${styles.header} reveal ${visible ? "visible" : ""}`}
        >
          <span className="sectionLabel">Selected Work</span>
        </div>
        <div className={styles.grid}>
          {projects.map((p, i) => (
            <ProjectCard key={p.number} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
