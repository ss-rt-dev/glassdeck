"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;
  const primaryHref = loggedIn ? "/app" : "/register";
  const primaryLabel = loggedIn ? "Open editor" : "Get started";

  return (
    <div className="lp">
      <header className="lp-nav">
        <Link href="/" className="lp-brand">
          <span className="lp-mark" aria-hidden />
          GlassDeck
        </Link>
        <nav className="lp-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link href="/legal">Legal</Link>
        </nav>
        <div className="lp-nav-actions">
          {!loggedIn && (
            <Link href="/login" className="lp-btn-ghost">
              Sign in
            </Link>
          )}
          <Link href={primaryHref} className="lp-btn">
            {primaryLabel}
          </Link>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <p className="lp-badge">Von Schüler für Schüler</p>
          <h1>
            Presentations
            <br />
            without the bloat.
          </h1>
          <p className="lp-lead">
            GlassDeck is a small web tool for school and class decks. Build slides in the browser,
            save them to your account, present from a link — no install, no Office subscription.
          </p>
          <div className="lp-actions">
            <Link href={primaryHref} className="lp-btn lp-btn-lg">
              {loggedIn ? "Back to editor" : "Create free account"}
            </Link>
            <a href="#features" className="lp-text-link">
              What it can do
            </a>
          </div>
        </section>

        <section className="lp-panel" id="features">
          <h2>What you get</h2>
          <ul className="lp-list">
            <li>
              <strong>Editor in the browser</strong>
              <span>Slides, themes, notes, images — works on laptop and phone.</span>
            </li>
            <li>
              <strong>Present mode</strong>
              <span>Fullscreen with keyboard shortcuts. Arrow keys, Space, Esc.</span>
            </li>
            <li>
              <strong>Cloud per account</strong>
              <span>Sign in once, open your decks on another device.</span>
            </li>
            <li>
              <strong>Own file format</strong>
              <span>Download as .gd / .gdf when you want a local copy.</span>
            </li>
          </ul>
        </section>

        <section className="lp-panel" id="about">
          <h2>Built by students</h2>
          <p>
            GlassDeck is a student project — made because school presentations should not need a
            heavy desktop app. We keep the UI simple on purpose.
          </p>
          <p className="lp-note">Von Schüler für Schüler · Made by students, for students.</p>
        </section>

        <section className="lp-cta">
          <h2>{loggedIn ? "Continue where you left off" : "Try it in a few minutes"}</h2>
          <p>
            {loggedIn
              ? "Your presentations are in the editor."
              : "Register with email, create a deck, hit Present."}
          </p>
          <Link href={primaryHref} className="lp-btn lp-btn-lg">
            {primaryLabel}
          </Link>
        </section>
      </main>

      <footer className="lp-footer">
        <span>© {new Date().getFullYear()} GlassDeck</span>
        <span className="lp-footer-right">
          <Link href="/legal">Legal</Link>
          <span>Von Schüler für Schüler</span>
        </span>
      </footer>

      <style>{`
        .lp {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          background: #0e1116;
          color: #e8edf4;
          font-family: "DM Sans", system-ui, sans-serif;
        }
        .lp-nav {
          max-width: 880px;
          margin: 0 auto;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .lp-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 700;
          font-size: 15px;
          text-decoration: none;
          color: #e8edf4;
        }
        .lp-mark {
          width: 14px;
          height: 14px;
          border-radius: 3px;
          background: #3d8bfd;
          box-shadow: 4px 4px 0 #1f5fbf;
        }
        .lp-links {
          display: flex;
          gap: 16px;
          margin-left: 12px;
          font-size: 13px;
          color: #8b97a8;
        }
        .lp-links a { text-decoration: none; }
        .lp-links a:hover { color: #e8edf4; }
        .lp-nav-actions {
          margin-left: auto;
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .lp-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 14px;
          border-radius: 7px;
          background: #3d8bfd;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border: none;
        }
        .lp-btn:hover { background: #5ca0ff; }
        .lp-btn-lg { padding: 12px 18px; font-size: 14px; }
        .lp-btn-ghost {
          padding: 8px 12px;
          border-radius: 7px;
          border: 1px solid #2a3340;
          color: #c5cedb;
          font-size: 13px;
          text-decoration: none;
        }
        .lp-btn-ghost:hover { border-color: #5c6778; }
        .lp-hero {
          max-width: 880px;
          margin: 0 auto;
          padding: 48px 20px 32px;
        }
        .lp-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: #0e1116;
          background: #e8edf4;
          padding: 5px 10px;
          border-radius: 999px;
          margin-bottom: 20px;
        }
        .lp-hero h1 {
          font-size: clamp(2.4rem, 7vw, 3.6rem);
          line-height: 1.08;
          font-weight: 700;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
        }
        .lp-lead {
          max-width: 32rem;
          font-size: 1.05rem;
          line-height: 1.6;
          color: #8b97a8;
          margin-bottom: 24px;
        }
        .lp-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          align-items: center;
        }
        .lp-text-link {
          color: #8b97a8;
          font-size: 14px;
          text-decoration: none;
        }
        .lp-text-link:hover { color: #e8edf4; }
        .lp-panel {
          max-width: 880px;
          margin: 0 auto;
          padding: 36px 20px;
          border-top: 1px solid #232a35;
        }
        .lp-panel h2 {
          font-size: 1.25rem;
          font-weight: 650;
          margin-bottom: 14px;
        }
        .lp-panel p {
          color: #8b97a8;
          line-height: 1.6;
          max-width: 34rem;
          font-size: 15px;
        }
        .lp-list {
          list-style: none;
          display: grid;
          gap: 14px;
          margin-top: 8px;
        }
        .lp-list li {
          display: grid;
          gap: 3px;
          padding: 14px 16px;
          border: 1px solid #2a3340;
          border-radius: 10px;
          background: #161b22;
        }
        .lp-list strong { font-size: 14px; font-weight: 600; }
        .lp-list span { font-size: 13.5px; color: #8b97a8; line-height: 1.45; }
        .lp-note {
          margin-top: 14px;
          font-size: 13px;
          color: #5c6778;
        }
        .lp-cta {
          max-width: 880px;
          margin: 12px auto 28px;
          padding: 28px 20px;
          text-align: center;
          border-top: 1px solid #232a35;
        }
        .lp-cta h2 { font-size: 1.3rem; margin-bottom: 8px; }
        .lp-cta p { color: #8b97a8; margin-bottom: 18px; font-size: 14px; }
        .lp-footer {
          max-width: 880px;
          margin: 0 auto;
          padding: 20px;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 12px;
          color: #5c6778;
          border-top: 1px solid #232a35;
        }
        .lp-footer a { color: #8b97a8; text-decoration: none; }
        .lp-footer-right { display: flex; gap: 14px; flex-wrap: wrap; }
        @media (max-width: 640px) {
          .lp-links { display: none; }
        }
      `}</style>
    </div>
  );
}
