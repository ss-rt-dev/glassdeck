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

export function setActiveUser(userId: string | null | undefined) {
  if (typeof window === "undefined") {
    activeUserId = userId || null;
    return;
  }
  const next = userId || null;
  activeUserId = next;
  if (next) localStorage.setItem(ACTIVE_USER_KEY, next);
  else localStorage.removeItem(ACTIVE_USER_KEY);

  try {
    if (next && localStorage.getItem(LEGACY_KEY)) {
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

async function postPresentation(pres: Presentation) {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/presentations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presentation: pres }),
    });
  } catch {
    /* offline / server error — local still kept */
  }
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
  // fire-and-forget cloud save
  void postPresentation(pres);
  return pres;
}

/** Create + wait for cloud upsert so sync won't drop it. */
export async function createPresentationAndSync(
  title = "Untitled presentation"
): Promise<Presentation> {
  const pres = createPresentation(title);
  await postPresentation(pres);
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
  void postPresentation(copy);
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
  void postPresentation(pres);
  return pres;
}

export function deletePresentation(id: string) {
  const list = loadPresentationsLocal().filter((p) => p.id !== id);
  savePresentationsLocal(list);
  if (typeof window !== "undefined") {
    fetch(`/api/presentations?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(
      () => {}
    );
  }
}

function mergeByUpdatedAt(local: Presentation[], cloud: Presentation[]): Presentation[] {
  const map = new Map<string, Presentation>();
  for (const p of cloud) map.set(p.id, p);
  for (const p of local) {
    const existing = map.get(p.id);
    if (!existing) {
      // Keep local-only decks (just created, not yet in cloud response)
      map.set(p.id, p);
    } else {
      const localT = new Date(p.updatedAt).getTime();
      const cloudT = new Date(existing.updatedAt).getTime();
      if (localT > cloudT) map.set(p.id, p);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

/**
 * Sync from cloud and merge with local so newly created decks are not wiped.
 */
export async function syncFromCloud(): Promise<{
  cloud: boolean;
  presentations: Presentation[];
}> {
  const local = loadPresentationsLocal();
  try {
    const res = await fetch("/api/presentations", { cache: "no-store" });
    if (res.status === 401) {
      return { cloud: false, presentations: local };
    }
    if (!res.ok) {
      return { cloud: false, presentations: local };
    }
    const data = await res.json();
    if (!data.cloud) {
      return { cloud: false, presentations: local };
    }

    const cloudList: Presentation[] = data.presentations || [];
    const merged = mergeByUpdatedAt(local, cloudList);
    savePresentationsLocal(merged);
    return { cloud: true, presentations: merged };
  } catch {
    return { cloud: false, presentations: local };
  }
}
