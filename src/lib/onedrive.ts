/** Microsoft Graph helpers for GlassDeck OneDrive storage */

const GRAPH = "https://graph.microsoft.com/v1.0";
const FOLDER = "GlassDeck";

export async function ensureGlassDeckFolder(accessToken: string): Promise<string> {
  // Try get existing folder
  const listRes = await fetch(
    `${GRAPH}/me/drive/root/children?$filter=name eq '${FOLDER}' and folder ne null`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (listRes.ok) {
    const data = await listRes.json();
    if (data.value?.length) return data.value[0].id as string;
  }

  // Create folder
  const createRes = await fetch(`${GRAPH}/me/drive/root/children`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: FOLDER,
      folder: {},
      "@microsoft.graph.conflictBehavior": "fail",
    }),
  });

  if (createRes.ok) {
    const folder = await createRes.json();
    return folder.id as string;
  }

  // Maybe already exists (race) – list again
  const retry = await fetch(
    `${GRAPH}/me/drive/root/children?$filter=name eq '${FOLDER}'`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (retry.ok) {
    const data = await retry.json();
    if (data.value?.length) return data.value[0].id as string;
  }

  throw new Error("OneDrive-Ordner konnte nicht erstellt werden");
}

export async function saveToOneDrive(
  accessToken: string,
  filename: string,
  content: string
): Promise<{ id: string; webUrl?: string }> {
  const folderId = await ensureGlassDeckFolder(accessToken);
  const safeName = filename.replace(/[^\w.\- äöüÄÖÜß]/g, "_").replace(/\s+/g, "_");
  const path = safeName.endsWith(".gd") || safeName.endsWith(".gdf") ? safeName : `${safeName}.gd`;

  const res = await fetch(
    `${GRAPH}/me/drive/items/${folderId}:/${encodeURIComponent(path)}:/content`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: content,
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OneDrive Speichern fehlgeschlagen: ${res.status} ${err}`);
  }

  const item = await res.json();
  return { id: item.id, webUrl: item.webUrl };
}

export async function listOneDrivePresentations(accessToken: string) {
  const folderId = await ensureGlassDeckFolder(accessToken);
  const res = await fetch(
    `${GRAPH}/me/drive/items/${folderId}/children?$orderby=lastModifiedDateTime desc`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error("OneDrive Liste fehlgeschlagen");
  const data = await res.json();
  return (data.value || []).filter(
    (f: any) =>
      typeof f.name === "string" &&
      (f.name.endsWith(".gd") || f.name.endsWith(".gdf") || f.name.endsWith(".json"))
  );
}

export async function loadFromOneDrive(accessToken: string, itemId: string): Promise<string> {
  const res = await fetch(`${GRAPH}/me/drive/items/${itemId}/content`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("OneDrive Laden fehlgeschlagen");
  return res.text();
}
