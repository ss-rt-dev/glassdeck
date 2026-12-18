import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { loadFromOneDrive } from "@/lib/onedrive";
import { fromGdFile } from "@/lib/gdformat";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = (session as any)?.accessToken as string | undefined;

  if (!accessToken) {
    return NextResponse.json({ error: "Kein Microsoft-Zugriffstoken" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id fehlt" }, { status: 400 });

  try {
    const raw = await loadFromOneDrive(accessToken, id);
    const presentation = fromGdFile(raw);
    return NextResponse.json({ presentation });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Fehler" }, { status: 500 });
  }
}
