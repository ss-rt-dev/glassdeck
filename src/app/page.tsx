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
      {/* Animated blue-black background */}
      <div className="ay-bg" aria-hidden>
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
        <div className="grid-fade" />
        <svg className="ay-bg-art" viewBox="0 0 1200 800">
          <path className="curve c1" d="M-50 200C150 80 350 320 550 200S950 40 1250 180" fill="none" strokeWidth="1.2" />
          <path className="curve c2" d="M-50 420C200 300 400 560 650 420S1000 280 1250 400" fill="none" strokeWidth="1.2" />
          <path className="curve c3" d="M-50 620C180 520 420 740 700 600S1050 480 1250 620" fill="none" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="ay-nav-wrap">
        <header className="ay-nav anim-fade-down">
          <div className="ay-brand">
            <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden>
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#2563eb" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#1d4ed8" />
            </svg>
            GlassDeck
          </div>
          <nav className="ay-nav-links">
            <a href="#features">Features</a>
            <a href="#present">Present</a>
            <a href="#cloud">Cloud</a>
            <a href="#about">About</a>
          </nav>
          <Link href={primaryHref} className="ay-btn-primary">
            {primaryLabel} <span>↗</span>
          </Link>
        </header>
      </div>

      <section className="ay-hero">
        <p className="ay-kicker anim-fade-up d1">Presentations for the modern web</p>
        <h1 className="ay-h1 anim-fade-up d2">
          <span className="ay-h1-white">Slides.</span>
          <span className="ay-h1-blue">Reimagined.</span>
        </h1>
        <p className="ay-lead anim-fade-up d3">
          Most decks look like yesterday. Too much text, zero impact. GlassDeck is browser-native
          presentations — open a link and present. No download.
        </p>
        <div className="ay-hero-actions anim-fade-up d4">
          <Link href={primaryHref} className="ay-btn-primary">
            {loggedIn ? "Continue to editor" : "Start free"} <span>↗</span>
          </Link>
          <a href="#features" className="ay-link-ghost">
            Explore features <span>↓</span>
          </a>
        </div>

        <div className="ay-mock-wrap anim-fade-up d5">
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

        <div className="ay-services anim-fade-up d6">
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

      <div className="ay-marquee" aria-hidden>
        <div className="ay-marquee-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="ay-marquee-row">
              <span>BROWSER PRESENT</span><span>·</span>
              <span>GLASS UI</span><span>·</span>
              <span>CLOUD DECKS</span><span>·</span>
              <span>NOTES</span><span>·</span>
              <span>TRANSITIONS</span><span>·</span>
              <span>.GD FILES</span><span>·</span>
            </div>
          ))}
        </div>
      </div>

      <section id="features" className="ay-section">
        <p className="ay-kicker">Features</p>
        <h2 className="ay-h2">Everything you need.<br />Nothing you don&apos;t.</h2>
        <p className="ay-section-text">
          Build decks in the browser with themes, animations, presenter notes, and a clean glass
          workspace — then present fullscreen with keyboard control.
        </p>
        <div className="ay-tags">
          <span>Themes</span><span>Transitions</span><span>Animations</span>
          <span>Notes</span><span>Images</span><span>Import / Export</span>
        </div>
        <div className="ay-panel ay-panel-dark">
          <div className="ay-panel-inner">
            <div className="ay-stack-cards" aria-hidden>
              <div className="sc sc1" /><div className="sc sc2" />
              <div className="sc sc3" /><div className="sc sc4" />
            </div>
          </div>
        </div>
      </section>

      <section id="present" className="ay-section">
        <p className="ay-kicker">Present mode</p>
        <h2 className="ay-h2">Fullscreen.<br />Distraction-free.</h2>
        <p className="ay-section-text">
          Arrow keys, space, notes with N, end with Esc. Click to advance. Built for the room — not
          for a desktop installer.
        </p>
        <div className="ay-panel ay-panel-soft">
          <div className="ay-flow" aria-hidden>
            <div className="flow-node">Slide</div>
            <div className="flow-line" />
            <div className="flow-node accent">Present</div>
            <div className="flow-line" />
            <div className="flow-node">Stick</div>
          </div>
        </div>
      </section>

      <section id="cloud" className="ay-section">
        <p className="ay-kicker">Cloud</p>
        <h2 className="ay-h2">Your decks.<br />Your account.</h2>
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

      <section id="about" className="ay-section ay-about">
        <p className="ay-kicker">The idea</p>
        <h2 className="ay-h2">We had an idea: rethink presentations.</h2>
        <p className="ay-section-text">
          Most slides look like yesterday. Too much text, zero impact. That&apos;s why we&apos;re building
          GlassDeck — modern web presentations with a clear visual system.
        </p>
        <p className="ay-punch">The result: slides that stick.</p>
      </section>

      <section className="ay-cta-wrap">
        <div className="ay-cta">
          <h2 className="ay-h2" style={{ marginBottom: 12 }}>Ready when you are.</h2>
          <p className="ay-section-text" style={{ margin: "0 auto 24px" }}>
            {loggedIn
              ? "Jump back into your presentations."
              : "Create a free account and present from the browser in minutes."}
          </p>
          <div className="ay-hero-actions" style={{ justifyContent: "center", marginBottom: 0 }}>
            <Link href={primaryHref} className="ay-btn-primary">
              {primaryLabel} <span>↗</span>
            </Link>
            {!loggedIn && (
              <Link href="/login" className="ay-btn-dark">Sign in</Link>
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
          background: #050810;
          color: #eef3ff;
          font-family: Inter, system-ui, -apple-system, sans-serif;
        }

        /* ===== Animated background ===== */
        .ay-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
          background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(37,99,235,0.25), transparent 55%),
                      linear-gradient(180deg, #050810 0%, #070b16 40%, #050810 100%);
        }
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.55;
          animation: orb-float 16s ease-in-out infinite;
        }
        .orb-a {
          width: 420px; height: 420px;
          left: -80px; top: -60px;
          background: rgba(37, 99, 235, 0.55);
        }
        .orb-b {
          width: 360px; height: 360px;
          right: -60px; top: 20%;
          background: rgba(56, 189, 248, 0.28);
          animation-delay: -5s;
          animation-duration: 20s;
        }
        .orb-c {
          width: 480px; height: 480px;
          left: 30%; bottom: -160px;
          background: rgba(99, 102, 241, 0.3);
          animation-delay: -9s;
          animation-duration: 22s;
        }
        @keyframes orb-float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, 20px) scale(1.06); }
          66% { transform: translate(-20px, 30px) scale(0.96); }
        }
        .grid-fade {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(96,165,250,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.05) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(ellipse 70% 55% at 50% 30%, black, transparent);
          animation: grid-pulse 8s ease-in-out infinite;
        }
        @keyframes grid-pulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.8; }
        }
        .ay-bg-art {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .curve {
          stroke: rgba(96, 165, 250, 0.12);
          stroke-dasharray: 8 10;
          animation: dash-move 24s linear infinite;
        }
        .c2 { animation-duration: 32s; stroke: rgba(129, 140, 248, 0.1); }
        .c3 { animation-duration: 40s; stroke: rgba(56, 189, 248, 0.08); }
        @keyframes dash-move {
          to { stroke-dashoffset: -400; }
        }

        /* ===== Motion helpers ===== */
        .anim-fade-up {
          opacity: 0;
          transform: translateY(18px);
          animation: fade-up 0.7s ease forwards;
        }
        .anim-fade-down {
          opacity: 0;
          transform: translateY(-12px);
          animation: fade-up 0.55s ease forwards;
        }
        .d1 { animation-delay: 0.05s; }
        .d2 { animation-delay: 0.12s; }
        .d3 { animation-delay: 0.2s; }
        .d4 { animation-delay: 0.28s; }
        .d5 { animation-delay: 0.36s; }
        .d6 { animation-delay: 0.44s; }
        @keyframes fade-up {
          to { opacity: 1; transform: translateY(0); }
        }

        /* ===== Nav ===== */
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
          background: rgba(10, 16, 32, 0.82);
          border: 1px solid rgba(96, 165, 250, 0.18);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 10px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(59,130,246,0.06);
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
          color: #93a4c3;
        }
        .ay-nav-links a { color: inherit; text-decoration: none; transition: color 0.2s; }
        .ay-nav-links a:hover { color: #e0ecff; }

        .ay-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 16px;
          border-radius: 999px;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          border: none;
          box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
          transition: transform 0.2s, filter 0.2s, box-shadow 0.2s;
        }
        .ay-btn-primary:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
          box-shadow: 0 12px 28px rgba(37, 99, 235, 0.45);
        }
        .ay-btn-dark {
          display: inline-flex;
          align-items: center;
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(96,165,250,0.22);
          color: #dbe7ff;
          text-decoration: none;
          font-size: 13px;
          background: rgba(255,255,255,0.04);
          transition: background 0.2s, border-color 0.2s;
        }
        .ay-btn-dark:hover { background: rgba(59,130,246,0.12); border-color: rgba(96,165,250,0.4); }

        .ay-hero {
          position: relative;
          z-index: 1;
          max-width: 920px;
          margin: 0 auto;
          padding: 48px 20px 28px;
        }
        .ay-kicker {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #60a5fa;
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
        .ay-h1-white { color: #f4f7ff; }
        .ay-h1-blue {
          background: linear-gradient(90deg, #60a5fa, #818cf8, #38bdf8);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: gradient-shift 6s ease infinite;
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .ay-lead {
          font-size: 1.02rem;
          line-height: 1.65;
          color: #9aacc8;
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
          color: #c5d4ef;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          display: inline-flex;
          gap: 6px;
          align-items: center;
          transition: color 0.2s;
        }
        .ay-link-ghost:hover { color: #fff; }

        .ay-mock-wrap { position: relative; margin-bottom: 28px; }
        .ay-mock {
          border-radius: 22px;
          padding: 14px;
          background: linear-gradient(160deg, rgba(30,41,70,0.9), rgba(12,18,36,0.95));
          border: 1px solid rgba(96,165,250,0.18);
          box-shadow: 0 30px 80px rgba(0,0,0,0.45), 0 0 40px rgba(37,99,235,0.12);
          transition: transform 0.35s ease, box-shadow 0.35s ease;
        }
        .ay-mock:hover {
          transform: translateY(-4px);
          box-shadow: 0 36px 90px rgba(0,0,0,0.5), 0 0 50px rgba(37,99,235,0.18);
        }
        .ay-mock-screen {
          border-radius: 14px;
          overflow: hidden;
          background: #0a1020;
          border: 1px solid rgba(96,165,250,0.12);
          min-height: 220px;
        }
        .ay-mock-top {
          display: flex;
          justify-content: space-between;
          padding: 12px 14px;
          font-size: 11px;
          color: #e0ecff;
          border-bottom: 1px solid rgba(96,165,250,0.1);
        }
        .ay-mock-top .dim { color: #6b7f9e; }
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
          color: #60a5fa;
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
          color: #9aacc8;
          line-height: 1.5;
          margin-bottom: 14px;
        }
        .ay-mini-pill {
          display: inline-flex;
          padding: 7px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          font-size: 12px;
          font-weight: 600;
        }
        .ay-mock-art {
          position: relative;
          border-radius: 12px;
          background: radial-gradient(circle at 30% 30%, #1e293b, #0b1220);
          overflow: hidden;
          min-height: 140px;
        }
        .blob {
          position: absolute;
          border-radius: 40%;
          animation: blob-drift 9s ease-in-out infinite;
        }
        .b1 {
          width: 70px; height: 90px; right: 18%; top: 18%;
          background: linear-gradient(135deg,#93c5fd,#3b82f6);
          transform: rotate(18deg);
          border-radius: 42% 58% 60% 40%;
        }
        .b2 {
          width: 48px; height: 48px; left: 18%; bottom: 20%;
          background: #6366f1;
          border-radius: 50%;
          animation-delay: -3s;
        }
        .b3 {
          width: 90px; height: 28px; left: 30%; top: 62%;
          background: rgba(96,165,250,0.2);
          border-radius: 999px;
          animation-delay: -5s;
        }
        @keyframes blob-drift {
          0%, 100% { transform: translate(0,0) rotate(0deg); }
          50% { transform: translate(8px,-10px) rotate(6deg); }
        }
        .ay-float-chip {
          position: absolute;
          right: 12px;
          bottom: -12px;
          display: inline-flex;
          gap: 8px;
          align-items: center;
          padding: 10px 14px;
          border-radius: 14px;
          background: rgba(10, 16, 32, 0.95);
          border: 1px solid rgba(96,165,250,0.25);
          font-size: 12px;
          color: #dbe7ff;
          box-shadow: 0 12px 30px rgba(0,0,0,0.4);
          animation: chip-bob 4s ease-in-out infinite;
        }
        @keyframes chip-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        .ay-services {
          margin-top: 36px;
          border-radius: 18px;
          background: rgba(10, 16, 32, 0.85);
          border: 1px solid rgba(96,165,250,0.14);
          overflow: hidden;
          backdrop-filter: blur(12px);
        }
        .ay-services-head {
          padding: 14px 16px;
          font-size: 13px;
          color: #9aacc8;
          border-bottom: 1px solid rgba(96,165,250,0.1);
        }
        .ay-services-grid { display: grid; grid-template-columns: 1fr 1fr; }
        .ay-service {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 16px;
          color: #e0ecff;
          text-decoration: none;
          font-size: 13.5px;
          border-top: 1px solid rgba(96,165,250,0.07);
          border-right: 1px solid rgba(96,165,250,0.07);
          transition: background 0.2s, color 0.2s;
        }
        .ay-service:nth-child(2n) { border-right: none; }
        .ay-service .arr { color: #60a5fa; transition: transform 0.2s; }
        .ay-service:hover { background: rgba(59,130,246,0.1); }
        .ay-service:hover .arr { transform: translate(2px, -2px); }

        .ay-marquee {
          position: relative;
          z-index: 1;
          margin: 10px 0 20px;
          overflow: hidden;
          border-block: 1px solid rgba(96,165,250,0.15);
          background: linear-gradient(90deg, #1d4ed8, #2563eb, #3b82f6);
          color: #fff;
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
          color: #9aacc8;
          max-width: 34rem;
          margin-bottom: 18px;
        }
        .ay-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 16px;
          margin-bottom: 22px;
          font-size: 12px;
          color: #6b7f9e;
        }
        .ay-panel {
          border-radius: 22px;
          overflow: hidden;
          border: 1px solid rgba(96,165,250,0.14);
          min-height: 220px;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .ay-panel:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 50px rgba(37,99,235,0.12);
        }
        .ay-panel-dark { background: rgba(10, 16, 32, 0.9); }
        .ay-panel-soft {
          background: linear-gradient(160deg, #e8eefc, #dbe7ff);
          color: #0f172a;
        }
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
          animation: stack-sway 8s ease-in-out infinite;
        }
        @keyframes stack-sway {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(1.5deg); }
        }
        .sc {
          position: absolute;
          left: 50%;
          width: 70%;
          height: 88px;
          border-radius: 10px;
          background: linear-gradient(135deg, #dbe7ff, #bfdbfe);
          border: 1px solid rgba(37,99,235,0.15);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .sc1 { top: 8px; transform: translateX(-50%) rotate(-10deg); opacity: 0.7; }
        .sc2 { top: 28px; transform: translateX(-46%) rotate(-4deg); opacity: 0.85; }
        .sc3 { top: 48px; transform: translateX(-54%) rotate(3deg); }
        .sc4 { top: 70px; transform: translateX(-50%) rotate(8deg); background: #eff6ff; }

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
          border: 1px solid rgba(37,99,235,0.1);
          font-weight: 600;
          font-size: 13px;
          box-shadow: 0 8px 24px rgba(37,99,235,0.1);
          animation: node-pop 3.5s ease-in-out infinite;
        }
        .flow-node.accent {
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #fff;
          animation-delay: 0.4s;
        }
        .flow-node:nth-child(5) { animation-delay: 0.8s; }
        @keyframes node-pop {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .flow-line {
          width: 28px;
          height: 2px;
          background: #93c5fd;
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
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid rgba(96,165,250,0.12);
          transition: transform 0.25s;
        }
        .cg:hover { transform: translateY(-3px); }
        .cg.accent {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          border-color: transparent;
        }

        .ay-about .ay-punch {
          font-size: 1.15rem;
          font-weight: 560;
          color: #dbe7ff;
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
          background: linear-gradient(160deg, rgba(30,58,138,0.35), rgba(10,16,32,0.95));
          border: 1px solid rgba(96,165,250,0.2);
          box-shadow: 0 0 60px rgba(37,99,235,0.12);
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
          color: #6b7f9e;
          font-size: 12px;
        }

        @media (max-width: 720px) {
          .ay-nav-links { display: none; }
          .ay-mock-body { grid-template-columns: 1fr; }
          .ay-cloud-grid { grid-template-columns: 1fr; }
        }

        @media (prefers-reduced-motion: reduce) {
          .orb, .curve, .grid-fade, .blob, .ay-float-chip,
          .ay-stack-cards, .flow-node, .ay-marquee-track,
          .ay-h1-blue, .anim-fade-up, .anim-fade-down {
            animation: none !important;
          }
          .anim-fade-up, .anim-fade-down { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  );
}
