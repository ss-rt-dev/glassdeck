import { Presentation, defaultSlides } from "./types";
import { v4 as uuid } from "uuid";

const STORAGE_KEY = "glassdeck_presentations_v2";

export function loadPresentationsLocal(): Presentation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function savePresentationsLocal(list: Presentation[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/** @deprecated prefer loadPresentationsLocal / cloud API */
export function loadPresentations(): Presentation[] {
  return loadPresentationsLocal();
}

export function savePresentations(list: Presentation[]) {
  savePresentationsLocal(list);
}

export function getPresentation(id: string): Presentation | null {
  return loadPresentationsLocal().find((p) => p.id === id) || null;
}

export function createPresentation(title = "Untitled presentation"): Presentation {
  const pres: Presentation = {
    id: uuid(),
    title,
    slides: JSON.parse(JSON.stringify(defaultSlides)),
    updatedAt: new Date().toISOString(),
  };
  const list = loadPresentationsLocal();
  list.unshift(pres);
  savePresentationsLocal(list);
  return pres;
}

export function duplicatePresentation(id: string): Presentation | null {
  const src = getPresentation(id);
  if (!src) return null;
  const copy: Presentation = {
    ...JSON.parse(JSON.stringify(src)),
    id: uuid(),
    title: `${src.title || "Untitled"} (Copy)`,
    updatedAt: new Date().toISOString(),
  };
  const list = loadPresentationsLocal();
  list.unshift(copy);
  savePresentationsLocal(list);
  return copy;
}

export function upsertPresentation(pres: Presentation) {
  const list = loadPresentationsLocal();
  const idx = list.findIndex((p) => p.id === pres.id);
  pres.updatedAt = new Date().toISOString();
  if (idx >= 0) list[idx] = pres;
  else list.unshift(pres);
  savePresentationsLocal(list);
  // Fire-and-forget cloud sync
  if (typeof window !== "undefined") {
    fetch("/api/presentations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presentation: pres }),
    }).catch(() => {});
  }
  return pres;
}

export function deletePresentation(id: string) {
  const list = loadPresentationsLocal().filter((p) => p.id !== id);
  savePresentationsLocal(list);
  if (typeof window !== "undefined") {
    fetch(`/api/presentations?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  }
}

export function renamePresentation(id: string, title: string) {
  const list = loadPresentationsLocal();
  const idx = list.findIndex((p) => p.id === id);
  if (idx >= 0) {
    list[idx].title = title;
    list[idx].updatedAt = new Date().toISOString();
    savePresentationsLocal(list);
    upsertPresentation(list[idx]);
    return list[idx];
  }
  return null;
}

/** Merge cloud list into local cache (cloud wins on same id if newer). */
export async function syncFromCloud(): Promise<{ cloud: boolean; presentations: Presentation[] }> {
  try {
    const res = await fetch("/api/presentations");
    if (!res.ok) {
      return { cloud: false, presentations: loadPresentationsLocal() };
    }
    const data = await res.json();
    if (!data.cloud) {
      return { cloud: false, presentations: loadPresentationsLocal() };
    }
    const cloudList: Presentation[] = data.presentations || [];
    const local = loadPresentationsLocal();
    const map = new Map<string, Presentation>();
    for (const p of local) map.set(p.id, p);
    for (const p of cloudList) {
      const existing = map.get(p.id);
      if (!existing || new Date(p.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()) {
        map.set(p.id, p);
      }
    }
    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    savePresentationsLocal(merged);
    return { cloud: true, presentations: merged };
  } catch {
    return { cloud: false, presentations: loadPresentationsLocal() };
  }
}
