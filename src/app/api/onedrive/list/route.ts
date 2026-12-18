import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listOneDrivePresentations } from "@/lib/onedrive";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  const accessToken = (session as any)?.accessToken as string | undefined;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Kein Microsoft-Zugriffstoken. Mit Microsoft anmelden." },
      { status: 401 }
    );
  }

  try {
    const files = await listOneDrivePresentations(accessToken);
    return NextResponse.json({
      files: files.map((f: any) => ({
        id: f.id,
        name: f.name,
        size: f.size,
        lastModified: f.lastModifiedDateTime,
        webUrl: f.webUrl,
      })),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Fehler" }, { status: 500 });
  }
}
