import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { saveToOneDrive } from "@/lib/onedrive";
import { toGdFile } from "@/lib/gdformat";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = (session as any)?.accessToken as string | undefined;

  if (!accessToken) {
    return NextResponse.json(
      {
        error:
          "Kein Microsoft-Zugriffstoken. Bitte mit Microsoft anmelden (Azure AD muss konfiguriert sein).",
      },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const presentation = body.presentation;
    if (!presentation?.slides) {
      return NextResponse.json({ error: "Ungültige Präsentation" }, { status: 400 });
    }

    const filename = `${presentation.title || "presentation"}.gd`;
    const content = toGdFile(presentation, "gd");
    const result = await saveToOneDrive(accessToken, filename, content);

    return NextResponse.json({
      ok: true,
      id: result.id,
      webUrl: result.webUrl,
      message: "In OneDrive gespeichert (Ordner GlassDeck)",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Fehler" }, { status: 500 });
  }
}
