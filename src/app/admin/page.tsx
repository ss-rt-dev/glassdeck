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
  username: string;
  created_at: string;
  last_sign_in_at: string | null;
  banned: boolean;
  role: string;
  source: string;
};

type NavId = "overview" | "iam" | "app-users" | "presentations" | "settings";

const NAV: { id: NavId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "iam", label: "IAM Identities" },
  { id: "app-users", label: "GlassDeck Users" },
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
  const [users, setUsers] = useState<IamUser[]>([]);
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

  async function loadUsers(source: "iam" | "app") {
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
    if (nav === "iam") loadUsers("iam");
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

  async function createUser(source: "iam" | "app") {
    setCreateMsg("");
    const body =
      source === "iam"
        ? {
            source: "iam",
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
    if (nav === "iam") loadUsers("iam");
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
    if (nav === "iam") loadUsers("iam");
    if (nav === "app-users") loadUsers("app");
    loadStats();
  }

  if (checking) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#666" }}>Loading…</p>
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
          background: "#f0f2f5",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 380,
            borderRadius: 12,
            padding: "2rem",
            background: "#fff",
            border: "1px solid #e5e7eb",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>GlassDeck Admin</div>
          <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 18 }}>Platform administration</p>
          <form onSubmit={onLogin}>
            <label style={{ fontSize: 12, color: "#6b7280" }}>Username</label>
            <input
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ marginBottom: 12, marginTop: 4 }}
            />
            <label style={{ fontSize: 12, color: "#6b7280" }}>Password</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ marginBottom: 14, marginTop: 4 }}
            />
            {error && <p style={{ color: "#c8102e", fontSize: 13, marginBottom: 10 }}>{error}</p>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  function renderUserList(source: "iam" | "app") {
    return (
      <>
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            Create {source === "iam" ? "IAM identity" : "GlassDeck user"}
          </h2>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
            {source === "iam" ? (
              <input
                className="form-input"
                placeholder="Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            ) : (
              <input
                className="form-input"
                placeholder="Email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            )}
            <input
              className="form-input"
              placeholder="Display name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Password (min 6)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <select
              className="form-input"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
            >
              <option value="user">Role: user</option>
              <option value="admin">Role: admin</option>
            </select>
            <button
              className="btn-primary"
              style={{ gridColumn: "1 / -1" }}
              onClick={() => createUser(source)}
              type="button"
            >
              Create
            </button>
          </div>
          {createMsg && (
            <p style={{ marginTop: 10, fontSize: 13, color: "#6b7280" }}>{createMsg}</p>
          )}
          {source === "iam" && (
            <p style={{ marginTop: 10, fontSize: 12, color: "#9ca3af" }}>
              IAM login: <Link href="/iam">/iam</Link> · Username only (no email needed)
            </p>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600 }}>Directory ({users.length})</h2>
          <button className="gs-chip-btn" onClick={() => loadUsers(source)} disabled={usersLoading}>
            {usersLoading ? "…" : "Refresh"}
          </button>
        </div>
        {usersError && <p style={{ color: "#c8102e", fontSize: 13 }}>{usersError}</p>}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {users.map((u) => (
            <div
              key={u.id}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                justifyContent: "space-between",
                alignItems: "center",
                opacity: u.banned ? 0.65 : 1,
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {source === "iam" ? u.username : u.name}{" "}
                  <span style={{ fontSize: 11, color: "#6b7280" }}>{u.role}</span>
                  {u.banned && (
                    <span style={{ fontSize: 11, color: "#c8102e", marginLeft: 6 }}>banned</span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  {u.email}
                  {source === "iam" ? " · portal /iam" : ""}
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
                  Toggle role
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
                    const pw = prompt("New password:");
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
        </div>
      </>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#f0f2f5" }}>
      {/* Left sidebar */}
      <aside
        style={{
          width: 220,
          flexShrink: 0,
          background: "#111827",
          color: "#e5e7eb",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <div style={{ padding: "18px 16px", fontWeight: 700, fontSize: 15, borderBottom: "1px solid #1f2937" }}>
          GlassDeck Admin
        </div>
        <nav style={{ padding: "12px 8px", flex: 1 }}>
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCreateMsg("");
                setNav(item.id);
              }}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "10px 12px",
                marginBottom: 2,
                border: "none",
                borderRadius: 8,
                background: nav === item.id ? "#1f2937" : "transparent",
                color: nav === item.id ? "#fff" : "#9ca3af",
                fontSize: 13,
                fontWeight: nav === item.id ? 600 : 500,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: 12, borderTop: "1px solid #1f2937" }}>
          <Link href="/iam" style={{ display: "block", fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>
            Open IAM portal →
          </Link>
          <Link href="/app" style={{ display: "block", fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>
            Open app →
          </Link>
          <button
            onClick={onLogout}
            style={{
              background: "transparent",
              border: "1px solid #374151",
              color: "#e5e7eb",
              borderRadius: 8,
              padding: "8px 10px",
              width: "100%",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "24px 20px", overflow: "auto" }}>
        {nav === "overview" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Overview</h1>
            <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 20 }}>
              Platform control plane · {stats?.time ? new Date(stats.time).toLocaleString() : ""}
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: 12, color: "#6b7280" }}>Presentations</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{stats?.presentationsCount ?? "—"}</div>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: 12, color: "#6b7280" }}>Users (sample)</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{stats?.usersCount ?? "—"}</div>
              </div>
            </div>
            <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb" }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Environment</h2>
              {stats?.flags &&
                Object.entries(stats.flags).map(([k, v]) => (
                  <div key={k} style={{ fontSize: 13, lineHeight: 1.8 }}>
                    <span style={{ color: v ? "#16a34a" : "#c8102e" }}>{v ? "●" : "○"}</span> {k}
                  </div>
                ))}
            </div>
          </>
        )}

        {nav === "iam" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>IAM Identities</h1>
            <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 16 }}>
              Workforce identities — login via <strong>/iam</strong>, display name starts with "IAM · …",
              lands in the editor.
            </p>
            {renderUserList("iam")}
          </>
        )}

        {nav === "app-users" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>GlassDeck Users</h1>
            <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 16 }}>
              Consumer accounts from /register and /login (email-based).
            </p>
            {renderUserList("app")}
          </>
        )}

        {nav === "presentations" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Presentations</h1>
            <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 16 }}>
              Cloud deck count: <strong>{stats?.presentationsCount ?? "—"}</strong>
            </p>
            <p style={{ fontSize: 13, color: "#6b7280" }}>
              Per-user decks live in Supabase (JSONB). Open the app to edit content.
            </p>
          </>
        )}

        {nav === "settings" && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Settings</h1>
            <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb", fontSize: 13, lineHeight: 1.7 }}>
              <p>
                <strong>Admin portal:</strong> /admin (this page)
              </p>
              <p>
                <strong>IAM portal:</strong> /iam
              </p>
              <p>
                <strong>App login:</strong> /login · <strong>Register:</strong> /register
              </p>
              <p style={{ marginTop: 10, color: "#6b7280" }}>
                Optional env: ADMIN_USERNAME, ADMIN_PASSWORD (overrides built-in admin password).
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
