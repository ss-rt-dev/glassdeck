"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation } from "@/lib/types";
import {
  loadPresentationsLocal, createPresentation, getPresentation, upsertPresentation,
  deletePresentation, syncFromCloud,
} from "@/lib/storage";
import { downloadGlassDeckFile, parseGlassDeckImport } from "@/lib/gd-client";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Locale, detectLocale, saveLocale, t } from "@/lib/i18n";

type RibbonTab = "home" | "insert" | "design" | "transitions" | "animations" | "view";

const THEMES = [
  { id: "white", name: "White", slideBg: "#ffffff", slideText: "#1a1a1a", slideMuted: "#555555" },
  { id: "dark", name: "Dark", slideBg: "#1a1a2e", slideText: "#f0f0f0", slideMuted: "#a0a0b0" },
  { id: "blue", name: "Blue", slideBg: "#0c1929", slideText: "#e8f0fe", slideMuted: "#8ab4f8" },
  { id: "green", name: "Green", slideBg: "#0d1f17", slideText: "#e6f4ea", slideMuted: "#81c995" },
];

const TRANSITIONS = [
  { id: "none", name: "None" }, { id: "fade", name: "Fade" },
  { id: "slide", name: "Push" }, { id: "scale", name: "Zoom" },
  { id: "up", name: "From bottom" },
];

const ANIMATIONS = [
  { id: "none", name: "None" }, { id: "appear", name: "Appear" },
  { id: "fly-in", name: "Fly in" }, { id: "fly-left", name: "From left" },
  { id: "zoom", name: "Zoom" },
];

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
  const [showPresenterNotes, setShowPresenterNotes] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("home");
  const [notesVisible, setNotesVisible] = useState(true);
  const [themeId, setThemeId] = useState("white");
  const [globalTransition, setGlobalTransition] = useState("fade");
  const [globalAnimation, setGlobalAnimation] = useState("appear");
  const [locale, setLocale] = useState<Locale>("en");
  const [cloudOn, setCloudOn] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedIndexRef = useRef<number>(-1);
  const typingRef = useRef(false);
  const controlsTimer = useRef<number | null>(null);

  const theme = THEMES.find((th) => th.id === themeId) || THEMES[0];

  useEffect(() => {
    setLocale(detectLocale());
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const refreshList = useCallback(async () => {
    const { cloud, presentations: list } = await syncFromCloud();
    setCloudOn(cloud);
    setPresentations(list.length ? list : loadPresentationsLocal());
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      await refreshList();
      if (presId) {
        const p = getPresentation(presId);
        if (p) {
          setPres(p);
          setView("editor");
          setCurrentIndex(0);
          loadedIndexRef.current = -1;
          if (p.themeId) setThemeId(p.themeId);
        } else router.replace("/app");
      } else {
        setView("dashboard");
        setPres(null);
      }
    })();
  }, [status, presId, router, refreshList]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 1800);
  }, []);

  const save = useCallback((updated: Presentation) => {
    setPres(updated);
    upsertPresentation(updated);
    refreshList();
  }, [refreshList]);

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
      const updated = { ...pres, slides, themeId };
      setPres(updated);
      upsertPresentation(updated);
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

  function handleNew() {
    const p = createPresentation(t(locale, "untitled"));
    refreshList();
    router.push(`/app?id=${p.id}`);
  }

  function addSlide() {
    if (!pres) return;
    const updated = saveCurrent() || pres;
    const newSlide: Slide = {
      id: uuid(), title: "New slide", body: "Click to add text", notes: "",
      layout: "content", image: null, shapes: [],
      transition: globalTransition, animation: globalAnimation, chart: null,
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
    saveCurrent();
    setPresentIndex(fromBeginning ? 0 : currentIndex);
    setShowPresenterNotes(false);
    setShowControls(true);
    setPresentMode(true);
    try { await document.documentElement.requestFullscreen?.(); } catch { /* optional */ }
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
    toast(`${t(locale, "downloadGd")} (${ext})`);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const src = parseGlassDeckImport(ev.target?.result as string);
        const imported: Presentation = {
          id: uuid(), title: src.title || "Imported", slides: src.slides,
          updatedAt: new Date().toISOString(), themeId: src.themeId,
        };
        upsertPresentation(imported);
        refreshList();
        router.push(`/app?id=${imported.id}`);
        toast(t(locale, "imported"));
      } catch {
        toast(t(locale, "importFailed"));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!presentMode || !pres) return;
      bumpControls();
      if (e.key === "Escape") exitPresent();
      if (e.key === "n" || e.key === "N") setShowPresenterNotes((v) => !v);
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        if (presentIndex < pres.slides.length - 1) setPresentIndex(presentIndex + 1);
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (presentIndex > 0) setPresentIndex(presentIndex - 1);
      }
      if (e.key === "Home") { e.preventDefault(); setPresentIndex(0); }
      if (e.key === "End") { e.preventDefault(); setPresentIndex(pres.slides.length - 1); }
      if (e.key === "f" || e.key === "F") {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#1e1e1e" }}>
        <p style={{ color: "#888" }}>{t(locale, "loading")}</p>
      </div>
    );
  }

  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    const tr = pSlide.transition || globalTransition || "fade";
    const anim = pSlide.animation || globalAnimation || "appear";
    return (
      <div
        style={{ position: "fixed", inset: 0, background: "#000", display: "flex", flexDirection: "column", zIndex: 50, cursor: showControls ? "default" : "none" }}
        onMouseMove={bumpControls}
        onClick={() => { bumpControls(); if (presentIndex < pres.slides.length - 1) setPresentIndex(presentIndex + 1); }}
      >
        <style>{`
          @keyframes gdFade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gdSlide { from { opacity: 0; transform: translateX(60px); } to { opacity: 1; transform: none; } }
          @keyframes gdScale { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: none; } }
          @keyframes gdUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
          @keyframes gdAn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gdFly { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
          .tr-fade { animation: gdFade 0.4s ease both; }
          .tr-slide { animation: gdSlide 0.45s ease both; }
          .tr-scale { animation: gdScale 0.4s ease both; }
          .tr-up { animation: gdUp 0.45s ease both; }
          .tr-none { opacity: 1; }
          .an-appear { animation: gdAn 0.5s ease 0.1s both; }
          .an-fly-in { animation: gdFly 0.55s ease 0.1s both; }
          .an-fly-left { animation: gdFly 0.5s ease 0.1s both; }
          .an-zoom { animation: gdScale 0.5s ease 0.1s both; }
          .an-none { opacity: 1; }
          .an-delay { animation-delay: 0.25s !important; }
        `}</style>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: showPresenterNotes ? "12px 12px 0" : 0 }}>
          <div key={presentIndex} className={tr === "slide" ? "tr-slide" : tr === "scale" ? "tr-scale" : tr === "up" ? "tr-up" : tr === "none" ? "tr-none" : "tr-fade"}
            style={{ width: "min(1100px, 94vw)", aspectRatio: "16/9", background: theme.slideBg, color: theme.slideText, padding: "2rem 3rem", display: "flex", flexDirection: "column", justifyContent: "center", borderRadius: 2, boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>
            <div className={anim === "fly-in" ? "an-fly-in" : anim === "fly-left" ? "an-fly-left" : anim === "zoom" ? "an-zoom" : anim === "none" ? "an-none" : "an-appear"}
              style={{ fontSize: "clamp(1.6rem, 4vw, 2.8rem)", fontWeight: 600, marginBottom: 16 }}>{pSlide.title}</div>
            <div className={(anim === "fly-in" ? "an-fly-in" : anim === "none" ? "an-none" : "an-appear") + " an-delay"}
              style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)", lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>
              {pSlide.body}
              {pSlide.image && <img src={pSlide.image} alt="" style={{ maxWidth: "60%", maxHeight: "35%", objectFit: "contain", marginTop: 14, display: "block" }} />}
            </div>
          </div>
        </div>
        {showPresenterNotes && (
          <div onClick={(e) => e.stopPropagation()} style={{ maxHeight: "22vh", overflow: "auto", margin: "10px 16px 48px", padding: "12px 16px", background: "rgba(30,30,30,0.95)", border: "1px solid #444", borderRadius: 8, color: "#ddd", fontSize: 14, lineHeight: 1.5 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#888", marginBottom: 6 }}>{t(locale, "presenterNotes")}</div>
            {pSlide.notes?.trim() || t(locale, "noNotes")}
          </div>
        )}
        <div style={{ position: "fixed", top: 12, right: 12, display: "flex", gap: 8, opacity: showControls ? 1 : 0, transition: "opacity 0.25s", zIndex: 60 }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setShowPresenterNotes((v) => !v)} style={{ padding: "6px 12px", background: "#333", color: "#eee", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>{t(locale, "notes")} (N)</button>
          <button onClick={exitPresent} style={{ padding: "6px 12px", background: "#333", color: "#eee", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>{t(locale, "endShow")}</button>
        </div>
        <div style={{ position: "fixed", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10, background: "rgba(20,20,20,0.9)", padding: "6px 14px", borderRadius: 8, border: "1px solid #444", color: "#ccc", fontSize: 12, opacity: showControls ? 1 : 0, transition: "opacity 0.25s", zIndex: 60 }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => presentIndex > 0 && setPresentIndex(presentIndex - 1)} style={{ background: "transparent", border: "none", color: "#eee", cursor: "pointer", fontSize: 16 }}>‹</button>
          <span>{presentIndex + 1} / {pres.slides.length}</span>
          <button onClick={() => presentIndex < pres.slides.length - 1 && setPresentIndex(presentIndex + 1)} style={{ background: "transparent", border: "none", color: "#eee", cursor: "pointer", fontSize: 16 }}>›</button>
        </div>
      </div>
    );
  }

  if (view === "dashboard") {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
        <header style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#2d2d2d", borderBottom: "1px solid #3f3f3f" }}>
          <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="22" height="22" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
            </svg>
            GlassDeck
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <LanguageSwitcher locale={locale} onChange={(l) => { setLocale(l); saveLocale(l); }} />
            <span style={{ fontSize: 11, color: cloudOn ? "#6ee7b7" : "#888" }}>{cloudOn ? t(locale, "cloud") : t(locale, "local")}</span>
            <button onClick={() => fileInputRef.current?.click()} style={{ padding: "6px 10px", background: "transparent", color: "#ccc", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>{t(locale, "importGd")}</button>
            <button onClick={handleNew} style={{ padding: "6px 14px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>{t(locale, "new")}</button>
            <div onClick={() => signOut({ callbackUrl: "/login" })} title={t(locale, "signOut")} style={{ width: 30, height: 30, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <main style={{ flex: 1, overflow: "auto", padding: 24 }}>
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>{t(locale, "presentations")}</h1>
            <p style={{ color: "#888", marginBottom: 20, fontSize: 14 }}>{t(locale, "subtitle")}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
              <button onClick={handleNew} style={{ aspectRatio: "16/10", borderRadius: 6, border: "1px dashed #555", background: "transparent", cursor: "pointer", color: "#888", fontSize: 13, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span style={{ fontSize: 28, color: "#0078d4" }}>+</span>
                {t(locale, "newPresentation")}
              </button>
              {presentations.map((p) => (
                <div key={p.id} onClick={() => router.push(`/app?id=${p.id}`)} style={{ aspectRatio: "16/10", borderRadius: 6, cursor: "pointer", border: "1px solid #3f3f3f", background: "#2d2d2d", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                  <div style={{ flex: 1, background: "#252525", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, position: "relative" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{p.slides[0]?.title || t(locale, "empty")}</div>
                      <div style={{ fontSize: 11, color: "#777" }}>{p.slides.length} {t(locale, "slides")}</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); if (confirm(t(locale, "deleteConfirm"))) { deletePresentation(p.id); refreshList(); } }} style={{ position: "absolute", top: 6, right: 6, width: 24, height: 24, borderRadius: 4, border: "none", background: "#333", color: "#e66", cursor: "pointer", fontSize: 14 }}>×</button>
                  </div>
                  <div style={{ padding: "8px 12px" }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.title || t(locale, "untitled")}</div>
                    <div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>{new Date(p.updatedAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        <input ref={fileInputRef} type="file" accept=".gd,.gdf,.json" style={{ display: "none" }} onChange={handleImport} />
        {toastMsg && <div className="toast show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];

  const RBtn = ({ label, onClick }: { label: string; onClick?: () => void }) => (
    <button onClick={onClick} style={{ padding: "5px 10px", borderRadius: 3, border: "none", background: "transparent", color: "#ddd", cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#3c3c3c"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >{label}</button>
  );

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
      <div style={{ height: 36, display: "flex", alignItems: "center", padding: "0 10px", gap: 8, background: "#2d2d2d", borderBottom: "1px solid #3f3f3f", flexShrink: 0 }}>
        <button onClick={() => { saveCurrent(); router.push("/app"); }} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 16 }}>←</button>
        <input value={pres.title} onChange={(e) => save({ ...pres, title: e.target.value })} style={{ background: "transparent", border: "none", color: "#eee", fontSize: 13, fontWeight: 600, outline: "none", minWidth: 80, maxWidth: 220 }} />
        <div style={{ flex: 1 }} />
        <LanguageSwitcher locale={locale} onChange={(l) => { setLocale(l); saveLocale(l); }} />
        <span style={{ fontSize: 11, color: cloudOn ? "#6ee7b7" : "#888" }}>{cloudOn ? t(locale, "cloud") : t(locale, "local")}</span>
        <button onClick={() => startPresent(true)} style={{ padding: "4px 10px", background: "transparent", color: "#ccc", border: "1px solid #555", borderRadius: 3, cursor: "pointer", fontSize: 12 }}>{t(locale, "fromStart")}</button>
        <button onClick={() => startPresent(false)} style={{ padding: "4px 12px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 12, fontWeight: 500 }}>▶ {t(locale, "present")}</button>
        <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 26, height: 26, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, cursor: "pointer" }}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </div>

      <div style={{ display: "flex", background: "#252526", borderBottom: "1px solid #3f3f3f", overflowX: "auto", flexShrink: 0 }}>
        {(["home", "insert", "design", "transitions", "animations", "view"] as RibbonTab[]).map((tab) => {
          const labels: Record<string, string> = {
            home: t(locale, "home"), insert: t(locale, "insert"), design: t(locale, "design"),
            transitions: t(locale, "transitions"), animations: t(locale, "animations"), view: t(locale, "view"),
          };
          return (
            <button key={tab} onClick={() => setRibbonTab(tab)} style={{
              padding: "7px 12px", border: "none", background: "transparent", flexShrink: 0, cursor: "pointer", fontSize: 12.5,
              color: ribbonTab === tab ? "#fff" : "#999", fontWeight: ribbonTab === tab ? 600 : 400,
              borderBottom: ribbonTab === tab ? "2px solid #0078d4" : "2px solid transparent",
            }}>{labels[tab]}</button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "5px 10px", background: "#2d2d2d", borderBottom: "1px solid #3f3f3f", minHeight: 42, overflowX: "auto", flexShrink: 0 }}>
        {ribbonTab === "home" && (<>
          <RBtn label={t(locale, "newSlide")} onClick={addSlide} />
          <RBtn label={t(locale, "delete")} onClick={() => {
            if (!pres || pres.slides.length <= 1) { toast(t(locale, "keepOne")); return; }
            if (!confirm(t(locale, "deleteSlideConfirm"))) return;
            const slides = pres.slides.filter((_, i) => i !== currentIndex);
            loadedIndexRef.current = -1;
            save({ ...pres, slides });
            setCurrentIndex(Math.min(currentIndex, slides.length - 1));
          }} />
        </>)}
        {ribbonTab === "insert" && <RBtn label={t(locale, "image")} onClick={() => imageInputRef.current?.click()} />}
        {ribbonTab === "design" && THEMES.map((th) => (
          <button key={th.id} onClick={() => { setThemeId(th.id); save({ ...pres, themeId: th.id }); }} title={th.name}
            style={{ width: 48, height: 30, borderRadius: 3, marginRight: 4, cursor: "pointer", flexShrink: 0, border: themeId === th.id ? "2px solid #0078d4" : "1px solid #555", background: th.slideBg }} />
        ))}
        {ribbonTab === "transitions" && TRANSITIONS.map((trItem) => (
          <RBtn key={trItem.id} label={trItem.name} onClick={() => {
            setGlobalTransition(trItem.id);
            const slides = [...pres.slides];
            slides[currentIndex] = { ...slides[currentIndex], transition: trItem.id };
            save({ ...pres, slides });
            toast(trItem.name);
          }} />
        ))}
        {ribbonTab === "animations" && ANIMATIONS.map((a) => (
          <RBtn key={a.id} label={a.name} onClick={() => {
            setGlobalAnimation(a.id);
            const slides = [...pres.slides];
            slides[currentIndex] = { ...slides[currentIndex], animation: a.id };
            save({ ...pres, slides });
            toast(a.name);
          }} />
        ))}
        {ribbonTab === "view" && (<>
          <RBtn label={t(locale, "downloadGd")} onClick={() => downloadGd("gd")} />
          <RBtn label={t(locale, "downloadGdf")} onClick={() => downloadGd("gdf")} />
          <RBtn label={t(locale, "importGd")} onClick={() => fileInputRef.current?.click()} />
          <RBtn label={t(locale, "notesPanel")} onClick={() => setNotesVisible(!notesVisible)} />
        </>)}
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        <aside style={{ width: 120, flexShrink: 0, display: "flex", flexDirection: "column", padding: 6, gap: 5, overflowY: "auto", background: "#252526", borderRight: "1px solid #3f3f3f" }}>
          {pres.slides.map((s, i) => (
            <div key={s.id} onClick={() => loadSlide(i)} style={{
              aspectRatio: "16/10", borderRadius: 3, cursor: "pointer", padding: 5,
              border: i === currentIndex ? "2px solid #0078d4" : "2px solid transparent", background: theme.slideBg,
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: theme.slideText, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i + 1}. {s.title || "Untitled"}</div>
            </div>
          ))}
          <button onClick={addSlide} style={{ padding: 6, borderRadius: 3, border: "1px dashed #555", background: "transparent", color: "#888", fontSize: 11, cursor: "pointer" }}>+ {t(locale, "newSlide")}</button>
        </aside>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, overflow: "auto", background: "#1e1e1e" }}>
            <div style={{
              width: "min(880px, 100%)", aspectRatio: "16/9", borderRadius: 2,
              display: "flex", flexDirection: "column", padding: "clamp(1.2rem, 3vw, 2.5rem)",
              background: theme.slideBg, boxShadow: "0 4px 24px rgba(0,0,0,0.45)",
            }}>
              <div ref={titleRef} contentEditable suppressContentEditableWarning
                onFocus={() => { typingRef.current = true; }}
                onBlur={() => { typingRef.current = false; saveCurrent(); }}
                style={{ fontSize: "clamp(1.3rem, 3vw, 2.2rem)", fontWeight: 600, marginBottom: 10, outline: "none", color: theme.slideText, minHeight: "1.2em" }}
              />
              <div ref={bodyRef} contentEditable suppressContentEditableWarning
                onFocus={() => { typingRef.current = true; }}
                onBlur={() => { typingRef.current = false; saveCurrent(); }}
                style={{ fontSize: "clamp(0.9rem, 1.6vw, 1.1rem)", lineHeight: 1.55, color: theme.slideMuted, outline: "none", flex: 1, whiteSpace: "pre-wrap", minHeight: "2em" }}
              />
              {slide.image && <img src={slide.image} alt="" style={{ maxWidth: "55%", maxHeight: "28%", objectFit: "contain", marginTop: 8 }} />}
            </div>
          </div>
          {notesVisible && (
            <div style={{ borderTop: "1px solid #3f3f3f", padding: "6px 14px", background: "#252526", flexShrink: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: "#777", marginBottom: 2 }}>{t(locale, "notes").toUpperCase()}</div>
              <textarea value={slide.notes || ""} onChange={(e) => {
                const slides = [...pres.slides];
                slides[currentIndex] = { ...slides[currentIndex], notes: e.target.value };
                setPres({ ...pres, slides });
                upsertPresentation({ ...pres, slides });
              }} placeholder="…" style={{ width: "100%", background: "transparent", border: "none", color: "#bbb", fontSize: 13, resize: "none", minHeight: 36, outline: "none" }} />
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 24, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 11, background: "#0078d4", color: "rgba(255,255,255,0.85)", flexShrink: 0 }}>
        {currentIndex + 1}/{pres.slides.length}
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file || !pres) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const updated = saveCurrent() || pres;
          const slides = [...updated.slides];
          slides[currentIndex] = { ...slides[currentIndex], image: ev.target?.result as string };
          save({ ...updated, slides });
          toast(t(locale, "imageAdded"));
        };
        reader.readAsDataURL(file);
        e.target.value = "";
      }} />
      <input ref={fileInputRef} type="file" accept=".gd,.gdf,.json" style={{ display: "none" }} onChange={handleImport} />
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#1e1e1e" }}><p style={{ color: "#888" }}>Loading…</p></div>}>
      <AppContent />
    </Suspense>
  );
}
