import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.name}>Hegyi Krisztián</span>
        <div className={styles.links}>
          <a href="https://github.com/hegyikrisztian" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/hegyi-krisztián-69735831b/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="mailto:hegyikrisztian1@gmail.com">Email</a>
        </div>
        <span className={styles.copy}>© {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
