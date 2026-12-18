import { Presentation, defaultSlides } from "./types";
import { v4 as uuid } from "uuid";

const STORAGE_KEY = "glassdeck_presentations_v1";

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

export function getOrCreatePresentation(id?: string): Presentation {
  const list = loadPresentations();
  if (id) {
    const found = list.find((p) => p.id === id);
    if (found) return found;
  }
  // Return default
  const pres: Presentation = {
    id: uuid(),
    title: "Meine Präsentation",
    slides: JSON.parse(JSON.stringify(defaultSlides)),
    updatedAt: new Date().toISOString(),
  };
  return pres;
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
