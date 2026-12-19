import { Presentation, defaultSlides } from "./types";
import { v4 as uuid } from "uuid";

const BASE_KEY = "glassdeck_presentations_v3";
const LEGACY_KEY = "glassdeck_presentations_v2";
const ACTIVE_USER_KEY = "glassdeck_active_user";

let activeUserId: string | null = null;

function storageKey(userId?: string | null) {
  const id = userId ?? activeUserId;
  return id ? `${BASE_KEY}:${id}` : `${BASE_KEY}:anon`;
}

/** Call when session user is known (login / app load). Switches local cache to that user. */
export function setActiveUser(userId: string | null | undefined) {
  if (typeof window === "undefined") {
    activeUserId = userId || null;
    return;
  }
  const next = userId || null;
  const prev = localStorage.getItem(ACTIVE_USER_KEY);

  activeUserId = next;

  if (next) {
    localStorage.setItem(ACTIVE_USER_KEY, next);
  } else {
    localStorage.removeItem(ACTIVE_USER_KEY);
  }

  // User switched → do not keep previous user's list in memory via the shared key
  if (prev && next && prev !== next) {
    // leave other user's data under their own key; current key starts empty unless already filled
  }

  // One-time: do NOT migrate legacy shared v2 bag into a real user (that caused the leak)
  // Optionally clear legacy shared key after first scoped write
  try {
    if (next && localStorage.getItem(LEGACY_KEY)) {
      // Keep legacy only for anon recovery; remove so it cannot re-merge
      localStorage.removeItem(LEGACY_KEY);
    }
  } catch {
    /* ignore */
  }
}

export function getActiveUser() {
  return activeUserId;
}

export function loadPresentationsLocal(userId?: string | null): Presentation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function savePresentationsLocal(list: Presentation[], userId?: string | null) {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(userId), JSON.stringify(list));
}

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
    ownerId: activeUserId || undefined,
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
    ownerId: activeUserId || undefined,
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
  if (activeUserId) pres.ownerId = activeUserId;
  if (idx >= 0) list[idx] = pres;
  else list.unshift(pres);
  savePresentationsLocal(list);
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

/**
 * Sync from cloud for the current session user.
 * Cloud list is the source of truth for that user — we do NOT merge another user's local cache.
 */
export async function syncFromCloud(): Promise<{
  cloud: boolean;
  presentations: Presentation[];
}> {
  try {
    const res = await fetch("/api/presentations", { cache: "no-store" });
    if (res.status === 401) {
      return { cloud: false, presentations: loadPresentationsLocal() };
    }
    if (!res.ok) {
      return { cloud: false, presentations: loadPresentationsLocal() };
    }
    const data = await res.json();
    if (!data.cloud) {
      return { cloud: false, presentations: loadPresentationsLocal() };
    }

    const cloudList: Presentation[] = data.presentations || [];
    // Replace this user's local cache with cloud (authoritative)
    savePresentationsLocal(cloudList);
    return { cloud: true, presentations: cloudList };
  } catch {
    return { cloud: false, presentations: loadPresentationsLocal() };
  }
}
