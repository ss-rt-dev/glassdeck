import type { Presentation } from "./types";

/** GlassDeck native file format (.gd / .gdf) */
export interface GlassDeckFile {
  format: "glassdeck";
  version: 1;
  extension: "gd" | "gdf";
  exportedAt: string;
  presentation: Presentation;
}

export function toGdFile(pres: Presentation, ext: "gd" | "gdf" = "gd"): string {
  const payload: GlassDeckFile = {
    format: "glassdeck",
    version: 1,
    extension: ext,
    exportedAt: new Date().toISOString(),
    presentation: pres,
  };
  return JSON.stringify(payload, null, 2);
}

export function fromGdFile(raw: string): Presentation {
  const data = JSON.parse(raw);
  // Native .gd / .gdf
  if (data?.format === "glassdeck" && data.presentation?.slides) {
    return data.presentation as Presentation;
  }
  // Plain presentation JSON (legacy export)
  if (data?.slides && Array.isArray(data.slides)) {
    return data as Presentation;
  }
  throw new Error("Keine gültige GlassDeck-Datei (.gd / .gdf)");
}

export function downloadGd(pres: Presentation, ext: "gd" | "gdf" = "gd") {
  const text = toGdFile(pres, ext);
  const blob = new Blob([text], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const safe = (pres.title || "presentation").replace(/[^\w.\- äöüÄÖÜß]/gi, "_").trim() || "presentation";
  a.download = `${safe}.${ext}`;
  a.click();
  URL.revokeObjectURL(a.href);
}
