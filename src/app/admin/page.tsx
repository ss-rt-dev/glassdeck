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

type IamUser = {
  id: string;
  email?: string;
  name: string;
  created_at: string;
  last_sign_in_at: string | null;
  banned: boolean;
  role: string;
};

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tab, setTab] = useState<"overview" | "iam">("overview");
  const [users, setUsers] = useState<IamUser[]>([]);
  const [usersError, setUsersError] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);

  // create form
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");
  const [createMsg, setCreateMsg] = useState("");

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
      setStats(await res.json());
    } catch {
      /* ignore */
    }
  }

  async function loadUsers() {
    setUsersLoading(true);
    setUsersError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setUsersError(data.error || "Failed to load users");
        return;
      }
      setUsers(data.users || []);
    } catch {
      setUsersError("Network error");
    } finally {
      setUsersLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if (authed && tab === "iam") loadUsers();
  }, [authed, tab]);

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
    setUsers([]);
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setCreateMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newEmail,
        password: newPassword,
        name: newName,
        role: newRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCreateMsg(data.error || "Create failed");
      return;
    }
    setCreateMsg("User created");
    setNewEmail("");
    setNewPassword("");
    setNewName("");
    setNewRole("user");
    loadUsers();
    loadStats();
  }

  async function userAction(id: string, action: string, extra?: Record<string, string>) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Action failed");
      return;
    }
    loadUsers();
  }

  async function deleteUser(id: string) {
    if (!confirm("Delete this user permanently?")) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Delete failed");
      return;
    }
    loadUsers();
    loadStats();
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
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>Restricted access</p>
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
            {error && <p style={{ color: "#d93025", fontSize: 13, marginBottom: 12 }}>{error}</p>}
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
      <header className="gs-topbar" style={{ justifyContent: "space-between", padding: "0 16px" }}>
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

      <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderBottom: "1px solid var(--border-soft)" }}>
        <button
          className={`gs-chip-btn${tab === "overview" ? " active" : ""}`}
          onClick={() => setTab("overview")}
        >
          Overview
        </button>
        <button
          className={`gs-chip-btn${tab === "iam" ? " active" : ""}`}
          onClick={() => setTab("iam")}
        >
          IAM
        </button>
      </div>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px" }}>
        {tab === "overview" && (
          <>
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
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Users</div>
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
          </>
        )}

        {tab === "iam" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Identity & Access</h1>
            <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 20 }}>
              GlassDeck IAM — manage app users (Supabase Auth backend)
            </p>

            <div className="gs-card" style={{ padding: 16, marginBottom: 20 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Create user</h2>
              <form
                onSubmit={createUser}
                style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}
              >
                <input
                  className="form-input"
                  placeholder="Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <input
                  className="form-input"
                  placeholder="Email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                />
                <input
                  className="form-input"
                  placeholder="Password (min 6)"
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <select
                  className="form-input"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
                >
                  <option value="user">Role: user</option>
                  <option value="admin">Role: admin (metadata)</option>
                </select>
                <button type="submit" className="btn-primary" style={{ gridColumn: "1 / -1" }}>
                  Create user
                </button>
              </form>
              {createMsg && (
                <p style={{ marginTop: 10, fontSize: 13, color: "var(--text-muted)" }}>{createMsg}</p>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600 }}>Users ({users.length})</h2>
              <button className="gs-chip-btn" onClick={loadUsers} disabled={usersLoading}>
                {usersLoading ? "Loading…" : "Refresh"}
              </button>
            </div>

            {usersError && (
              <p style={{ color: "#d93025", fontSize: 13, marginBottom: 12 }}>{usersError}</p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {users.map((u) => (
                <div
                  key={u.id}
                  className="gs-card"
                  style={{
                    padding: "12px 14px",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: u.banned ? 0.7 : 1,
                  }}
                >
                  <div style={{ minWidth: 200 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {u.name}{" "}
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: u.role === "admin" ? "var(--accent)" : "var(--text-muted)",
                        }}
                      >
                        {u.role}
                      </span>
                      {u.banned && (
                        <span style={{ fontSize: 11, color: "#d93025", marginLeft: 6 }}>banned</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{u.email}</div>
                    <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>
                      Created {new Date(u.created_at).toLocaleDateString()}
                      {u.last_sign_in_at
                        ? ` · Last login ${new Date(u.last_sign_in_at).toLocaleDateString()}`
                        : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    <button
                      className="gs-chip-btn"
                      onClick={() =>
                        userAction(u.id, "set_role", {
                          role: u.role === "admin" ? "user" : "admin",
                        })
                      }
                    >
                      Make {u.role === "admin" ? "user" : "admin"}
                    </button>
                    <button
                      className="gs-chip-btn"
                      onClick={() => userAction(u.id, u.banned ? "unban" : "ban")}
                    >
                      {u.banned ? "Unban" : "Ban"}
                    </button>
                    <button
                      className="gs-chip-btn"
                      onClick={() => {
                        const pw = prompt("New password (min 6):");
                        if (pw) userAction(u.id, "reset_password", { password: pw });
                      }}
                    >
                      Reset PW
                    </button>
                    <button className="gs-chip-btn" onClick={() => deleteUser(u.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {!usersLoading && users.length === 0 && !usersError && (
                <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No users yet.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
