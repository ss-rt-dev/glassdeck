"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session) router.replace("/app");
  }, [status, session, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // portal "app" accepts both GlassDeck email accounts and GDID usernames
    const result = await signIn("credentials", {
      email: identifier.trim(),
      password,
      portal: "app",
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid GlassDeckID, email, or password.");
      return;
    }

    router.replace("/app");
  }

  if (status === "loading") {
    return (
      <div
        style={{
          display: "flex",
          height: "100vh",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        className="glass-strong"
        style={{ width: "100%", maxWidth: 400, borderRadius: 16, padding: "2rem 1.75rem" }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "inherit",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#3b82f6" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#60a5fa" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#818cf8" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#a5b4fc" />
            </svg>
            GlassDeck
          </Link>
          <p style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 10 }}>
            Sign in with GlassDeckID or email
          </p>
        </div>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 500,
                color: "var(--text-muted)",
                marginBottom: 6,
              }}
            >
              GlassDeckID or email
            </label>
            <input
              className="form-input"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="username or you@example.com"
              required
              autoComplete="username"
            />
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 500,
                color: "var(--text-muted)",
                marginBottom: 6,
              }}
            >
              Password
            </label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              autoComplete="current-password"
            />
          </div>

          {error && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
          No account yet?{" "}
          <Link href="/register" style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }}>
            Create one
          </Link>
        </p>
        <p style={{ marginTop: 10, fontSize: 12, color: "var(--text-muted)", textAlign: "center" }}>
          <Link href="/gdid" style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }}>
            GlassDeckID portal
          </Link>
        </p>
      </div>
    </div>
  );
}
