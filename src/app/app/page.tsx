"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation } from "@/lib/types";
import {
  createPresentationAndSync,
  getPresentation,
  upsertPresentation,
  deletePresentation,
  syncFromCloud,
  setActiveUser,
} from "@/lib/storage";
import { downloadGlassDeckFile, parseGlassDeckImport } from "@/lib/gd-client";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Locale, detectLocale, saveLocale, t } from "@/lib/i18n";

const THEMES = [
  { id: "white", name: "White", slideBg: "#ffffff", slideText: "#202124", slideMuted: "#5f6368" },
  { id: "dark", name: "Dark", slideBg: "#202124", slideText: "#e8eaed", slideMuted: "#9aa0a6" },
  { id: "blue", name: "Blue", slideBg: "#e8f0fe", slideText: "#174ea6", slideMuted: "#1a73e8" },
  { id: "green", name: "Green", slideBg: "#e6f4ea", slideText: "#137333", slideMuted: "#188038" },
];

function AppContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const presId = searchParams.get("id");

  const userId =
    (session?.user as { id?: string } | undefined)?.id ||
    session?.user?.email ||
    null;

  const [view, setView] = useState<"dashboard" | "editor">("dashboard");
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [pres, setPres] = useState<Presentation | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [presentMode, setPresentMode] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [themeId, setThemeId] = useState("white");
  const [locale, setLocale] = useState<Locale>("en");
  const [cloudOn, setCloudOn] = useState(false);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const [showPresentSheet, setShowPresentSheet] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedIndexRef = useRef<number>(-1);
  const typingRef = useRef(false);
  const controlsTimer = useRef<number | null>(null);

  const theme = THEMES.find((th) => th.id === themeId) || THEMES[0];

  useEffect(() => { setLocale(detectLocale()); }, []);
  useEffect(() => { if (status === "unauthenticated") router.replace("/login"); }, [status, router]);
  useEffect(() => {
    if (status !== "authenticated") return;
    setActiveUser(userId);
  }, [status, userId]);

  const refreshList = useCallback(async () => {
    const { cloud, presentations: list } = await syncFromCloud();
    setCloudOn(cloud);
    setPresentations(list);
    return list;
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;
    setActiveUser(userId);
    (async () => {
      const list = await refreshList();
      if (presId) {
        let p = getPresentation(presId) || list.find((x) => x.id === presId) || null;
        if (!p) {
          const again = await refreshList();
          p = getPresentation(presId) || again.find((x) => x.id === presId) || null;
        }
        if (p) {
          setPres(p);
          setView("editor");
          setCurrentIndex(0);
          loadedIndexRef.current = -1;
          if (p.themeId) setThemeId(p.themeId);
        } else {
          setView("dashboard");
          setPres(null);
          router.replace("/app");
        }
      } else {
        setView("dashboard");
        setPres(null);
      }
    })();
  }, [status, userId, presId, router, refreshList]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 1800);
  }, []);

  const save = useCallback((updated: Presentation) => {
    setPres(updated);
    upsertPresentation(updated);
  }, []);

  const saveCurrent = useCallback(() => {
    if (!pres) return pres;
    if (loadedIndexRef.current !== currentIndex) return pres;
    if (!titleRef.current || !bodyRef.current) return pres;
    const slides = [...pres.slides];
    const prev = slides[currentIndex];
    let nextTitle = titleRef.current.innerText;
    let nextBody = bodyRef.current.innerText;
    if (!(nextTitle || "").trim() && (prev.title || "").trim()) nextTitle = prev.title;
    if (!(nextBody || "").trim() && (prev.body || "").trim()) nextBody = prev.body;
    slides[currentIndex] = { ...prev, title: nextTitle, body: nextBody };
    const updated = { ...pres, slides, themeId };
    save(updated);
    return updated;
  }, [pres, currentIndex, save, themeId]);

  const loadSlide = useCallback((index: number) => {
    if (!pres) return;
    if (loadedIndexRef.current === currentIndex && titleRef.current && bodyRef.current) {
      const slides = [...pres.slides];
      let titleTxt = titleRef.current.innerText;
      let bodyTxt = bodyRef.current.innerText;
      const prev = slides[currentIndex];
      if (!(titleTxt || "").trim() && (prev.title || "").trim()) titleTxt = prev.title;
      if (!(bodyTxt || "").trim() && (prev.body || "").trim()) bodyTxt = prev.body;
      slides[currentIndex] = { ...prev, title: titleTxt, body: bodyTxt };
      upsertPresentation({ ...pres, slides, themeId });
      setPres({ ...pres, slides, themeId });
    }
    loadedIndexRef.current = -1;
    setCurrentIndex(Math.max(0, Math.min(index, pres.slides.length - 1)));
  }, [pres, currentIndex, themeId]);

  useEffect(() => {
    if (presentMode || !pres || view !== "editor") return;
    if (loadedIndexRef.current === currentIndex) return;
    if (typingRef.current) return;
    const timer = window.setTimeout(() => {
      if (!titleRef.current || !bodyRef.current) return;
      if (loadedIndexRef.current === currentIndex) return;
      const s = pres.slides[currentIndex];
      if (!s) return;
      titleRef.current.innerText = s.title ?? "";
      bodyRef.current.innerText = s.body ?? "";
      loadedIndexRef.current = currentIndex;
    }, 0);
    return () => clearTimeout(timer);
  }, [currentIndex, pres, view, presentMode]);

  async function handleNew() {
    if (creating) return;
    setCreating(true);
    try {
      setActiveUser(userId);
      const p = await createPresentationAndSync(t(locale, "untitled"));
      setPresentations((prev) => [p, ...prev.filter((x) => x.id !== p.id)]);
      setPres(p);
      setView("editor");
      setCurrentIndex(0);
      loadedIndexRef.current = -1;
      router.push(`/app?id=${p.id}`);
    } finally {
      setCreating(false);
    }
  }

  function addSlide() {
    if (!pres) return;
    const updated = saveCurrent() || pres;
    const newSlide: Slide = {
      id: uuid(), title: "New slide", body: "Tap to add text", notes: "",
      layout: "content", image: null, shapes: [],
      transition: "fade", animation: "appear", chart: null,
    };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, newSlide);
    loadedIndexRef.current = -1;
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast(t(locale, "slideAdded"));
  }

  async function startPresent(fromBeginning = false) {
    if (!pres) return;
    setShowPresentSheet(false);
    saveCurrent();
    setPresentIndex(fromBeginning ? 0 : currentIndex);
    setShowControls(true);
    setPresentMode(true);
    try { await document.documentElement.requestFullscreen?.(); } catch {}
  }

  function exitPresent() {
    setPresentMode(false);
    loadedIndexRef.current = -1;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }

  function bumpControls() {
    setShowControls(true);
    if (controlsTimer.current) window.clearTimeout(controlsTimer.current);
    controlsTimer.current = window.setTimeout(() => setShowControls(false), 2500);
  }

  function downloadGd(ext: "gd" | "gdf") {
    if (!pres) return;
    saveCurrent();
    downloadGlassDeckFile({ ...pres, themeId }, themeId, ext);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const src = parseGlassDeckImport(reader.result as string);
        const imported: Presentation = {
          id: uuid(), title: src.title || "Imported", slides: src.slides,
          updatedAt: new Date().toISOString(), themeId: src.themeId,
          ownerId: userId || undefined,
        };
        upsertPresentation(imported);
        setPresentations((prev) => [imported, ...prev]);
        router.push(`/app?id=${imported.id}`);
        toast(t(locale, "imported"));
      } catch { toast(t(locale, "importFailed")); }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!presentMode || !pres) return;
      bumpControls();
      if (e.key === "Escape") exitPresent();
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        if (presentIndex < pres.slides.length - 1) setPresentIndex(presentIndex + 1);
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (presentIndex > 0) setPresentIndex(presentIndex - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filtered = presentations.filter((p) =>
    !query.trim() ||
    (p.title || "").toLowerCase().includes(query.toLowerCase()) ||
    (p.slides[0]?.title || "").toLowerCase().includes(query.toLowerCase())
  );

  if (status === "loading") {
    return (
      <div className="gs-shell" style={{ alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>{t(locale, "loading")}</p>
      </div>
    );
  }

  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    return (
      <div
        style={{ position: "fixed", inset: 0, background: "#000", display: "flex", flexDirection: "column", zIndex: 50 }}
        onMouseMove={bumpControls}
        onClick={() => {
          bumpControls();
          if (presentIndex < pres.slides.length - 1) setPresentIndex(presentIndex + 1);
        }}
      >
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
          <div
            style={{
              width: "min(1100px, 96vw)",
              aspectRatio: "16/9",
              background: theme.slideBg,
              color: theme.slideText,
              padding: "2rem 2.4rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: "clamp(1.5rem, 4vw, 2.6rem)", fontWeight: 600, marginBottom: 14 }}>
              {pSlide.title}
            </div>
            <div style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)", lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>
              {pSlide.body}
              {pSlide.image && (
                <img src={pSlide.image} alt="" style={{ maxWidth: "55%", maxHeight: "32%", objectFit: "contain", marginTop: 12, display: "block" }} />
              )}
            </div>
          </div>
        </div>
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 18px",
            borderRadius: 999,
            background: "rgba(32,33,36,0.9)",
            color: "#fff",
            fontSize: 13,
            opacity: showControls ? 1 : 0,
            transition: "opacity .25s",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => presentIndex > 0 && setPresentIndex(presentIndex - 1)} style={{ background: "transparent", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>‹</button>
          <span>{presentIndex + 1} / {pres.slides.length}</span>
          <button onClick={() => presentIndex < pres.slides.length - 1 && setPresentIndex(presentIndex + 1)} style={{ background: "transparent", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>›</button>
          <button onClick={exitPresent} style={{ marginLeft: 8, background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", borderRadius: 16, padding: "4px 12px", fontSize: 12, cursor: "pointer" }}>
            {t(locale, "endShow")}
          </button>
        </div>
      </div>
    );
  }

  /* ===== DASHBOARD (Google Slides home) ===== */
  if (view === "dashboard") {
    return (
      <div className="gs-shell">
        <header className="gs-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 16 }}>
            <svg width="22" height="22" viewBox="0 0 36 36" fill="none" aria-hidden>
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#1a73e8" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#8ab4f8" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#4285f4" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#aecbfa" />
            </svg>
            GlassDeck
          </div>
          <div className="gs-search" style={{ display: "none" }} />
          <div style={{ flex: 1, maxWidth: 480, margin: "0 12px" }}>
            <div className="gs-search">
              <span style={{ color: "var(--text-faint)", fontSize: 16 }}>⌕</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(locale, "presentations")}
              />
            </div>
          </div>
          <LanguageSwitcher locale={locale} onChange={(l) => { setLocale(l); saveLocale(l); }} />
          <span style={{ fontSize: 11, color: cloudOn ? "var(--ok)" : "var(--text-faint)", fontWeight: 600 }}>
            {cloudOn ? "Cloud" : "Local"}
          </span>
          <div
            className="gs-avatar"
            onClick={() => signOut({ callbackUrl: "/login" })}
            title={t(locale, "signOut")}
          >
            {(session?.user?.name || "U")[0].toUpperCase()}
          </div>
        </header>

        <main className="gs-main">
          <div className="gs-section-label">{t(locale, "presentations")}</div>
          <div className="gs-grid">
            <button className="gs-new-card" onClick={handleNew} disabled={creating}>
              <span style={{ fontSize: 28, lineHeight: 1 }}>+</span>
              {creating ? "…" : t(locale, "newPresentation")}
            </button>
            {filtered.map((p) => (
              <div key={p.id} className="gs-card" onClick={() => router.push(`/app?id=${p.id}`)}>
                <div className="gs-card-thumb">
                  <div style={{ textAlign: "center", width: "100%" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {p.slides[0]?.title || t(locale, "empty")}
                    </div>
                    <div style={{ fontSize: 10, color: "var(--text-faint)", marginTop: 4 }}>
                      {p.slides.length} {t(locale, "slides")}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(t(locale, "deleteConfirm"))) {
                        deletePresentation(p.id);
                        refreshList();
                      }
                    }}
                    style={{
                      position: "absolute", top: 6, right: 6,
                      width: 28, height: 28, borderRadius: "50%",
                      border: "none", background: "rgba(0,0,0,0.08)",
                      color: "var(--text-muted)", cursor: "pointer", fontSize: 14,
                    }}
                  >
                    ×
                  </button>
                </div>
                <div className="gs-card-body">
                  <div className="gs-card-title">{p.title || t(locale, "untitled")}</div>
                  <div className="gs-card-meta">{new Date(p.updatedAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </main>

        <button className="gs-fab" onClick={handleNew} disabled={creating} aria-label="New">+</button>
        <input ref={fileInputRef} type="file" accept=".gd,.gdf,.json" style={{ display: "none" }} onChange={handleImport} />
        {toastMsg && <div className="toast show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];

  /* ===== EDITOR ===== */
  return (
    <div className="gs-editor">
      <header className="gs-editor-bar">
        <button className="gs-icon-btn" onClick={() => { saveCurrent(); router.push("/app"); }} aria-label="Back">←</button>
        <input
          className="gs-title-input"
          value={pres.title}
          onChange={(e) => save({ ...pres, title: e.target.value })}
        />
        <button className="gs-play-btn" onClick={() => setShowPresentSheet(true)} title={t(locale, "present")}>
          ▶
        </button>
        <button className="gs-icon-btn" onClick={() => downloadGd("gd")} title=".gd">↓</button>
        <div className="gs-avatar" onClick={() => signOut({ callbackUrl: "/login" })}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </header>

      <div className="gs-action-bar">
        <button className="gs-chip-btn" onClick={addSlide}>{t(locale, "newSlide")}</button>
        <button className="gs-chip-btn" onClick={() => imageInputRef.current?.click()}>{t(locale, "image")}</button>
        {THEMES.map((th) => (
          <button
            key={th.id}
            className={`gs-chip-btn${themeId === th.id ? " active" : ""}`}
            onClick={() => { setThemeId(th.id); save({ ...pres, themeId: th.id }); }}
          >
            {th.name}
          </button>
        ))}
        <button
          className="gs-chip-btn"
          onClick={() => {
            if (!pres || pres.slides.length <= 1) { toast(t(locale, "keepOne")); return; }
            if (!confirm(t(locale, "deleteSlideConfirm"))) return;
            const slides = pres.slides.filter((_, i) => i !== currentIndex);
            loadedIndexRef.current = -1;
            save({ ...pres, slides });
            setCurrentIndex(Math.min(currentIndex, slides.length - 1));
          }}
        >
          {t(locale, "delete")}
        </button>
      </div>

      <div className="gs-canvas-area">
        <div className="gs-slide-card" style={{ background: theme.slideBg, color: theme.slideText }}>
          <div
            ref={titleRef}
            contentEditable
            suppressContentEditableWarning
            onFocus={() => { typingRef.current = true; }}
            onBlur={() => { typingRef.current = false; saveCurrent(); }}
            style={{
              fontSize: "clamp(1.25rem, 3.2vw, 2rem)",
              fontWeight: 600,
              marginBottom: 12,
              outline: "none",
              color: theme.slideText,
              minHeight: "1.2em",
            }}
          />
          <div
            ref={bodyRef}
            contentEditable
            suppressContentEditableWarning
            onFocus={() => { typingRef.current = true; }}
            onBlur={() => { typingRef.current = false; saveCurrent(); }}
            style={{
              fontSize: "clamp(0.95rem, 1.8vw, 1.1rem)",
              lineHeight: 1.55,
              color: theme.slideMuted,
              outline: "none",
              flex: 1,
              whiteSpace: "pre-wrap",
              minHeight: "2em",
            }}
          />
          {slide.image && (
            <img src={slide.image} alt="" style={{ maxWidth: "50%", maxHeight: "28%", objectFit: "contain", marginTop: 8 }} />
          )}
        </div>
      </div>

      <div className="gs-filmstrip">
        {pres.slides.map((s, i) => (
          <div
            key={s.id}
            className={`gs-thumb${i === currentIndex ? " active" : ""}`}
            onClick={() => loadSlide(i)}
            style={{ background: theme.slideBg }}
          >
            <div style={{ fontSize: 9, fontWeight: 600, color: theme.slideText, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {s.title || "…"}
            </div>
            <span className="gs-thumb-num">{i + 1}</span>
          </div>
        ))}
        <button className="gs-add-slide" onClick={addSlide} aria-label="Add slide">+</button>
      </div>

      {showPresentSheet && (
        <div className="gs-sheet" onClick={() => setShowPresentSheet(false)}>
          <div className="gs-sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="gs-sheet-handle" />
            <button className="gs-sheet-item" onClick={() => startPresent(false)}>
              <span>▶</span> {t(locale, "present")}
            </button>
            <button className="gs-sheet-item" onClick={() => startPresent(true)}>
              <span>↻</span> {t(locale, "fromStart")}
            </button>
            <button className="gs-sheet-item" onClick={() => { setShowPresentSheet(false); downloadGd("gd"); }}>
              <span>↓</span> {t(locale, "downloadGd")}
            </button>
          </div>
        </div>
      )}

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file || !pres) return;
          const reader = new FileReader();
          reader.onload = () => {
            const updated = saveCurrent() || pres;
            const slides = [...updated.slides];
            slides[currentIndex] = { ...slides[currentIndex], image: reader.result as string };
            save({ ...updated, slides });
            toast(t(locale, "imageAdded"));
          };
          reader.readAsDataURL(file);
          e.target.value = "";
        }}
      />
      <input ref={fileInputRef} type="file" accept=".gd,.gdf,.json" style={{ display: "none" }} onChange={handleImport} />
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<div className="gs-shell" style={{ alignItems: "center", justifyContent: "center" }}><p style={{ color: "var(--text-muted)" }}>Loading…</p></div>}>
      <AppContent />
    </Suspense>
  );
}
