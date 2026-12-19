"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated" && !!session;

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        overflow: "auto",
        background: "#0a0a0a",
        color: "#f5f5f5",
      }}
    >
      {/* subtle line grid like ayont */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, black, transparent)",
        }}
      />

      {/* Floating nav pill */}
      <div style={{ position: "relative", zIndex: 10, padding: "20px 20px 0" }}>
        <header
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: "10px 14px 10px 18px",
            borderRadius: 999,
            background: "rgba(28,28,28,0.85)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 650, fontSize: 15 }}>
            <svg width="22" height="22" viewBox="0 0 36 36" fill="none" aria-hidden>
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#f5f5f5" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#a3a3a3" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#737373" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#525252" />
            </svg>
            GlassDeck
          </div>

          <nav
            style={{
              display: "flex",
              gap: 22,
              alignItems: "center",
              fontSize: 13,
              color: "#a3a3a3",
            }}
            className="hide-mobile-nav"
          >
            <a href="#features" style={{ color: "inherit", textDecoration: "none" }}>Features</a>
            <a href="#how" style={{ color: "inherit", textDecoration: "none" }}>How it works</a>
            <a href="#about" style={{ color: "inherit", textDecoration: "none" }}>About</a>
          </nav>

          <Link
            href={loggedIn ? "/app" : "/register"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              borderRadius: 999,
              background: "#f5f5f5",
              color: "#0a0a0a",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            {loggedIn ? "Open editor" : "Get started"}
            <span aria-hidden style={{ fontSize: 14 }}>↗</span>
          </Link>
        </header>
      </div>

      {/* Hero */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1180,
          margin: "0 auto",
          padding: "clamp(48px, 8vw, 100px) 24px 64px",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
          gap: "clamp(28px, 5vw, 56px)",
          alignItems: "center",
        }}
        className="hero-grid"
      >
        <div>
          <p
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.16,
              textTransform: "uppercase",
              color: "#737373",
              marginBottom: 22,
            }}
          >
            Presentations for the browser
          </p>

          <h1
            style={{
              fontSize: "clamp(3.2rem, 8vw, 5.6rem)",
              lineHeight: 0.95,
              fontWeight: 650,
              letterSpacing: -0.04,
              marginBottom: 10,
            }}
          >
            Slides.
          </h1>
          <h1
            style={{
              fontSize: "clamp(3.2rem, 8vw, 5.6rem)",
              lineHeight: 0.95,
              fontWeight: 650,
              letterSpacing: -0.04,
              marginBottom: 28,
              color: "#737373",
            }}
          >
            Reimagined.
          </h1>

          <p
            style={{
              fontSize: "clamp(1rem, 2vw, 1.15rem)",
              lineHeight: 1.65,
              color: "#a3a3a3",
              maxWidth: 460,
              marginBottom: 32,
            }}
          >
            Most decks look like yesterday. Too much text, zero impact. GlassDeck is modern web
            presentations — open a link and present. No download.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <Link
              href={loggedIn ? "/app" : "/register"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "14px 22px",
                borderRadius: 999,
                background: "#f5f5f5",
                color: "#0a0a0a",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {loggedIn ? "Continue to editor" : "Start free"}
              <span aria-hidden>↗</span>
            </Link>
            <a
              href="#features"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "14px 18px",
                color: "#d4d4d4",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              Explore features
              <span aria-hidden style={{ opacity: 0.7 }}>↓</span>
            </a>
          </div>
        </div>

        {/* Product card mock */}
        <div style={{ position: "relative" }}>
          <div
            style={{
              borderRadius: 22,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "linear-gradient(160deg, #1a1a1a 0%, #0f0f0f 100%)",
              boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
              aspectRatio: "4/3",
              padding: "22px 22px 18px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#e5e5e5" }}>GlassDeck</span>
              <span style={{ fontSize: 11, color: "#737373" }}>Browser present</span>
            </div>
            <div
              style={{
                flex: 1,
                borderRadius: 14,
                background: "#fafafa",
                color: "#171717",
                padding: "28px 26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: 0.12, textTransform: "uppercase", color: "#737373", marginBottom: 10 }}>
                Your next deck
              </div>
              <div style={{ fontSize: "clamp(1.4rem, 2.4vw, 1.85rem)", fontWeight: 650, lineHeight: 1.15, marginBottom: 10 }}>
                Built to stick.
              </div>
              <p style={{ fontSize: 13, color: "#525252", lineHeight: 1.5, maxWidth: 260 }}>
                Themes, motion, notes — present from any link.
              </p>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
              <span style={{ fontSize: 11, color: "#737373" }}>.gd · cloud · offline</span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#0a0a0a",
                  background: "#f5f5f5",
                  borderRadius: 999,
                  padding: "6px 10px",
                }}
              >
                Present →
              </span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              right: 12,
              bottom: -14,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 14,
              background: "rgba(28,28,28,0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              fontSize: 12,
              color: "#d4d4d4",
              boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
            }}
          >
            Open a link. Present.
            <span aria-hidden>↗</span>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section
        id="features"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1100,
          margin: "0 auto",
          padding: "24px 24px 80px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 1,
            background: "rgba(255,255,255,0.06)",
            borderRadius: 20,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
          className="feature-strip"
        >
          {[
            { t: "Browser-native", d: "No install" },
            { t: "Cloud decks", d: "Per account" },
            { t: "Motion", d: "Transitions" },
            { t: ".gd files", d: "Yours to keep" },
          ].map((item) => (
            <div key={item.t} style={{ background: "#111", padding: "22px 20px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{item.t}</div>
              <div style={{ fontSize: 12, color: "#737373" }}>{item.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How */}
      <section
        id="how"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1100,
          margin: "0 auto",
          padding: "0 24px 90px",
        }}
      >
        <p style={{ fontSize: 11, letterSpacing: 0.14, textTransform: "uppercase", color: "#737373", marginBottom: 12 }}>
          How it works
        </p>
        <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 650, letterSpacing: -0.03, marginBottom: 28, maxWidth: 480 }}>
          Three steps. Then present.
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 16,
          }}
          className="steps-grid"
        >
          {[
            { n: "01", t: "Create account", d: "Register free. Your decks stay with you." },
            { n: "02", t: "Build the deck", d: "Slides, themes, notes, images, motion." },
            { n: "03", t: "Hit Present", d: "Fullscreen. Keyboard. Share the link." },
          ].map((s) => (
            <div
              key={s.n}
              style={{
                borderRadius: 18,
                padding: "24px 22px",
                background: "#111",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div style={{ fontSize: 12, color: "#737373", marginBottom: 14, fontWeight: 600 }}>{s.n}</div>
              <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{s.t}</div>
              <p style={{ fontSize: 13.5, color: "#a3a3a3", lineHeight: 1.55 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About / pitch */}
      <section
        id="about"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 900,
          margin: "0 auto",
          padding: "0 24px 100px",
        }}
      >
        <p style={{ fontSize: 11, letterSpacing: 0.14, textTransform: "uppercase", color: "#737373", marginBottom: 14 }}>
          The idea
        </p>
        <h2 style={{ fontSize: "clamp(1.9rem, 4.2vw, 2.8rem)", fontWeight: 650, letterSpacing: -0.03, lineHeight: 1.15, marginBottom: 18 }}>
          We had an idea: rethink presentations.
        </h2>
        <p style={{ fontSize: 16, color: "#a3a3a3", lineHeight: 1.7, marginBottom: 14 }}>
          Most slides look like yesterday. Too much text, zero impact.
        </p>
        <p style={{ fontSize: 16, color: "#a3a3a3", lineHeight: 1.7, marginBottom: 14 }}>
          GlassDeck is a glass-first web deck tool. You open a link and present — right in the browser.
        </p>
        <p style={{ fontSize: 17, color: "#e5e5e5", fontWeight: 500, lineHeight: 1.6 }}>
          The result: slides that stick.
        </p>
      </section>

      {/* CTA */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1100,
          margin: "0 auto 40px",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            borderRadius: 28,
            padding: "clamp(36px, 6vw, 56px)",
            background: "#111",
            border: "1px solid rgba(255,255,255,0.07)",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 650, letterSpacing: -0.03, marginBottom: 12 }}>
            Let&apos;s ship better decks.
          </h2>
          <p style={{ color: "#a3a3a3", marginBottom: 26, maxWidth: 420, marginLeft: "auto", marginRight: "auto", lineHeight: 1.6 }}>
            {loggedIn
              ? "Jump back in and keep building."
              : "Create a free account and present from the browser in minutes."}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href={loggedIn ? "/app" : "/register"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "14px 22px",
                borderRadius: 999,
                background: "#f5f5f5",
                color: "#0a0a0a",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              {loggedIn ? "Open editor" : "Get started"}
              <span aria-hidden>↗</span>
            </Link>
            {!loggedIn && (
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "14px 20px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#e5e5e5",
                  textDecoration: "none",
                  fontSize: 14,
                }}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1100,
          margin: "0 auto",
          padding: "24px 24px 40px",
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          color: "#737373",
          fontSize: 12,
        }}
      >
        <span>© {new Date().getFullYear()} GlassDeck</span>
        <span>Present in the browser. Slides that stick.</span>
      </footer>

      <style>{`
        @media (max-width: 900px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
          }
          .feature-strip {
            grid-template-columns: 1fr 1fr !important;
          }
          .steps-grid {
            grid-template-columns: 1fr !important;
          }
          .hide-mobile-nav {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
