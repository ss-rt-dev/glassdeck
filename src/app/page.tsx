"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;
  const primaryHref = loggedIn ? "/app" : "/register";
  const primaryLabel = loggedIn ? "Open editor" : "Get started";

  return (
    <div className="ay-page">
      {/* abstract curves */}
      <svg className="ay-bg-art" viewBox="0 0 1200 800" aria-hidden>
        <path d="M-50 200C150 80 350 320 550 200S950 40 1250 180" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1.2" />
        <path d="M-50 420C200 300 400 560 650 420S1000 280 1250 400" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1.2" />
        <path d="M-50 620C180 520 420 740 700 600S1050 480 1250 620" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1.2" />
      </svg>

      {/* Nav */}
      <div className="ay-nav-wrap">
        <header className="ay-nav">
          <div className="ay-brand">
            <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden>
              <path d="M18 3L32 12V24L18 33L4 24V12L18 3Z" fill="#f5f5f5" />
            </svg>
            GlassDeck
          </div>
          <nav className="ay-nav-links">
            <a href="#features">Features</a>
            <a href="#present">Present</a>
            <a href="#cloud">Cloud</a>
            <a href="#about">About</a>
          </nav>
          <Link href={primaryHref} className="ay-btn-white">
            {primaryLabel} <span>↗</span>
          </Link>
        </header>
      </div>

      {/* Hero */}
      <section className="ay-hero">
        <p className="ay-kicker">Presentations for the modern web</p>
        <h1 className="ay-h1">
          <span className="ay-h1-white">Slides.</span>
          <span className="ay-h1-muted">Reimagined.</span>
        </h1>
        <p className="ay-lead">
          Most decks look like yesterday. Too much text, zero impact. GlassDeck is browser-native
          presentations — open a link and present. No download.
        </p>
        <div className="ay-hero-actions">
          <Link href={primaryHref} className="ay-btn-white">
            {loggedIn ? "Continue to editor" : "Start free"} <span>↗</span>
          </Link>
          <a href="#features" className="ay-link-ghost">
            Explore features <span>↓</span>
          </a>
        </div>

        {/* Mock panel like ayont laptop card */}
        <div className="ay-mock-wrap">
          <div className="ay-mock">
            <div className="ay-mock-screen">
              <div className="ay-mock-top">
                <span>glassdeck</span>
                <span className="dim">present · cloud</span>
              </div>
              <div className="ay-mock-body">
                <div className="ay-mock-left">
                  <div className="ay-mock-label">Your next deck</div>
                  <div className="ay-mock-title">Built to stick.</div>
                  <p>Themes, motion, notes — present from any link.</p>
                  <span className="ay-mini-pill">Present →</span>
                </div>
                <div className="ay-mock-art" aria-hidden>
                  <div className="blob b1" />
                  <div className="blob b2" />
                  <div className="blob b3" />
                </div>
              </div>
            </div>
          </div>
          <div className="ay-float-chip">Open a link. Present. <span>↗</span></div>
        </div>

        {/* Service grid like ayont */}
        <div className="ay-services">
          <div className="ay-services-head">Browser-first decks. Built for impact.</div>
          <div className="ay-services-grid">
            {[
              ["Present fullscreen", "#present"],
              ["Themes & motion", "#features"],
              ["Cloud per account", "#cloud"],
              ["Export .gd / .gdf", "#features"],
            ].map(([label, href]) => (
              <a key={label} href={href} className="ay-service">
                <span>{label}</span>
                <span className="arr">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="ay-marquee" aria-hidden>
        <div className="ay-marquee-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="ay-marquee-row">
              <span>BROWSER PRESENT</span>
              <span>·</span>
              <span>GLASS UI</span>
              <span>·</span>
              <span>CLOUD DECKS</span>
              <span>·</span>
              <span>NOTES</span>
              <span>·</span>
              <span>TRANSITIONS</span>
              <span>·</span>
              <span>.GD FILES</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Features */}
      <section id="features" className="ay-section">
        <p className="ay-kicker">Features</p>
        <h2 className="ay-h2">
          Everything you need.
          <br />
          Nothing you don&apos;t.
        </h2>
        <p className="ay-section-text">
          Build decks in the browser with themes, animations, presenter notes, and a clean glass
          workspace — then present fullscreen with keyboard control.
        </p>
        <div className="ay-tags">
          <span>Themes</span>
          <span>Transitions</span>
          <span>Animations</span>
          <span>Notes</span>
          <span>Images</span>
          <span>Import / Export</span>
        </div>
        <div className="ay-panel ay-panel-dark">
          <div className="ay-panel-inner">
            <div className="ay-stack-cards" aria-hidden>
              <div className="sc sc1" />
              <div className="sc sc2" />
              <div className="sc sc3" />
              <div className="sc sc4" />
            </div>
          </div>
        </div>
      </section>

      {/* Section: Present */}
      <section id="present" className="ay-section">
        <p className="ay-kicker">Present mode</p>
        <h2 className="ay-h2">
          Fullscreen.
          <br />
          Distraction-free.
        </h2>
        <p className="ay-section-text">
          Arrow keys, space, notes with N, end with Esc. Click to advance. Built for the room — not
          for a desktop installer.
        </p>
        <div className="ay-panel ay-panel-light">
          <div className="ay-flow" aria-hidden>
            <div className="flow-node">Slide</div>
            <div className="flow-line" />
            <div className="flow-node accent">Present</div>
            <div className="flow-line" />
            <div className="flow-node">Stick</div>
          </div>
        </div>
      </section>

      {/* Section: Cloud */}
      <section id="cloud" className="ay-section">
        <p className="ay-kicker">Cloud</p>
        <h2 className="ay-h2">
          Your decks.
          <br />
          Your account.
        </h2>
        <p className="ay-section-text">
          Sign in, save, continue on another device. Export .gd / .gdf when you want a file you own.
        </p>
        <div className="ay-panel ay-panel-dark ay-panel-pad">
          <div className="ay-cloud-grid">
            <div className="cg">Local cache</div>
            <div className="cg accent">Cloud sync</div>
            <div className="cg">.gd export</div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="ay-section ay-about">
        <p className="ay-kicker">The idea</p>
        <h2 className="ay-h2">We had an idea: rethink presentations.</h2>
        <p className="ay-section-text">
          Most slides look like yesterday. Too much text, zero impact. That&apos;s why we&apos;re building
          GlassDeck — modern web presentations with a clear visual system.
        </p>
        <p className="ay-punch">The result: slides that stick.</p>
      </section>

      {/* CTA */}
      <section className="ay-cta-wrap">
        <div className="ay-cta">
          <h2 className="ay-h2" style={{ marginBottom: 12 }}>
            Ready when you are.
          </h2>
          <p className="ay-section-text" style={{ margin: "0 auto 24px" }}>
            {loggedIn
              ? "Jump back into your presentations."
              : "Create a free account and present from the browser in minutes."}
          </p>
          <div className="ay-hero-actions" style={{ justifyContent: "center" }}>
            <Link href={primaryHref} className="ay-btn-white">
              {primaryLabel} <span>↗</span>
            </Link>
            {!loggedIn && (
              <Link href="/login" className="ay-btn-dark">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="ay-footer">
        <span>© {new Date().getFullYear()} GlassDeck</span>
        <span>Present in the browser. Slides that stick.</span>
      </footer>

      <style>{`
        .ay-page {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          overflow-x: hidden;
          background: #0a0a0a;
          color: #f5f5f5;
          font-family: Inter, system-ui, -apple-system, sans-serif;
        }
        .ay-bg-art {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          opacity: 1;
        }
        .ay-nav-wrap {
          position: sticky;
          top: 0;
          z-index: 50;
          padding: 14px 14px 0;
        }
        .ay-nav {
          max-width: 980px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 8px 10px 8px 16px;
          border-radius: 999px;
          background: rgba(22,22,22,0.92);
          border: 1px solid rgba(255,255,255,0.08);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 10px 40px rgba(0,0,0,0.35);
        }
        .ay-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 650;
          font-size: 14px;
          white-space: nowrap;
        }
        .ay-nav-links {
          display: flex;
          gap: 20px;
          font-size: 13px;
          color: #a3a3a3;
        }
        .ay-nav-links a {
          color: inherit;
          text-decoration: none;
        }
        .ay-nav-links a:hover { color: #f5f5f5; }
        .ay-btn-white {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 16px;
          border-radius: 999px;
          background: #f5f5f5;
          color: #0a0a0a;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          border: none;
        }
        .ay-btn-dark {
          display: inline-flex;
          align-items: center;
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.12);
          color: #e5e5e5;
          text-decoration: none;
          font-size: 13px;
          background: rgba(255,255,255,0.03);
        }
        .ay-hero {
          position: relative;
          z-index: 1;
          max-width: 920px;
          margin: 0 auto;
          padding: 48px 20px 28px;
          text-align: left;
        }
        .ay-kicker {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #737373;
          font-weight: 600;
          margin-bottom: 18px;
        }
        .ay-h1 {
          display: flex;
          flex-direction: column;
          gap: 0.05em;
          font-size: clamp(3.4rem, 12vw, 5.8rem);
          line-height: 0.92;
          font-weight: 650;
          letter-spacing: -0.045em;
          margin-bottom: 22px;
        }
        .ay-h1-white { color: #f5f5f5; }
        .ay-h1-muted { color: #737373; }
        .ay-lead {
          font-size: 1.02rem;
          line-height: 1.65;
          color: #a3a3a3;
          max-width: 34rem;
          margin-bottom: 26px;
        }
        .ay-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          align-items: center;
          margin-bottom: 36px;
        }
        .ay-link-ghost {
          color: #d4d4d4;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          display: inline-flex;
          gap: 6px;
          align-items: center;
        }
        .ay-mock-wrap {
          position: relative;
          margin-bottom: 28px;
        }
        .ay-mock {
          border-radius: 22px;
          padding: 14px;
          background: linear-gradient(180deg, #2a2a2a, #1a1a1a);
          border: 1px solid rgba(255,255,255,0.08);
          box-shadow: 0 30px 80px rgba(0,0,0,0.45);
        }
        .ay-mock-screen {
          border-radius: 14px;
          overflow: hidden;
          background: #0f0f0f;
          border: 1px solid rgba(255,255,255,0.06);
          min-height: 220px;
        }
        .ay-mock-top {
          display: flex;
          justify-content: space-between;
          padding: 12px 14px;
          font-size: 11px;
          color: #e5e5e5;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .ay-mock-top .dim { color: #737373; }
        .ay-mock-body {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 12px;
          padding: 18px;
          min-height: 180px;
        }
        .ay-mock-label {
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #737373;
          margin-bottom: 8px;
        }
        .ay-mock-title {
          font-size: 1.45rem;
          font-weight: 650;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .ay-mock-left p {
          font-size: 13px;
          color: #a3a3a3;
          line-height: 1.5;
          margin-bottom: 14px;
        }
        .ay-mini-pill {
          display: inline-flex;
          padding: 7px 12px;
          border-radius: 999px;
          background: #f5f5f5;
          color: #0a0a0a;
          font-size: 12px;
          font-weight: 600;
        }
        .ay-mock-art {
          position: relative;
          border-radius: 12px;
          background: radial-gradient(circle at 30% 30%, #2a2a2a, #141414);
          overflow: hidden;
          min-height: 140px;
        }
        .blob {
          position: absolute;
          border-radius: 40%;
          filter: blur(0.2px);
          opacity: 0.9;
        }
        .b1 { width: 70px; height: 90px; right: 18%; top: 18%; background: linear-gradient(135deg,#d4d4d4,#737373); transform: rotate(18deg); border-radius: 42% 58% 60% 40%; }
        .b2 { width: 48px; height: 48px; left: 18%; bottom: 20%; background: #525252; border-radius: 50%; }
        .b3 { width: 90px; height: 28px; left: 30%; top: 62%; background: rgba(255,255,255,0.08); border-radius: 999px; }
        .ay-float-chip {
          position: absolute;
          right: 12px;
          bottom: -12px;
          display: inline-flex;
          gap: 8px;
          align-items: center;
          padding: 10px 14px;
          border-radius: 14px;
          background: rgba(22,22,22,0.96);
          border: 1px solid rgba(255,255,255,0.1);
          font-size: 12px;
          color: #d4d4d4;
          box-shadow: 0 12px 30px rgba(0,0,0,0.4);
        }
        .ay-services {
          margin-top: 36px;
          border-radius: 18px;
          background: rgba(17,17,17,0.95);
          border: 1px solid rgba(255,255,255,0.07);
          overflow: hidden;
        }
        .ay-services-head {
          padding: 14px 16px;
          font-size: 13px;
          color: #a3a3a3;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .ay-services-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        .ay-service {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 16px;
          color: #e5e5e5;
          text-decoration: none;
          font-size: 13.5px;
          border-top: 1px solid rgba(255,255,255,0.05);
          border-right: 1px solid rgba(255,255,255,0.05);
        }
        .ay-service:nth-child(2n) { border-right: none; }
        .ay-service .arr { color: #737373; }
        .ay-service:hover { background: rgba(255,255,255,0.03); }
        .ay-marquee {
          position: relative;
          z-index: 1;
          margin: 10px 0 20px;
          overflow: hidden;
          border-block: 1px solid rgba(255,255,255,0.06);
          background: #f5f5f5;
          color: #0a0a0a;
        }
        .ay-marquee-track {
          display: flex;
          width: max-content;
          animation: ay-scroll 28s linear infinite;
        }
        .ay-marquee-row {
          display: flex;
          gap: 18px;
          padding: 12px 0;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          white-space: nowrap;
          padding-right: 18px;
        }
        @keyframes ay-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .ay-section {
          position: relative;
          z-index: 1;
          max-width: 920px;
          margin: 0 auto;
          padding: 56px 20px 12px;
        }
        .ay-h2 {
          font-size: clamp(1.9rem, 6vw, 2.7rem);
          line-height: 1.08;
          font-weight: 650;
          letter-spacing: -0.035em;
          margin-bottom: 14px;
        }
        .ay-section-text {
          font-size: 15px;
          line-height: 1.65;
          color: #a3a3a3;
          max-width: 34rem;
          margin-bottom: 18px;
        }
        .ay-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 16px;
          margin-bottom: 22px;
          font-size: 12px;
          color: #737373;
        }
        .ay-panel {
          border-radius: 22px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.07);
          min-height: 220px;
        }
        .ay-panel-dark { background: #111; }
        .ay-panel-light { background: #f3f1ea; color: #171717; }
        .ay-panel-pad { padding: 22px; }
        .ay-panel-inner {
          min-height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px 16px;
        }
        .ay-stack-cards {
          position: relative;
          width: min(280px, 70vw);
          height: 180px;
        }
        .sc {
          position: absolute;
          left: 50%;
          width: 70%;
          height: 88px;
          border-radius: 10px;
          background: #efece4;
          border: 1px solid rgba(0,0,0,0.08);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .sc1 { top: 8px; transform: translateX(-50%) rotate(-10deg); opacity: 0.7; }
        .sc2 { top: 28px; transform: translateX(-46%) rotate(-4deg); opacity: 0.85; }
        .sc3 { top: 48px; transform: translateX(-54%) rotate(3deg); }
        .sc4 { top: 70px; transform: translateX(-50%) rotate(8deg); background: #f8f6f1; }
        .ay-flow {
          min-height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 24px;
          flex-wrap: wrap;
        }
        .flow-node {
          padding: 14px 18px;
          border-radius: 14px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.06);
          font-weight: 600;
          font-size: 13px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .flow-node.accent {
          background: #171717;
          color: #f5f5f5;
        }
        .flow-line {
          width: 28px;
          height: 2px;
          background: #d4d4d4;
        }
        .ay-cloud-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        .cg {
          border-radius: 14px;
          padding: 22px 14px;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          background: #1a1a1a;
          border: 1px solid rgba(255,255,255,0.06);
        }
        .cg.accent {
          background: #f5f5f5;
          color: #0a0a0a;
        }
        .ay-about .ay-punch {
          font-size: 1.15rem;
          font-weight: 560;
          color: #e5e5e5;
          margin-top: 8px;
        }
        .ay-cta-wrap {
          position: relative;
          z-index: 1;
          max-width: 920px;
          margin: 24px auto 20px;
          padding: 0 20px;
        }
        .ay-cta {
          border-radius: 28px;
          padding: 40px 22px;
          text-align: center;
          background: #111;
          border: 1px solid rgba(255,255,255,0.07);
        }
        .ay-footer {
          position: relative;
          z-index: 1;
          max-width: 920px;
          margin: 0 auto;
          padding: 24px 20px 40px;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          color: #737373;
          font-size: 12px;
        }
        @media (max-width: 720px) {
          .ay-nav-links { display: none; }
          .ay-mock-body { grid-template-columns: 1fr; }
          .ay-cloud-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
