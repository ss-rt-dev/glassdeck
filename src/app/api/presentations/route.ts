import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

function ownerFromSession(session: any): string | null {
  const id = session?.user?.id || session?.user?.email;
  return id ? String(id) : null;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  const ownerId = ownerFromSession(session);
  if (!ownerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ cloud: false, presentations: [] });
  }

  const { data, error } = await supabase
    .from("presentations")
    .select("id, title, theme_id, data, updated_at")
    .eq("owner_id", ownerId)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message, cloud: true }, { status: 500 });
  }

  const presentations = (data || []).map((row: any) => {
    const payload = row.data || {};
    return {
      id: row.id,
      title: row.title || payload.title || "Untitled presentation",
      slides: payload.slides || [],
      themeId: row.theme_id || payload.themeId,
      updatedAt: row.updated_at,
      ownerId,
    };
  });

  return NextResponse.json({ cloud: true, presentations });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const ownerId = ownerFromSession(session);
  if (!ownerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured", cloud: false }, { status: 503 });
  }

  const body = await req.json();
  const presentation = body.presentation;
  if (!presentation?.id || !Array.isArray(presentation.slides)) {
    return NextResponse.json({ error: "Invalid presentation" }, { status: 400 });
  }

  const row = {
    id: presentation.id,
    owner_id: ownerId,
    title: presentation.title || "Untitled presentation",
    theme_id: presentation.themeId || null,
    data: {
      title: presentation.title,
      slides: presentation.slides,
      themeId: presentation.themeId,
    },
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("presentations").upsert(row, { onConflict: "id" });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, cloud: true });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const ownerId = ownerFromSession(session);
  if (!ownerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const { error } = await supabase
    .from("presentations")
    .delete()
    .eq("id", id)
    .eq("owner_id", ownerId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
