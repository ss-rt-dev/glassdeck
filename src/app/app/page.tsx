"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useState,
  useCallback,
  useRef,
  Suspense,
  PointerEvent as ReactPointerEvent,
} from "react";
import { v4 as uuid } from "uuid";
import { Slide, Presentation, Shape } from "@/lib/types";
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
  { id: "sunset", name: "Sunset", slideBg: "#fff7ed", slideText: "#9a3412", slideMuted: "#c2410c" },
  { id: "slate", name: "Slate", slideBg: "#f1f5f9", slideText: "#0f172a", slideMuted: "#475569" },
];

const TRANSITIONS = [
  { id: "none", name: "None" },
  { id: "fade", name: "Fade" },
  { id: "slide", name: "Push" },
  { id: "scale", name: "Zoom" },
  { id: "up", name: "Wipe up" },
  { id: "wipe", name: "Wipe" },
];

const ANIMATIONS = [
  { id: "none", name: "None" },
  { id: "appear", name: "Appear" },
  { id: "fly-in", name: "Fly in" },
  { id: "fly-left", name: "From left" },
  { id: "zoom", name: "Zoom" },
];

const LAYOUTS: { id: Slide["layout"]; name: string }[] = [
  { id: "title", name: "Title" },
  { id: "content", name: "Content" },
  { id: "section", name: "Section" },
  { id: "blank", name: "Blank" },
  { id: "two-column", name: "Two columns" },
  { id: "chart", name: "Chart" },
];

const SHAPE_COLORS = ["#1a73e8", "#ea4335", "#fbbc04", "#34a853", "#9334e6", "#202124"];

type RibbonTab =
  | "home"
  | "insert"
  | "design"
  | "transitions"
  | "animations"
  | "slideshow"
  | "review"
  | "view";

type DragMode = "move" | "resize" | null;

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
  const [editorView, setEditorView] = useState<"normal" | "sorter">("normal");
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
  const [ribbon, setRibbon] = useState<RibbonTab>("home");
  const [imageSelected, setImageSelected] = useState(false);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(true);
  const [fontSize, setFontSize] = useState("3");
  const [findText, setFindText] = useState("");
  const [zoom, setZoom] = useState(100);

  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const slideBoxRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedIndexRef = useRef<number>(-1);
  const typingRef = useRef(false);
  const controlsTimer = useRef<number | null>(null);
  const dragRef = useRef<{
    target: "image" | "shape";
    shapeId?: string;
    mode: DragMode;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const theme = THEMES.find((th) => th.id === themeId) || THEMES[0];

  useEffect(() => {
    setLocale(detectLocale());
  }, []);
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);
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
          setImageSelected(false);
          setSelectedShapeId(null);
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

  const updateSlide = useCallback(
    (patch: Partial<Slide>) => {
      if (!pres) return;
      const slides = [...pres.slides];
      slides[currentIndex] = { ...slides[currentIndex], ...patch };
      save({ ...pres, slides, themeId });
    },
    [pres, currentIndex, save, themeId]
  );

  const loadSlide = useCallback(
    (index: number) => {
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
      setImageSelected(false);
      setSelectedShapeId(null);
      setCurrentIndex(Math.max(0, Math.min(index, pres.slides.length - 1)));
    },
    [pres, currentIndex, themeId]
  );

  useEffect(() => {
    if (presentMode || !pres || view !== "editor" || editorView !== "normal") return;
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
  }, [currentIndex, pres, view, presentMode, editorView]);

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

  function addSlide(layout: Slide["layout"] = "content") {
    if (!pres) return;
    const updated = saveCurrent() || pres;
    const newSlide: Slide = {
      id: uuid(),
      title: layout === "blank" ? "" : "New slide",
      body: layout === "blank" ? "" : "Click to add text",
      notes: "",
      layout,
      image: null,
      shapes: [],
      imageX: 55,
      imageY: 20,
      imageW: 40,
      imageH: 50,
      transition: "fade",
      animation: "appear",
      chart:
        layout === "chart"
          ? {
              type: "bar",
              labels: ["A", "B", "C"],
              values: [40, 70, 55],
              colors: ["#1a73e8", "#34a853", "#fbbc04"],
            }
          : null,
    };
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, newSlide);
    loadedIndexRef.current = -1;
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast(t(locale, "slideAdded"));
  }

  function duplicateSlide() {
    if (!pres) return;
    const updated = saveCurrent() || pres;
    const copy = JSON.parse(JSON.stringify(updated.slides[currentIndex])) as Slide;
    copy.id = uuid();
    const slides = [...updated.slides];
    slides.splice(currentIndex + 1, 0, copy);
    loadedIndexRef.current = -1;
    save({ ...updated, slides });
    setCurrentIndex(currentIndex + 1);
    toast("Slide duplicated");
  }

  function addShape(type: Shape["type"]) {
    if (!pres) return;
    const shape: Shape = {
      id: uuid(),
      type,
      x: 20 + Math.random() * 20,
      y: 30 + Math.random() * 20,
      w: type === "circle" ? 18 : 22,
      h: type === "circle" ? 18 : 14,
      color: SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)],
    };
    const shapes = [...(pres.slides[currentIndex].shapes || []), shape];
    updateSlide({ shapes });
    setSelectedShapeId(shape.id);
    setImageSelected(false);
  }

  function applyTransitionAll(id: string) {
    if (!pres) return;
    const slides = pres.slides.map((s) => ({ ...s, transition: id }));
    save({ ...pres, slides });
    toast("Transition applied to all slides");
  }

  async function startPresent(fromBeginning = false) {
    if (!pres) return;
    setShowPresentSheet(false);
    saveCurrent();
    const visible = pres.slides
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => !s.hidden);
    if (!visible.length) {
      toast("All slides are hidden");
      return;
    }
    let start = fromBeginning ? visible[0].i : currentIndex;
    if (pres.slides[start]?.hidden) start = visible[0].i;
    setPresentIndex(start);
    setShowControls(true);
    setPresentMode(true);
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {}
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
          id: uuid(),
          title: src.title || "Imported",
          slides: src.slides,
          updatedAt: new Date().toISOString(),
          themeId: src.themeId,
          ownerId: userId || undefined,
        };
        upsertPresentation(imported);
        setPresentations((prev) => [imported, ...prev]);
        router.push(`/app?id=${imported.id}`);
        toast(t(locale, "imported"));
      } catch {
        toast(t(locale, "importFailed"));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function onDragStart(
    e: ReactPointerEvent,
    target: "image" | "shape",
    mode: DragMode,
    shapeId?: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (!pres) return;
    const s = pres.slides[currentIndex];
    if (target === "image") {
      setImageSelected(true);
      setSelectedShapeId(null);
      dragRef.current = {
        target,
        mode,
        startX: e.clientX,
        startY: e.clientY,
        origX: s.imageX ?? 55,
        origY: s.imageY ?? 20,
        origW: s.imageW ?? 40,
        origH: s.imageH ?? 50,
      };
    } else {
      const sh = s.shapes.find((x) => x.id === shapeId);
      if (!sh) return;
      setSelectedShapeId(shapeId || null);
      setImageSelected(false);
      dragRef.current = {
        target,
        shapeId,
        mode,
        startX: e.clientX,
        startY: e.clientY,
        origX: sh.x,
        origY: sh.y,
        origW: sh.w,
        origH: sh.h,
      };
    }
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function onDragMove(e: ReactPointerEvent) {
    const d = dragRef.current;
    if (!d || !d.mode || !pres || !slideBoxRef.current) return;
    const rect = slideBoxRef.current.getBoundingClientRect();
    const dx = ((e.clientX - d.startX) / rect.width) * 100;
    const dy = ((e.clientY - d.startY) / rect.height) * 100;

    if (d.target === "image") {
      if (d.mode === "move") {
        updateSlide({
          imageX: Math.max(0, Math.min(100 - d.origW, d.origX + dx)),
          imageY: Math.max(0, Math.min(100 - d.origH, d.origY + dy)),
        });
      } else {
        updateSlide({
          imageW: Math.max(10, Math.min(100 - d.origX, d.origW + dx)),
          imageH: Math.max(10, Math.min(100 - d.origY, d.origH + dy)),
        });
      }
    } else if (d.shapeId) {
      const shapes = pres.slides[currentIndex].shapes.map((sh) => {
        if (sh.id !== d.shapeId) return sh;
        if (d.mode === "move") {
          return {
            ...sh,
            x: Math.max(0, Math.min(100 - d.origW, d.origX + dx)),
            y: Math.max(0, Math.min(100 - d.origH, d.origY + dy)),
          };
        }
        return {
          ...sh,
          w: Math.max(6, Math.min(100 - d.origX, d.origW + dx)),
          h: Math.max(6, Math.min(100 - d.origY, d.origH + dy)),
        };
      });
      updateSlide({ shapes });
    }
  }

  function onDragEnd() {
    dragRef.current = null;
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!presentMode || !pres) return;
      bumpControls();
      if (e.key === "Escape") exitPresent();
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        let next = presentIndex + 1;
        while (next < pres.slides.length && pres.slides[next].hidden) next++;
        if (next < pres.slides.length) setPresentIndex(next);
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        let prev = presentIndex - 1;
        while (prev >= 0 && pres.slides[prev].hidden) prev--;
        if (prev >= 0) setPresentIndex(prev);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filtered = presentations.filter(
    (p) =>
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
    const tr = pSlide.transition || "fade";
    const anim = pSlide.animation || "appear";
    const ix = pSlide.imageX ?? 55;
    const iy = pSlide.imageY ?? 20;
    const iw = pSlide.imageW ?? 40;
    const ih = pSlide.imageH ?? 50;
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "#000",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
        }}
        onMouseMove={bumpControls}
        onClick={() => {
          bumpControls();
          let next = presentIndex + 1;
          while (next < pres.slides.length && pres.slides[next].hidden) next++;
          if (next < pres.slides.length) setPresentIndex(next);
        }}
      >
        <style>{`
          @keyframes gdFade{from{opacity:0}to{opacity:1}}
          @keyframes gdSlide{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:none}}
          @keyframes gdScale{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
          @keyframes gdUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
          @keyframes gdWipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
          @keyframes gdAn{from{opacity:0}to{opacity:1}}
          @keyframes gdFly{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
          .tr-fade{animation:gdFade .4s ease both}
          .tr-slide{animation:gdSlide .45s ease both}
          .tr-scale{animation:gdScale .4s ease both}
          .tr-up{animation:gdUp .45s ease both}
          .tr-wipe{animation:gdWipe .5s ease both}
          .tr-none{opacity:1}
          .an-appear{animation:gdAn .45s ease .08s both}
          .an-fly-in{animation:gdFly .5s ease .08s both}
          .an-fly-left{animation:gdFly .5s ease .08s both}
          .an-zoom{animation:gdScale .5s ease .08s both}
          .an-none{opacity:1}
        `}</style>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
          <div
            key={presentIndex}
            className={
              tr === "slide"
                ? "tr-slide"
                : tr === "scale"
                  ? "tr-scale"
                  : tr === "up"
                    ? "tr-up"
                    : tr === "wipe"
                      ? "tr-wipe"
                      : tr === "none"
                        ? "tr-none"
                        : "tr-fade"
            }
            style={{
              width: "min(1100px, 96vw)",
              aspectRatio: "16/9",
              background: pSlide.bg || theme.slideBg,
              color: theme.slideText,
              padding: "2rem 2.4rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: pSlide.layout === "title" || pSlide.layout === "section" ? "center" : "flex-start",
              borderRadius: 12,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              className={anim === "fly-in" || anim === "fly-left" ? "an-fly-in" : anim === "zoom" ? "an-zoom" : anim === "none" ? "an-none" : "an-appear"}
              style={{
                fontSize: pSlide.layout === "title" ? "clamp(2rem,5vw,3rem)" : "clamp(1.4rem,3.5vw,2.4rem)",
                fontWeight: 600,
                marginBottom: 14,
                maxWidth: pSlide.image ? "50%" : "100%",
              }}
            >
              {pSlide.title}
            </div>
            <div
              className={anim === "none" ? "an-none" : "an-appear"}
              style={{
                fontSize: "clamp(1rem,2vw,1.2rem)",
                lineHeight: 1.55,
                color: theme.slideMuted,
                whiteSpace: "pre-wrap",
                maxWidth: pSlide.image ? "50%" : "100%",
              }}
            >
              {pSlide.body}
            </div>
            {pSlide.chart && (
              <div style={{ display: "flex", gap: 12, alignItems: "flex-end", height: 120, marginTop: 20 }}>
                {pSlide.chart.values.map((v, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div
                      style={{
                        width: 36,
                        height: `${Math.max(8, v)}%`,
                        minHeight: 20,
                        background: pSlide.chart!.colors[i % pSlide.chart!.colors.length],
                        borderRadius: "4px 4px 0 0",
                      }}
                    />
                    <span style={{ fontSize: 11 }}>{pSlide.chart!.labels[i]}</span>
                  </div>
                ))}
              </div>
            )}
            {(pSlide.shapes || []).map((sh) => (
              <div
                key={sh.id}
                style={{
                  position: "absolute",
                  left: `${sh.x}%`,
                  top: `${sh.y}%`,
                  width: `${sh.w}%`,
                  height: `${sh.h}%`,
                  background: sh.type === "triangle" ? "transparent" : sh.color,
                  borderRadius: sh.type === "circle" ? "50%" : 4,
                  clipPath:
                    sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
                  backgroundColor: sh.type === "triangle" ? sh.color : undefined,
                  pointerEvents: "none",
                }}
              />
            ))}
            {pSlide.image && (
              <img
                src={pSlide.image}
                alt=""
                style={{
                  position: "absolute",
                  left: `${ix}%`,
                  top: `${iy}%`,
                  width: `${iw}%`,
                  height: `${ih}%`,
                  objectFit: "contain",
                  pointerEvents: "none",
                }}
              />
            )}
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
          <button
            onClick={() => {
              let prev = presentIndex - 1;
              while (prev >= 0 && pres.slides[prev].hidden) prev--;
              if (prev >= 0) setPresentIndex(prev);
            }}
            style={{ background: "transparent", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}
          >
            ‹
          </button>
          <span>
            {presentIndex + 1} / {pres.slides.length}
          </span>
          <button
            onClick={() => {
              let next = presentIndex + 1;
              while (next < pres.slides.length && pres.slides[next].hidden) next++;
              if (next < pres.slides.length) setPresentIndex(next);
            }}
            style={{ background: "transparent", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}
          >
            ›
          </button>
          <button
            onClick={exitPresent}
            style={{
              marginLeft: 8,
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.3)",
              color: "#fff",
              borderRadius: 16,
              padding: "4px 12px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            {t(locale, "endShow")}
          </button>
        </div>
      </div>
    );
  }

  /* DASHBOARD */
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
          <LanguageSwitcher
            locale={locale}
            onChange={(l) => {
              setLocale(l);
              saveLocale(l);
            }}
          />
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
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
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
                      position: "absolute",
                      top: 6,
                      right: 6,
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      border: "none",
                      background: "rgba(0,0,0,0.08)",
                      cursor: "pointer",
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
        <button className="gs-fab" onClick={handleNew} disabled={creating}>
          +
        </button>
        {toastMsg && <div className="toast show">{toastMsg}</div>}
      </div>
    );
  }

  if (!pres) return null;
  const slide = pres.slides[currentIndex];
  const ix = slide.imageX ?? 55;
  const iy = slide.imageY ?? 20;
  const iw = slide.imageW ?? 40;
  const ih = slide.imageH ?? 50;
  const slideBg = slide.bg || theme.slideBg;

  const ribbonLabels: Record<RibbonTab, string> = {
    home: "Home",
    insert: "Insert",
    design: "Design",
    transitions: "Transitions",
    animations: "Animations",
    slideshow: "Slide Show",
    review: "Review",
    view: "View",
  };

  return (
    <div className="gs-editor">
      <header className="gs-editor-bar">
        <button
          className="gs-icon-btn"
          onClick={() => {
            saveCurrent();
            router.push("/app");
          }}
        >
          ←
        </button>
        <input
          className="gs-title-input"
          value={pres.title}
          onChange={(e) => save({ ...pres, title: e.target.value })}
        />
        <button className="gs-play-btn" onClick={() => setShowPresentSheet(true)}>
          ▶
        </button>
        <button className="gs-icon-btn" onClick={() => downloadGd("gd")}>
          ↓
        </button>
        <div className="gs-avatar" onClick={() => signOut({ callbackUrl: "/login" })}>
          {(session?.user?.name || "U")[0].toUpperCase()}
        </div>
      </header>

      {/* PowerPoint-style ribbon tabs */}
      <div
        style={{
          display: "flex",
          gap: 0,
          padding: "0 6px",
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border-soft)",
          overflowX: "auto",
        }}
      >
        {(Object.keys(ribbonLabels) as RibbonTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setRibbon(tab)}
            style={{
              appearance: "none",
              border: "none",
              background: "transparent",
              padding: "10px 12px",
              fontSize: 12.5,
              fontWeight: ribbon === tab ? 600 : 500,
              color: ribbon === tab ? "var(--accent)" : "var(--text-muted)",
              borderBottom: ribbon === tab ? "2px solid var(--accent)" : "2px solid transparent",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {ribbonLabels[tab]}
          </button>
        ))}
      </div>

      <div className="gs-action-bar">
        {ribbon === "home" && (
          <>
            <button className="gs-chip-btn" onClick={() => addSlide("content")}>
              New slide
            </button>
            <button className="gs-chip-btn" onClick={duplicateSlide}>
              Duplicate
            </button>
            <button
              className="gs-chip-btn"
              onClick={() => {
                if (pres.slides.length <= 1) {
                  toast(t(locale, "keepOne"));
                  return;
                }
                if (!confirm(t(locale, "deleteSlideConfirm"))) return;
                const slides = pres.slides.filter((_, i) => i !== currentIndex);
                loadedIndexRef.current = -1;
                save({ ...pres, slides });
                setCurrentIndex(Math.min(currentIndex, slides.length - 1));
              }}
            >
              Delete
            </button>
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                className={`gs-chip-btn${slide.layout === l.id ? " active" : ""}`}
                onClick={() => updateSlide({ layout: l.id })}
              >
                {l.name}
              </button>
            ))}
            <button className="gs-chip-btn" onClick={() => document.execCommand("bold")}>
              <b>B</b>
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("italic")}>
              <i>I</i>
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("underline")}>
              <u>U</u>
            </button>
            <select
              value={fontSize}
              onChange={(e) => {
                setFontSize(e.target.value);
                document.execCommand("fontSize", false, e.target.value);
              }}
              className="gs-chip-btn"
              style={{ paddingRight: 8 }}
            >
              <option value="2">S</option>
              <option value="3">M</option>
              <option value="4">L</option>
              <option value="5">XL</option>
            </select>
            <button className="gs-chip-btn" onClick={() => document.execCommand("justifyLeft")}>
              ⫷
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("justifyCenter")}>
              ≡
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("justifyRight")}>
              ⫸
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("insertUnorderedList")}>
              • List
            </button>
            <button className="gs-chip-btn" onClick={() => document.execCommand("insertOrderedList")}>
              1. List
            </button>
            <button
              className="gs-chip-btn"
              onClick={() => updateSlide({ hidden: !slide.hidden })}
            >
              {slide.hidden ? "Unhide" : "Hide slide"}
            </button>
          </>
        )}

        {ribbon === "insert" && (
          <>
            <button className="gs-chip-btn" onClick={() => imageInputRef.current?.click()}>
              Picture
            </button>
            <button className="gs-chip-btn" onClick={() => addShape("rect")}>
              Rectangle
            </button>
            <button className="gs-chip-btn" onClick={() => addShape("circle")}>
              Circle
            </button>
            <button className="gs-chip-btn" onClick={() => addShape("triangle")}>
              Triangle
            </button>
            <button
              className="gs-chip-btn"
              onClick={() =>
                updateSlide({
                  chart: {
                    type: "bar",
                    labels: ["Q1", "Q2", "Q3", "Q4"],
                    values: [45, 62, 38, 80],
                    colors: ["#1a73e8", "#34a853", "#fbbc04", "#ea4335"],
                  },
                  layout: "chart",
                })
              }
            >
              Chart
            </button>
            <button
              className="gs-chip-btn"
              onClick={() => {
                if (selectedShapeId) {
                  updateSlide({
                    shapes: slide.shapes.filter((s) => s.id !== selectedShapeId),
                  });
                  setSelectedShapeId(null);
                } else if (slide.image && imageSelected) {
                  updateSlide({
                    image: null,
                    imageX: undefined,
                    imageY: undefined,
                    imageW: undefined,
                    imageH: undefined,
                  });
                  setImageSelected(false);
                } else toast("Select an image or shape first");
              }}
            >
              Delete object
            </button>
            {SHAPE_COLORS.map((c) => (
              <button
                key={c}
                className="gs-chip-btn"
                style={{ width: 28, padding: 0, height: 28, background: c }}
                onClick={() => {
                  if (!selectedShapeId) {
                    toast("Select a shape");
                    return;
                  }
                  updateSlide({
                    shapes: slide.shapes.map((s) =>
                      s.id === selectedShapeId ? { ...s, color: c } : s
                    ),
                  });
                }}
              />
            ))}
          </>
        )}

        {ribbon === "design" && (
          <>
            {THEMES.map((th) => (
              <button
                key={th.id}
                className={`gs-chip-btn${themeId === th.id ? " active" : ""}`}
                onClick={() => {
                  setThemeId(th.id);
                  save({ ...pres, themeId: th.id });
                }}
              >
                {th.name}
              </button>
            ))}
            {["#ffffff", "#202124", "#e8f0fe", "#fef3c7", "#fce7f3", "#ecfdf5"].map((bg) => (
              <button
                key={bg}
                className="gs-chip-btn"
                style={{ width: 28, height: 28, padding: 0, background: bg, border: "1px solid #ccc" }}
                title="Slide background"
                onClick={() => updateSlide({ bg })}
              />
            ))}
            <button className="gs-chip-btn" onClick={() => updateSlide({ bg: undefined })}>
              Reset bg
            </button>
          </>
        )}

        {ribbon === "transitions" && (
          <>
            {TRANSITIONS.map((tr) => (
              <button
                key={tr.id}
                className={`gs-chip-btn${(slide.transition || "fade") === tr.id ? " active" : ""}`}
                onClick={() => updateSlide({ transition: tr.id })}
              >
                {tr.name}
              </button>
            ))}
            <button
              className="gs-chip-btn"
              onClick={() => applyTransitionAll(slide.transition || "fade")}
            >
              Apply to all
            </button>
          </>
        )}

        {ribbon === "animations" &&
          ANIMATIONS.map((a) => (
            <button
              key={a.id}
              className={`gs-chip-btn${(slide.animation || "appear") === a.id ? " active" : ""}`}
              onClick={() => updateSlide({ animation: a.id })}
            >
              {a.name}
            </button>
          ))}

        {ribbon === "slideshow" && (
          <>
            <button className="gs-chip-btn" onClick={() => startPresent(true)}>
              From beginning
            </button>
            <button className="gs-chip-btn" onClick={() => startPresent(false)}>
              From current
            </button>
            <button className="gs-chip-btn" onClick={() => setShowPresentSheet(true)}>
              Present menu
            </button>
          </>
        )}

        {ribbon === "review" && (
          <>
            <input
              className="gs-chip-btn"
              style={{ minWidth: 120 }}
              placeholder="Find…"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
            />
            <button
              className="gs-chip-btn"
              onClick={() => {
                if (!findText.trim()) return;
                const q = findText.toLowerCase();
                const idx = pres.slides.findIndex(
                  (s) =>
                    (s.title || "").toLowerCase().includes(q) ||
                    (s.body || "").toLowerCase().includes(q) ||
                    (s.notes || "").toLowerCase().includes(q)
                );
                if (idx >= 0) {
                  loadSlide(idx);
                  toast(`Found on slide ${idx + 1}`);
                } else toast("Not found");
              }}
            >
              Find next
            </button>
            <button className="gs-chip-btn" onClick={() => setNotesOpen((v) => !v)}>
              {notesOpen ? "Hide notes" : "Show notes"}
            </button>
          </>
        )}

        {ribbon === "view" && (
          <>
            <button
              className={`gs-chip-btn${editorView === "normal" ? " active" : ""}`}
              onClick={() => setEditorView("normal")}
            >
              Normal
            </button>
            <button
              className={`gs-chip-btn${editorView === "sorter" ? " active" : ""}`}
              onClick={() => {
                saveCurrent();
                setEditorView("sorter");
              }}
            >
              Slide sorter
            </button>
            <button className="gs-chip-btn" onClick={() => setNotesOpen((v) => !v)}>
              Notes pane
            </button>
            <button className="gs-chip-btn" onClick={() => setZoom((z) => Math.max(60, z - 10))}>
              −
            </button>
            <span style={{ fontSize: 12, color: "var(--text-muted)", padding: "0 4px" }}>{zoom}%</span>
            <button className="gs-chip-btn" onClick={() => setZoom((z) => Math.min(140, z + 10))}>
              +
            </button>
            <button className="gs-chip-btn" onClick={() => downloadGd("gd")}>
              Download .gd
            </button>
            <button className="gs-chip-btn" onClick={() => fileInputRef.current?.click()}>
              Import
            </button>
          </>
        )}
      </div>

      {editorView === "sorter" ? (
        <div className="gs-main" style={{ paddingBottom: 24 }}>
          <div className="gs-grid">
            {pres.slides.map((s, i) => (
              <div
                key={s.id}
                className="gs-card"
                onClick={() => {
                  setEditorView("normal");
                  loadSlide(i);
                }}
                style={{ opacity: s.hidden ? 0.45 : 1 }}
              >
                <div className="gs-card-thumb" style={{ background: s.bg || theme.slideBg }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{s.title || `Slide ${i + 1}`}</div>
                </div>
                <div className="gs-card-body">
                  <div className="gs-card-title">
                    {i + 1}. {s.title || "Untitled"}
                    {s.hidden ? " (hidden)" : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div
            className="gs-canvas-area"
            onClick={() => {
              setImageSelected(false);
              setSelectedShapeId(null);
            }}
          >
            <div
              ref={slideBoxRef}
              className="gs-slide-card"
              style={{
                background: slideBg,
                color: theme.slideText,
                position: "relative",
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top center",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                ref={titleRef}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => {
                  typingRef.current = true;
                  setImageSelected(false);
                  setSelectedShapeId(null);
                }}
                onBlur={() => {
                  typingRef.current = false;
                  saveCurrent();
                }}
                style={{
                  fontSize:
                    slide.layout === "title" || slide.layout === "section"
                      ? "clamp(1.6rem, 4vw, 2.4rem)"
                      : "clamp(1.2rem, 3vw, 1.9rem)",
                  fontWeight: 600,
                  marginBottom: 12,
                  outline: "none",
                  maxWidth: slide.image ? "52%" : "100%",
                  zIndex: 2,
                  position: "relative",
                }}
              />
              <div
                ref={bodyRef}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => {
                  typingRef.current = true;
                  setImageSelected(false);
                  setSelectedShapeId(null);
                }}
                onBlur={() => {
                  typingRef.current = false;
                  saveCurrent();
                }}
                style={{
                  fontSize: "clamp(0.95rem, 1.8vw, 1.1rem)",
                  lineHeight: 1.55,
                  color: theme.slideMuted,
                  outline: "none",
                  flex: 1,
                  whiteSpace: "pre-wrap",
                  maxWidth: slide.image ? "52%" : "100%",
                  zIndex: 2,
                  position: "relative",
                }}
              />

              {slide.chart && (
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-end",
                    height: 100,
                    marginTop: 12,
                    zIndex: 2,
                    position: "relative",
                  }}
                >
                  {slide.chart.values.map((v, i) => (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <div
                        style={{
                          width: 28,
                          height: Math.max(12, v),
                          background: slide.chart!.colors[i % slide.chart!.colors.length],
                          borderRadius: "3px 3px 0 0",
                        }}
                      />
                      <span style={{ fontSize: 10, marginTop: 2 }}>{slide.chart!.labels[i]}</span>
                    </div>
                  ))}
                </div>
              )}

              {(slide.shapes || []).map((sh) => (
                <div
                  key={sh.id}
                  onPointerDown={(e) => onDragStart(e, "shape", "move", sh.id)}
                  onPointerMove={onDragMove}
                  onPointerUp={onDragEnd}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedShapeId(sh.id);
                    setImageSelected(false);
                  }}
                  style={{
                    position: "absolute",
                    left: `${sh.x}%`,
                    top: `${sh.y}%`,
                    width: `${sh.w}%`,
                    height: `${sh.h}%`,
                    background: sh.type === "triangle" ? sh.color : sh.color,
                    borderRadius: sh.type === "circle" ? "50%" : 4,
                    clipPath:
                      sh.type === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
                    cursor: "move",
                    touchAction: "none",
                    outline: selectedShapeId === sh.id ? "2px solid #1a73e8" : "none",
                    outlineOffset: 2,
                    zIndex: 3,
                  }}
                >
                  {selectedShapeId === sh.id && (
                    <div
                      onPointerDown={(e) => onDragStart(e, "shape", "resize", sh.id)}
                      style={{
                        position: "absolute",
                        right: -6,
                        bottom: -6,
                        width: 14,
                        height: 14,
                        borderRadius: 3,
                        background: "#1a73e8",
                        border: "2px solid #fff",
                        cursor: "nwse-resize",
                        touchAction: "none",
                      }}
                    />
                  )}
                </div>
              ))}

              {slide.image && (
                <div
                  onPointerDown={(e) => onDragStart(e, "image", "move")}
                  onPointerMove={onDragMove}
                  onPointerUp={onDragEnd}
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageSelected(true);
                    setSelectedShapeId(null);
                  }}
                  style={{
                    position: "absolute",
                    left: `${ix}%`,
                    top: `${iy}%`,
                    width: `${iw}%`,
                    height: `${ih}%`,
                    cursor: "move",
                    zIndex: 4,
                    touchAction: "none",
                    outline: imageSelected ? "2px solid #1a73e8" : "2px solid transparent",
                    outlineOffset: 2,
                  }}
                >
                  <img
                    src={slide.image}
                    alt=""
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      pointerEvents: "none",
                      userSelect: "none",
                    }}
                  />
                  {imageSelected && (
                    <div
                      onPointerDown={(e) => onDragStart(e, "image", "resize")}
                      style={{
                        position: "absolute",
                        right: -6,
                        bottom: -6,
                        width: 16,
                        height: 16,
                        borderRadius: 3,
                        background: "#1a73e8",
                        border: "2px solid #fff",
                        cursor: "nwse-resize",
                        touchAction: "none",
                      }}
                    />
                  )}
                </div>
              )}
            </div>

            {notesOpen && (
              <div style={{ width: "min(920px, 100%)", marginTop: 10 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--text-muted)",
                    marginBottom: 4,
                  }}
                >
                  NOTES
                </div>
                <textarea
                  value={slide.notes || ""}
                  onChange={(e) => updateSlide({ notes: e.target.value })}
                  placeholder="Click to add notes"
                  style={{
                    width: "100%",
                    minHeight: 56,
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--bg-card)",
                    color: "var(--text)",
                    padding: 10,
                    fontSize: 13,
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>
            )}
          </div>

          <div className="gs-filmstrip">
            {pres.slides.map((s, i) => (
              <div
                key={s.id}
                className={`gs-thumb${i === currentIndex ? " active" : ""}`}
                onClick={() => loadSlide(i)}
                style={{
                  background: s.bg || theme.slideBg,
                  opacity: s.hidden ? 0.4 : 1,
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 600,
                    color: theme.slideText,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {s.title || "…"}
                </div>
                <span className="gs-thumb-num">{i + 1}</span>
              </div>
            ))}
            <button className="gs-add-slide" onClick={() => addSlide("content")}>
              +
            </button>
          </div>
        </>
      )}

      {/* Status bar */}
      <div
        style={{
          height: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 12px",
          fontSize: 11,
          color: "var(--text-muted)",
          borderTop: "1px solid var(--border-soft)",
          background: "var(--bg-card)",
        }}
      >
        <span>
          Slide {currentIndex + 1} of {pres.slides.length}
          {slide.hidden ? " · Hidden" : ""}
          {cloudOn ? " · Cloud" : " · Local"}
        </span>
        <span>
          {slide.layout} · {slide.transition || "fade"} · {zoom}%
        </span>
      </div>

      {showPresentSheet && (
        <div className="gs-sheet" onClick={() => setShowPresentSheet(false)}>
          <div className="gs-sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="gs-sheet-handle" />
            <button className="gs-sheet-item" onClick={() => startPresent(false)}>
              <span>▶</span> From current slide
            </button>
            <button className="gs-sheet-item" onClick={() => startPresent(true)}>
              <span>↻</span> From beginning
            </button>
            <button
              className="gs-sheet-item"
              onClick={() => {
                setShowPresentSheet(false);
                downloadGd("gd");
              }}
            >
              <span>↓</span> Download .gd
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
            slides[currentIndex] = {
              ...slides[currentIndex],
              image: reader.result as string,
              imageX: slides[currentIndex].imageX ?? 55,
              imageY: slides[currentIndex].imageY ?? 20,
              imageW: slides[currentIndex].imageW ?? 40,
              imageH: slides[currentIndex].imageH ?? 50,
            };
            save({ ...updated, slides });
            setImageSelected(true);
            toast("Image added — drag to move");
          };
          reader.readAsDataURL(file);
          e.target.value = "";
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".gd,.gdf,.json"
        style={{ display: "none" }}
        onChange={handleImport}
      />
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense
      fallback={
        <div className="gs-shell" style={{ alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--text-muted)" }}>Loading…</p>
        </div>
      }
    >
      <AppContent />
    </Suspense>
  );
}
