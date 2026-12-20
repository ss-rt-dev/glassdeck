"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

/** GlassDeckID (GDID) authentication portal */
export default function GdidPortalPage() {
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
        portal: "gdid",
        redirect: false,
      });
      if (res?.error) {
        setError("Sign-in failed. Wrong username or password.");
        return;
      }
      router.replace("/app");
    } catch {
      setError("Network error");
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
              background: "#1d4ed8",
              borderRadius: 8,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: 11,
            }}
          >
            GD
          </span>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontWeight: 700, letterSpacing: 0.5, fontSize: 15, color: "#1e293b" }}>
              GlassDeckID
            </div>
            <div style={{ fontSize: 13, color: "#64748b" }}>GDID authentication portal</div>
          </div>
        </div>
      </div>

      <p
        style={{
          textAlign: "center",
          maxWidth: 420,
          fontSize: 15,
          color: "#334155",
          marginBottom: 28,
          lineHeight: 1.45,
        }}
      >
        Sign in with your GlassDeckID (GDID) to open the editor.
      </p>

      <div style={{ width: "100%", maxWidth: 400 }}>
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: "28px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", letterSpacing: 1 }}>
              GDID
            </div>
            <p style={{ fontSize: 14, color: "#64748b", marginTop: 6 }}>
              Username and password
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
                  maxWidth: 240,
                  padding: "10px 12px",
                  border: "1px solid #93c5fd",
                  borderRadius: 8,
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
                      setError("Enter your username");
                      return;
                    }
                    setError("");
                    setStep("password");
                  }}
                  style={{
                    background: "#1d4ed8",
                    color: "#fff",
                    border: "none",
                    padding: "10px 28px",
                    fontSize: 14,
                    fontWeight: 600,
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  Continue
                </button>
              </div>
              {error && step === "choose" && (
                <p style={{ color: "#dc2626", fontSize: 12, marginTop: 10 }}>{error}</p>
              )}
            </div>
          ) : (
            <form onSubmit={onSubmit} style={{ textAlign: "center" }}>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 10 }}>
                GDID: <strong>{username}</strong>{" "}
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
                    color: "#2563eb",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  change
                </button>
              </p>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoFocus
                required
                style={{
                  width: "100%",
                  maxWidth: 240,
                  padding: "10px 12px",
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                  fontSize: 14,
                  marginBottom: 14,
                  outline: "none",
                }}
              />
              {error && (
                <p style={{ color: "#dc2626", fontSize: 12, marginBottom: 10 }}>{error}</p>
              )}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: "#1d4ed8",
                    color: "#fff",
                    border: "none",
                    padding: "10px 28px",
                    fontSize: 14,
                    fontWeight: 600,
                    borderRadius: 8,
                    cursor: "pointer",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? "…" : "Sign in"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <p style={{ marginTop: 28, fontSize: 12, color: "#94a3b8" }}>
        <Link href="/login" style={{ color: "#64748b" }}>
          App login
        </Link>
        {" · "}
        <Link href="/" style={{ color: "#64748b" }}>
          Home
        </Link>
      </p>
    </div>
  );
}
