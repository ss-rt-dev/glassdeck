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

const NAV: { id: NavId; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "◫" },
  { id: "gdid", label: "GlassDeckID", icon: "◈" },
  { id: "app-users", label: "App users", icon: "◎" },
  { id: "presentations", label: "Presentations", icon: "▤" },
  { id: "settings", label: "Settings", icon: "⚙" },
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
  const [q, setQ] = useState("");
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
    } catch {}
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
        ? { source: "gdid", username: newUsername, password: newPassword, name: newName, role: newRole }
        : { source: "app", email: newEmail, password: newPassword, name: newName, role: newRole };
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

  const filtered = users.filter((u) => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return (
      u.username.toLowerCase().includes(s) ||
      (u.email || "").toLowerCase().includes(s) ||
      u.name.toLowerCase().includes(s)
    );
  });

  if (checking) {
    return (
      <div className="hd-root hd-center">
        <p className="hd-muted">Loading…</p>
        <Styles />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="hd-root hd-center">
        <form className="hd-login" onSubmit={onLogin}>
          <div className="hd-logo-row">
            <span className="hd-logo-mark">GD</span>
            <span className="hd-logo-text">GlassDeck Admin</span>
          </div>
          <p className="hd-muted" style={{ marginBottom: 20 }}>
            Sign in to the control plane
          </p>
          <label className="hd-label">Username</label>
          <input className="hd-input" value={username} onChange={(e) => setUsername(e.target.value)} required />
          <label className="hd-label">Password</label>
          <input className="hd-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="hd-err">{error}</p>}
          <button className="hd-btn" type="submit" disabled={loading}>
            {loading ? "…" : "Sign in"}
          </button>
        </form>
        <Styles />
      </div>
    );
  }

  function UserTable(source: "gdid" | "app") {
    return (
      <>
        <div className="hd-card" style={{ marginBottom: 16 }}>
          <div className="hd-card-title">Create {source === "gdid" ? "GlassDeckID" : "app user"}</div>
          <div className="hd-form-grid">
            {source === "gdid" ? (
              <input className="hd-input" placeholder="Username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
            ) : (
              <input className="hd-input" placeholder="Email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            )}
            <input className="hd-input" placeholder="Display name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <input className="hd-input" placeholder="Password (min 6)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <select className="hd-input" value={newRole} onChange={(e) => setNewRole(e.target.value as "user" | "admin")}>
              <option value="user">Role: user</option>
              <option value="admin">Role: admin</option>
            </select>
          </div>
          <button className="hd-btn" style={{ width: "auto", marginTop: 12 }} type="button" onClick={() => createUser(source)}>
            Create
          </button>
          {createMsg && <p className="hd-muted" style={{ marginTop: 8 }}>{createMsg}</p>}
        </div>

        <div className="hd-card">
          <div className="hd-table-head">
            <div className="hd-card-title" style={{ margin: 0 }}>
              Directory ({filtered.length})
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input className="hd-input hd-search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
              <button className="hd-chip" onClick={() => loadUsers(source)} disabled={usersLoading}>
                {usersLoading ? "…" : "Refresh"}
              </button>
            </div>
          </div>
          {usersError && <p className="hd-err">{usersError}</p>}
          <div className="hd-table-wrap">
            <table className="hd-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{source === "gdid" ? "Username" : "Name"}</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u.id}>
                    <td>{i + 1}</td>
                    <td>
                      <div className="hd-name-cell">
                        <span className="hd-avatar">{(source === "gdid" ? u.username : u.name).slice(0, 1).toUpperCase()}</span>
                        <span>{source === "gdid" ? u.username : u.name}</span>
                      </div>
                    </td>
                    <td className="hd-muted">{u.email}</td>
                    <td>
                      <span className={`hd-badge ${u.role === "admin" ? "blue" : "gray"}`}>{u.role}</span>
                    </td>
                    <td>
                      <span className={`hd-badge ${u.banned ? "red" : "green"}`}>{u.banned ? "Banned" : "Active"}</span>
                    </td>
                    <td className="hd-muted">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="hd-row-actions">
                        <button className="hd-icon-btn" title="Toggle role" onClick={() => userAction(u.id, "set_role", { role: u.role === "admin" ? "user" : "admin" })}>
                          ⇄
                        </button>
                        <button className="hd-icon-btn" title={u.banned ? "Unban" : "Ban"} onClick={() => userAction(u.id, u.banned ? "unban" : "ban")}>
                          {u.banned ? "✓" : "⊘"}
                        </button>
                        <button
                          className="hd-icon-btn"
                          title="Reset password"
                          onClick={() => {
                            const pw = prompt("New password:");
                            if (pw) userAction(u.id, "reset_password", { password: pw });
                          }}
                        >
                          ✎
                        </button>
                        <button className="hd-icon-btn danger" title="Delete" onClick={() => deleteUser(u.id)}>
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!usersLoading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="hd-muted" style={{ textAlign: "center", padding: 24 }}>
                      No users
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="hd-root hd-shell">
      <aside className="hd-sidebar">
        <div className="hd-logo-row" style={{ padding: "18px 16px" }}>
          <span className="hd-logo-mark">GD</span>
          <span className="hd-logo-text">GlassDeck</span>
        </div>
        <div className="hd-nav-label">MENU</div>
        <nav className="hd-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`hd-nav-item${nav === item.id ? " active" : ""}`}
              onClick={() => {
                setCreateMsg("");
                setQ("");
                setNav(item.id);
              }}
            >
              <span className="hd-nav-ico">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="hd-sidebar-foot">
          <Link href="/gdid">GDID portal</Link>
          <Link href="/app">Open app</Link>
          <button className="hd-chip" style={{ width: "100%", marginTop: 8 }} onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="hd-content">
        <header className="hd-topbar">
          <div className="hd-breadcrumb">
            Home <span>/</span> {NAV.find((n) => n.id === nav)?.label}
          </div>
          <div className="hd-top-right">
            <input className="hd-input hd-search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="hd-user-pill">Admin</div>
          </div>
        </header>

        <main className="hd-main">
          {nav === "overview" && (
            <>
              <h1 className="hd-h1">Dashboard</h1>
              <p className="hd-muted" style={{ marginBottom: 18 }}>
                {stats?.time ? new Date(stats.time).toLocaleString() : ""}
              </p>
              <div className="hd-kpi-row">
                <div className="hd-kpi">
                  <div className="hd-kpi-label">Presentations</div>
                  <div className="hd-kpi-value">{stats?.presentationsCount ?? "—"}</div>
                  <div className="hd-kpi-bar blue" />
                </div>
                <div className="hd-kpi">
                  <div className="hd-kpi-label">Users</div>
                  <div className="hd-kpi-value">{stats?.usersCount ?? "—"}</div>
                  <div className="hd-kpi-bar green" />
                </div>
                <div className="hd-kpi">
                  <div className="hd-kpi-label">Env ready</div>
                  <div className="hd-kpi-value">
                    {stats?.flags
                      ? `${Object.values(stats.flags).filter(Boolean).length}/${Object.keys(stats.flags).length}`
                      : "—"}
                  </div>
                  <div className="hd-kpi-bar purple" />
                </div>
              </div>
              <div className="hd-card">
                <div className="hd-card-title">Environment</div>
                <div className="hd-env-grid">
                  {stats?.flags &&
                    Object.entries(stats.flags).map(([k, v]) => (
                      <div key={k} className="hd-env-item">
                        <span className={v ? "ok" : "bad"}>{v ? "●" : "○"}</span>
                        <span>{k}</span>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}

          {nav === "gdid" && (
            <>
              <h1 className="hd-h1">GlassDeckID</h1>
              <p className="hd-muted" style={{ marginBottom: 16 }}>
                Identities for /login and /gdid · display as GDID · username
              </p>
              {UserTable("gdid")}
            </>
          )}

          {nav === "app-users" && (
            <>
              <h1 className="hd-h1">App users</h1>
              <p className="hd-muted" style={{ marginBottom: 16 }}>
                Email accounts from /register
              </p>
              {UserTable("app")}
            </>
          )}

          {nav === "presentations" && (
            <>
              <h1 className="hd-h1">Presentations</h1>
              <div className="hd-kpi-row">
                <div className="hd-kpi">
                  <div className="hd-kpi-label">Cloud decks</div>
                  <div className="hd-kpi-value">{stats?.presentationsCount ?? "—"}</div>
                  <div className="hd-kpi-bar blue" />
                </div>
              </div>
            </>
          )}

          {nav === "settings" && (
            <>
              <h1 className="hd-h1">Settings</h1>
              <div className="hd-card hd-muted" style={{ lineHeight: 1.8 }}>
                <p>
                  <strong style={{ color: "#e8eaed" }}>Admin</strong> · /admin
                </p>
                <p>
                  <strong style={{ color: "#e8eaed" }}>GDID portal</strong> · /gdid
                </p>
                <p>
                  <strong style={{ color: "#e8eaed" }}>Login</strong> · /login (GDID or email)
                </p>
              </div>
            </>
          )}
        </main>
      </div>
      <Styles />
    </div>
  );
}

function Styles() {
  return (
    <style jsx global>{`
      .hd-root { min-height: 100vh; background: #0a0c10; color: #e8eaed; font-family: Inter, system-ui, sans-serif; }
      .hd-center { display: flex; align-items: center; justify-content: center; padding: 24px; }
      .hd-shell { display: flex; min-height: 100vh; }
      .hd-sidebar { width: 240px; flex-shrink: 0; background: #0f1219; border-right: 1px solid #1c2230; display: flex; flex-direction: column; }
      .hd-logo-row { display: flex; align-items: center; gap: 10px; }
      .hd-logo-mark { width: 32px; height: 32px; border-radius: 9px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; color: #fff; }
      .hd-logo-text { font-weight: 700; font-size: 15px; }
      .hd-nav-label { padding: 8px 18px 4px; font-size: 10px; letter-spacing: 1px; color: #6b7280; font-weight: 600; }
      .hd-nav { padding: 6px 10px; flex: 1; }
      .hd-nav-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 10px 12px; margin-bottom: 2px; border: none; border-radius: 10px; background: transparent; color: #9ca3af; font-size: 13px; cursor: pointer; }
      .hd-nav-item:hover { background: #171b26; color: #e8eaed; }
      .hd-nav-item.active { background: #1a2234; color: #fff; box-shadow: inset 3px 0 0 #3b82f6; }
      .hd-nav-ico { width: 18px; text-align: center; }
      .hd-sidebar-foot { padding: 12px; border-top: 1px solid #1c2230; display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
      .hd-sidebar-foot a { color: #9ca3af; }
      .hd-content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .hd-topbar { height: 56px; border-bottom: 1px solid #1c2230; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; background: #0f1219; gap: 12px; }
      .hd-breadcrumb { font-size: 13px; color: #9ca3af; }
      .hd-breadcrumb span { margin: 0 6px; opacity: 0.5; }
      .hd-top-right { display: flex; align-items: center; gap: 10px; }
      .hd-user-pill { background: #171b26; border: 1px solid #2a3142; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600; }
      .hd-main { padding: 22px 20px 40px; overflow: auto; }
      .hd-h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
      .hd-muted { color: #9ca3af; font-size: 13px; }
      .hd-err { color: #f87171; font-size: 13px; margin-top: 8px; }
      .hd-kpi-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px; }
      .hd-kpi { background: #12161f; border: 1px solid #1c2230; border-radius: 14px; padding: 16px; position: relative; overflow: hidden; }
      .hd-kpi-label { font-size: 12px; color: #9ca3af; }
      .hd-kpi-value { font-size: 28px; font-weight: 700; margin-top: 6px; }
      .hd-kpi-bar { position: absolute; left: 0; bottom: 0; height: 3px; width: 100%; }
      .hd-kpi-bar.blue { background: linear-gradient(90deg, #3b82f6, transparent); }
      .hd-kpi-bar.green { background: linear-gradient(90deg, #22c55e, transparent); }
      .hd-kpi-bar.purple { background: linear-gradient(90deg, #a855f7, transparent); }
      .hd-card { background: #12161f; border: 1px solid #1c2230; border-radius: 14px; padding: 16px; margin-bottom: 12px; }
      .hd-card-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
      .hd-env-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
      .hd-env-item { font-size: 13px; display: flex; gap: 8px; align-items: center; }
      .hd-env-item .ok { color: #4ade80; }
      .hd-env-item .bad { color: #f87171; }
      .hd-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .hd-input { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #2a3142; background: #0b0d12; color: #e8eaed; font-size: 13px; outline: none; }
      .hd-input:focus { border-color: #3b82f6; }
      .hd-search { max-width: 200px; }
      .hd-label { display: block; font-size: 12px; color: #9ca3af; margin: 10px 0 4px; }
      .hd-btn { width: 100%; margin-top: 14px; padding: 11px 16px; border: none; border-radius: 10px; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; font-weight: 600; font-size: 13px; cursor: pointer; }
      .hd-btn:disabled { opacity: 0.6; }
      .hd-chip { background: #171b26; border: 1px solid #2a3142; color: #e8eaed; border-radius: 999px; padding: 7px 12px; font-size: 12px; cursor: pointer; }
      .hd-login { width: 100%; max-width: 380px; background: #12161f; border: 1px solid #1c2230; border-radius: 16px; padding: 28px 24px; }
      .hd-table-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
      .hd-table-wrap { overflow-x: auto; }
      .hd-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .hd-table th { text-align: left; padding: 10px 12px; color: #9ca3af; font-weight: 600; border-bottom: 1px solid #1c2230; white-space: nowrap; }
      .hd-table td { padding: 12px; border-bottom: 1px solid #151922; vertical-align: middle; }
      .hd-table tr:hover td { background: rgba(255, 255, 255, 0.02); }
      .hd-name-cell { display: flex; align-items: center; gap: 10px; font-weight: 600; }
      .hd-avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; }
      .hd-badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
      .hd-badge.green { background: rgba(34, 197, 94, 0.15); color: #4ade80; }
      .hd-badge.red { background: rgba(248, 113, 113, 0.15); color: #f87171; }
      .hd-badge.blue { background: rgba(59, 130, 246, 0.15); color: #60a5fa; }
      .hd-badge.gray { background: rgba(156, 163, 175, 0.12); color: #9ca3af; }
      .hd-row-actions { display: flex; gap: 6px; }
      .hd-icon-btn { width: 28px; height: 28px; border-radius: 8px; border: 1px solid #2a3142; background: #0b0d12; color: #e8eaed; cursor: pointer; font-size: 13px; }
      .hd-icon-btn.danger { color: #f87171; }
      @media (max-width: 800px) {
        .hd-shell { flex-direction: column; }
        .hd-sidebar { width: 100%; border-right: none; border-bottom: 1px solid #1c2230; }
        .hd-form-grid { grid-template-columns: 1fr; }
      }
    `}</style>
  );
}
