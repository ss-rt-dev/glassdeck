import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const jar = await cookies();
  if (!verifyAdminToken(jar.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const flags = {
    NEXT_PUBLIC_SUPABASE_URL: !!(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY),
    NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: !!process.env.NEXTAUTH_URL,
  };

  let presentationsCount: number | null = null;
  let usersCount: number | null = null;
  let error: string | null = null;

  try {
    const admin = getSupabaseAdmin();
    if (admin) {
      const { count: pCount, error: pErr } = await admin
        .from("presentations")
        .select("*", { count: "exact", head: true });
      if (!pErr) presentationsCount = pCount ?? 0;
      else error = pErr.message;

      // Auth users list (service role)
      const { data: listData, error: uErr } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
      if (!uErr && listData) {
        // total is not always exposed; fetch a page and use length heuristic
        const { data: all } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
        usersCount = all?.users?.length ?? null;
      }
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "stats failed";
  }

  return NextResponse.json({
    ok: true,
    flags,
    presentationsCount,
    usersCount,
    error,
    time: new Date().toISOString(),
  });
}
