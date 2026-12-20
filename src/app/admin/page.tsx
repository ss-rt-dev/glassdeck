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

type DirUser = {
  id: string;
  email?: string;
  name: string;
  username: string;
  created_at: string;
  last_sign_in_at: string | null;
  banned: boolean;
  role: string;
  source: string;
};

type NavId = "overview" | "gdid" | "app-users" | "presentations" | "settings";

const NAV: { id: NavId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "gdid", label: "GlassDeckID" },
  { id: "app-users", label: "App users" },
  { id: "presentations", label: "Presentations" },
  { id: "settings", label: "Settings" },
];

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [nav, setNav] = useState<NavId>("overview");
  const [users, setUsers] = useState<DirUser[]>([]);
  const [usersError, setUsersError] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);

  const [newUsername, setNewUsername] = useState("");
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

  async function loadUsers(source: "gdid" | "app") {
    setUsersLoading(true);
    setUsersError("");
    try {
      const res = await fetch(`/api/admin/users?source=${source}`, { cache: "no-store" });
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
    if (!authed) return;
    if (nav === "gdid") loadUsers("gdid");
    if (nav === "app-users") loadUsers("app");
  }, [authed, nav]);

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

  async function createUser(source: "gdid" | "app") {
    setCreateMsg("");
    const body =
      source === "gdid"
        ? {
            source: "gdid",
            username: newUsername,
            password: newPassword,
            name: newName,
            role: newRole,
          }
        : {
            source: "app",
            email: newEmail,
            password: newPassword,
            name: newName,
            role: newRole,
          };

    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setCreateMsg(data.error || "Create failed");
      return;
    }
    setCreateMsg("Created successfully");
    setNewUsername("");
    setNewEmail("");
    setNewPassword("");
    setNewName("");
    setNewRole("user");
    loadUsers(source);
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
    if (nav === "gdid") loadUsers("gdid");
    if (nav === "app-users") loadUsers("app");
  }

  async function deleteUser(id: string) {
    if (!confirm("Delete this user permanently?")) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Delete failed");
      return;
    }
    if (nav === "gdid") loadUsers("gdid");
    if (nav === "app-users") loadUsers("app");
    loadStats();
  }

  if (checking) {
    return (
      <div className="adm-root adm-center">
        <p className="adm-muted">Loading…</p>
        <AdminStyles />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="adm-root adm-center">
        <div className="adm-bg" aria-hidden />
        <form className="adm-login glass-panel" onSubmit={onLogin}>
          <div className="adm-login-title">GlassDeck Admin</div>
          <p className="adm-muted" style={{ marginBottom: 18 }}>
            Restricted control plane
          </p>
          <label className="adm-label">Username</label>
          <input
            className="adm-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
          />
          <label className="adm-label">Password</label>
          <input
            className="adm-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {error && <p className="adm-error">{error}</p>}
          <button type="submit" className="adm-btn" disabled={loading}>
            {loading ? "…" : "Sign in"}
          </button>
        </form>
        <AdminStyles />
      </div>
    );
  }

  function renderUserList(source: "gdid" | "app") {
    return (
      <>
        <div className="glass-panel adm-section">
          <h2 className="adm-h2">Create {source === "gdid" ? "GlassDeckID" : "app user"}</h2>
          <div className="adm-grid2">
            {source === "gdid" ? (
              <input
                className="adm-input"
                placeholder="Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            ) : (
              <input
                className="adm-input"
                placeholder="Email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            )}
            <input
              className="adm-input"
              placeholder="Display name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              className="adm-input"
              placeholder="Password (min 6)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <select
              className="adm-input"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
            >
              <option value="user">Role: user</option>
              <option value="admin">Role: admin</option>
            </select>
            <button className="adm-btn" style={{ gridColumn: "1 / -1" }} type="button" onClick={() => createUser(source)}>
              Create
            </button>
          </div>
          {createMsg && <p className="adm-muted" style={{ marginTop: 10 }}>{createMsg}</p>}
          {source === "gdid" && (
            <p className="adm-muted" style={{ marginTop: 10, fontSize: 12 }}>
              Login: <Link href="/login">/login</Link> with username, or <Link href="/gdid">/gdid</Link>
            </p>
          )}
        </div>

        <div className="adm-row-between">
          <h2 className="adm-h2">Directory ({users.length})</h2>
          <button className="adm-chip" onClick={() => loadUsers(source)} disabled={usersLoading}>
            {usersLoading ? "…" : "Refresh"}
          </button>
        </div>
        {usersError && <p className="adm-error">{usersError}</p>}

        <div className="adm-list">
          {users.map((u) => (
            <div key={u.id} className="glass-panel adm-user" style={{ opacity: u.banned ? 0.65 : 1 }}>
              <div>
                <div className="adm-user-name">
                  {source === "gdid" ? u.username : u.name}{" "}
                  <span className="adm-muted">{u.role}</span>
                  {u.banned && <span className="adm-error" style={{ marginLeft: 6 }}>banned</span>}
                </div>
                <div className="adm-muted" style={{ fontSize: 12 }}>
                  {u.email}
                </div>
              </div>
              <div className="adm-actions">
                <button
                  className="adm-chip"
                  onClick={() =>
                    userAction(u.id, "set_role", {
                      role: u.role === "admin" ? "user" : "admin",
                    })
                  }
                >
                  Toggle role
                </button>
                <button className="adm-chip" onClick={() => userAction(u.id, u.banned ? "unban" : "ban")}>
                  {u.banned ? "Unban" : "Ban"}
                </button>
                <button
                  className="adm-chip"
                  onClick={() => {
                    const pw = prompt("New password:");
                    if (pw) userAction(u.id, "reset_password", { password: pw });
                  }}
                >
                  Reset PW
                </button>
                <button className="adm-chip" onClick={() => deleteUser(u.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="adm-root adm-shell">
      <div className="adm-bg" aria-hidden />

      <aside className="adm-sidebar glass-panel">
        <div className="adm-sidebar-brand">GlassDeck Admin</div>
        <nav className="adm-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`adm-nav-item${nav === item.id ? " active" : ""}`}
              onClick={() => {
                setCreateMsg("");
                setNav(item.id);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="adm-sidebar-foot">
          <Link href="/gdid">Open GDID portal →</Link>
          <Link href="/app">Open app →</Link>
          <button className="adm-chip" onClick={onLogout} style={{ width: "100%", marginTop: 8 }}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="adm-main">
        {nav === "overview" && (
          <>
            <h1 className="adm-h1">Overview</h1>
            <p className="adm-muted" style={{ marginBottom: 20 }}>
              Control plane · {stats?.time ? new Date(stats.time).toLocaleString() : ""}
            </p>
            <div className="adm-stats">
              <div className="glass-panel adm-stat">
                <div className="adm-muted">Presentations</div>
                <div className="adm-stat-n">{stats?.presentationsCount ?? "—"}</div>
              </div>
              <div className="glass-panel adm-stat">
                <div className="adm-muted">Users</div>
                <div className="adm-stat-n">{stats?.usersCount ?? "—"}</div>
              </div>
            </div>
            <div className="glass-panel adm-section">
              <h2 className="adm-h2">Environment</h2>
              {stats?.flags &&
                Object.entries(stats.flags).map(([k, v]) => (
                  <div key={k} className="adm-env-line">
                    <span style={{ color: v ? "#4ade80" : "#f87171" }}>{v ? "●" : "○"}</span> {k}
                  </div>
                ))}
            </div>
          </>
        )}

        {nav === "gdid" && (
          <>
            <h1 className="adm-h1">GlassDeckID (GDID)</h1>
            <p className="adm-muted" style={{ marginBottom: 16 }}>
              Identities sign in on <strong>/login</strong> or <strong>/gdid</strong>. Display:{" "}
              <strong>GDID · username</strong> → editor.
            </p>
            {renderUserList("gdid")}
          </>
        )}

        {nav === "app-users" && (
          <>
            <h1 className="adm-h1">App users</h1>
            <p className="adm-muted" style={{ marginBottom: 16 }}>
              Email accounts from /register.
            </p>
            {renderUserList("app")}
          </>
        )}

        {nav === "presentations" && (
          <>
            <h1 className="adm-h1">Presentations</h1>
            <div className="glass-panel adm-section">
              <p className="adm-muted">
                Cloud deck count: <strong style={{ color: "#e8eaed" }}>{stats?.presentationsCount ?? "—"}</strong>
              </p>
            </div>
          </>
        )}

        {nav === "settings" && (
          <>
            <h1 className="adm-h1">Settings</h1>
            <div className="glass-panel adm-section adm-muted" style={{ lineHeight: 1.8 }}>
              <p>
                <strong style={{ color: "#e8eaed" }}>Admin:</strong> /admin
              </p>
              <p>
                <strong style={{ color: "#e8eaed" }}>GDID portal:</strong> /gdid
              </p>
              <p>
                <strong style={{ color: "#e8eaed" }}>Login:</strong> /login (GDID or email)
              </p>
            </div>
          </>
        )}
      </main>

      <AdminStyles />
    </div>
  );
}

function AdminStyles() {
  return (
    <style jsx global>{`
      .adm-root {
        min-height: 100vh;
        color: #e8eaed;
        font-family: system-ui, -apple-system, Segoe UI, sans-serif;
        position: relative;
      }
      .adm-center {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .adm-bg {
        position: fixed;
        inset: 0;
        z-index: 0;
        background:
          radial-gradient(ellipse 70% 50% at 15% 20%, rgba(37, 99, 235, 0.28), transparent 55%),
          radial-gradient(ellipse 60% 40% at 85% 80%, rgba(99, 102, 241, 0.2), transparent 50%),
          #05070d;
      }
      .adm-shell {
        display: flex;
        min-height: 100vh;
      }
      .adm-sidebar {
        position: relative;
        z-index: 1;
        width: 230px;
        flex-shrink: 0;
        margin: 12px;
        border-radius: 16px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .adm-sidebar-brand {
        padding: 18px 16px;
        font-weight: 700;
        font-size: 14px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .adm-nav {
        padding: 10px 8px;
        flex: 1;
      }
      .adm-nav-item {
        display: block;
        width: 100%;
        text-align: left;
        padding: 10px 12px;
        margin-bottom: 3px;
        border: none;
        border-radius: 10px;
        background: transparent;
        color: rgba(232, 234, 237, 0.55);
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
      }
      .adm-nav-item:hover {
        background: rgba(255, 255, 255, 0.05);
        color: #e8eaed;
      }
      .adm-nav-item.active {
        background: rgba(59, 130, 246, 0.2);
        color: #fff;
        font-weight: 600;
      }
      .adm-sidebar-foot {
        padding: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12px;
      }
      .adm-sidebar-foot a {
        color: rgba(232, 234, 237, 0.55);
      }
      .adm-sidebar-foot a:hover {
        color: #93c5fd;
      }
      .adm-main {
        position: relative;
        z-index: 1;
        flex: 1;
        padding: 28px 22px;
        overflow: auto;
      }
      .adm-h1 {
        font-size: 22px;
        font-weight: 700;
        margin-bottom: 4px;
      }
      .adm-h2 {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 12px;
      }
      .adm-muted {
        color: rgba(232, 234, 237, 0.55);
        font-size: 13px;
      }
      .adm-error {
        color: #f87171;
        font-size: 13px;
      }
      .adm-stats {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .adm-stat {
        padding: 16px;
        border-radius: 14px;
      }
      .adm-stat-n {
        font-size: 26px;
        font-weight: 700;
        margin-top: 4px;
      }
      .adm-section {
        padding: 16px;
        border-radius: 14px;
        margin-bottom: 16px;
      }
      .adm-env-line {
        font-size: 13px;
        line-height: 1.85;
      }
      .adm-grid2 {
        display: grid;
        gap: 10px;
        grid-template-columns: 1fr 1fr;
      }
      .adm-row-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      .adm-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .adm-user {
        padding: 12px 14px;
        border-radius: 12px;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: space-between;
        align-items: center;
      }
      .adm-user-name {
        font-weight: 600;
        font-size: 14px;
      }
      .adm-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .adm-login {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 380px;
        border-radius: 16px;
        padding: 2rem;
      }
      .adm-login-title {
        font-weight: 700;
        font-size: 18px;
        margin-bottom: 6px;
      }
      .adm-label {
        display: block;
        font-size: 12px;
        color: rgba(232, 234, 237, 0.55);
        margin-bottom: 4px;
        margin-top: 10px;
      }
      .adm-input {
        width: 100%;
        padding: 11px 13px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(0, 0, 0, 0.35);
        color: #e8eaed;
        font-size: 14px;
        outline: none;
      }
      .adm-input:focus {
        border-color: rgba(96, 165, 250, 0.55);
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.18);
      }
      .adm-btn {
        margin-top: 14px;
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #2563eb, #4f46e5);
        color: #fff;
        font-weight: 600;
        font-size: 14px;
        cursor: pointer;
      }
      .adm-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .adm-chip {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #e8eaed;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 12px;
        cursor: pointer;
        backdrop-filter: blur(8px);
      }
      .adm-chip:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      .glass-panel {
        background: rgba(15, 23, 42, 0.55) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }
      @media (max-width: 720px) {
        .adm-shell {
          flex-direction: column;
        }
        .adm-sidebar {
          width: auto;
          margin: 8px;
        }
        .adm-grid2 {
          grid-template-columns: 1fr;
        }
      }
    `}</style>
  );
}
