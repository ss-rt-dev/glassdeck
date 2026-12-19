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
        padding: "1.25rem 1.25rem 4rem",
      }}
    >
      {/* Nav */}
      <header
        className="glass-strong"
        style={{
          maxWidth: 1080,
          margin: "0 auto 2.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          padding: "12px 16px",
          borderRadius: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 17 }}>
          <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden>
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#818cf8" />
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#a5b4fc" />
          </svg>
          GlassDeck
        </div>
        <nav style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <a href="#features" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: 13, padding: "6px 8px" }}>
            Features
          </a>
          <a href="#how" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: 13, padding: "6px 8px" }}>
            How it works
          </a>
          {loggedIn ? (
            <Link
              href="/app"
              style={{
                padding: "8px 16px",
                borderRadius: 10,
                background: "linear-gradient(135deg,#3b82f6,#6366f1)",
                color: "#fff",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Open editor
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  color: "#e5e7eb",
                  textDecoration: "none",
                  fontSize: 13,
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#3b82f6,#6366f1)",
                  color: "#fff",
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <main style={{ maxWidth: 1080, margin: "0 auto" }}>
        <section style={{ maxWidth: 720, marginBottom: 56 }}>
          <p
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 0.12,
              textTransform: "uppercase",
              color: "#60a5fa",
              marginBottom: 14,
            }}
          >
            Rethinking presentations
          </p>
          <h1
            style={{
              fontSize: "clamp(2.1rem, 5.5vw, 3.4rem)",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: -0.03,
              marginBottom: 18,
            }}
          >
            We had an idea: rethink presentations.
          </h1>
          <p style={{ fontSize: "1.1rem", lineHeight: 1.65, color: "var(--text-muted)", marginBottom: 14 }}>
            Most slides look like yesterday. Too much text, zero impact.
          </p>
          <p style={{ fontSize: "1.1rem", lineHeight: 1.65, color: "var(--text-muted)", marginBottom: 14 }}>
            That&apos;s why we&apos;re building <strong style={{ color: "#f3f3f3" }}>GlassDeck</strong>. Modern web
            presentations with a glass look. You open a link and present — right in the browser, no download.
          </p>
          <p style={{ fontSize: "1.15rem", lineHeight: 1.65, color: "#e8edf8", fontWeight: 500, marginBottom: 28 }}>
            The result: slides that stick.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
            {loggedIn ? (
              <Link
                href="/app"
                style={{
                  padding: "13px 22px",
                  borderRadius: 12,
                  background: "linear-gradient(135deg,#3b82f6,#6366f1)",
                  color: "#fff",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: 15,
                  boxShadow: "0 10px 28px rgba(59,130,246,0.35)",
                }}
              >
                Continue to editor
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  style={{
                    padding: "13px 22px",
                    borderRadius: 12,
                    background: "linear-gradient(135deg,#3b82f6,#6366f1)",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: 15,
                    boxShadow: "0 10px 28px rgba(59,130,246,0.35)",
                  }}
                >
                  Create free account
                </Link>
                <Link
                  href="/login"
                  style={{
                    padding: "13px 22px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "#e5e7eb",
                    textDecoration: "none",
                    fontSize: 15,
                    background: "rgba(255,255,255,0.04)",
                  }}
                >
                  Sign in
                </Link>
              </>
            )}
          </div>

          <div
            className="glass"
            style={{
              borderRadius: 14,
              padding: "1rem 1.25rem",
              fontSize: 14,
              color: "var(--text-muted)",
              lineHeight: 1.55,
              maxWidth: 520,
            }}
          >
            We&apos;re building GlassDeck in public. Follow along for day two.
          </div>
        </section>

        {/* Features */}
        <section id="features" style={{ marginBottom: 56 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>What you get</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 22, maxWidth: 520 }}>
            Built for the browser — not a desktop install from 2007.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 14,
            }}
          >
            {[
              {
                title: "Present in the browser",
                body: "Open a link and go fullscreen. No downloads, no plugins.",
              },
              {
                title: "Glass-first design",
                body: "Clean dark UI with glass panels — made for modern screens.",
              },
              {
                title: "Themes & motion",
                body: "Themes, transitions, and animations you can apply per slide.",
              },
              {
                title: "Notes while you speak",
                body: "Presenter notes in the editor and on the N key in show mode.",
              },
              {
                title: "Cloud per account",
                body: "Save decks to your account so they follow you across devices.",
              },
              {
                title: "Own file format",
                body: "Export and import .gd / .gdf — your deck, your file.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="glass"
                style={{ borderRadius: 16, padding: "1.2rem 1.25rem" }}
              >
                <h3 style={{ fontSize: 15, fontWeight: 650, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--text-muted)" }}>{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" style={{ marginBottom: 56 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>How it works</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            {[
              { step: "1", title: "Create an account", body: "Register with email — free to start." },
              { step: "2", title: "Build your deck", body: "Add slides, themes, notes, images." },
              { step: "3", title: "Hit Present", body: "Fullscreen show with keyboard controls." },
            ].map((s) => (
              <div
                key={s.step}
                className="glass-strong"
                style={{ borderRadius: 16, padding: "1.25rem" }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(59,130,246,0.25)",
                    color: "#93c5fd",
                    fontWeight: 700,
                    fontSize: 14,
                    marginBottom: 12,
                  }}
                >
                  {s.step}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 650, marginBottom: 6 }}>{s.title}</h3>
                <p style={{ fontSize: 13.5, color: "var(--text-muted)", lineHeight: 1.5 }}>{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section
          className="glass-strong"
          style={{
            borderRadius: 20,
            padding: "2rem 1.5rem",
            textAlign: "center",
            marginBottom: 40,
          }}
        >
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Ready when you are</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 20, maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>
            {loggedIn
              ? "Jump back into your presentations anytime."
              : "Create an account and ship your first deck in minutes."}
          </p>
          <Link
            href={loggedIn ? "/app" : "/register"}
            style={{
              display: "inline-block",
              padding: "12px 22px",
              borderRadius: 12,
              background: "linear-gradient(135deg,#3b82f6,#6366f1)",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            {loggedIn ? "Open editor" : "Get started free"}
          </Link>
        </section>

        <footer
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            color: "var(--text-muted)",
            fontSize: 12,
            paddingTop: 8,
          }}
        >
          <span>© {new Date().getFullYear()} GlassDeck</span>
          <span>Present in the browser. Slides that stick.</span>
        </footer>
      </main>
    </div>
  );
}
