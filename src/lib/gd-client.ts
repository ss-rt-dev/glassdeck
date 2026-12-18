/** Client helpers for .gd/.gdf and OneDrive */
export function downloadGlassDeckFile(pres: any, themeId: string | undefined, ext: "gd" | "gdf" = "gd") {
  const payload = {
    format: "glassdeck",
    version: 1,
    extension: ext,
    exportedAt: new Date().toISOString(),
    presentation: { ...pres, themeId },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const safe = (pres.title || "presentation").replace(/[^\w.\- äöüÄÖÜß]/gi, "_").trim() || "presentation";
  a.download = `${safe}.${ext}`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function savePresentationToOneDrive(pres: any, themeId: string | undefined) {
  const res = await fetch("/api/onedrive/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ presentation: { ...pres, themeId } }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "OneDrive Fehler");
  return data;
}

export function parseGlassDeckImport(raw: string) {
  const data = JSON.parse(raw);
  const src = data?.format === "glassdeck" && data.presentation ? data.presentation : data;
  if (!src.slides || !Array.isArray(src.slides)) throw new Error("Ungültige Datei");
  return src;
}
