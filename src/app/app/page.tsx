"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation, defaultSlides } from "@/lib/types";
import { getOrCreatePresentation, upsertPresentation } from "@/lib/storage";

export default function AppPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [pres, setPres] = useState<Presentation | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [presentMode, setPresentMode] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState("");

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      const p = getOrCreatePresentation();
      setPres(p);
    }
  }, [status]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2200);
  }, []);

  const save = useCallback((updated: Presentation) => {
    setPres(updated);
    upsertPresentation(updated);
  }, []);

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
    const updated = saveCurrent();
    if (!updated) return;
    setCurrentIndex(Math.max(0, Math.min(index, updated.slides.length - 1)));
  }, [pres, saveCurrent]);

  useEffect(() => {
    if (!pres || !titleRef.current || !bodyRef.current) return;
    const s = pres.slides[currentIndex];
    if (titleRef.current.innerText !== s.title) titleRef.current.innerText = s.title || "";
    if (bodyRef.current.innerText !== s.body) bodyRef.current.innerText = s.body || "";
  }, [currentIndex, pres]);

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

  if (status === "loading" || !pres) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>Laden…</p>
      </div>
    );
  }

  const slide = pres.slides[currentIndex];
  const pSlide = pres.slides[presentIndex];

  if (presentMode) {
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

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", zIndex: 10 }}>
      <header className="glass" style={{
        height: 52, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 0.75rem", gap: 8, flexShrink: 0, zIndex: 30
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: "1rem" }}>
            <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#2563eb"/>
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#3b82f6"/>
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#60a5fa"/>
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#93c5fd"/>
            </svg>
            GlassDeck
          </div>
          <input
            value={pres.title}
            onChange={(e) => save({ ...pres, title: e.target.value })}
            style={{
              background: "transparent", border: "none", color: "var(--text)",
              fontSize: "0.95rem", fontWeight: 600, fontFamily: "inherit",
              padding: "0.3rem 0.5rem", borderRadius: 8, outline: "none", maxWidth: 200
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button className="btn btn-sm" style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }} onClick={startPresent}>
            ▶ Präsentieren
          </button>
          <div
            onClick={() => signOut({ callbackUrl: "/login" })}
            title={session?.user?.email || "Abmelden"}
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
                display: "flex", flexDirection: "column"
              }}
            >
              <div style={{ fontSize: "0.68rem", fontWeight: 600, marginTop: "auto" }}>{s.title || "Untitled"}</div>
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
