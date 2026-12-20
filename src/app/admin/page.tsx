"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = {
  flags: Record<string, boolean>;
  presentationsCount: number | null;
  usersCount: number | null;
  error: string | null;
  time: string;
};

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  async function loadSession() {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = await res.json();
      setAuthed(!!data.ok);
      if (data.ok) await loadStats();
    } catch {
      setAuthed(false);
    } finally {
      setChecking(false);
    }
  }

  async function loadStats() {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setStats(data);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    loadSession();
  }, []);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Login failed");
        return;
      }
      setPassword("");
      setAuthed(true);
      await loadStats();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function onLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setStats(null);
  }

  if (checking) {
    return (
      <div className="gs-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          background: "var(--bg)",
        }}
      >
        <div
          className="glass-strong"
          style={{
            width: "100%",
            maxWidth: 380,
            borderRadius: 16,
            padding: "2rem 1.75rem",
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>GlassDeck Admin</div>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>
              Restricted access
            </p>
          </div>
          <form onSubmit={onLogin}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>
              Username
            </label>
            <input
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              style={{ marginBottom: 14 }}
            />
            <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>
              Password
            </label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={{ marginBottom: 16 }}
            />
            {error && (
              <p style={{ color: "#d93025", fontSize: 13, marginBottom: 12 }}>{error}</p>
            )}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <p style={{ marginTop: 16, textAlign: "center", fontSize: 12 }}>
            <Link href="/" style={{ color: "var(--accent)" }}>
              ← Back to site
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="gs-shell" style={{ minHeight: "100vh" }}>
      <header
        className="gs-topbar"
        style={{ justifyContent: "space-between", padding: "0 16px" }}
      >
        <div style={{ fontWeight: 700 }}>GlassDeck Admin</div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link href="/app" style={{ fontSize: 13, color: "var(--accent)" }}>
            Open app
          </Link>
          <button className="gs-chip-btn" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Dashboard</h1>
        <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 20 }}>
          Signed in as <strong>admin</strong>
          {stats?.time ? ` · ${new Date(stats.time).toLocaleString()}` : ""}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div className="gs-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Presentations</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
              {stats?.presentationsCount ?? "—"}
            </div>
          </div>
          <div className="gs-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Users (sample)</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
              {stats?.usersCount ?? "—"}
            </div>
          </div>
        </div>

        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>Environment</h2>
        <div className="gs-card" style={{ padding: 16 }}>
          {stats?.flags ? (
            <ul style={{ listStyle: "none", fontSize: 13, lineHeight: 1.8 }}>
              {Object.entries(stats.flags).map(([k, v]) => (
                <li key={k}>
                  <span style={{ color: v ? "var(--ok)" : "#d93025" }}>{v ? "●" : "○"}</span>{" "}
                  {k}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No data</p>
          )}
          {stats?.error && (
            <p style={{ color: "#d93025", fontSize: 12, marginTop: 8 }}>{stats.error}</p>
          )}
        </div>

        <div style={{ marginTop: 20 }}>
          <button className="gs-chip-btn" onClick={loadStats}>
            Refresh stats
          </button>
        </div>
      </main>
    </div>
  );
}
