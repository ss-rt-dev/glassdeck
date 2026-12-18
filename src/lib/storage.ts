import { Presentation, defaultSlides } from "./types";
import { v4 as uuid } from "uuid";

const STORAGE_KEY = "glassdeck_presentations_v2";

export function loadPresentations(): Presentation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function savePresentations(list: Presentation[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function getPresentation(id: string): Presentation | null {
  return loadPresentations().find((p) => p.id === id) || null;
}

export function createPresentation(title = "Unbenannte Präsentation"): Presentation {
  const pres: Presentation = {
    id: uuid(),
    title,
    slides: JSON.parse(JSON.stringify(defaultSlides)),
    updatedAt: new Date().toISOString(),
  };
  const list = loadPresentations();
  list.unshift(pres);
  savePresentations(list);
  return pres;
}

export function duplicatePresentation(id: string): Presentation | null {
  const src = getPresentation(id);
  if (!src) return null;
  const copy: Presentation = {
    ...JSON.parse(JSON.stringify(src)),
    id: uuid(),
    title: `${src.title || "Unbenannt"} (Kopie)`,
    updatedAt: new Date().toISOString(),
  };
  const list = loadPresentations();
  list.unshift(copy);
  savePresentations(list);
  return copy;
}

export function upsertPresentation(pres: Presentation) {
  const list = loadPresentations();
  const idx = list.findIndex((p) => p.id === pres.id);
  pres.updatedAt = new Date().toISOString();
  if (idx >= 0) list[idx] = pres;
  else list.unshift(pres);
  savePresentations(list);
  return pres;
}

export function deletePresentation(id: string) {
  const list = loadPresentations().filter((p) => p.id !== id);
  savePresentations(list);
}

export function renamePresentation(id: string, title: string) {
  const list = loadPresentations();
  const idx = list.findIndex((p) => p.id === id);
  if (idx >= 0) {
    list[idx].title = title;
    list[idx].updatedAt = new Date().toISOString();
    savePresentations(list);
    return list[idx];
  }
  return null;
}
