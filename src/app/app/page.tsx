"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation, Shape } from "@/lib/types";
import {
  loadPresentations,
  createPresentation,
  getPresentation,
  upsertPresentation,
  deletePresentation,
  renamePresentation,
  duplicatePresentation,
} from "@/lib/storage";

type RibbonTab = "home" | "insert" | "design" | "transitions" | "animations" | "slideshow" | "view";

const THEMES = [
  { id: "white", name: "Weiß", slideBg: "#ffffff", slideText: "#1a1a1a", slideMuted: "#555555" },
  { id: "dark", name: "Dunkel", slideBg: "#1a1a2e", slideText: "#f0f0f0", slideMuted: "#a0a0b0" },
  { id: "blue", name: "Blau", slideBg: "#0c1929", slideText: "#e8f0fe", slideMuted: "#8ab4f8" },
  { id: "green", name: "Grün", slideBg: "#0d1f17", slideText: "#e6f4ea", slideMuted: "#81c995" },
  { id: "warm", name: "Warm", slideBg: "#2a1f14", slideText: "#f5e6d3", slideMuted: "#c4a574" },
];

const TRANSITIONS = [
  { id: "none", name: "Keine" },
  { id: "fade", name: "Überblenden" },
  { id: "slide", name: "Schieben" },
  { id: "scale", name: "Zoom" },
  { id: "up", name: "Von unten" },
  { id: "down", name: "Von oben" },
];

const ANIMATIONS = [
  { id: "none", name: "Keine" },
  { id: "appear", name: "Erscheinen" },
  { id: "fly-in", name: "Einfliegen" },
  { id: "fly-left", name: "Von links" },
  { id: "zoom", name: "Zoom" },
  { id: "wipe", name: "Wischen" },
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
  const [toastMsg, setToastMsg] = useState("");
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("home");
  const [notesVisible, setNotesVisible] = useState(true);
  const [themeId, setThemeId] = useState("white");
  const [globalTransition, setGlobalTransition] = useState("fade");
  const [globalAnimation, setGlobalAnimation] = useState("appear");
  const [printMode, setPrintMode] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const refreshList = useCallback(() => setPresentations(loadPresentations()), []);

  useEffect(() => {
    if (status !== "authenticated") return;
    refreshList();
    if (presId) {
      const p = getPresentation(presId);
      if (p) {
        setPres(p);
        setView("editor");
        setCurrentIndex(0);
        if (p.themeId) setThemeId(p.themeId);
      } else router.replace("/app");
    } else {
      setView("dashboard");
      setPres(null);
    }
  }, [status, presId, router, refreshList]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 1800);
  }, []);

  function handleNew() {
    const p = createPresentation("Unbenannte Präsentation");
    refreshList();
    router.push(`/app?id=${p.id}`);
  }

  function handleOpen(id: string) {
    router.push(`/app?id=${id}`);
  }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Präsentation löschen?")) return;
    deletePresentation(id);
    refreshList();
    if (presId === id) router.replace("/app");
  }

  function handleDuplicate(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    const copy = duplicatePresentation(id);
    refreshList();
    if (copy) toast("Kopie erstellt");
  }

  function handleRename(id: string, title: string) {
    renamePresentation(id, title);
    refreshList();
    if (pres?.id === id) setPres({ ...pres, title });
    setEditingTitleId(null);
  }

  const save = useCallback(
    (updated: Presentation) => {
      setPres(updated);
      upsertPresentation(updated);
      refreshList();
    },
    [refreshList]
  );

  const saveCurrent = useCallback(() => {
    if (!pres || !titleRef.current || !bodyRef.current) return pres;
    const slides = [...pres.slides];
    slides[currentIndex] = {
      ...slides[currentIndex],
      title: titleRef.current.innerText,
      body: bodyRef.current.innerText,
    };
    const updated = { ...pres, slides, themeId };
    save(updated);
    return updated;
  }, [pres, currentIndex, save, themeId]);

  const loadSlide = useCallback(
    (index: number) => {
      if (!pres) return;
      saveCurrent();
      setCurrentIndex(Math.max(0, Math.min(index, pres.slides.length - 1)));
    },
    [pres, saveCurrent]
  );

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
    const titles: Record<string, string> = {
      title: "Titel der Präsentation",
      content: "Neue Folie",
      section: "Abschnittsüberschrift",
      blank: "",
      "two-column": "Zwei Spalten",
    };
    const bodies: Record<string, string> = {
      title: "Untertitel",
      content: "Text hier eingeben",
      section: "",
      blank: "",
      "two-column": "Linke Spalte\n\nRechte Spalte",
    };
    const newSlide: Slide = {
      id: uuid(),
      title: titles[layout] || "Neue Folie",
      body: bodies[layout] || "",
      notes: "",
      layout,
      image: null,
      shapes: [],
      transition: globalTransition,
      animation: globalAnimation,
    };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, newSlide);
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast("Folie hinzugefügt");
  }

  function deleteSlide(i: number) {
    if (!pres || pres.slides.length <= 1) {
      toast("Mindestens eine Folie");
      return;
    }
    if (!confirm("Folie löschen?")) return;
    const slides = pres.slides.filter((_, idx) => idx !== i);
    save({ ...pres, slides });
    setCurrentIndex(Math.min(currentIndex, slides.length - 1));
  }

  function duplicateSlide() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const copy = { ...JSON.parse(JSON.stringify(updated.slides[currentIndex])), id: uuid() };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, copy);
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast("Dupliziert");
  }

  function moveSlide(from: number, to: number) {
    if (!pres || to < 0 || to >= pres.slides.length) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    const [item] = slides.splice(from, 1);
    slides.splice(to, 0, item);
    save({ ...updated, slides });
    setCurrentIndex(to);
  }

  function applyLayout(layout: Slide["layout"]) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], layout };
    save({ ...updated, slides });
    toast("Layout geändert");
  }

  function format(cmd: string, value?: string) {
    document.execCommand(cmd, false, value);
  }

  function insertImage() {
    imageInputRef.current?.click();
  }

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

  function removeImage() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], image: null };
    save({ ...updated, slides });
    toast("Bild entfernt");
  }

  function addShape(type: Shape["type"]) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const colors = ["#0078d4", "#107c10", "#d83b01", "#8764b8", "#008575"];
    const shape: Shape = {
      id: uuid(),
      type,
      x: 15 + Math.random() * 40,
      y: 25 + Math.random() * 30,
      w: type === "circle" ? 12 : 18,
      h: type === "circle" ? 12 : 10,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
    const slides = [...updated.slides];
    slides[currentIndex] = {
      ...slides[currentIndex],
      shapes: [...(slides[currentIndex].shapes || []), shape],
    };
    save({ ...updated, slides });
    toast("Form eingefügt");
  }

  function clearShapes() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], shapes: [] };
    save({ ...updated, slides });
    toast("Formen entfernt");
  }

  function setSlideTransition(tr: string) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], transition: tr };
    save({ ...updated, slides });
    setGlobalTransition(tr);
    toast(`Übergang: ${TRANSITIONS.find((t) => t.id === tr)?.name || tr}`);
  }

  function applyTransitionToAll(tr: string) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = updated.slides.map((s) => ({ ...s, transition: tr }));
    save({ ...updated, slides });
    setGlobalTransition(tr);
    toast("Übergang auf alle Folien");
  }

  function setSlideAnimation(anim: string) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], animation: anim };
    save({ ...updated, slides });
    setGlobalAnimation(anim);
    toast(`Animation: ${ANIMATIONS.find((a) => a.id === anim)?.name || anim}`);
  }

  function applyAnimationToAll(anim: string) {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = updated.slides.map((s) => ({ ...s, animation: anim }));
    save({ ...updated, slides });
    setGlobalAnimation(anim);
    toast("Animation auf alle Folien");
  }

  function applyTheme(id: string) {
    setThemeId(id);
    if (pres) save({ ...pres, themeId: id });
    toast(`Thema: ${THEMES.find((t) => t.id === id)?.name}`);
  }

  function updateNotes(notes: string) {
    if (!pres) return;
    const slides = [...pres.slides];
    slides[currentIndex] = { ...slides[currentIndex], notes };
    save({ ...pres, slides });
  }

  function goPresent(index: number) {
    setPresentIndex(index);
  }

  function startPresent(fromBeginning = false) {
    saveCurrent();
    goPresent(fromBeginning ? 0 : currentIndex);
    setPresentMode(true);
  }

  function presentNext() {
    if (!pres) return;
    if (presentIndex < pres.slides.length - 1) goPresent(presentIndex + 1);
  }

  function presentPrev() {
    if (presentIndex > 0) goPresent(presentIndex - 1);
  }

  function exportJSON() {
    if (!pres) return;
    saveCurrent();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...pres, themeId }, null, 2)], { type: "application/json" })
    );
    a.download = `${pres.title || "presentation"}.json`;
    a.click();
    toast("JSON exportiert");
  }

  function printPDF() {
    if (!pres) return;
    saveCurrent();
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setPrintMode(false);
    }, 150);
  }

  // Editor keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (presentMode) {
        if (e.key === "Escape") setPresentMode(false);
        if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
          e.preventDefault();
          presentNext();
        }
        if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          presentPrev();
        }
        return;
      }

      if (view !== "editor" || !pres) return;
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key === "s") {
        e.preventDefault();
        saveCurrent();
        toast("Gespeichert");
      }
      if (mod && e.key === "Enter") {
        e.preventDefault();
        startPresent(false);
      }
      if (mod && e.key === "p") {
        e.preventDefault();
        printPDF();
      }
      if (mod && e.shiftKey && e.key === "ArrowUp") {
        e.preventDefault();
        moveSlide(currentIndex, currentIndex - 1);
      }
      if (mod && e.shiftKey && e.key === "ArrowDown") {
        e.preventDefault();
        moveSlide(currentIndex, currentIndex + 1);
      }
      if ((e.key === "Delete" || e.key === "Backspace") && (e.target as HTMLElement)?.getAttribute?.("contenteditable") !== "true" && (e.target as HTMLElement)?.tagName !== "TEXTAREA" && (e.target as HTMLElement)?.tagName !== "INPUT") {
        // only if not editing text
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#1e1e1e" }}>
        <p style={{ color: "#888" }}>Laden…</p>
      </div>
    );
  }

  // Print layout (hidden unless printing)
  if (printMode && pres) {
    return (
      <div id="print-root">
        {pres.slides.map((s, i) => (
          <div key={s.id} className="print-slide" style={{ background: theme.slideBg, color: theme.slideText }}>
            <div style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>{s.title}</div>
            <div style={{ fontSize: 18, lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>{s.body}</div>
            {s.image && <img src={s.image} alt="" style={{ maxWidth: "60%", marginTop: 16 }} />}
            <div style={{ position: "absolute", bottom: 16, right: 24, fontSize: 12, opacity: 0.5 }}>
              {i + 1} / {pres.slides.length}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ========== PRESENT MODE ==========
  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    const tr = pSlide.transition || globalTransition || "fade";
    const anim = pSlide.animation || globalAnimation || "appear";

    const transitionClass =
      tr === "slide" ? "gd-tr-slide"
      : tr === "scale" ? "gd-tr-scale"
      : tr === "up" ? "gd-tr-up"
      : tr === "down" ? "gd-tr-down"
      : tr === "none" ? "gd-tr-none"
      : "gd-tr-fade";

    const animClass =
      anim === "fly-in" ? "gd-an-fly"
      : anim === "fly-left" ? "gd-an-left"
      : anim === "zoom" ? "gd-an-zoom"
      : anim === "wipe" ? "gd-an-wipe"
      : anim === "none" ? "gd-an-none"
      : "gd-an-appear";

    return (
      <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, cursor: "pointer" }} onClick={presentNext}>
        <style>{`
          @keyframes gdTrFade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gdTrSlide { from { opacity: 0; transform: translateX(70px); } to { opacity: 1; transform: none; } }
          @keyframes gdTrScale { from { opacity: 0; transform: scale(0.86); } to { opacity: 1; transform: none; } }
          @keyframes gdTrUp { from { opacity: 0; transform: translateY(50px); } to { opacity: 1; transform: none; } }
          @keyframes gdTrDown { from { opacity: 0; transform: translateY(-50px); } to { opacity: 1; transform: none; } }
          @keyframes gdAnAppear { from { opacity: 0; } to { opacity: 1; } }
          @keyframes gdAnFly { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
          @keyframes gdAnLeft { from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: none; } }
          @keyframes gdAnZoom { from { opacity: 0; transform: scale(0.7); } to { opacity: 1; transform: none; } }
          @keyframes gdAnWipe { from { opacity: 0; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }
          .gd-tr-fade { animation: gdTrFade 0.4s ease both; }
          .gd-tr-slide { animation: gdTrSlide 0.45s ease both; }
          .gd-tr-scale { animation: gdTrScale 0.4s ease both; }
          .gd-tr-up { animation: gdTrUp 0.45s ease both; }
          .gd-tr-down { animation: gdTrDown 0.45s ease both; }
          .gd-tr-none { opacity: 1; }
          .gd-an-appear { animation: gdAnAppear 0.5s ease 0.12s both; }
          .gd-an-fly { animation: gdAnFly 0.55s ease 0.12s both; }
          .gd-an-left { animation: gdAnLeft 0.5s ease 0.12s both; }
          .gd-an-zoom { animation: gdAnZoom 0.5s ease 0.12s both; }
          .gd-an-wipe { animation: gdAnWipe 0.55s ease 0.12s both; }
          .gd-an-none { opacity: 1; }
          .gd-an-delay { animation-delay: 0.28s !important; }
        `}</style>

        <div key={`slide-${presentIndex}`} className={transitionClass} style={{
          width: "min(1100px, 94vw)", aspectRatio: "16/9", borderRadius: 2,
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "clamp(1.5rem, 4vw, 3.5rem)", background: theme.slideBg, color: theme.slideText,
          position: "relative", overflow: "hidden",
        }}>
          <div key={`title-${presentIndex}`} className={animClass} style={{ fontSize: "clamp(1.8rem, 4.5vw, 3rem)", fontWeight: 600, marginBottom: "0.9rem", color: theme.slideText }}>
            {pSlide.title}
          </div>
          <div key={`body-${presentIndex}`} className={`${animClass} gd-an-delay`} style={{ fontSize: "clamp(1rem, 2vw, 1.3rem)", lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>
            {pSlide.body}
            {pSlide.image && <img src={pSlide.image} alt="" style={{ maxWidth: "65%", maxHeight: "38%", objectFit: "contain", marginTop: 14, display: "block" }} />}
          </div>
          {(pSlide.shapes || []).map((sh) => (
            <div key={sh.id} className={animClass} style={{
              position: "absolute", left: `${sh.x}%`, top: `${sh.y}%`, width: `${sh.w}%`, height: `${sh.h}%`,
              background: sh.color, borderRadius: sh.type === "circle" ? "50%" : sh.type === "triangle" ? 0 : 4, opacity: 0.85,
              clipPath: sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
            }} />
          ))}
        </div>

        <button onClick={(e) => { e.stopPropagation(); setPresentMode(false); }} style={{ position: "fixed", top: 14, right: 14, padding: "6px 14px", background: "#333", color: "#eee", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 13, zIndex: 60 }}>
          Beenden (Esc)
        </button>

        <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 10, alignItems: "center", background: "#222", padding: "6px 14px", borderRadius: 4, border: "1px solid #444", zIndex: 60 }} onClick={(e) => e.stopPropagation()}>
          <button onClick={presentPrev} style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 16 }}>←</button>
          <span style={{ fontSize: 12, color: "#aaa", minWidth: 50, textAlign: "center" }}>{presentIndex + 1} / {pres.slides.length}</span>
          <button onClick={presentNext} style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 16 }}>→</button>
        </div>
      </div>
    );
  }

  // ========== DASHBOARD ==========
  if (view === "dashboard") {
    return (
      <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
        <header style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#2d2d2d", borderBottom: "1px solid #3f3f3f" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 15 }}>
            <svg width="22" height="22" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
              <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
              <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
              <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
            </svg>
            GlassDeck
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={handleNew} style={{ padding: "6px 14px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              Neue Präsentation
            </button>
            <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 30, height: 30, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <main style={{ flex: 1, overflow: "auto", padding: "28px 20px" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>Präsentationen</h1>
            <p style={{ color: "#888", marginBottom: 24, fontSize: 14 }}>Erstellen, öffnen, duplizieren</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
              <button onClick={handleNew} style={{ aspectRatio: "16/10", borderRadius: 6, border: "1px dashed #555", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: "#888", fontSize: 13 }}>
                <span style={{ fontSize: 28, color: "#0078d4" }}>+</span>
                Neue Präsentation
              </button>
              {presentations.map((p) => (
                <div key={p.id} onClick={() => handleOpen(p.id)} style={{ aspectRatio: "16/10", borderRadius: 6, cursor: "pointer", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid #3f3f3f", background: "#2d2d2d" }}>
                  <div style={{ flex: 1, background: "#252525", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", padding: 12 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{p.slides[0]?.title || "Leer"}</div>
                      <div style={{ fontSize: 11, color: "#777" }}>{p.slides.length} Folien</div>
                    </div>
                    <div style={{ position: "absolute", top: 6, right: 6, display: "flex", gap: 4 }}>
                      <button onClick={(e) => handleDuplicate(p.id, e)} title="Duplizieren" style={{ width: 24, height: 24, borderRadius: 4, border: "none", background: "#333", color: "#ccc", cursor: "pointer", fontSize: 12 }}>⧉</button>
                      <button onClick={(e) => handleDelete(p.id, e)} title="Löschen" style={{ width: 24, height: 24, borderRadius: 4, border: "none", background: "#333", color: "#e66", cursor: "pointer", fontSize: 14 }}>×</button>
                    </div>
                  </div>
                  <div style={{ padding: "8px 12px" }}>
                    {editingTitleId === p.id ? (
                      <input autoFocus defaultValue={p.title} onClick={(e) => e.stopPropagation()} onBlur={(e) => handleRename(p.id, e.target.value || "Unbenannt")} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} style={{ width: "100%", background: "#1e1e1e", border: "1px solid #0078d4", borderRadius: 3, color: "#eee", fontSize: 13, padding: "3px 6px", outline: "none" }} />
                    ) : (
                      <div style={{ fontWeight: 600, fontSize: 13 }} onDoubleClick={(e) => { e.stopPropagation(); setEditingTitleId(p.id); }}>{p.title || "Unbenannt"}</div>
                    )}
                    <div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>{new Date(p.updatedAt).toLocaleDateString("de-DE")}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        {toastMsg && <div className="toast show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];

  const RBtn = ({ label, onClick, active }: { label: string; onClick?: () => void; active?: boolean }) => (
    <button
      onClick={onClick}
      style={{
        padding: "5px 10px", borderRadius: 3, border: "none",
        background: active ? "#0078d4" : "transparent", color: active ? "#fff" : "#ddd",
        cursor: "pointer", fontSize: 12, whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#3c3c3c"; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = active ? "#0078d4" : "transparent"; }}
    >{label}</button>
  );

  const Sep = () => <div style={{ width: 1, height: 28, background: "#3f3f3f", margin: "0 6px" }} />;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
      <div style={{ height: 36, display: "flex", alignItems: "center", padding: "0 10px", gap: 8, background: "#2d2d2d", borderBottom: "1px solid #3f3f3f", flexShrink: 0 }}>
        <button onClick={() => { saveCurrent(); router.push("/app"); }} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 16, padding: "0 4px" }}>←</button>
        <svg width="18" height="18" viewBox="0 0 36 36" fill="none">
          <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
          <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
          <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
          <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
        </svg>
        <input value={pres.title} onChange={(e) => save({ ...pres, title: e.target.value })} style={{ background: "transparent", border: "none", color: "#eee", fontSize: 13, fontWeight: 600, outline: "none", minWidth: 100, maxWidth: 240 }} />
        <span style={{ fontSize: 11, color: "#666" }}>Gespeichert</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => startPresent(false)} style={{ padding: "4px 12px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
          Bildschirmpräsentation
        </button>
        <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 26, height: 26, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, cursor: "pointer" }}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </div>

      <div style={{ display: "flex", background: "#252526", borderBottom: "1px solid #3f3f3f", flexShrink: 0 }}>
        {(["home", "insert", "design", "transitions", "animations", "slideshow", "view"] as RibbonTab[]).map((tab) => {
          const labels: Record<RibbonTab, string> = {
            home: "Start", insert: "Einfügen", design: "Entwurf", transitions: "Übergänge",
            animations: "Animationen", slideshow: "Bildschirmpräsentation", view: "Ansicht",
          };
          return (
            <button key={tab} onClick={() => setRibbonTab(tab)} style={{
              padding: "7px 14px", border: "none", background: "transparent",
              color: ribbonTab === tab ? "#fff" : "#999", fontWeight: ribbonTab === tab ? 600 : 400,
              fontSize: 12.5, cursor: "pointer",
              borderBottom: ribbonTab === tab ? "2px solid #0078d4" : "2px solid transparent",
            }}>{labels[tab]}</button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "5px 10px", background: "#2d2d2d", borderBottom: "1px solid #3f3f3f", flexShrink: 0, minHeight: 42, overflowX: "auto" }}>
        {ribbonTab === "home" && (<>
          <RBtn label="Neue Folie" onClick={() => addSlide("content")} />
          <RBtn label="Titelfolie" onClick={() => addSlide("title")} />
          <RBtn label="Abschnitt" onClick={() => addSlide("section")} />
          <RBtn label="Leer" onClick={() => addSlide("blank")} />
          <Sep />
          <RBtn label="Nach oben" onClick={() => moveSlide(currentIndex, currentIndex - 1)} />
          <RBtn label="Nach unten" onClick={() => moveSlide(currentIndex, currentIndex + 1)} />
          <Sep />
          <RBtn label="Duplizieren" onClick={duplicateSlide} />
          <RBtn label="Löschen" onClick={() => deleteSlide(currentIndex)} />
          <Sep />
          <RBtn label="Fett" onClick={() => format("bold")} />
          <RBtn label="Kursiv" onClick={() => format("italic")} />
          <RBtn label="Unterstrichen" onClick={() => format("underline")} />
          <Sep />
          <RBtn label="Links" onClick={() => format("justifyLeft")} />
          <RBtn label="Zentriert" onClick={() => format("justifyCenter")} />
          <RBtn label="Rechts" onClick={() => format("justifyRight")} />
          <Sep />
          <RBtn label="Aufzählung" onClick={() => format("insertUnorderedList")} />
          <RBtn label="Nummerierung" onClick={() => format("insertOrderedList")} />
        </>)}

        {ribbonTab === "insert" && (<>
          <RBtn label="Bild" onClick={insertImage} />
          {slide.image && <RBtn label="Bild entfernen" onClick={removeImage} />}
          <Sep />
          <RBtn label="Rechteck" onClick={() => addShape("rect")} />
          <RBtn label="Kreis" onClick={() => addShape("circle")} />
          <RBtn label="Dreieck" onClick={() => addShape("triangle")} />
          {(slide.shapes || []).length > 0 && <RBtn label="Formen löschen" onClick={clearShapes} />}
          <Sep />
          <RBtn label="Link" onClick={() => { const url = prompt("URL eingeben:"); if (url) format("createLink", url); }} />
        </>)}

        {ribbonTab === "design" && (<>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => applyTheme(t.id)} title={t.name} style={{
              width: 48, height: 30, borderRadius: 3, marginRight: 4, cursor: "pointer",
              border: themeId === t.id ? "2px solid #0078d4" : "1px solid #555", background: t.slideBg,
            }} />
          ))}
          <Sep />
          <span style={{ fontSize: 11, color: "#888" }}>{theme.name}</span>
        </>)}

        {ribbonTab === "transitions" && (<>
          {TRANSITIONS.map((t) => (
            <RBtn key={t.id} label={t.name} onClick={() => setSlideTransition(t.id)} active={(slide.transition || globalTransition) === t.id} />
          ))}
          <Sep />
          <RBtn label="Auf alle Folien" onClick={() => applyTransitionToAll(slide.transition || globalTransition)} />
          <RBtn label="Vorschau" onClick={() => startPresent(false)} />
        </>)}

        {ribbonTab === "animations" && (<>
          {ANIMATIONS.map((a) => (
            <RBtn key={a.id} label={a.name} onClick={() => setSlideAnimation(a.id)} active={(slide.animation || globalAnimation) === a.id} />
          ))}
          <Sep />
          <RBtn label="Auf alle Folien" onClick={() => applyAnimationToAll(slide.animation || globalAnimation)} />
          <RBtn label="Vorschau" onClick={() => startPresent(false)} />
        </>)}

        {ribbonTab === "slideshow" && (<>
          <RBtn label="Von Beginn an" onClick={() => startPresent(true)} />
          <RBtn label="Ab aktueller Folie" onClick={() => startPresent(false)} />
        </>)}

        {ribbonTab === "view" && (<>
          <RBtn label="Notizen ein/aus" onClick={() => setNotesVisible(!notesVisible)} active={notesVisible} />
          <Sep />
          <RBtn label="Drucken / PDF" onClick={printPDF} />
          <RBtn label="JSON exportieren" onClick={exportJSON} />
        </>)}
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        <aside style={{ width: 140, flexShrink: 0, display: "flex", flexDirection: "column", padding: 6, gap: 5, overflowY: "auto", background: "#252526", borderRight: "1px solid #3f3f3f" }}>
          {pres.slides.map((s, i) => (
            <div key={s.id} onClick={() => loadSlide(i)} style={{
              aspectRatio: "16/10", borderRadius: 3,
              border: i === currentIndex ? "2px solid #0078d4" : "2px solid transparent",
              background: theme.slideBg, cursor: "pointer", padding: 5,
              display: "flex", flexDirection: "column", position: "relative",
            }}>
              <span style={{ position: "absolute", top: 2, left: 3, fontSize: 9, color: theme.slideMuted }}>{i + 1}</span>
              <div style={{ fontSize: 10, fontWeight: 600, marginTop: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: theme.slideText }}>
                {s.title || "Untitled"}
              </div>
            </div>
          ))}
          <button onClick={() => addSlide()} style={{ padding: 6, borderRadius: 3, border: "1px dashed #555", background: "transparent", color: "#888", fontSize: 11, cursor: "pointer" }}>+ Folie</button>
        </aside>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, overflow: "auto", background: "#1e1e1e" }}>
            <div style={{
              width: "min(880px, 100%)", aspectRatio: "16/9", borderRadius: 2,
              display: "flex", flexDirection: "column", padding: "clamp(1.4rem, 3vw, 2.5rem)",
              background: theme.slideBg, boxShadow: "0 4px 24px rgba(0,0,0,0.45)",
              position: "relative", overflow: "hidden",
            }}>
              <div ref={titleRef} contentEditable suppressContentEditableWarning onBlur={() => saveCurrent()}
                style={{ fontSize: "clamp(1.4rem, 3.2vw, 2.2rem)", fontWeight: 600, lineHeight: 1.2, marginBottom: 10, outline: "none", color: theme.slideText }} />
              <div ref={bodyRef} contentEditable suppressContentEditableWarning onBlur={() => saveCurrent()}
                style={{ fontSize: "clamp(0.9rem, 1.6vw, 1.1rem)", lineHeight: 1.55, color: theme.slideMuted, outline: "none", flex: 1, whiteSpace: "pre-wrap" }} />
              {slide.image && <img src={slide.image} alt="" style={{ maxWidth: "55%", maxHeight: "32%", objectFit: "contain", marginTop: 8 }} />}
              {(slide.shapes || []).map((sh) => (
                <div key={sh.id} style={{
                  position: "absolute", left: `${sh.x}%`, top: `${sh.y}%`, width: `${sh.w}%`, height: `${sh.h}%`,
                  background: sh.color, borderRadius: sh.type === "circle" ? "50%" : 3, opacity: 0.85,
                  clipPath: sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
                }} />
              ))}
            </div>
          </div>

          {notesVisible && (
            <div style={{ borderTop: "1px solid #3f3f3f", padding: "6px 14px", background: "#252526", flexShrink: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: "#777", marginBottom: 2, letterSpacing: 0.5 }}>NOTIZEN</div>
              <textarea value={slide.notes || ""} onChange={(e) => updateNotes(e.target.value)} placeholder="Notizen hinzufügen…"
                style={{ width: "100%", background: "transparent", border: "none", color: "#bbb", fontSize: 13, resize: "none", minHeight: 36, outline: "none" }} />
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 24, display: "flex", alignItems: "center", padding: "0 12px", gap: 14, fontSize: 11, background: "#0078d4", color: "rgba(255,255,255,0.85)", flexShrink: 0 }}>
        <span>Folie {currentIndex + 1} von {pres.slides.length}</span>
        <span style={{ opacity: 0.7 }}>|</span>
        <span>Strg+Enter Präsentieren · Strg+P Drucken · Strg+Shift+↑↓ Verschieben</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => setNotesVisible(!notesVisible)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.85)", cursor: "pointer", fontSize: 11 }}>Notizen</button>
        <span>{TRANSITIONS.find((t) => t.id === (slide.transition || globalTransition))?.name}</span>
        <span style={{ opacity: 0.7 }}>|</span>
        <span>{ANIMATIONS.find((a) => a.id === (slide.animation || globalAnimation))?.name}</span>
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#1e1e1e" }}><p style={{ color: "#888" }}>Laden…</p></div>}>
      <AppContent />
    </Suspense>
  );
}
