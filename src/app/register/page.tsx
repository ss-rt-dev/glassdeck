"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

const USERS_KEY = "glassdeck-users";

function saveLocalUser(email: string, name: string) {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list.filter((u: any) => u.email !== email) : [];
    next.push({ email, name, createdAt: new Date().toISOString() });
    localStorage.setItem(USERS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export default function RegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session) router.replace("/app");
  }, [session, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    saveLocalUser(email.toLowerCase(), name.trim() || email.split("@")[0]);

    const res = await signIn("credentials", {
      email,
      password,
      name: name.trim() || email.split("@")[0],
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError("Could not create account. Try again.");
    } else {
      router.push("/app");
    }
  }

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1 }}>
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.25rem",
        zIndex: 10,
      }}
    >
      <div
        className="glass-strong"
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "2rem 1.75rem",
          borderRadius: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1.5rem" }}>
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
            <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
            <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
            <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
          </svg>
          <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>GlassDeck</span>
        </div>

        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: 4 }}>Create account</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.4rem" }}>
          Modern web presentations. Slides that stick.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              Name
            </label>
            <input
              className="form-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              Email
            </label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              autoComplete="email"
            />
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              Password
            </label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
              autoComplete="new-password"
            />
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>
              Confirm password
            </label>
            <input
              className="form-input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              required
              autoComplete="new-password"
            />
          </div>

          {error && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
