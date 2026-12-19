import { NextResponse } from "next/server";
import {
  getSupabaseAdmin,
  getSupabaseAnon,
  supabaseConfigStatus,
} from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const name = String(body.name || "").trim() || email.split("@")[0];

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const status = supabaseConfigStatus();

    // Prefer service role (auto-confirm email)
    const admin = getSupabaseAdmin();
    if (admin) {
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });

      if (error) {
        const msg = error.message || "Registration failed";
        const code =
          msg.toLowerCase().includes("already") || msg.toLowerCase().includes("exists")
            ? 409
            : 400;
        return NextResponse.json({ error: msg }, { status: code });
      }

      return NextResponse.json({
        ok: true,
        user: {
          id: data.user?.id,
          email: data.user?.email,
          name,
        },
      });
    }

    // Fallback: public signUp with anon key
    const anon = getSupabaseAnon();
    if (anon) {
      const { data, error } = await anon.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });

      if (error) {
        const msg = error.message || "Registration failed";
        const code =
          msg.toLowerCase().includes("already") || msg.toLowerCase().includes("exists")
            ? 409
            : 400;
        return NextResponse.json({ error: msg }, { status: code });
      }

      return NextResponse.json({
        ok: true,
        user: {
          id: data.user?.id,
          email: data.user?.email,
          name,
        },
        // If email confirm is required in Supabase project settings, login may fail until confirmed
        needsEmailConfirm: !data.session,
      });
    }

    const missing: string[] = [];
    if (!status.url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!status.serviceRole) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    if (!status.anon) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");

    return NextResponse.json(
      {
        error: `Supabase is not configured on the server. Missing: ${missing.join(
          ", "
        )}. Add them in Vercel → Project → Settings → Environment Variables, then redeploy.`,
      },
      { status: 503 }
    );
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
