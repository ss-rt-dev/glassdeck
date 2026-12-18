"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation } from "@/lib/types";
import {
  loadPresentations,
  createPresentation,
  getPresentation,
  upsertPresentation,
  deletePresentation,
  renamePresentation,
} from "@/lib/storage";

type RibbonTab = "home" | "insert" | "design" | "transitions" | "animations" | "slideshow" | "view";

const THEMES = [
  { id: "dark", name: "Dunkel", bg: "#0a0a12", accent: "#2563eb" },
  { id: "blue", name: "Blau", bg: "#0c1929", accent: "#3b82f6" },
  { id: "purple", name: "Lila", bg: "#1a1025", accent: "#a855f7" },
  { id: "green", name: "Grün", bg: "#0a1a14", accent: "#22c55e" },
  { id: "orange", name: "Orange", bg: "#1a120a", accent: "#f97316" },
];

const TRANSITIONS = ["Keine", "Überblenden", "Schieben", "Einblenden", "Zoom"];
const ANIMATIONS = ["Keine", "Erscheinen", "Einfliegen", "Zoom", "Schwenken"];

function AppContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const presId = searchParams.get("id");

  const [view, setView] = useState<"dashboard" | "editor">("dashboard");
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [pres, setPres] = useState<Presentation | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [presentMode, setPresentMode] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("home");
  const [notesVisible, setNotesVisible] = useState(true);
  const [theme, setTheme] = useState(THEMES[0]);
  const [transition, setTransition] = useState("Überblenden");
  const [fontSize, setFontSize] = useState(18);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const refreshList = useCallback(() => setPresentations(loadPresentations()), []);

  useEffect(() => {
    if (status !== "authenticated") return;
    refreshList();
    if (presId) {
      const p = getPresentation(presId);
      if (p) { setPres(p); setView("editor"); setCurrentIndex(0); }
      else router.replace("/app");
    } else {
      setView("dashboard");
      setPres(null);
    }
  }, [status, presId, router, refreshList]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2000);
  }, []);

  function handleNew() {
    const p = createPresentation("Unbenannte Präsentation");
    refreshList();
    router.push(`/app?id=${p.id}`);
    toast("Neue Präsentation erstellt");
  }

  function handleOpen(id: string) { router.push(`/app?id=${id}`); }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Präsentation wirklich löschen?")) return;
    deletePresentation(id);
    refreshList();
    if (presId === id) router.replace("/app");
    toast("Gelöscht");
  }

  function handleRename(id: string, title: string) {
    renamePresentation(id, title);
    refreshList();
    if (pres?.id === id) setPres({ ...pres, title });
    setEditingTitleId(null);
  }

  const save = useCallback((updated: Presentation) => {
    setPres(updated);
    upsertPresentation(updated);
    refreshList();
  }, [refreshList]);

  const saveCurrent = useCallback(() => {
    if (!pres || !titleRef.current || !bodyRef.current) return pres;
    const slides = [...pres.slides];
    slides[currentIndex] = {
      ...slides[currentIndex],
      title: titleRef.current.innerText,
      body: bodyRef.current.innerText,
    };
    const updated = { ...pres, slides };
    save(updated);
    return updated;
  }, [pres, currentIndex, save]);

  const loadSlide = useCallback((index: number) => {
    if (!pres) return;
    saveCurrent();
    setCurrentIndex(Math.max(0, Math.min(index, pres.slides.length - 1)));
  }, [pres, saveCurrent]);

  useEffect(() => {
    if (!pres || view !== "editor" || !titleRef.current || !bodyRef.current) return;
    const s = pres.slides[currentIndex];
    if (titleRef.current.innerText !== (s.title || "")) titleRef.current.innerText = s.title || "";
    if (bodyRef.current.innerText !== (s.body || "")) bodyRef.current.innerText = s.body || "";
  }, [currentIndex, pres, view]);

  function addSlide(layout: Slide["layout"] = "content") {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const newSlide: Slide = {
      id: uuid(),
      title: layout === "title" ? "Titel" : "Neue Folie",
      body: layout === "title" ? "Untertitel" : "",
      notes: "",
      layout,
      image: null,
      shapes: [],
    };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, newSlide);
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast("Folie hinzugefügt");
  }

  function deleteSlide(i: number) {
    if (!pres || pres.slides.length <= 1) { toast("Mindestens eine Folie nötig"); return; }
    if (!confirm("Folie löschen?")) return;
    const slides = pres.slides.filter((_, idx) => idx !== i);
    save({ ...pres, slides });
    setCurrentIndex(Math.min(currentIndex, slides.length - 1));
    toast("Folie gelöscht");
  }

  function duplicateSlide() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const copy = { ...JSON.parse(JSON.stringify(updated.slides[currentIndex])), id: uuid() };
    copy.title = (copy.title || "") + " (Kopie)";
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, copy);
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast("Folie dupliziert");
  }

  function format(cmd: string, value?: string) {
    document.execCommand(cmd, false, value);
  }

  function insertImage() { imageInputRef.current?.click(); }

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !pres) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = saveCurrent();
      if (!updated) return;
      const slides = [...updated.slides];
      slides[currentIndex] = { ...slides[currentIndex], image: ev.target?.result as string };
      save({ ...updated, slides });
      toast("Bild eingefügt");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function updateNotes(notes: string) {
    if (!pres) return;
    const slides = [...pres.slides];
    slides[currentIndex] = { ...slides[currentIndex], notes };
    save({ ...pres, slides });
  }

  function startPresent(fromBeginning = false) {
    saveCurrent();
    setPresentIndex(fromBeginning ? 0 : currentIndex);
    setPresentMode(true);
  }

  function exportJSON() {
    if (!pres) return;
    saveCurrent();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(pres, null, 2)], { type: "application/json" }));
    a.download = `${pres.title || "presentation"}.json`;
    a.click();
    toast("Exportiert");
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (presentMode) {
        if (e.key === "Escape") setPresentMode(false);
        if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); setPresentIndex((i) => Math.min(i + 1, (pres?.slides.length || 1) - 1)); }
        if (e.key === "ArrowLeft") { e.preventDefault(); setPresentIndex((i) => Math.max(i - 1, 0)); }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentMode, pres]);

  if (status === "loading") {
    return <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}><p style={{ color: "var(--text-muted)" }}>Laden…</p></div>;
  }

  // ========== PRESENT MODE ==========
  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    return (
      <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
        <div className="glass-strong" style={{
          width: "min(1100px, 94vw)", aspectRatio: "16/9", borderRadius: 8,
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "clamp(1.5rem, 4vw, 4rem)", background: theme.bg,
        }}>
          <div style={{ fontSize: "clamp(1.8rem, 4.5vw, 3.2rem)", fontWeight: 700, marginBottom: "1rem" }}>{pSlide.title}</div>
          <div style={{ fontSize: "clamp(1.05rem, 2.2vw, 1.4rem)", lineHeight: 1.55, color: "var(--text-muted)", whiteSpace: "pre-wrap" }}>
            {pSlide.body}
            {pSlide.image && <img src={pSlide.image} alt="" style={{ maxWidth: "70%", maxHeight: "40%", objectFit: "contain", borderRadius: 8, marginTop: 12, display: "block" }} />}
          </div>
        </div>
        <button className="btn btn-sm glass" style={{ position: "fixed", top: 16, right: 16 }} onClick={() => setPresentMode(false)}>Beenden (Esc)</button>
        <div className="glass" style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 12, padding: "0.4rem 0.75rem", borderRadius: 9999 }}>
          <button className="icon-btn" onClick={() => setPresentIndex((i) => Math.max(i - 1, 0))}>←</button>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", minWidth: 55, textAlign: "center" }}>{presentIndex + 1} / {pres.slides.length}</span>
          <button className="icon-btn" onClick={() => setPresentIndex((i) => Math.min(i + 1, pres.slides.length - 1))}>→</button>
        </div>
      </div>
    );
  }

  // ========== DASHBOARD ==========
  if (view === "dashboard") {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", zIndex: 10 }}>
        <header className="glass" style={{ height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.25rem", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: "1.1rem" }}>
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none"><rect x="2" y="2" width="14" height="14" rx="3" fill="#2563eb"/><rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6"/><rect x="2" y="20" width="14" height="14" rx="3" fill="#60a5fa"/><rect x="20" y="20" width="14" height="14" rx="3" fill="#93c5fd"/></svg>
            GlassDeck
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="btn btn-sm" onClick={handleNew}>+ Neue Präsentation</button>
            <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer", border: "2px solid rgba(255,255,255,0.12)" }}>
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <main style={{ flex: 1, overflow: "auto", padding: "2rem 1.5rem" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: 4 }}>Meine Präsentationen</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "1.75rem", fontSize: "0.95rem" }}>Erstelle und verwalte deine Präsentationen – wie in PowerPoint.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1.25rem" }}>
              <button onClick={handleNew} className="glass" style={{ aspectRatio: "16/11", borderRadius: 16, border: "2px dashed var(--border)", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "var(--text-muted)", fontFamily: "inherit", fontSize: "0.95rem", fontWeight: 500 }}>
                <span style={{ fontSize: "2rem" }}>+</span> Neue Präsentation
              </button>
              {presentations.map((p) => (
                <div key={p.id} className="glass" onClick={() => handleOpen(p.id)} style={{ aspectRatio: "16/11", borderRadius: 16, cursor: "pointer", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid var(--border)" }}>
                  <div style={{ flex: 1, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, position: "relative" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 6 }}>{p.slides[0]?.title || "Leer"}</div>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{p.slides.length} Folien</div>
                    </div>
                    <button onClick={(e) => handleDelete(p.id, e)} style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 8, border: "none", background: "rgba(0,0,0,0.5)", color: "#f87171", cursor: "pointer" }}>×</button>
                  </div>
                  <div style={{ padding: "10px 14px" }}>
                    {editingTitleId === p.id ? (
                      <input autoFocus defaultValue={p.title} onClick={(e) => e.stopPropagation()} onBlur={(e) => handleRename(p.id, e.target.value || "Unbenannt")} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} style={{ width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--accent)", borderRadius: 6, color: "var(--text)", fontSize: "0.9rem", fontWeight: 600, padding: "4px 8px", outline: "none", fontFamily: "inherit" }} />
                    ) : (
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }} onDoubleClick={(e) => { e.stopPropagation(); setEditingTitleId(p.id); }}>{p.title || "Unbenannt"}</div>
                    )}
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3 }}>{new Date(p.updatedAt).toLocaleDateString("de-DE")}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        {toastMsg && <div className="toast glass-strong show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];

  // ========== RIBBON BUTTON HELPER ==========
  const RBtn = ({ label, icon, onClick, active }: { label: string; icon?: string; onClick?: () => void; active?: boolean }) => (
    <button onClick={onClick} title={label} style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 2, padding: "4px 8px", minWidth: 48, borderRadius: 6, border: "none",
      background: active ? "rgba(37,99,235,0.25)" : "transparent", color: active ? "#93c5fd" : "var(--text)",
      cursor: "pointer", fontFamily: "inherit", fontSize: "0.68rem", transition: "background 0.15s"
    }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = active ? "rgba(37,99,235,0.25)" : "transparent"; }}
    >
      <span style={{ fontSize: "1.15rem", lineHeight: 1 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );

  const Divider = () => <div style={{ width: 1, height: 40, background: "var(--border)", margin: "0 4px" }} />;

  // ========== EDITOR WITH RIBBON ==========
  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", zIndex: 10, background: "#050505" }}>
      {/* Title bar */}
      <div className="glass" style={{ height: 40, display: "flex", alignItems: "center", padding: "0 12px", gap: 10, flexShrink: 0, borderBottom: "1px solid var(--border)" }}>
        <button className="icon-btn" style={{ width: 30, height: 30 }} title="Zurück" onClick={() => { saveCurrent(); router.push("/app"); }}>←</button>
        <svg width="20" height="20" viewBox="0 0 36 36" fill="none"><rect x="2" y="2" width="14" height="14" rx="3" fill="#2563eb"/><rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6"/><rect x="2" y="20" width="14" height="14" rx="3" fill="#60a5fa"/><rect x="20" y="20" width="14" height="14" rx="3" fill="#93c5fd"/></svg>
        <input value={pres.title} onChange={(e) => save({ ...pres, title: e.target.value })} style={{ background: "transparent", border: "none", color: "var(--text)", fontSize: "0.9rem", fontWeight: 600, fontFamily: "inherit", outline: "none", minWidth: 120, maxWidth: 280 }} />
        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>• Gespeichert</span>
        <div style={{ flex: 1 }} />
        <button className="btn btn-sm" style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)", padding: "0.35rem 1rem" }} onClick={() => startPresent(false)}>▶ Bildschirmpräsentation</button>
        <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: "0.7rem", cursor: "pointer" }}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </div>

      {/* Ribbon tabs */}
      <div style={{ display: "flex", gap: 0, padding: "0 8px", background: "rgba(255,255,255,0.03)", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        {(["home", "insert", "design", "transitions", "animations", "slideshow", "view"] as RibbonTab[]).map((tab) => {
          const labels: Record<RibbonTab, string> = { home: "Start", insert: "Einfügen", design: "Entwurf", transitions: "Übergänge", animations: "Animationen", slideshow: "Bildschirmpräsentation", view: "Ansicht" };
          return (
            <button key={tab} onClick={() => setRibbonTab(tab)} style={{
              padding: "8px 14px", border: "none", background: "transparent", color: ribbonTab === tab ? "#93c5fd" : "var(--text-muted)",
              fontWeight: ribbonTab === tab ? 600 : 500, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit",
              borderBottom: ribbonTab === tab ? "2px solid #2563eb" : "2px solid transparent"
            }}>{labels[tab]}</button>
          );
        })}
      </div>

      {/* Ribbon content */}
      <div className="glass" style={{ display: "flex", alignItems: "center", gap: 2, padding: "6px 10px", flexShrink: 0, minHeight: 62, overflowX: "auto", borderBottom: "1px solid var(--border)" }}>
        {ribbonTab === "home" && (<>
          <RBtn label="Neue Folie" icon="📄" onClick={() => addSlide("content")} />
          <RBtn label="Layout" icon="▦" onClick={() => addSlide("title")} />
          <RBtn label="Duplizieren" icon="⧉" onClick={duplicateSlide} />
          <RBtn label="Löschen" icon="🗑" onClick={() => deleteSlide(currentIndex)} />
          <Divider />
          <RBtn label="Fett" icon="𝗕" onClick={() => format("bold")} />
          <RBtn label="Kursiv" icon="𝐼" onClick={() => format("italic")} />
          <RBtn label="Unterstr." icon="U̲" onClick={() => format("underline")} />
          <Divider />
          <RBtn label="Links" icon="⫷" onClick={() => format("justifyLeft")} />
          <RBtn label="Mitte" icon="≡" onClick={() => format("justifyCenter")} />
          <RBtn label="Rechts" icon="⫸" onClick={() => format("justifyRight")} />
          <Divider />
          <RBtn label="Aufzählung" icon="•" onClick={() => format("insertUnorderedList")} />
          <RBtn label="Nummeriert" icon="1." onClick={() => format("insertOrderedList")} />
          <Divider />
          <RBtn label="A+" icon="A⁺" onClick={() => { setFontSize(s => s + 2); format("fontSize", "5"); }} />
          <RBtn label="A-" icon="A⁻" onClick={() => { setFontSize(s => Math.max(10, s - 2)); format("fontSize", "2"); }} />
        </>)}

        {ribbonTab === "insert" && (<>
          <RBtn label="Bild" icon="🖼" onClick={insertImage} />
          <RBtn label="Formen" icon="▢" onClick={() => toast("Formen: Rechteck eingefügt")} />
          <RBtn label="Textfeld" icon="T" onClick={() => toast("Textfeld – klicke in die Folie")} />
          <RBtn label="Tabelle" icon="⊞" onClick={() => toast("Tabelle (Demo)")} />
          <RBtn label="Diagramm" icon="📊" onClick={() => toast("Diagramm (Demo)")} />
          <RBtn label="Icons" icon="⭐" onClick={() => toast("Icons (Demo)")} />
          <RBtn label="Link" icon="🔗" onClick={() => { const url = prompt("URL:"); if (url) format("createLink", url); }} />
          <RBtn label="Video" icon="🎬" onClick={() => toast("Video (Demo)")} />
          <Divider />
          <RBtn label="Kopfzeile" icon="⊟" onClick={() => toast("Kopf-/Fußzeile (Demo)")} />
          <RBtn label="Symbol" icon="Ω" onClick={() => toast("Symbol (Demo)")} />
        </>)}

        {ribbonTab === "design" && (<>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => { setTheme(t); toast(`Thema: ${t.name}`); }} style={{
              width: 56, height: 40, borderRadius: 6, border: theme.id === t.id ? "2px solid #2563eb" : "1px solid var(--border)",
              background: t.bg, cursor: "pointer", marginRight: 4
            }} title={t.name} />
          ))}
          <Divider />
          <RBtn label="Hintergrund" icon="🎨" onClick={() => toast("Hintergrund formatieren")} />
          <RBtn label="Foliengröße" icon="▭" onClick={() => toast("Standard 16:9")} />
        </>)}

        {ribbonTab === "transitions" && (<>
          {TRANSITIONS.map((t) => (
            <RBtn key={t} label={t} icon={t === "Keine" ? "⊘" : "✨"} onClick={() => { setTransition(t); toast(`Übergang: ${t}`); }} active={transition === t} />
          ))}
          <Divider />
          <RBtn label="Auf alle" icon="☰" onClick={() => toast(`Übergang "${transition}" auf alle Folien angewendet`)} />
        </>)}

        {ribbonTab === "animations" && (<>
          {ANIMATIONS.map((a) => (
            <RBtn key={a} label={a} icon={a === "Keine" ? "⊘" : "💫"} onClick={() => toast(`Animation: ${a}`)} />
          ))}
          <Divider />
          <RBtn label="Vorschau" icon="▶" onClick={() => toast("Animationsvorschau")} />
        </>)}

        {ribbonTab === "slideshow" && (<>
          <RBtn label="Von Beginn" icon="⏮" onClick={() => startPresent(true)} />
          <RBtn label="Ab aktueller" icon="▶" onClick={() => startPresent(false)} />
          <Divider />
          <RBtn label="Presenter View" icon="🖥" onClick={() => toast("Presenter View (Demo)")} />
          <RBtn label="Zeitnahme" icon="⏱" onClick={() => toast("Zeitnahme (Demo)")} />
        </>)}

        {ribbonTab === "view" && (<>
          <RBtn label="Normal" icon="▦" active />
          <RBtn label="Foliensortierung" icon="☰" onClick={() => toast("Foliensortierung")} />
          <RBtn label="Notizenseite" icon="📝" onClick={() => setNotesVisible(!notesVisible)} active={notesVisible} />
          <Divider />
          <RBtn label="Lineal" icon="📏" onClick={() => toast("Lineal (Demo)")} />
          <RBtn label="Gitternetz" icon="#" onClick={() => toast("Gitternetzlinien (Demo)")} />
          <RBtn label="Zoom" icon="🔍" onClick={() => toast("Zoom 100%")} />
          <Divider />
          <RBtn label="Export JSON" icon="💾" onClick={exportJSON} />
        </>)}
      </div>

      {/* Main area */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        {/* Slide thumbnails */}
        <aside style={{ width: 160, flexShrink: 0, display: "flex", flexDirection: "column", padding: 8, gap: 6, overflowY: "auto", borderRight: "1px solid var(--border)", background: "rgba(0,0,0,0.25)" }}>
          {pres.slides.map((s, i) => (
            <div key={s.id} onClick={() => loadSlide(i)} style={{
              aspectRatio: "16/10", borderRadius: 6, border: i === currentIndex ? "2px solid #2563eb" : "2px solid transparent",
              background: theme.bg, cursor: "pointer", padding: 6, display: "flex", flexDirection: "column", position: "relative"
            }}>
              <span style={{ position: "absolute", top: 3, left: 4, fontSize: "0.6rem", color: "var(--text-muted)" }}>{i + 1}</span>
              <div style={{ fontSize: "0.62rem", fontWeight: 600, marginTop: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text)" }}>{s.title || "Untitled"}</div>
            </div>
          ))}
          <button onClick={() => addSlide()} style={{ padding: "8px", borderRadius: 6, border: "1px dashed var(--border)", background: "transparent", color: "var(--text-muted)", fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>+ Folie</button>
        </aside>

        {/* Canvas + Notes */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, overflow: "auto" }}>
            <div style={{
              width: "min(900px, 100%)", aspectRatio: "16/9", borderRadius: 4,
              display: "flex", flexDirection: "column", padding: "clamp(1.5rem, 3vw, 2.75rem)",
              background: theme.bg, boxShadow: "0 8px 40px rgba(0,0,0,0.5)", position: "relative",
              border: "1px solid rgba(255,255,255,0.08)"
            }}>
              <div ref={titleRef} contentEditable suppressContentEditableWarning onBlur={() => saveCurrent()}
                style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.4rem)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: "0.75rem", outline: "none", color: "var(--text)" }} />
              <div ref={bodyRef} contentEditable suppressContentEditableWarning onBlur={() => saveCurrent()}
                style={{ fontSize: "clamp(0.95rem, 1.8vw, 1.15rem)", lineHeight: 1.55, color: "var(--text-muted)", outline: "none", flex: 1, whiteSpace: "pre-wrap" }} />
              {slide.image && <img src={slide.image} alt="" style={{ maxWidth: "60%", maxHeight: "35%", objectFit: "contain", borderRadius: 6, marginTop: 8 }} />}
            </div>
          </div>

          {notesVisible && (
            <div style={{ borderTop: "1px solid var(--border)", padding: "8px 16px", background: "rgba(0,0,0,0.3)", flexShrink: 0 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>NOTIZEN</div>
              <textarea value={slide.notes || ""} onChange={(e) => updateNotes(e.target.value)} placeholder="Klicken, um Notizen hinzuzufügen"
                style={{ width: "100%", background: "transparent", border: "none", color: "var(--text-muted)", fontSize: "0.85rem", fontFamily: "inherit", resize: "none", minHeight: 40, outline: "none" }} />
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div style={{ height: 28, display: "flex", alignItems: "center", padding: "0 12px", gap: 16, fontSize: "0.72rem", color: "var(--text-muted)", borderTop: "1px solid var(--border)", background: "rgba(0,0,0,0.3)", flexShrink: 0 }}>
        <span>Folie {currentIndex + 1} von {pres.slides.length}</span>
        <span>Deutsch</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => setNotesVisible(!notesVisible)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.72rem", fontFamily: "inherit" }}>📝 Notizen</button>
        <span>Übergang: {transition}</span>
        <span>100%</span>
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
      {toastMsg && <div className="toast glass-strong show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}><p style={{ color: "var(--text-muted)" }}>Laden…</p></div>}>
      <AppContent />
    </Suspense>
  );
}
