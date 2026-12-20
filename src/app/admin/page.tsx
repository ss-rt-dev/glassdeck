"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = { flags: Record<string, boolean>; presentationsCount: number | null; usersCount: number | null; error: string | null; time: string };
type DirUser = { id: string; email?: string; name: string; username: string; created_at: string; last_sign_in_at: string | null; banned: boolean; role: string; source: string };
type Deck = { id: string; title: string; owner_id?: string; updated_at?: string; theme_id?: string };
type NavId = "overview" | "gdid" | "app-users" | "presentations" | "feature-flags" | "registration" | "maintenance" | "announcement" | "branding" | "limits" | "security" | "domains" | "invites" | "sessions" | "storage" | "health" | "audit" | "export" | "beta" | "danger" | "settings";

const NAV: { id: NavId; label: string; group: string }[] = [
  { id: "overview", label: "Dashboard", group: "MAIN" },
  { id: "gdid", label: "GlassDeckID", group: "IDENTITY" },
  { id: "app-users", label: "App users", group: "IDENTITY" },
  { id: "presentations", label: "Presentations", group: "CONTENT" },
  { id: "feature-flags", label: "Feature flags", group: "PRODUCT" },
  { id: "registration", label: "Registration", group: "PRODUCT" },
  { id: "maintenance", label: "Maintenance", group: "PRODUCT" },
  { id: "announcement", label: "Announcement", group: "PRODUCT" },
  { id: "branding", label: "Branding", group: "PRODUCT" },
  { id: "beta", label: "Beta banner", group: "PRODUCT" },
  { id: "limits", label: "Limits", group: "POLICY" },
  { id: "security", label: "Security", group: "POLICY" },
  { id: "domains", label: "Email domains", group: "POLICY" },
  { id: "invites", label: "Invite codes", group: "POLICY" },
  { id: "sessions", label: "Sessions", group: "POLICY" },
  { id: "storage", label: "Storage", group: "SYSTEM" },
  { id: "health", label: "Health", group: "SYSTEM" },
  { id: "audit", label: "Audit log", group: "SYSTEM" },
  { id: "export", label: "Export", group: "SYSTEM" },
  { id: "danger", label: "Danger zone", group: "SYSTEM" },
  { id: "settings", label: "Settings", group: "SYSTEM" },
];

type PlatformSettings = {
  registrationOpen: boolean; maintenanceMode: boolean; maintenanceMessage: string; announcement: string; announcementEnabled: boolean;
  siteName: string; accentColor: string; betaBanner: string; betaEnabled: boolean; maxDecksPerUser: number; maxSlidesPerDeck: number;
  allowImageUpload: boolean; allowExportGd: boolean; allowPublicShare: boolean; requireEmailConfirm: boolean; sessionHours: number;
  blockedDomains: string; allowedDomains: string; inviteOnly: boolean; inviteCodes: string; enableAnimations: boolean; enableNotes: boolean;
  enableThemes: boolean; enableCharts: boolean; enableCollaboration: boolean; minPasswordLength: number;
};

const DEFAULTS: PlatformSettings = {
  registrationOpen: true, maintenanceMode: false, maintenanceMessage: "GlassDeck is under maintenance. Back soon.",
  announcement: "", announcementEnabled: false, siteName: "GlassDeck", accentColor: "#3b82f6",
  betaBanner: "Public beta — by students, for students", betaEnabled: true, maxDecksPerUser: 50, maxSlidesPerDeck: 100,
  allowImageUpload: true, allowExportGd: true, allowPublicShare: true, requireEmailConfirm: false, sessionHours: 168,
  blockedDomains: "", allowedDomains: "", inviteOnly: false, inviteCodes: "",
  enableAnimations: true, enableNotes: true, enableThemes: true, enableCharts: true, enableCollaboration: false, minPasswordLength: 6,
};

function loadSettings(): PlatformSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("glassdeck_admin_settings_v1") || "{}") }; } catch { return DEFAULTS; }
}
function saveSettings(s: PlatformSettings) {
  localStorage.setItem("glassdeck_admin_settings_v1", JSON.stringify(s));
  const log = JSON.parse(localStorage.getItem("glassdeck_admin_audit_v1") || "[]");
  log.unshift({ t: new Date().toISOString(), action: "settings_saved" });
  localStorage.setItem("glassdeck_admin_audit_v1", JSON.stringify(log.slice(0, 100)));
}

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
  const [decks, setDecks] = useState<Deck[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULTS);
  const [savedMsg, setSavedMsg] = useState("");
  const [audit, setAudit] = useState<{ t: string; action: string }[]>([]);
  const [health, setHealth] = useState<any>(null);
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
      if (data.ok) { await loadStats(); setSettings(loadSettings()); try { setAudit(JSON.parse(localStorage.getItem("glassdeck_admin_audit_v1") || "[]")); } catch {} }
    } catch { setAuthed(false); } finally { setChecking(false); }
  }
  async function loadStats() { try { const res = await fetch("/api/admin/stats", { cache: "no-store" }); if (res.ok) setStats(await res.json()); } catch {} }
  async function loadUsers(source: "gdid" | "app") {
    setUsersLoading(true); setUsersError("");
    try {
      const res = await fetch(`/api/admin/users?source=${source}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) { setUsersError(data.error || "Failed"); return; }
      setUsers(data.users || []);
    } catch { setUsersError("Network error"); } finally { setUsersLoading(false); }
  }
  async function loadDecks() { try { const res = await fetch("/api/admin/presentations", { cache: "no-store" }); const data = await res.json(); if (res.ok) setDecks(data.presentations || []); } catch {} }
  async function loadHealth() { try { setHealth(await (await fetch("/api/health", { cache: "no-store" })).json()); } catch { setHealth({ ok: false }); } }

  useEffect(() => { loadSession(); }, []);
  useEffect(() => {
    if (!authed) return;
    if (nav === "gdid") loadUsers("gdid");
    if (nav === "app-users") loadUsers("app");
    if (nav === "presentations") loadDecks();
    if (nav === "health") loadHealth();
    if (nav === "audit") { try { setAudit(JSON.parse(localStorage.getItem("glassdeck_admin_audit_v1") || "[]")); } catch {} }
  }, [authed, nav]);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await res.json();
      if (!res.ok || !data.ok) { setError(data.error || "Login failed"); return; }
      setPassword(""); setAuthed(true); await loadStats(); setSettings(loadSettings());
    } catch { setError("Network error"); } finally { setLoading(false); }
  }
  async function onLogout() { await fetch("/api/admin/logout", { method: "POST" }); setAuthed(false); }
  function persistSettings(next: PlatformSettings) { setSettings(next); saveSettings(next); setSavedMsg("Saved"); setTimeout(() => setSavedMsg(""), 2000); }

  async function createUser(source: "gdid" | "app") {
    setCreateMsg("");
    const body = source === "gdid"
      ? { source: "gdid", username: newUsername, password: newPassword, name: newName, role: newRole }
      : { source: "app", email: newEmail, password: newPassword, name: newName, role: newRole };
    const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { setCreateMsg(data.error || "Create failed"); return; }
    setCreateMsg("Created"); setNewUsername(""); setNewEmail(""); setNewPassword(""); setNewName(""); loadUsers(source); loadStats();
  }
  async function userAction(id: string, action: string, extra?: Record<string, string>) {
    const res = await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Failed"); return; }
    if (nav === "gdid") loadUsers("gdid"); if (nav === "app-users") loadUsers("app");
  }
  async function deleteUser(id: string) {
    if (!confirm("Delete permanently?")) return;
    await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (nav === "gdid") loadUsers("gdid"); if (nav === "app-users") loadUsers("app"); loadStats();
  }
  async function deleteDeck(id: string) {
    if (!confirm("Delete presentation?")) return;
    await fetch(`/api/admin/presentations?id=${encodeURIComponent(id)}`, { method: "DELETE" }); loadDecks(); loadStats();
  }
  function exportUsersCsv() {
    const rows = [["id", "username", "email", "role", "source", "banned", "created_at"]];
    users.forEach((u) => rows.push([u.id, u.username, u.email || "", u.role, u.source, String(u.banned), u.created_at]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "glassdeck-users.csv"; a.click();
  }

  const filtered = users.filter((u) => { if (!q.trim()) return true; const s = q.toLowerCase(); return u.username.toLowerCase().includes(s) || (u.email || "").toLowerCase().includes(s) || u.name.toLowerCase().includes(s); });

  if (checking) return (<div className="hd-root hd-center"><p className="hd-muted">Loading…</p><Styles /></div>);
  if (!authed) return (
    <div className="hd-root hd-center">
      <form className="hd-login" onSubmit={onLogin}>
        <div className="hd-logo-row"><span className="hd-logo-mark">GD</span><span className="hd-logo-text">GlassDeck Admin</span></div>
        <p className="hd-muted" style={{ marginBottom: 20 }}>Control plane</p>
        <label className="hd-label">Username</label>
        <input className="hd-input" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <label className="hd-label">Password</label>
        <input className="hd-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="hd-err">{error}</p>}
        <button className="hd-btn" type="submit" disabled={loading}>{loading ? "…" : "Sign in"}</button>
      </form>
      <Styles />
    </div>
  );

  function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
    return (
      <div className="hd-toggle-row">
        <div><div className="hd-toggle-label">{label}</div>{hint && <div className="hd-muted" style={{ fontSize: 12 }}>{hint}</div>}</div>
        <button type="button" className={`hd-switch${value ? " on" : ""}`} onClick={() => onChange(!value)}><span /></button>
      </div>
    );
  }

  function UserTable(source: "gdid" | "app") {
    return (
      <>
        <div className="hd-card">
          <div className="hd-card-title">Create {source === "gdid" ? "GlassDeckID" : "app user"}</div>
          <div className="hd-form-grid">
            {source === "gdid" ? <input className="hd-input" placeholder="Username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} /> : <input className="hd-input" placeholder="Email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />}
            <input className="hd-input" placeholder="Display name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <input className="hd-input" placeholder="Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <select className="hd-input" value={newRole} onChange={(e) => setNewRole(e.target.value as "user" | "admin")}><option value="user">user</option><option value="admin">admin</option></select>
          </div>
          <button className="hd-btn" style={{ width: "auto", marginTop: 12 }} type="button" onClick={() => createUser(source)}>Create</button>
          {createMsg && <p className="hd-muted" style={{ marginTop: 8 }}>{createMsg}</p>}
        </div>
        <div className="hd-card">
          <div className="hd-table-head">
            <div className="hd-card-title" style={{ margin: 0 }}>Directory ({filtered.length})</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input className="hd-input hd-search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
              <button className="hd-chip" onClick={() => loadUsers(source)}>{usersLoading ? "…" : "Refresh"}</button>
              <button className="hd-chip" onClick={exportUsersCsv}>CSV</button>
            </div>
          </div>
          {usersError && <p className="hd-err">{usersError}</p>}
          <div className="hd-table-wrap"><table className="hd-table"><thead><tr><th>#</th><th>{source === "gdid" ? "Username" : "Name"}</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map((u, i) => (
              <tr key={u.id}><td>{i + 1}</td><td><div className="hd-name-cell"><span className="hd-avatar">{(source === "gdid" ? u.username : u.name).slice(0, 1).toUpperCase()}</span>{source === "gdid" ? u.username : u.name}</div></td>
              <td className="hd-muted">{u.email}</td><td><span className={`hd-badge ${u.role === "admin" ? "blue" : "gray"}`}>{u.role}</span></td>
              <td><span className={`hd-badge ${u.banned ? "red" : "green"}`}>{u.banned ? "Banned" : "Active"}</span></td>
              <td><div className="hd-row-actions">
                <button className="hd-icon-btn" onClick={() => userAction(u.id, "set_role", { role: u.role === "admin" ? "user" : "admin" })}>⇄</button>
                <button className="hd-icon-btn" onClick={() => userAction(u.id, u.banned ? "unban" : "ban")}>{u.banned ? "✓" : "⊘"}</button>
                <button className="hd-icon-btn" onClick={() => { const pw = prompt("New password"); if (pw) userAction(u.id, "reset_password", { password: pw }); }}>✎</button>
                <button className="hd-icon-btn danger" onClick={() => deleteUser(u.id)}>×</button>
              </div></td></tr>
            ))}</tbody></table></div>
        </div>
      </>
    );
  }

  const groups = ["MAIN", "IDENTITY", "CONTENT", "PRODUCT", "POLICY", "SYSTEM"];

  return (
    <div className="hd-root hd-shell">
      <aside className="hd-sidebar">
        <div className="hd-logo-row" style={{ padding: "18px 16px" }}><span className="hd-logo-mark">GD</span><span className="hd-logo-text">GlassDeck</span></div>
        <nav className="hd-nav">{groups.map((g) => (<div key={g}><div className="hd-nav-label">{g}</div>{NAV.filter((n) => n.group === g).map((item) => (
          <button key={item.id} className={`hd-nav-item${nav === item.id ? " active" : ""}`} onClick={() => { setCreateMsg(""); setQ(""); setNav(item.id); }}>{item.label}</button>
        ))}</div>))}</nav>
        <div className="hd-sidebar-foot"><Link href="/gdid">GDID portal</Link><Link href="/app">Open app</Link>
          <button className="hd-chip" style={{ width: "100%", marginTop: 8 }} onClick={onLogout}>Sign out</button></div>
      </aside>
      <div className="hd-content">
        <header className="hd-topbar"><div className="hd-breadcrumb">Admin <span>/</span> {NAV.find((n) => n.id === nav)?.label}</div>
          <div className="hd-top-right">{savedMsg && <span className="hd-badge green">{savedMsg}</span>}<div className="hd-user-pill">Admin</div></div></header>
        <main className="hd-main">
          {nav === "overview" && (<><h1 className="hd-h1">Dashboard</h1><p className="hd-muted" style={{ marginBottom: 16 }}>{stats?.time ? new Date(stats.time).toLocaleString() : ""}</p>
            <div className="hd-kpi-row">
              <div className="hd-kpi"><div className="hd-kpi-label">Presentations</div><div className="hd-kpi-value">{stats?.presentationsCount ?? "—"}</div><div className="hd-kpi-bar blue" /></div>
              <div className="hd-kpi"><div className="hd-kpi-label">Users</div><div className="hd-kpi-value">{stats?.usersCount ?? "—"}</div><div className="hd-kpi-bar green" /></div>
              <div className="hd-kpi"><div className="hd-kpi-label">Registration</div><div className="hd-kpi-value" style={{ fontSize: 18 }}>{settings.registrationOpen ? "Open" : "Closed"}</div><div className="hd-kpi-bar purple" /></div>
              <div className="hd-kpi"><div className="hd-kpi-label">Maintenance</div><div className="hd-kpi-value" style={{ fontSize: 18 }}>{settings.maintenanceMode ? "ON" : "Off"}</div><div className="hd-kpi-bar blue" /></div>
            </div></>)}
          {nav === "gdid" && (<><h1 className="hd-h1">GlassDeckID</h1><p className="hd-muted" style={{ marginBottom: 12 }}>Workforce identities</p>{UserTable("gdid")}</>)}
          {nav === "app-users" && (<><h1 className="hd-h1">App users</h1><p className="hd-muted" style={{ marginBottom: 12 }}>Email registrations</p>{UserTable("app")}</>)}
          {nav === "presentations" && (<><h1 className="hd-h1">Presentations</h1><div className="hd-card"><div className="hd-table-head"><div className="hd-card-title" style={{ margin: 0 }}>All decks ({decks.length})</div><button className="hd-chip" onClick={loadDecks}>Refresh</button></div>
            <div className="hd-table-wrap"><table className="hd-table"><thead><tr><th>Title</th><th>Owner</th><th>Updated</th><th></th></tr></thead><tbody>
              {decks.map((d) => (<tr key={d.id}><td>{d.title}</td><td className="hd-muted">{d.owner_id?.slice(0, 8)}…</td><td className="hd-muted">{d.updated_at ? new Date(d.updated_at).toLocaleString() : "—"}</td>
                <td><button className="hd-icon-btn danger" onClick={() => deleteDeck(d.id)}>×</button></td></tr>))}
              {decks.length === 0 && <tr><td colSpan={4} className="hd-muted" style={{ textAlign: "center", padding: 20 }}>No presentations</td></tr>}
            </tbody></table></div></div></>)}
          {nav === "feature-flags" && (<><h1 className="hd-h1">Feature flags</h1><div className="hd-card">
            <Toggle label="Animations" value={settings.enableAnimations} onChange={(v) => persistSettings({ ...settings, enableAnimations: v })} />
            <Toggle label="Speaker notes" value={settings.enableNotes} onChange={(v) => persistSettings({ ...settings, enableNotes: v })} />
            <Toggle label="Themes" value={settings.enableThemes} onChange={(v) => persistSettings({ ...settings, enableThemes: v })} />
            <Toggle label="Charts" value={settings.enableCharts} onChange={(v) => persistSettings({ ...settings, enableCharts: v })} />
            <Toggle label="Collaboration (preview)" value={settings.enableCollaboration} onChange={(v) => persistSettings({ ...settings, enableCollaboration: v })} />
            <Toggle label="Image upload" value={settings.allowImageUpload} onChange={(v) => persistSettings({ ...settings, allowImageUpload: v })} />
            <Toggle label="Export .gd" value={settings.allowExportGd} onChange={(v) => persistSettings({ ...settings, allowExportGd: v })} />
            <Toggle label="Public share" value={settings.allowPublicShare} onChange={(v) => persistSettings({ ...settings, allowPublicShare: v })} />
          </div></>)}
          {nav === "registration" && (<><h1 className="hd-h1">Registration</h1><div className="hd-card">
            <Toggle label="Registration open" value={settings.registrationOpen} onChange={(v) => persistSettings({ ...settings, registrationOpen: v })} />
            <Toggle label="Invite only" value={settings.inviteOnly} onChange={(v) => persistSettings({ ...settings, inviteOnly: v })} />
            <Toggle label="Require email confirm" value={settings.requireEmailConfirm} onChange={(v) => persistSettings({ ...settings, requireEmailConfirm: v })} />
            <label className="hd-label">Min password length</label>
            <input className="hd-input" type="number" value={settings.minPasswordLength} onChange={(e) => persistSettings({ ...settings, minPasswordLength: Number(e.target.value) || 6 })} />
          </div></>)}
          {nav === "maintenance" && (<><h1 className="hd-h1">Maintenance</h1><div className="hd-card">
            <Toggle label="Maintenance mode" value={settings.maintenanceMode} onChange={(v) => persistSettings({ ...settings, maintenanceMode: v })} />
            <label className="hd-label">Message</label>
            <textarea className="hd-input" rows={3} value={settings.maintenanceMessage} onChange={(e) => setSettings({ ...settings, maintenanceMessage: e.target.value })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "announcement" && (<><h1 className="hd-h1">Announcement</h1><div className="hd-card">
            <Toggle label="Show bar" value={settings.announcementEnabled} onChange={(v) => persistSettings({ ...settings, announcementEnabled: v })} />
            <label className="hd-label">Text</label>
            <input className="hd-input" value={settings.announcement} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "branding" && (<><h1 className="hd-h1">Branding</h1><div className="hd-card">
            <label className="hd-label">Site name</label><input className="hd-input" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} />
            <label className="hd-label">Accent</label><input className="hd-input" type="color" value={settings.accentColor} onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })} style={{ height: 44 }} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "beta" && (<><h1 className="hd-h1">Beta banner</h1><div className="hd-card">
            <Toggle label="Show beta banner" value={settings.betaEnabled} onChange={(v) => persistSettings({ ...settings, betaEnabled: v })} />
            <label className="hd-label">Text</label><input className="hd-input" value={settings.betaBanner} onChange={(e) => setSettings({ ...settings, betaBanner: e.target.value })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "limits" && (<><h1 className="hd-h1">Limits</h1><div className="hd-card">
            <label className="hd-label">Max decks / user</label><input className="hd-input" type="number" value={settings.maxDecksPerUser} onChange={(e) => setSettings({ ...settings, maxDecksPerUser: Number(e.target.value) || 1 })} />
            <label className="hd-label">Max slides / deck</label><input className="hd-input" type="number" value={settings.maxSlidesPerDeck} onChange={(e) => setSettings({ ...settings, maxSlidesPerDeck: Number(e.target.value) || 1 })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "security" && (<><h1 className="hd-h1">Security</h1><div className="hd-card">
            <label className="hd-label">Session hours</label><input className="hd-input" type="number" value={settings.sessionHours} onChange={(e) => setSettings({ ...settings, sessionHours: Number(e.target.value) || 24 })} />
            <label className="hd-label">Min password length</label><input className="hd-input" type="number" value={settings.minPasswordLength} onChange={(e) => setSettings({ ...settings, minPasswordLength: Number(e.target.value) || 6 })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "domains" && (<><h1 className="hd-h1">Email domains</h1><div className="hd-card">
            <label className="hd-label">Blocked (comma)</label><input className="hd-input" value={settings.blockedDomains} onChange={(e) => setSettings({ ...settings, blockedDomains: e.target.value })} />
            <label className="hd-label">Allowed only (empty = all)</label><input className="hd-input" value={settings.allowedDomains} onChange={(e) => setSettings({ ...settings, allowedDomains: e.target.value })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "invites" && (<><h1 className="hd-h1">Invite codes</h1><div className="hd-card">
            <Toggle label="Invite-only" value={settings.inviteOnly} onChange={(v) => persistSettings({ ...settings, inviteOnly: v })} />
            <label className="hd-label">Codes (one per line)</label><textarea className="hd-input" rows={5} value={settings.inviteCodes} onChange={(e) => setSettings({ ...settings, inviteCodes: e.target.value })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button>
          </div></>)}
          {nav === "sessions" && (<><h1 className="hd-h1">Sessions</h1><div className="hd-card"><p className="hd-muted">Admin cookie 12h · App via NextAuth</p>
            <label className="hd-label">Preferred app session hours</label><input className="hd-input" type="number" value={settings.sessionHours} onChange={(e) => setSettings({ ...settings, sessionHours: Number(e.target.value) || 24 })} />
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={() => persistSettings(settings)}>Save</button></div></>)}
          {nav === "storage" && (<><h1 className="hd-h1">Storage</h1><div className="hd-card"><p className="hd-muted">Supabase JSONB + localStorage cache</p>
            <div className="hd-kpi-row" style={{ marginTop: 12 }}><div className="hd-kpi"><div className="hd-kpi-label">Cloud decks</div><div className="hd-kpi-value">{stats?.presentationsCount ?? "—"}</div></div></div></div></>)}
          {nav === "health" && (<><h1 className="hd-h1">Health</h1><div className="hd-card"><button className="hd-chip" onClick={loadHealth}>Refresh</button><pre className="hd-pre">{JSON.stringify(health ?? stats?.flags, null, 2)}</pre></div></>)}
          {nav === "audit" && (<><h1 className="hd-h1">Audit log</h1><div className="hd-card"><p className="hd-muted" style={{ marginBottom: 10 }}>Local admin actions</p>
            {audit.length === 0 && <p className="hd-muted">No entries</p>}
            {audit.map((a, i) => (<div key={i} className="hd-env-item"><span className="hd-muted">{new Date(a.t).toLocaleString()}</span><span>{a.action}</span></div>))}
          </div></>)}
          {nav === "export" && (<><h1 className="hd-h1">Export</h1><div className="hd-card"><p className="hd-muted" style={{ marginBottom: 12 }}>Open GlassDeckID or App users, then export.</p>
            <button className="hd-btn" style={{ width: "auto" }} type="button" onClick={exportUsersCsv}>Export CSV</button></div></>)}
          {nav === "danger" && (<><h1 className="hd-h1">Danger zone</h1><div className="hd-card">
            <button className="hd-btn" style={{ width: "auto", background: "linear-gradient(135deg,#b91c1c,#7f1d1d)" }} type="button" onClick={() => { if (confirm("Reset settings?")) persistSettings(DEFAULTS); }}>Reset settings</button>
          </div></>)}
          {nav === "settings" && (<><h1 className="hd-h1">Settings</h1><div className="hd-card hd-muted" style={{ lineHeight: 1.8 }}>
            <p><strong style={{ color: "#e8eaed" }}>Admin</strong> · /admin</p>
            <p><strong style={{ color: "#e8eaed" }}>GDID</strong> · /gdid</p>
            <p><strong style={{ color: "#e8eaed" }}>Login</strong> · /login</p>
            <p style={{ marginTop: 8 }}>Toggles store on this admin device (local). Can be wired to Supabase later for global enforce.</p>
          </div></>)}
        </main>
      </div>
      <Styles />
    </div>
  );
}

function Styles() {
  return (
    <style jsx global>{`
      .hd-root{min-height:100vh;background:#0a0c10;color:#e8eaed;font-family:Inter,system-ui,sans-serif}
      .hd-center{display:flex;align-items:center;justify-content:center;padding:24px}
      .hd-shell{display:flex;min-height:100vh}
      .hd-sidebar{width:240px;flex-shrink:0;background:#0f1219;border-right:1px solid #1c2230;display:flex;flex-direction:column;max-height:100vh;overflow:auto}
      .hd-logo-row{display:flex;align-items:center;gap:10px}
      .hd-logo-mark{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff}
      .hd-logo-text{font-weight:700;font-size:15px}
      .hd-nav-label{padding:12px 16px 4px;font-size:10px;letter-spacing:1px;color:#6b7280;font-weight:600}
      .hd-nav{padding:4px 10px 12px;flex:1}
      .hd-nav-item{display:block;width:100%;text-align:left;padding:9px 12px;margin-bottom:2px;border:none;border-radius:10px;background:transparent;color:#9ca3af;font-size:13px;cursor:pointer}
      .hd-nav-item:hover{background:#171b26;color:#e8eaed}
      .hd-nav-item.active{background:#1a2234;color:#fff;box-shadow:inset 3px 0 0 #3b82f6}
      .hd-sidebar-foot{padding:12px;border-top:1px solid #1c2230;display:flex;flex-direction:column;gap:6px;font-size:12px}
      .hd-sidebar-foot a{color:#9ca3af}
      .hd-content{flex:1;display:flex;flex-direction:column;min-width:0}
      .hd-topbar{height:56px;border-bottom:1px solid #1c2230;display:flex;align-items:center;justify-content:space-between;padding:0 20px;background:#0f1219}
      .hd-breadcrumb{font-size:13px;color:#9ca3af}.hd-breadcrumb span{margin:0 6px;opacity:.5}
      .hd-top-right{display:flex;align-items:center;gap:10px}
      .hd-user-pill{background:#171b26;border:1px solid #2a3142;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:600}
      .hd-main{padding:22px 20px 40px;overflow:auto}
      .hd-h1{font-size:22px;font-weight:700;margin-bottom:4px}.hd-muted{color:#9ca3af;font-size:13px}.hd-err{color:#f87171;font-size:13px}
      .hd-kpi-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;margin-bottom:16px}
      .hd-kpi{background:#12161f;border:1px solid #1c2230;border-radius:14px;padding:16px;position:relative;overflow:hidden}
      .hd-kpi-label{font-size:12px;color:#9ca3af}.hd-kpi-value{font-size:28px;font-weight:700;margin-top:6px}
      .hd-kpi-bar{position:absolute;left:0;bottom:0;height:3px;width:100%}
      .hd-kpi-bar.blue{background:linear-gradient(90deg,#3b82f6,transparent)}.hd-kpi-bar.green{background:linear-gradient(90deg,#22c55e,transparent)}.hd-kpi-bar.purple{background:linear-gradient(90deg,#a855f7,transparent)}
      .hd-card{background:#12161f;border:1px solid #1c2230;border-radius:14px;padding:16px;margin-bottom:12px}.hd-card-title{font-size:14px;font-weight:600;margin-bottom:12px}
      .hd-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .hd-input{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #2a3142;background:#0b0d12;color:#e8eaed;font-size:13px;outline:none}.hd-search{max-width:200px}
      .hd-label{display:block;font-size:12px;color:#9ca3af;margin:10px 0 4px}
      .hd-btn{width:100%;margin-top:14px;padding:11px 16px;border:none;border-radius:10px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-weight:600;font-size:13px;cursor:pointer}
      .hd-chip{background:#171b26;border:1px solid #2a3142;color:#e8eaed;border-radius:999px;padding:7px 12px;font-size:12px;cursor:pointer}
      .hd-login{width:100%;max-width:380px;background:#12161f;border:1px solid #1c2230;border-radius:16px;padding:28px 24px}
      .hd-table-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}
      .hd-table-wrap{overflow-x:auto}.hd-table{width:100%;border-collapse:collapse;font-size:13px}
      .hd-table th{text-align:left;padding:10px 12px;color:#9ca3af;font-weight:600;border-bottom:1px solid #1c2230}
      .hd-table td{padding:12px;border-bottom:1px solid #151922}
      .hd-name-cell{display:flex;align-items:center;gap:10px;font-weight:600}
      .hd-avatar{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#3b82f6,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}
      .hd-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:600}
      .hd-badge.green{background:rgba(34,197,94,.15);color:#4ade80}.hd-badge.red{background:rgba(248,113,113,.15);color:#f87171}.hd-badge.blue{background:rgba(59,130,246,.15);color:#60a5fa}.hd-badge.gray{background:rgba(156,163,175,.12);color:#9ca3af}
      .hd-row-actions{display:flex;gap:6px}.hd-icon-btn{width:28px;height:28px;border-radius:8px;border:1px solid #2a3142;background:#0b0d12;color:#e8eaed;cursor:pointer}.hd-icon-btn.danger{color:#f87171}
      .hd-toggle-row{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid #1c2230}
      .hd-toggle-label{font-size:14px;font-weight:500}
      .hd-switch{width:44px;height:26px;border-radius:999px;border:none;background:#2a3142;position:relative;cursor:pointer;flex-shrink:0}
      .hd-switch span{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#e8eaed;transition:.15s}
      .hd-switch.on{background:#2563eb}.hd-switch.on span{left:21px}
      .hd-pre{margin-top:12px;padding:12px;background:#0b0d12;border-radius:10px;font-size:12px;overflow:auto;color:#9ca3af}
      .hd-env-item{display:flex;gap:12px;font-size:13px;padding:6px 0;border-bottom:1px solid #151922}
      @media (max-width:800px){.hd-shell{flex-direction:column}.hd-sidebar{width:100%;max-height:none}.hd-form-grid{grid-template-columns:1fr}}
    `}</style>
  );
}
