"use client";
import Link from "next/link";
import { useReveal } from "@/hooks";
import ParticleCanvas from "./ParticleCanvas";
import styles from "./Hero.module.css";

export default function Hero() {
  const { ref, visible } = useReveal<HTMLDivElement>();

  return (
    <section id="hero" className={styles.hero}>
      <div className={styles.canvasWrap}>
        <ParticleCanvas />
      </div>
      <div
        ref={ref}
        className={`${styles.content} reveal ${visible ? "visible" : ""}`}
      >
        <span className={styles.eyebrow}>Web Developer</span>
        <h1>
          Hegyi<br />
          <em>Krisztián</em>
        </h1>
        <p className={styles.sub}>
          Frontend-focused web developer with 3.5 years of enterprise React experience.<br />
          Building clean, maintainable products — end to end.
        </p>
        <Link href="#projects" className="btn">View My Work</Link>
      </div>
      <div className={styles.line} aria-hidden="true" />
    </section>
  );
}


