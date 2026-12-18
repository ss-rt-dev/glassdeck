"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation, Shape, ChartData } from "@/lib/types";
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

const TEXT_COLORS = ["#1a1a1a", "#ffffff", "#0078d4", "#d83b01", "#107c10", "#8764b8", "#c43e1c"];

const DEFAULT_CHART: ChartData = {
  type: "bar",
  labels: ["Q1", "Q2", "Q3", "Q4"],
  values: [40, 65, 50, 80],
  colors: ["#0078d4", "#1a86d9", "#4aa3e5", "#7ec1f0"],
};

function BarChart({ chart, height = 160 }: { chart: ChartData; height?: number }) {
  const max = Math.max(...chart.values, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height, marginTop: 12 }}>
      {chart.values.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ fontSize: 11, opacity: 0.7 }}>{v}</div>
          <div style={{ width: "100%", maxWidth: 48, height: `${(v / max) * 100}%`, minHeight: 4, background: chart.colors[i % chart.colors.length], borderRadius: "4px 4px 0 0" }} />
          <div style={{ fontSize: 11, opacity: 0.7 }}>{chart.labels[i]}</div>
        </div>
      ))}
    </div>
  );
}

function PieChart({ chart, size = 140 }: { chart: ChartData; size?: number }) {
  const total = chart.values.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const gradients = chart.values.map((v, i) => {
    const start = (acc / total) * 360;
    acc += v;
    const end = (acc / total) * 360;
    return `${chart.colors[i % chart.colors.length]} ${start}deg ${end}deg`;
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 12 }}>
      <div style={{ width: size, height: size, borderRadius: "50%", background: `conic-gradient(${gradients.join(", ")})`, flexShrink: 0 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {chart.labels.map((l, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: chart.colors[i % chart.colors.length] }} />
            {l}: {chart.values[i]}
          </div>
        ))}
      </div>
    </div>
  );
}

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
  const [toastMsg, setToastMsg] = useState("");
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("home");
  const [notesVisible, setNotesVisible] = useState(true);
  const [themeId, setThemeId] = useState("white");
  const [globalTransition, setGlobalTransition] = useState("fade");
  const [globalAnimation, setGlobalAnimation] = useState("appear");
  const [printMode, setPrintMode] = useState(false);
  const [history, setHistory] = useState<Presentation[]>([]);
  const [future, setFuture] = useState<Presentation[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [chartEditOpen, setChartEditOpen] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  // Track which slide index is loaded into the contentEditables — only resync when index changes
  const loadedIndexRef = useRef<number>(-1);
  const typingRef = useRef(false);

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
        loadedIndexRef.current = -1;
        setHistory([]);
        setFuture([]);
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

  const pushHistory = useCallback((prev: Presentation) => {
    setHistory((h) => [...h.slice(-29), JSON.parse(JSON.stringify(prev))]);
    setFuture([]);
  }, []);

  const save = useCallback(
    (updated: Presentation, recordHistory = true) => {
      if (recordHistory && pres) pushHistory(pres);
      setPres(updated);
      upsertPresentation(updated);
      refreshList();
    },
    [refreshList, pres, pushHistory]
  );

  function undo() {
    if (!pres || history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [JSON.parse(JSON.stringify(pres)), ...f]);
    setHistory((h) => h.slice(0, -1));
    setPres(prev);
    upsertPresentation(prev);
    loadedIndexRef.current = -1;
    setCurrentIndex((i) => Math.min(i, prev.slides.length - 1));
    toast("Rückgängig");
  }

  function redo() {
    if (!pres || future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, JSON.parse(JSON.stringify(pres))]);
    setFuture((f) => f.slice(1));
    setPres(next);
    upsertPresentation(next);
    loadedIndexRef.current = -1;
    setCurrentIndex((i) => Math.min(i, next.slides.length - 1));
    toast("Wiederherstellen");
  }

  /** Read text from contentEditables into slide data. Never writes empty over existing if user isn't editing. */
  const readEditors = useCallback(() => {
    if (!pres || !titleRef.current || !bodyRef.current) return null;
    const title = titleRef.current.innerText;
    const body = bodyRef.current.innerText;
    return { title, body };
  }, [pres]);

  const saveCurrent = useCallback(
    (recordHistory = true) => {
      if (!pres) return pres;
      const editors = readEditors();
      if (!editors) return pres;
      const slides = [...pres.slides];
      const prev = slides[currentIndex];
      // Guard: don't wipe existing content with blank if it looks accidental
      const nextTitle = editors.title;
      const nextBody = editors.body;
      slides[currentIndex] = {
        ...prev,
        title: nextTitle,
        body: nextBody,
      };
      const updated = { ...pres, slides, themeId };
      save(updated, recordHistory);
      return updated;
    },
    [pres, currentIndex, save, themeId, readEditors]
  );

  const loadSlide = useCallback(
    (index: number) => {
      if (!pres) return;
      // Save current editors into state before switching
      const editors = readEditors();
      if (editors && loadedIndexRef.current === currentIndex) {
        const slides = [...pres.slides];
        slides[currentIndex] = { ...slides[currentIndex], title: editors.title, body: editors.body };
        const updated = { ...pres, slides, themeId };
        setPres(updated);
        upsertPresentation(updated);
      }
      loadedIndexRef.current = -1; // force resync for new index
      setCurrentIndex(Math.max(0, Math.min(index, pres.slides.length - 1)));
    },
    [pres, currentIndex, themeId, readEditors]
  );

  // ONLY sync contentEditable when the slide INDEX changes — never on every pres update (that was wiping text)
  useEffect(() => {
    if (!pres || view !== "editor") return;
    if (loadedIndexRef.current === currentIndex) return;
    if (!titleRef.current || !bodyRef.current) return;
    if (typingRef.current) return;

    const s = pres.slides[currentIndex];
    if (!s) return;

    titleRef.current.innerText = s.title ?? "";
    bodyRef.current.innerText = s.body ?? "";
    loadedIndexRef.current = currentIndex;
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
      chart: "Diagramm",
    };
    const bodies: Record<string, string> = {
      title: "Untertitel",
      content: "Text hier eingeben",
      section: "",
      blank: "",
      "two-column": "Linke Spalte\n\nRechte Spalte",
      chart: "Quartalszahlen",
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
      chart: layout === "chart" ? { ...DEFAULT_CHART } : null,
    };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, newSlide);
    loadedIndexRef.current = -1;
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
    loadedIndexRef.current = -1;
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
    loadedIndexRef.current = -1;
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
    loadedIndexRef.current = -1;
    save({ ...updated, slides });
    setCurrentIndex(to);
  }

  function toggleHideSlide() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], hidden: !slides[currentIndex].hidden };
    save({ ...updated, slides });
    toast(slides[currentIndex].hidden ? "Folie ausgeblendet" : "Folie eingeblendet");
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
    toast("Form eingefügt – Klick auf Form zum Löschen");
  }

  function removeShape(shapeId: string) {
    if (!pres) return;
    const updated = saveCurrent(false);
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = {
      ...slides[currentIndex],
      shapes: (slides[currentIndex].shapes || []).filter((s) => s.id !== shapeId),
    };
    save({ ...updated, slides });
    toast("Form gelöscht");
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

  function insertChart(type: "bar" | "pie") {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = {
      ...slides[currentIndex],
      chart: { ...DEFAULT_CHART, type },
      layout: "chart",
    };
    save({ ...updated, slides });
    setChartEditOpen(true);
    toast(type === "bar" ? "Balkendiagramm" : "Kreisdiagramm");
  }

  function updateChart(chart: ChartData) {
    if (!pres) return;
    const slides = [...pres.slides];
    slides[currentIndex] = { ...slides[currentIndex], chart };
    const updated = { ...pres, slides };
    setPres(updated);
    upsertPresentation(updated);
  }

  function removeChart() {
    if (!pres) return;
    const updated = saveCurrent();
    if (!updated) return;
    const slides = [...updated.slides];
    slides[currentIndex] = { ...slides[currentIndex], chart: null };
    save({ ...updated, slides });
    setChartEditOpen(false);
    toast("Diagramm entfernt");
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
    setPres({ ...pres, slides });
    upsertPresentation({ ...pres, slides });
  }

  function visibleSlides(p: Presentation) {
    return p.slides.map((s, i) => ({ s, i })).filter(({ s }) => !s.hidden);
  }

  function startPresent(fromBeginning = false) {
    if (!pres) return;
    // Critical: flush editor text into state before presenting
    const updated = saveCurrent(false);
    const p = updated || pres;
    const vis = visibleSlides(p);
    if (vis.length === 0) {
      toast("Keine sichtbaren Folien");
      return;
    }
    if (fromBeginning) {
      setPresentIndex(vis[0].i);
    } else {
      const cur = vis.find((v) => v.i >= currentIndex) || vis[0];
      setPresentIndex(cur.i);
    }
    setPresentMode(true);
    try {
      document.documentElement.requestFullscreen?.();
    } catch {}
  }

  function presentNext() {
    if (!pres) return;
    const vis = visibleSlides(pres);
    const pos = vis.findIndex((v) => v.i === presentIndex);
    if (pos >= 0 && pos < vis.length - 1) setPresentIndex(vis[pos + 1].i);
  }

  function presentPrev() {
    if (!pres) return;
    const vis = visibleSlides(pres);
    const pos = vis.findIndex((v) => v.i === presentIndex);
    if (pos > 0) setPresentIndex(vis[pos - 1].i);
  }

  function exitPresent() {
    setPresentMode(false);
    if (document.fullscreenElement) document.exitFullscreen?.();
  }

  function exportJSON() {
    if (!pres) return;
    saveCurrent(false);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...pres, themeId }, null, 2)], { type: "application/json" })
    );
    a.download = `${pres.title || "presentation"}.json`;
    a.click();
    toast("JSON exportiert");
  }

  function importJSON() {
    jsonInputRef.current?.click();
  }

  function handleJSONImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!data.slides || !Array.isArray(data.slides)) throw new Error("Ungültig");
        const imported: Presentation = {
          id: uuid(),
          title: data.title || "Importiert",
          slides: data.slides,
          updatedAt: new Date().toISOString(),
          themeId: data.themeId,
        };
        upsertPresentation(imported);
        refreshList();
        router.push(`/app?id=${imported.id}`);
        toast("Importiert");
      } catch {
        toast("Import fehlgeschlagen");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function printPDF() {
    if (!pres) return;
    saveCurrent(false);
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setPrintMode(false);
    }, 150);
  }

  function copyShareLink() {
    if (!pres) return;
    const url = `${window.location.origin}/app?id=${pres.id}`;
    navigator.clipboard?.writeText(url);
    toast("Link kopiert (lokal)");
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (presentMode) {
        if (e.key === "Escape") exitPresent();
        if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
          e.preventDefault();
          presentNext();
        }
        if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          presentPrev();
        }
        if (e.key === "n" || e.key === "N") setShowPresenterNotes((v) => !v);
        return;
      }

      if (view !== "editor" || !pres) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if (mod && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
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

  if (printMode && pres) {
    return (
      <div id="print-root">
        {pres.slides.filter((s) => !s.hidden).map((s, i, arr) => (
          <div key={s.id} className="print-slide" style={{ background: theme.slideBg, color: theme.slideText, position: "relative" }}>
            <div style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>{s.title}</div>
            <div style={{ fontSize: 18, lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>{s.body}</div>
            {s.image && <img src={s.image} alt="" style={{ maxWidth: "60%", marginTop: 16 }} />}
            {s.chart && (s.chart.type === "pie" ? <PieChart chart={s.chart} /> : <BarChart chart={s.chart} />)}
            <div style={{ position: "absolute", bottom: 16, right: 24, fontSize: 12, opacity: 0.5 }}>
              {i + 1} / {arr.length}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ========== PRESENT MODE ==========
  if (presentMode && pres) {
    const pSlide = pres.slides[presentIndex];
    // Safety: always show stored title/body from state (never from empty refs)
    const titleText = pSlide?.title ?? "";
    const bodyText = pSlide?.body ?? "";
    const tr = pSlide.transition || globalTransition || "fade";
    const anim = pSlide.animation || globalAnimation || "appear";
    const vis = visibleSlides(pres);
    const visPos = vis.findIndex((v) => v.i === presentIndex) + 1;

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
      <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", flexDirection: "column", zIndex: 50 }}>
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

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} onClick={presentNext}>
          <div key={`slide-${presentIndex}`} className={transitionClass} style={{
            width: showPresenterNotes ? "min(900px, 70vw)" : "min(1100px, 94vw)",
            aspectRatio: "16/9", borderRadius: 2,
            display: "flex", flexDirection: "column", justifyContent: "center",
            padding: "clamp(1.5rem, 4vw, 3.5rem)", background: theme.slideBg, color: theme.slideText,
            position: "relative", overflow: "hidden",
          }}>
            <div className={animClass} style={{ fontSize: "clamp(1.6rem, 4vw, 2.8rem)", fontWeight: 600, marginBottom: "0.9rem", color: theme.slideText }}>
              {titleText}
            </div>
            <div className={`${animClass} gd-an-delay`} style={{ fontSize: "clamp(0.95rem, 1.8vw, 1.25rem)", lineHeight: 1.55, color: theme.slideMuted, whiteSpace: "pre-wrap" }}>
              {bodyText}
              {pSlide.image && <img src={pSlide.image} alt="" style={{ maxWidth: "60%", maxHeight: "34%", objectFit: "contain", marginTop: 14, display: "block" }} />}
              {pSlide.chart && (pSlide.chart.type === "pie" ? <PieChart chart={pSlide.chart} /> : <BarChart chart={pSlide.chart} />)}
            </div>
            {(pSlide.shapes || []).map((sh) => (
              <div key={sh.id} className={animClass} style={{
                position: "absolute", left: `${sh.x}%`, top: `${sh.y}%`, width: `${sh.w}%`, height: `${sh.h}%`,
                background: sh.color, borderRadius: sh.type === "circle" ? "50%" : sh.type === "triangle" ? 0 : 4, opacity: 0.85,
                clipPath: sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
              }} />
            ))}
          </div>

          {showPresenterNotes && (
            <div style={{ width: 280, marginLeft: 20, background: "#1a1a1a", border: "1px solid #333", borderRadius: 6, padding: 16, color: "#ccc", maxHeight: "70vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#888", marginBottom: 8 }}>SPRECHERNOTIZEN</div>
              <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{pSlide.notes || "Keine Notizen"}</div>
            </div>
          )}
        </div>

        <button onClick={(e) => { e.stopPropagation(); exitPresent(); }} style={{ position: "fixed", top: 14, right: 14, padding: "6px 14px", background: "#333", color: "#eee", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 13, zIndex: 60 }}>
          Beenden (Esc)
        </button>

        <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 10, alignItems: "center", background: "#222", padding: "6px 14px", borderRadius: 4, border: "1px solid #444", zIndex: 60 }} onClick={(e) => e.stopPropagation()}>
          <button onClick={presentPrev} style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 16 }}>←</button>
          <span style={{ fontSize: 12, color: "#aaa", minWidth: 50, textAlign: "center" }}>{visPos} / {vis.length}</span>
          <button onClick={presentNext} style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 16 }}>→</button>
          <button onClick={() => setShowPresenterNotes((v) => !v)} style={{ background: showPresenterNotes ? "#0078d4" : "none", border: "1px solid #555", color: "#ccc", cursor: "pointer", fontSize: 11, padding: "2px 8px", borderRadius: 3, marginLeft: 8 }}>
            Notizen (N)
          </button>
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
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={importJSON} style={{ padding: "6px 10px", background: "transparent", color: "#ccc", border: "1px solid #555", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>Import</button>
            <button onClick={handleNew} style={{ padding: "6px 14px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              Neu
            </button>
            <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 30, height: 30, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <main style={{ flex: 1, overflow: "auto", padding: "24px 16px" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>Präsentationen</h1>
            <p style={{ color: "#888", marginBottom: 20, fontSize: 14 }}>Erstellen, öffnen, duplizieren, importieren</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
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
        <input ref={jsonInputRef} type="file" accept="application/json,.json" style={{ display: "none" }} onChange={handleJSONImport} />
        {toastMsg && <div className="toast show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];

  const RBtn = ({ label, onClick, active }: { label: string; onClick?: () => void; active?: boolean }) => (
    <button
      onClick={() => { onClick?.(); setMobileMenu(false); }}
      style={{
        padding: "5px 10px", borderRadius: 3, border: "none",
        background: active ? "#0078d4" : "transparent", color: active ? "#fff" : "#ddd",
        cursor: "pointer", fontSize: 12, whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#3c3c3c"; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = active ? "#0078d4" : "transparent"; }}
    >{label}</button>
  );

  const Sep = () => <div style={{ width: 1, height: 28, background: "#3f3f3f", margin: "0 6px", flexShrink: 0 }} />;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
      <div style={{ height: 36, display: "flex", alignItems: "center", padding: "0 10px", gap: 8, background: "#2d2d2d", borderBottom: "1px solid #3f3f3f", flexShrink: 0 }}>
        <button onClick={() => { saveCurrent(false); router.push("/app"); }} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 16, padding: "0 4px" }}>←</button>
        <svg width="18" height="18" viewBox="0 0 36 36" fill="none">
          <rect x="2" y="2" width="14" height="14" rx="3" fill="#0078d4" />
          <rect x="20" y="2" width="14" height="14" rx="3" fill="#1a86d9" />
          <rect x="2" y="20" width="14" height="14" rx="3" fill="#4aa3e5" />
          <rect x="20" y="20" width="14" height="14" rx="3" fill="#7ec1f0" />
        </svg>
        <input value={pres.title} onChange={(e) => save({ ...pres, title: e.target.value }, false)} style={{ background: "transparent", border: "none", color: "#eee", fontSize: 13, fontWeight: 600, outline: "none", minWidth: 80, maxWidth: 200 }} />
        <span style={{ fontSize: 11, color: "#666", display: "none" }} className="hide-mobile">Gespeichert</span>
        <div style={{ flex: 1 }} />
        <button onClick={undo} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 12, padding: "2px 6px" }}>↶</button>
        <button onClick={redo} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 12, padding: "2px 6px" }}>↷</button>
        <button onClick={() => startPresent(false)} style={{ padding: "4px 12px", background: "#0078d4", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
          ▶
        </button>
        <div onClick={() => signOut({ callbackUrl: "/login" })} style={{ width: 26, height: 26, borderRadius: "50%", background: "#0078d4", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, cursor: "pointer" }}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </div>

      <div style={{ display: "flex", background: "#252526", borderBottom: "1px solid #3f3f3f", flexShrink: 0, overflowX: "auto" }}>
        {(["home", "insert", "design", "transitions", "animations", "slideshow", "view"] as RibbonTab[]).map((tab) => {
          const labels: Record<RibbonTab, string> = {
            home: "Start", insert: "Einfügen", design: "Entwurf", transitions: "Übergänge",
            animations: "Animationen", slideshow: "Präsentation", view: "Ansicht",
          };
          return (
            <button key={tab} onClick={() => { setRibbonTab(tab); setMobileMenu(true); }} style={{
              padding: "7px 12px", border: "none", background: "transparent", flexShrink: 0,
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
          <RBtn label="Titel" onClick={() => addSlide("title")} />
          <RBtn label="Leer" onClick={() => addSlide("blank")} />
          <Sep />
          <RBtn label="↑" onClick={() => moveSlide(currentIndex, currentIndex - 1)} />
          <RBtn label="↓" onClick={() => moveSlide(currentIndex, currentIndex + 1)} />
          <Sep />
          <RBtn label="Duplizieren" onClick={duplicateSlide} />
          <RBtn label="Ausblenden" onClick={toggleHideSlide} active={!!slide.hidden} />
          <RBtn label="Löschen" onClick={() => deleteSlide(currentIndex)} />
          <Sep />
          <RBtn label="Fett" onClick={() => format("bold")} />
          <RBtn label="Kursiv" onClick={() => format("italic")} />
          <RBtn label="U" onClick={() => format("underline")} />
          <Sep />
          {TEXT_COLORS.map((c) => (
            <button key={c} onClick={() => format("foreColor", c)} title={c} style={{ width: 18, height: 18, borderRadius: 3, border: "1px solid #555", background: c, cursor: "pointer", marginRight: 2, flexShrink: 0 }} />
          ))}
          <Sep />
          <RBtn label="• Liste" onClick={() => format("insertUnorderedList")} />
          <RBtn label="1. Liste" onClick={() => format("insertOrderedList")} />
        </>)}

        {ribbonTab === "insert" && (<>
          <RBtn label="Bild" onClick={insertImage} />
          {slide.image && <RBtn label="Bild weg" onClick={removeImage} />}
          <Sep />
          <RBtn label="Rechteck" onClick={() => addShape("rect")} />
          <RBtn label="Kreis" onClick={() => addShape("circle")} />
          <RBtn label="Dreieck" onClick={() => addShape("triangle")} />
          {(slide.shapes || []).length > 0 && <RBtn label="Formen weg" onClick={clearShapes} />}
          <Sep />
          <RBtn label="Balken" onClick={() => insertChart("bar")} />
          <RBtn label="Kreisdiagramm" onClick={() => insertChart("pie")} />
          {slide.chart && <RBtn label="Diagramm bearbeiten" onClick={() => setChartEditOpen(true)} />}
          {slide.chart && <RBtn label="Diagramm weg" onClick={removeChart} />}
          <Sep />
          <RBtn label="Link" onClick={() => { const url = prompt("URL:"); if (url) format("createLink", url); }} />
        </>)}

        {ribbonTab === "design" && (<>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => applyTheme(t.id)} title={t.name} style={{
              width: 48, height: 30, borderRadius: 3, marginRight: 4, cursor: "pointer", flexShrink: 0,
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
          <RBtn label="Auf alle" onClick={() => applyTransitionToAll(slide.transition || globalTransition)} />
          <RBtn label="Vorschau" onClick={() => startPresent(false)} />
        </>)}

        {ribbonTab === "animations" && (<>
          {ANIMATIONS.map((a) => (
            <RBtn key={a.id} label={a.name} onClick={() => setSlideAnimation(a.id)} active={(slide.animation || globalAnimation) === a.id} />
          ))}
          <Sep />
          <RBtn label="Auf alle" onClick={() => applyAnimationToAll(slide.animation || globalAnimation)} />
          <RBtn label="Vorschau" onClick={() => startPresent(false)} />
        </>)}

        {ribbonTab === "slideshow" && (<>
          <RBtn label="Von Beginn" onClick={() => startPresent(true)} />
          <RBtn label="Ab hier" onClick={() => startPresent(false)} />
          <Sep />
          <RBtn label="Mit Notizen" onClick={() => { setShowPresenterNotes(true); startPresent(false); }} />
        </>)}

        {ribbonTab === "view" && (<>
          <RBtn label="Notizen" onClick={() => setNotesVisible(!notesVisible)} active={notesVisible} />
          <Sep />
          <RBtn label="Drucken/PDF" onClick={printPDF} />
          <RBtn label="JSON Export" onClick={exportJSON} />
          <RBtn label="JSON Import" onClick={importJSON} />
          <Sep />
          <RBtn label="Link kopieren" onClick={copyShareLink} />
        </>)}
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
        <aside style={{ width: 120, flexShrink: 0, display: "flex", flexDirection: "column", padding: 6, gap: 5, overflowY: "auto", background: "#252526", borderRight: "1px solid #3f3f3f" }}>
          {pres.slides.map((s, i) => (
            <div key={s.id} onClick={() => loadSlide(i)} style={{
              aspectRatio: "16/10", borderRadius: 3,
              border: i === currentIndex ? "2px solid #0078d4" : "2px solid transparent",
              background: theme.slideBg, cursor: "pointer", padding: 5,
              display: "flex", flexDirection: "column", position: "relative",
              opacity: s.hidden ? 0.4 : 1,
            }}>
              <span style={{ position: "absolute", top: 2, left: 3, fontSize: 9, color: theme.slideMuted }}>{i + 1}{s.hidden ? "·" : ""}</span>
              <div style={{ fontSize: 10, fontWeight: 600, marginTop: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: theme.slideText }}>
                {s.title || "Untitled"}
              </div>
            </div>
          ))}
          <button onClick={() => addSlide()} style={{ padding: 6, borderRadius: 3, border: "1px dashed #555", background: "transparent", color: "#888", fontSize: 11, cursor: "pointer" }}>+ Folie</button>
        </aside>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, overflow: "auto", background: "#1e1e1e" }}>
            <div style={{
              width: "min(880px, 100%)", aspectRatio: "16/9", borderRadius: 2,
              display: "flex", flexDirection: "column", padding: "clamp(1.2rem, 3vw, 2.5rem)",
              background: theme.slideBg, boxShadow: "0 4px 24px rgba(0,0,0,0.45)",
              position: "relative", overflow: "hidden",
            }}>
              <div
                ref={titleRef}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => { typingRef.current = true; }}
                onBlur={() => { typingRef.current = false; saveCurrent(false); }}
                style={{ fontSize: "clamp(1.3rem, 3vw, 2.2rem)", fontWeight: 600, lineHeight: 1.2, marginBottom: 10, outline: "none", color: theme.slideText, minHeight: "1.2em" }}
              />
              <div
                ref={bodyRef}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => { typingRef.current = true; }}
                onBlur={() => { typingRef.current = false; saveCurrent(false); }}
                style={{ fontSize: "clamp(0.9rem, 1.6vw, 1.1rem)", lineHeight: 1.55, color: theme.slideMuted, outline: "none", flex: 1, whiteSpace: "pre-wrap", minHeight: "2em" }}
              />
              {slide.image && <img src={slide.image} alt="" style={{ maxWidth: "55%", maxHeight: "28%", objectFit: "contain", marginTop: 8 }} />}
              {slide.chart && (slide.chart.type === "pie" ? <PieChart chart={slide.chart} /> : <BarChart chart={slide.chart} />)}
              {(slide.shapes || []).map((sh) => (
                <div
                  key={sh.id}
                  onClick={(e) => { e.stopPropagation(); removeShape(sh.id); }}
                  title="Klicken zum Löschen"
                  style={{
                    position: "absolute", left: `${sh.x}%`, top: `${sh.y}%`, width: `${sh.w}%`, height: `${sh.h}%`,
                    background: sh.color, borderRadius: sh.type === "circle" ? "50%" : 3, opacity: 0.85, cursor: "pointer",
                    clipPath: sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
                  }}
                />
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

          {chartEditOpen && slide.chart && (
            <div style={{ borderTop: "1px solid #3f3f3f", padding: 12, background: "#2a2a2a", flexShrink: 0, maxHeight: 180, overflow: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>Diagramm bearbeiten</span>
                <button onClick={() => setChartEditOpen(false)} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer" }}>Schließen</button>
              </div>
              {slide.chart.labels.map((label, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "center" }}>
                  <input
                    value={label}
                    onChange={(e) => {
                      if (!slide.chart) return;
                      const labels = [...slide.chart.labels];
                      labels[i] = e.target.value;
                      updateChart({ ...slide.chart, labels });
                    }}
                    style={{ flex: 1, background: "#1e1e1e", border: "1px solid #444", color: "#eee", borderRadius: 3, padding: "4px 8px", fontSize: 12 }}
                  />
                  <input
                    type="number"
                    value={slide.chart!.values[i]}
                    onChange={(e) => {
                      if (!slide.chart) return;
                      const values = [...slide.chart.values];
                      values[i] = Number(e.target.value) || 0;
                      updateChart({ ...slide.chart, values });
                    }}
                    style={{ width: 70, background: "#1e1e1e", border: "1px solid #444", color: "#eee", borderRadius: 3, padding: "4px 8px", fontSize: 12 }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 24, display: "flex", alignItems: "center", padding: "0 12px", gap: 10, fontSize: 11, background: "#0078d4", color: "rgba(255,255,255,0.85)", flexShrink: 0, overflow: "hidden" }}>
        <span>Folie {currentIndex + 1}/{pres.slides.length}{slide.hidden ? " (aus)" : ""}</span>
        <div style={{ flex: 1 }} />
        <span>{TRANSITIONS.find((t) => t.id === (slide.transition || globalTransition))?.name}</span>
        <span>·</span>
        <span>{ANIMATIONS.find((a) => a.id === (slide.animation || globalAnimation))?.name}</span>
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
      <input ref={jsonInputRef} type="file" accept="application/json,.json" style={{ display: "none" }} onChange={handleJSONImport} />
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
