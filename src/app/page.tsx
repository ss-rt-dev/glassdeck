"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (session) router.replace("/app");
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1 }}>
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  if (session) return null;

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        overflow: "auto",
        padding: "2rem 1.25rem 3rem",
      }}
    >
      <header
        style={{
          maxWidth: 960,
          margin: "0 auto 3rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 18 }}>
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
          </svg>
          GlassDeck
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link
            href="/login"
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              color: "#e5e7eb",
              textDecoration: "none",
              fontSize: 14,
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Sign in
          </Link>
          <Link
            href="/register"
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              background: "#0078d4",
              color: "#fff",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Get started
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 720, margin: "0 auto" }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: 0.08,
            textTransform: "uppercase",
            color: "#60a5fa",
            marginBottom: 14,
          }}
        >
          Rethinking presentations
        </p>
        <h1
          style={{
            fontSize: "clamp(2rem, 5vw, 3rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: 18,
          }}
        >
          We had an idea: rethink presentations.
        </h1>
        <p style={{ fontSize: "1.1rem", lineHeight: 1.65, color: "var(--text-muted)", marginBottom: 16 }}>
          Most slides look like yesterday. Too much text, zero impact.
        </p>
        <p style={{ fontSize: "1.1rem", lineHeight: 1.65, color: "var(--text-muted)", marginBottom: 16 }}>
          That&apos;s why we&apos;re building <strong style={{ color: "#f3f3f3" }}>GlassDeck</strong>. Modern web
          presentations with a glass look. You open a link and present — right in the browser, no download.
        </p>
        <p style={{ fontSize: "1.15rem", lineHeight: 1.65, color: "#e5e7eb", fontWeight: 500, marginBottom: 28 }}>
          The result: slides that stick.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 40 }}>
          <Link
            href="/register"
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              background: "#0078d4",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Create free account
          </Link>
          <Link
            href="/login"
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#e5e7eb",
              textDecoration: "none",
              fontSize: 15,
            }}
          >
            Sign in
          </Link>
        </div>

        <div
          className="glass"
          style={{
            borderRadius: 16,
            padding: "1.25rem 1.4rem",
            fontSize: 14,
            color: "var(--text-muted)",
            lineHeight: 1.6,
          }}
        >
          We&apos;re building GlassDeck in public. Follow along for day two.
        </div>
      </main>
    </div>
  );
}
