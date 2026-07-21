"use client";
import Link from "next/link";
import { useScrolled } from "@/hooks";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const scrolled = useScrolled();

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.inner}>
        <Link href="#hero" className={styles.logo}>HK</Link>
        <ul className={styles.links}>
          <li><a href="#about">About</a></li>
          <li><a href="#projects">Projects</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </div>
    </nav>
  );
}
