"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("demo@glassdeck.app");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session) router.replace("/app");
  }, [session, router]);

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Anmeldung fehlgeschlagen. Versuche demo@glassdeck.app / demo1234");
    } else {
      router.push("/app");
    }
  }

  async function handleMicrosoft() {
    setLoading(true);
    await signIn("azure-ad", { callbackUrl: "/app" });
    setLoading(false);
  }

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>Laden…</p>
      </div>
    );
  }

  return (
    <div style={{
      position: "fixed", inset: 0, display: "flex",
      alignItems: "center", justifyContent: "center", padding: "1.25rem", zIndex: 10
    }}>
      <div className="glass-strong" style={{
        width: "100%", maxWidth: 400, padding: "2rem 1.75rem",
        borderRadius: 22, position: "relative", overflow: "hidden"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1.6rem" }}>
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#2563eb"/>
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6"/>
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#60a5fa"/>
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#93c5fd"/>
          </svg>
          <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>GlassDeck</span>
        </div>

        <h1 style={{ fontSize: "1.45rem", fontWeight: 700, marginBottom: 4 }}>Anmelden</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          Melde dich an, um deine Präsentationen zu öffnen.
        </p>

        <form onSubmit={handleCredentials}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              E-Mail
            </label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@firma.com"
              required
            />
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              Passwort
            </label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && (
            <p style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: "0.75rem" }}>{error}</p>
          )}
          <button type="submit" className="btn" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Anmelden…" : "Anmelden"}
          </button>
        </form>

        <div style={{
          display: "flex", alignItems: "center", gap: "0.9rem",
          margin: "1.2rem 0", color: "var(--text-muted)", fontSize: "0.8rem"
        }}>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
          oder
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        </div>

        <button
          className="btn btn-ms"
          style={{ width: "100%" }}
          onClick={handleMicrosoft}
          disabled={loading}
        >
          <svg width="16" height="16" viewBox="0 0 21 21">
            <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
            <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
            <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
            <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
          </svg>
          Mit Microsoft anmelden
        </button>

        <p style={{ marginTop: "1.4rem", textAlign: "center", fontSize: "0.82rem", color: "var(--text-muted)" }}>
          Demo: <strong>demo@glassdeck.app</strong> / <strong>demo1234</strong>
        </p>
      </div>
    </div>
  );
}
