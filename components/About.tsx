"use client";
import { useReveal } from "@/hooks";
import styles from "./About.module.css";

const skillGroups = [
  {
    label: "Proficient",
    skills: ["TypeScript", "React", "Git", "JavaScript (ES6+)", "TanStack Query", "Zustand", "Zod", "Vite", "Material UI", "HTML5", "CSS3"],
  },
  {
    label: "Working knowledge",
    skills: ["Python", "Flask", "MongoDB", "Azure", "JWT", "SQL"],
  },
  {
    label: "Familiar with",
    skills: ["CI/CD", "Docker", "Rancher", "Jenkins"],
  },
  {
    label: "Own projects",
    skills: ["Next.js", "Three.js", "GSAP", "WebSocket"],
  },
  {
    label: "Tools & methods",
    skills: ["Agile / Scrum", "Jira", "BitBucket", "REST API"],
  },
];

export default function About() {
  const { ref, visible } = useReveal<HTMLDivElement>();

  return (
    <section id="about" className={styles.about}>
      <div className={styles.container}>
        <div
          ref={ref}
          className={`${styles.grid} reveal ${visible ? "visible" : ""}`}
        >
          <div className={styles.imageWrap}>
            <div className={styles.imagePlaceholder}>
              <span>HK</span>
            </div>
          </div>

          <div className={styles.text}>
            <span className="sectionLabel">About Me</span>
            <p>
              Frontend focused web developer with 3.5 years of experience in React
              based product development in an enterprise environment. I have taken
              technical responsibility for multiple frontend applications,
              implementing complex features from planning to supporting release
              workflows.
            </p>
            <p>
              Alongside my strong frontend fundamentals, I have working experience
              in backend API development, data handling, and CI/CD pipelines. I
              always place a strong emphasis on stable technical fundamentals,
              well-maintainable solutions, and continuous self-improvement.
            </p>

            <div className={styles.skillGroups}>
              {skillGroups.map((group) => (
                <div key={group.label} className={styles.skillGroup}>
                  <span className={styles.skillLabel}>{group.label}</span>
                  <div className={styles.tags}>
                    {group.skills.map((s) => <span key={s}>{s}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
