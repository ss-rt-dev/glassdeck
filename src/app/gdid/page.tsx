"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function GdidPortalPage() {
  const { status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<"choose" | "password">("choose");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace("/app");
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
    <div className="gdid-portal">
      <div className="gdid-portal-bg" aria-hidden />

      <div className="gdid-portal-inner">
        <div className="gdid-brand">
          <span className="gdid-mark">GD</span>
          <div>
            <div className="gdid-brand-title">GlassDeckID</div>
            <div className="gdid-brand-sub">GDID authentication portal</div>
          </div>
        </div>

        <p className="gdid-lead">Sign in with your GlassDeckID to open the editor.</p>

        <div className="gdid-card glass-panel">
          <div className="gdid-card-head">
            <div className="gdid-card-title">GDID</div>
            <p>Username and password</p>
          </div>

          {step === "choose" ? (
            <div className="gdid-form">
              <input
                className="gdid-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
              />
              <button
                type="button"
                className="gdid-btn"
                onClick={() => {
                  if (!username.trim()) {
                    setError("Enter your username");
                    return;
                  }
                  setError("");
                  setStep("password");
                }}
              >
                Continue
              </button>
              {error && <p className="gdid-error">{error}</p>}
            </div>
          ) : (
            <form className="gdid-form" onSubmit={onSubmit}>
              <p className="gdid-userline">
                GDID: <strong>{username}</strong>{" "}
                <button
                  type="button"
                  className="gdid-linkbtn"
                  onClick={() => {
                    setStep("choose");
                    setPassword("");
                    setError("");
                  }}
                >
                  change
                </button>
              </p>
              <input
                className="gdid-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoFocus
                required
                autoComplete="current-password"
              />
              {error && <p className="gdid-error">{error}</p>}
              <button type="submit" className="gdid-btn" disabled={loading}>
                {loading ? "…" : "Sign in"}
              </button>
            </form>
          )}
        </div>

        <p className="gdid-footer">
          <Link href="/login">App login</Link>
          <span>·</span>
          <Link href="/">Home</Link>
        </p>
      </div>

      <style jsx>{`
        .gdid-portal {
          min-height: 100vh;
          position: relative;
          color: #e8eaed;
          font-family: system-ui, -apple-system, Segoe UI, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
          overflow: hidden;
        }
        .gdid-portal-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(37, 99, 235, 0.35), transparent 55%),
            radial-gradient(ellipse 70% 50% at 80% 90%, rgba(99, 102, 241, 0.25), transparent 50%),
            #05070d;
          z-index: 0;
        }
        .gdid-portal-inner {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 400px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .gdid-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
        }
        .gdid-mark {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, #3b82f6, #6366f1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 12px;
          color: #fff;
          box-shadow: 0 0 24px rgba(59, 130, 246, 0.4);
        }
        .gdid-brand-title {
          font-weight: 700;
          font-size: 16px;
          letter-spacing: 0.3px;
        }
        .gdid-brand-sub {
          font-size: 13px;
          color: rgba(232, 234, 237, 0.55);
        }
        .gdid-lead {
          text-align: center;
          font-size: 14px;
          color: rgba(232, 234, 237, 0.7);
          margin-bottom: 22px;
          line-height: 1.45;
        }
        .gdid-card {
          width: 100%;
          border-radius: 16px;
          padding: 28px 22px;
        }
        .gdid-card-head {
          text-align: center;
          margin-bottom: 18px;
        }
        .gdid-card-title {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 2px;
        }
        .gdid-card-head p {
          font-size: 13px;
          color: rgba(232, 234, 237, 0.55);
          margin-top: 6px;
        }
        .gdid-form {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .gdid-input {
          width: 100%;
          max-width: 260px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(0, 0, 0, 0.35);
          color: #e8eaed;
          font-size: 14px;
          outline: none;
        }
        .gdid-input:focus {
          border-color: rgba(96, 165, 250, 0.6);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }
        .gdid-btn {
          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: #fff;
          border: none;
          padding: 11px 28px;
          font-size: 14px;
          font-weight: 600;
          border-radius: 12px;
          cursor: pointer;
          min-width: 140px;
        }
        .gdid-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .gdid-error {
          color: #f87171;
          font-size: 12px;
        }
        .gdid-userline {
          font-size: 13px;
          color: rgba(232, 234, 237, 0.75);
        }
        .gdid-linkbtn {
          background: none;
          border: none;
          color: #60a5fa;
          cursor: pointer;
          font-size: 12px;
        }
        .gdid-footer {
          margin-top: 28px;
          font-size: 12px;
          color: rgba(232, 234, 237, 0.45);
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .gdid-footer a {
          color: rgba(232, 234, 237, 0.65);
        }
        .gdid-footer a:hover {
          color: #93c5fd;
        }
        :global(.glass-panel) {
          background: rgba(15, 23, 42, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
        }
      `}</style>
    </div>
  );
}
