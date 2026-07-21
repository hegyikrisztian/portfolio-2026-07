"use client";
import { useState } from "react";
import emailjs from "@emailjs/browser";
import { useReveal } from "@/hooks";
import styles from "./Contact.module.css";

export default function Contact() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    try {
      await emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        e.target as HTMLFormElement,
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY! }
      );
      (e.target as HTMLFormElement).reset();
      setStatus("sent");
      setTimeout(() => setStatus("idle"), 4000);
    } catch (error) {
      console.log(error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  }

  return (
    <section id="contact" className={styles.contact}>
      <div className={styles.container}>
        <div
          ref={ref}
          className={`${styles.inner} reveal ${visible ? "visible" : ""}`}
        >
          <span className="sectionLabel">Get In Touch</span>
          <p>
            Have a project in mind? I&apos;d love to hear about it. Send me a message
            or reach out directly through any of the channels below.
          </p>

          <div className={styles.directLinks}>
            <a href="mailto:hegyikrisztian1@gmail.com" className={styles.directLink}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="0"/>
                <polyline points="2,4 12,13 22,4"/>
              </svg>
              hegyikrisztian1@gmail.com
            </a>
            <a href="https://github.com/hegyikrisztian" target="_blank" rel="noopener noreferrer" className={styles.directLink}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.34-3.369-1.34-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
              github.com/hegyikrisztian
            </a>
            <a href="https://www.linkedin.com/in/hegyi-krisztián-69735831b/" target="_blank" rel="noopener noreferrer" className={styles.directLink}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              hegyi-krisztián
            </a>
            <a href="/cv/cv_en_pdf.pdf" target="_blank" rel="noopener noreferrer" className={styles.directLink} download>
              CV (EN)
            </a>
            <a href="/cv/cv_hu_pdf.pdf" target="_blank" rel="noopener noreferrer" className={styles.directLink} download>
              CV (HU)
            </a>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.row}>
              <div className={styles.group}>
                <label htmlFor="name">Name</label>
                <input type="text" id="name" name="name" placeholder="Your name" required />
              </div>
              <div className={styles.group}>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" placeholder="your@email.com" required />
              </div>
            </div>
            <div className={styles.group}>
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows={5} placeholder="Tell me about your project..." required />
            </div>
            <button
              type="submit"
              className={`btn ${styles.submitBtn} ${status === "sent" ? styles.sent : ""} ${status === "error" ? styles.error : ""}`}
              disabled={status !== "idle"}
            >
              {status === "idle" && "Send Message"}
              {status === "sending" && "Sending…"}
              {status === "sent" && "Message Sent ✓"}
              {status === "error" && "Something went wrong — try again"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
