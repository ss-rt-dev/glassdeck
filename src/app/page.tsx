"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import NetworkBackground from "@/components/NetworkBackground";

function GlassDeckLogo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden>
      <rect x="2" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
      <rect x="20" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
      <rect x="2" y="20" width="14" height="14" rx="3" fill="#818cf8" />
      <rect x="20" y="20" width="14" height="14" rx="3" fill="#a5b4fc" />
    </svg>
  );
}

export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;
  const startHref = loggedIn ? "/app" : "/register";

  return (
    <div className="beta-lp">
      <NetworkBackground />

      <div className="beta-lp-inner">
        <header className="beta-nav">
          <Link href="/" className="beta-brand">
            <GlassDeckLogo size={20} />
            GlassDeck
            <span className="beta-pill">Beta</span>
          </Link>

          <div className="beta-nav-right">
            {!loggedIn && (
              <Link href="/login" className="beta-link">
                Sign in
              </Link>
            )}
            <Link href={startHref} className="beta-cta">
              {loggedIn ? "Open app" : "Join the beta"}
            </Link>
          </div>
        </header>

        <main className="beta-main">
          <div className="beta-status">
            <span className="beta-dot" />
            Public beta · early access
          </div>

          <h1>
            Presentations
            <br />
            for the browser.
          </h1>

          <p className="beta-sub">
            GlassDeck is a new web tool for slides — still in beta.
            Things will change. Feedback helps shape what comes next.
          </p>

          <p className="beta-student">Von Schüler für Schüler</p>

          <div className="beta-actions">
            <Link href={startHref} className="beta-cta beta-cta-lg">
              {loggedIn ? "Continue to editor" : "Start free in beta"}
            </Link>
            <Link href="/legal" className="beta-link muted">
              Legal
            </Link>
          </div>

          <div className="beta-card">
            <div className="beta-card-row">
              <span className="beta-k">Status</span>
              <span>Beta — not a finished product</span>
            </div>
            <div className="beta-card-row">
              <span className="beta-k">Who</span>
              <span>Made by students, for students</span>
            </div>
            <div className="beta-card-row">
              <span className="beta-k">What works</span>
              <span>Edit · present · save · download .gd</span>
            </div>
            <div className="beta-card-row">
              <span className="beta-k">Expect</span>
              <span>Bugs, missing features, fast updates</span>
            </div>
          </div>
        </main>

        <footer className="beta-foot">
          <span>© {new Date().getFullYear()} GlassDeck · Beta</span>
          <Link href="/legal">Legal</Link>
        </footer>
      </div>

      <style>{`
        .beta-lp {
          position: relative;
          min-height: 100vh;
          color: #e9eef7;
          font-family: "DM Sans", system-ui, -apple-system, sans-serif;
        }
        .beta-lp-inner {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          max-width: 720px;
          margin: 0 auto;
          padding: 0 20px;
          background: linear-gradient(
            180deg,
            rgba(7, 9, 13, 0.55) 0%,
            rgba(7, 9, 13, 0.72) 45%,
            rgba(7, 9, 13, 0.88) 100%
          );
        }
        .beta-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 22px 0 8px;
          gap: 12px;
        }
        .beta-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: #f2f5fa;
          font-weight: 700;
          font-size: 15px;
        }
        .beta-pill {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #0b1220;
          background: #7db0ff;
          padding: 2px 7px;
          border-radius: 999px;
        }
        .beta-nav-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .beta-link {
          color: #c5d0e0;
          font-size: 13px;
          text-decoration: none;
        }
        .beta-link:hover { color: #fff; }
        .beta-link.muted { color: #8a96a8; }
        .beta-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 14px;
          border-radius: 8px;
          background: #3d8bfd;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .beta-cta:hover { background: #5ca0ff; }
        .beta-cta-lg {
          padding: 12px 18px;
          font-size: 14px;
        }
        .beta-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 32px 0 40px;
        }
        .beta-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          font-size: 12px;
          font-weight: 600;
          color: #9eb6d8;
          border: 1px solid rgba(125, 176, 255, 0.28);
          background: rgba(61, 139, 253, 0.08);
          padding: 6px 11px;
          border-radius: 999px;
          margin-bottom: 22px;
        }
        .beta-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #5b9dff;
          box-shadow: 0 0 0 4px rgba(91, 157, 255, 0.18);
          animation: betaPulse 1.8s ease-in-out infinite;
        }
        @keyframes betaPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        .beta-main h1 {
          font-size: clamp(2.5rem, 8vw, 3.75rem);
          line-height: 1.05;
          letter-spacing: -0.035em;
          font-weight: 700;
          margin-bottom: 16px;
        }
        .beta-sub {
          max-width: 28rem;
          font-size: 1.05rem;
          line-height: 1.55;
          color: #9aa6b8;
          margin-bottom: 10px;
        }
        .beta-student {
          font-size: 13px;
          font-weight: 600;
          color: #c5d0e0;
          margin-bottom: 26px;
        }
        .beta-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          align-items: center;
          margin-bottom: 28px;
        }
        .beta-card {
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(12, 16, 24, 0.72);
          border-radius: 12px;
          padding: 6px 0;
          backdrop-filter: blur(8px);
        }
        .beta-card-row {
          display: grid;
          grid-template-columns: 110px 1fr;
          gap: 10px;
          padding: 10px 16px;
          font-size: 13.5px;
          color: #c5d0e0;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .beta-card-row:first-child { border-top: none; }
        .beta-k {
          color: #7d8a9c;
          font-weight: 600;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .beta-foot {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 18px 0 24px;
          font-size: 12px;
          color: #6b7688;
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        .beta-foot a {
          color: #8a96a8;
          text-decoration: none;
        }
        @media (max-width: 520px) {
          .beta-card-row {
            grid-template-columns: 1fr;
            gap: 2px;
          }
        }
      `}</style>
    </div>
  );
}
