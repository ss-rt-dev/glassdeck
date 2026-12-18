"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation, defaultSlides } from "@/lib/types";
import {
  loadPresentations,
  createPresentation,
  getPresentation,
  upsertPresentation,
  deletePresentation,
  renamePresentation,
} from "@/lib/storage";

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

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const refreshList = useCallback(() => {
    setPresentations(loadPresentations());
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    refreshList();
    if (presId) {
      const p = getPresentation(presId);
      if (p) {
        setPres(p);
        setView("editor");
        setCurrentIndex(0);
      } else {
        router.replace("/app");
      }
    } else {
      setView("dashboard");
      setPres(null);
    }
  }, [status, presId, router, refreshList]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2200);
  }, []);

  function handleNew() {
    const p = createPresentation("Unbenannte Präsentation");
    refreshList();
    router.push(`/app?id=${p.id}`);
    toast("Neue Präsentation erstellt");
  }

  function handleOpen(id: string) {
    router.push(`/app?id=${id}`);
  }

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

  function addSlide() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const newSlide: Slide = {
      id: uuid(),
      title: "Neue Folie",
      body: "",
      notes: "",
      layout: "content",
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
    if (!pres || pres.slides.length <= 1) {
      toast("Mindestens eine Folie nötig");
      return;
    }
    if (!confirm("Folie löschen?")) return;
    const slides = pres.slides.filter((_, idx) => idx !== i);
    const newIndex = Math.min(currentIndex, slides.length - 1);
    save({ ...pres, slides });
    setCurrentIndex(newIndex);
    toast("Folie gelöscht");
  }

  function startPresent() {
    saveCurrent();
    setPresentIndex(currentIndex);
    setPresentMode(true);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (presentMode) {
        if (e.key === "Escape") setPresentMode(false);
        if (e.key === "ArrowRight" || e.key === " ") {
          e.preventDefault();
          setPresentIndex((i) => Math.min(i + 1, (pres?.slides.length || 1) - 1));
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPresentIndex((i) => Math.max(i - 1, 0));
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentMode, pres]);

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>Laden…</p>
      </div>
    );
  }

  // ========== PRESENT MODE ==========
  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    return (
      <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
        <div className="glass-strong" style={{
          width: "min(1100px, 94vw)", aspectRatio: "16/9", borderRadius: 10,
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "clamp(1.5rem, 4vw, 4rem) clamp(1.5rem, 5vw, 4.5rem)",
        }}>
          <div style={{ fontSize: "clamp(1.8rem, 4.5vw, 3.2rem)", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: "1rem" }}>
            {pSlide.title}
          </div>
          <div style={{ fontSize: "clamp(1.05rem, 2.2vw, 1.4rem)", lineHeight: 1.55, color: "var(--text-muted)", whiteSpace: "pre-wrap" }}>
            {pSlide.body}
          </div>
        </div>
        <button className="btn btn-sm glass" style={{ position: "fixed", top: 16, right: 16 }} onClick={() => setPresentMode(false)}>
          Beenden (Esc)
        </button>
        <div className="glass" style={{
          position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)",
          display: "flex", alignItems: "center", gap: 12, padding: "0.4rem 0.75rem", borderRadius: 9999
        }}>
          <button className="icon-btn" onClick={() => setPresentIndex((i) => Math.max(i - 1, 0))}>←</button>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", minWidth: 55, textAlign: "center" }}>
            {presentIndex + 1} / {pres.slides.length}
          </span>
          <button className="icon-btn" onClick={() => setPresentIndex((i) => Math.min(i + 1, pres.slides.length - 1))}>→</button>
        </div>
      </div>
    );
  }

  // ========== DASHBOARD ==========
  if (view === "dashboard") {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", zIndex: 10 }}>
        <header className="glass" style={{
          height: 56, display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 1.25rem", flexShrink: 0
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: "1.1rem" }}>
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#2563eb"/>
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6"/>
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#60a5fa"/>
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#93c5fd"/>
            </svg>
            GlassDeck
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="btn btn-sm" onClick={handleNew}>+ Neue Präsentation</button>
            <div
              onClick={() => signOut({ callbackUrl: "/login" })}
              title={session?.user?.email || "Abmelden"}
              style={{
                width: 34, height: 34, borderRadius: "50%",
                background: "linear-gradient(135deg,#2563eb,#7c3aed)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 600, fontSize: "0.8rem", cursor: "pointer",
                border: "2px solid rgba(255,255,255,0.12)"
              }}
            >
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>

        <main style={{ flex: 1, overflow: "auto", padding: "2rem 1.5rem" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: 4 }}>Meine Präsentationen</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "1.75rem", fontSize: "0.95rem" }}>
              Erstelle, öffne und verwalte deine Präsentationen.
            </p>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "1.25rem"
            }}>
              {/* New card */}
              <button
                onClick={handleNew}
                className="glass"
                style={{
                  aspectRatio: "16/11",
                  borderRadius: 16,
                  border: "2px dashed var(--border)",
                  background: "transparent",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  color: "var(--text-muted)",
                  fontFamily: "inherit",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent)";
                  e.currentTarget.style.color = "var(--accent-hover)";
                  e.currentTarget.style.background = "rgba(37,99,235,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.color = "var(--text-muted)";
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <span style={{ fontSize: "2rem", lineHeight: 1 }}>+</span>
                Neue Präsentation
              </button>

              {presentations.map((p) => (
                <div
                  key={p.id}
                  className="glass"
                  onClick={() => handleOpen(p.id)}
                  style={{
                    aspectRatio: "16/11",
                    borderRadius: 16,
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                    transition: "transform 0.2s, border-color 0.2s",
                    border: "1px solid var(--border)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.borderColor = "rgba(37,99,235,0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.borderColor = "var(--border)";
                  }}
                >
                  <div style={{
                    flex: 1,
                    background: "rgba(0,0,0,0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 16,
                    position: "relative"
                  }}>
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.slides[0]?.title || "Leer"}
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                        {p.slides.length} Folie{p.slides.length !== 1 ? "n" : ""}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDelete(p.id, e)}
                      title="Löschen"
                      style={{
                        position: "absolute", top: 8, right: 8,
                        width: 28, height: 28, borderRadius: 8,
                        border: "none", background: "rgba(0,0,0,0.5)",
                        color: "#f87171", cursor: "pointer", fontSize: "0.9rem"
                      }}
                    >×</button>
                  </div>
                  <div style={{ padding: "10px 14px" }}>
                    {editingTitleId === p.id ? (
                      <input
                        autoFocus
                        defaultValue={p.title}
                        onClick={(e) => e.stopPropagation()}
                        onBlur={(e) => handleRename(p.id, e.target.value || "Unbenannt")}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                        }}
                        style={{
                          width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--accent)",
                          borderRadius: 6, color: "var(--text)", fontSize: "0.9rem", fontWeight: 600,
                          padding: "4px 8px", outline: "none", fontFamily: "inherit"
                        }}
                      />
                    ) : (
                      <div
                        style={{ fontWeight: 600, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                        onDoubleClick={(e) => { e.stopPropagation(); setEditingTitleId(p.id); }}
                        title="Doppelklick zum Umbenennen"
                      >
                        {p.title || "Unbenannt"}
                      </div>
                    )}
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3 }}>
                      {new Date(p.updatedAt).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {presentations.length === 0 && (
              <p style={{ textAlign: "center", color: "var(--text-muted)", marginTop: "2rem", fontSize: "0.95rem" }}>
                Noch keine Präsentationen. Klicke auf „Neue Präsentation“.
              </p>
            )}
          </div>
        </main>

        {toastMsg && <div className="toast glass-strong show">{toastMsg}</div>}
      </div>
    );
  }

  // ========== EDITOR ==========
  if (!pres) return null;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", zIndex: 10 }}>
      <header className="glass" style={{
        height: 52, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 0.75rem", gap: 8, flexShrink: 0, zIndex: 30
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
          <button className="icon-btn" title="Zurück zum Dashboard" onClick={() => { saveCurrent(); router.push("/app"); }}>
            ←
          </button>
          <input
            value={pres.title}
            onChange={(e) => save({ ...pres, title: e.target.value })}
            style={{
              background: "transparent", border: "none", color: "var(--text)",
              fontSize: "0.95rem", fontWeight: 600, fontFamily: "inherit",
              padding: "0.3rem 0.5rem", borderRadius: 8, outline: "none", maxWidth: 260
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button className="btn btn-sm" style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }} onClick={startPresent}>
            ▶ Präsentieren
          </button>
          <div
            onClick={() => signOut({ callbackUrl: "/login" })}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg,#2563eb,#7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 600, fontSize: "0.75rem", cursor: "pointer",
              border: "2px solid rgba(255,255,255,0.12)"
            }}
          >
            {(session?.user?.name || "U")[0].toUpperCase()}
          </div>
        </div>
      </header>

      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        <aside className="glass" style={{
          width: 200, flexShrink: 0, display: "flex", flexDirection: "column",
          padding: 10, gap: 6, overflowY: "auto", borderRight: "1px solid var(--border)"
        }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", padding: "4px 6px" }}>
            Folien ({pres.slides.length})
          </div>
          {pres.slides.map((s, i) => (
            <div
              key={s.id}
              className="glass"
              onClick={() => loadSlide(i)}
              style={{
                aspectRatio: "16/10", borderRadius: 9,
                border: i === currentIndex ? "2px solid var(--accent)" : "2px solid transparent",
                background: "rgba(0,0,0,0.4)", cursor: "pointer", padding: 8,
                display: "flex", flexDirection: "column", position: "relative"
              }}
            >
              <span style={{ position: "absolute", top: 5, left: 5, fontSize: "0.65rem", fontWeight: 600, color: "var(--text-muted)", background: "rgba(0,0,0,0.5)", padding: "1px 5px", borderRadius: 4 }}>{i + 1}</span>
              {pres.slides.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); deleteSlide(i); }}
                  style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: 5, border: "none", background: "rgba(0,0,0,0.5)", color: "#f87171", fontSize: "0.7rem", cursor: "pointer" }}
                >×</button>
              )}
              <div style={{ fontSize: "0.68rem", fontWeight: 600, marginTop: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title || "Untitled"}</div>
            </div>
          ))}
          <button onClick={addSlide} style={{
            marginTop: 4, padding: "0.65rem", borderRadius: 9, border: "1px dashed var(--border)",
            background: "transparent", color: "var(--text-muted)", fontSize: "0.8rem",
            cursor: "pointer", fontFamily: "inherit"
          }}>+ Neue Folie</button>
        </aside>

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", overflow: "auto" }}>
          <div className="glass-strong" style={{
            width: "min(860px, 100%)", aspectRatio: "16/9", borderRadius: 14,
            display: "flex", flexDirection: "column",
            padding: "clamp(1.25rem, 3vw, 2.5rem) clamp(1.25rem, 3.5vw, 3rem)"
          }}>
            <div
              ref={titleRef}
              contentEditable
              suppressContentEditableWarning
              onBlur={() => saveCurrent()}
              style={{
                fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)", fontWeight: 700,
                letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "0.8rem", outline: "none"
              }}
            />
            <div
              ref={bodyRef}
              contentEditable
              suppressContentEditableWarning
              onBlur={() => saveCurrent()}
              style={{
                fontSize: "clamp(0.95rem, 1.8vw, 1.2rem)", lineHeight: 1.55,
                color: "var(--text-muted)", outline: "none", flex: 1, whiteSpace: "pre-wrap"
              }}
            />
          </div>
        </div>
      </div>

      <footer className="glass" style={{
        height: 50, display: "flex", alignItems: "center", justifyContent: "center",
        gap: 8, borderTop: "1px solid var(--border)", flexShrink: 0
      }}>
        <button className="icon-btn" onClick={() => loadSlide(currentIndex - 1)}>←</button>
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", minWidth: 48, textAlign: "center" }}>
          {currentIndex + 1} / {pres.slides.length}
        </span>
        <button className="icon-btn" onClick={() => loadSlide(currentIndex + 1)}>→</button>
      </footer>

      {toastMsg && <div className="toast glass-strong show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>Laden…</p>
      </div>
    }>
      <AppContent />
    </Suspense>
  );
}
