"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * GlassDeck IAM authentication portal.
 * Separate from consumer /login — only identities with source=iam.
 */
export default function IamPortalPage() {
  const { status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<"choose" | "password">("choose");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/app");
    }
  }, [status, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await signIn("credentials", {
        email: username.trim(),
        password,
        portal: "iam",
        redirect: false,
      });
      if (res?.error) {
        setError("Anmeldung fehlgeschlagen. Benutzername oder Passwort falsch.");
        return;
      }
      router.replace("/app");
    } catch {
      setError("Netzwerkfehler");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f5f5",
        color: "#222",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "48px 16px 32px",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 36,
              height: 36,
              background: "#c8102e",
              borderRadius: 4,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="7" stroke="#fff" strokeWidth="2" />
              <path d="M12 8v5l3 2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontWeight: 700, letterSpacing: 1, fontSize: 15, color: "#444" }}>
              IDENTITY AND ACCESS MANAGEMENT
            </div>
            <div style={{ fontSize: 13, color: "#888", fontStyle: "italic" }}>
              GlassDeck authentication portal
            </div>
          </div>
        </div>
      </div>

      <p style={{ textAlign: "center", maxWidth: 420, fontSize: 15, color: "#333", marginBottom: 28, lineHeight: 1.45 }}>
        Bitte wählen Sie den Identity Provider, bei dem Sie sich authentifizieren möchten:
      </p>

      <div style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* IAM username/password IdP */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: 4,
            padding: "28px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  background: "#c8102e",
                  borderRadius: 3,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="7" stroke="#fff" strokeWidth="2" />
                </svg>
              </span>
              <span style={{ fontSize: 28, fontWeight: 700, color: "#555", letterSpacing: 2 }}>IAM</span>
            </div>
            <p style={{ fontSize: 14, color: "#777", marginTop: 4 }}>
              Authentifizierung mit Benutzername und Passwort
            </p>
          </div>

          {step === "choose" ? (
            <div style={{ textAlign: "center" }}>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                style={{
                  width: "100%",
                  maxWidth: 220,
                  padding: "8px 10px",
                  border: "1px solid #1a73e8",
                  borderRadius: 2,
                  fontSize: 14,
                  marginBottom: 14,
                  outline: "none",
                }}
              />
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (!username.trim()) {
                      setError("Bitte Benutzername eingeben");
                      return;
                    }
                    setError("");
                    setStep("password");
                  }}
                  style={{
                    background: "#c8102e",
                    color: "#fff",
                    border: "none",
                    padding: "10px 28px",
                    fontSize: 14,
                    fontWeight: 600,
                    borderRadius: 2,
                    cursor: "pointer",
                  }}
                >
                  Anmelden
                </button>
              </div>
              {error && step === "choose" && (
                <p style={{ color: "#c8102e", fontSize: 12, marginTop: 10 }}>{error}</p>
              )}
            </div>
          ) : (
            <form onSubmit={onSubmit} style={{ textAlign: "center" }}>
              <p style={{ fontSize: 13, color: "#555", marginBottom: 10 }}>
                Benutzer: <strong>{username}</strong>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStep("choose");
                    setPassword("");
                    setError("");
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#1a73e8",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  ändern
                </button>
              </p>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passwort"
                autoFocus
                required
                style={{
                  width: "100%",
                  maxWidth: 220,
                  padding: "8px 10px",
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  fontSize: 14,
                  marginBottom: 14,
                  outline: "none",
                }}
              />
              {error && (
                <p style={{ color: "#c8102e", fontSize: 12, marginBottom: 10 }}>{error}</p>
              )}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: "#c8102e",
                    color: "#fff",
                    border: "none",
                    padding: "10px 28px",
                    fontSize: 14,
                    fontWeight: 600,
                    borderRadius: 2,
                    cursor: "pointer",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? "…" : "Anmelden"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Placeholder second IdP card (future) */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: 4,
            padding: "28px 24px",
            opacity: 0.55,
            textAlign: "center",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1, marginBottom: 8 }}>
            <span style={{ color: "#222" }}>GLASS</span>
            <span style={{ color: "#1a73e8" }}>DECK</span>
          </div>
          <p style={{ fontSize: 13, color: "#777" }}>
            Weitere Identity Provider (SSO / eID) folgen in einer späteren Version.
          </p>
        </div>
      </div>

      <p style={{ marginTop: 32, fontSize: 12, color: "#999" }}>
        <Link href="/login" style={{ color: "#666" }}>
          GlassDeck App-Login
        </Link>
        {" · "}
        <Link href="/" style={{ color: "#666" }}>
          Startseite
        </Link>
      </p>
    </div>
  );
}
