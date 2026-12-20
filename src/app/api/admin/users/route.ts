import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-guard";

export async function GET(req: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Supabase admin not configured" }, { status: 503 });
  }

  const url = new URL(req.url);
  const sourceFilter = url.searchParams.get("source"); // "iam" | "app" | null

  try {
    const users: Array<{
      id: string;
      email: string | undefined;
      name: string;
      username: string;
      created_at: string;
      last_sign_in_at: string | null;
      banned: boolean;
      role: string;
      source: string;
    }> = [];

    let page = 1;
    const perPage = 100;
    for (let i = 0; i < 10; i++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const batch = data?.users || [];
      for (const u of batch) {
        const meta = u.user_metadata || {};
        const source = typeof meta.source === "string" ? meta.source : "app";
        if (sourceFilter === "iam" && source !== "iam") continue;
        if (sourceFilter === "app" && source === "iam") continue;

        const username =
          (typeof meta.username === "string" && meta.username) ||
          (u.email || "").split("@")[0];

        users.push({
          id: u.id,
          email: u.email,
          name:
            (typeof meta.name === "string" && meta.name) ||
            (typeof meta.full_name === "string" && meta.full_name) ||
            username,
          username,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null,
          banned: !!(u as { banned_until?: string }).banned_until,
          role: typeof meta.role === "string" ? meta.role : "user",
          source,
        });
      }
      if (batch.length < perPage) break;
      page += 1;
    }

    users.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return NextResponse.json({ ok: true, users, total: users.length });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to list users" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Supabase admin not configured" }, { status: 503 });
  }

  try {
    const body = await req.json();
    const source = body.source === "iam" ? "iam" : "app";
    const role = body.role === "admin" ? "admin" : "user";
    let email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    let username = String(body.username || "").trim().toLowerCase();
    const name = String(body.name || "").trim();

    if (source === "iam") {
      if (!username) {
        return NextResponse.json({ error: "Username required for IAM" }, { status: 400 });
      }
      // Normalize username
      username = username.replace(/[^a-z0-9._-]/gi, "");
      if (!username) {
        return NextResponse.json({ error: "Invalid username" }, { status: 400 });
      }
      email = `${username}@iam.glassdeck.local`;
    } else {
      if (!email.includes("@")) {
        return NextResponse.json({ error: "Valid email required" }, { status: 400 });
      }
      if (!username) username = email.split("@")[0];
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password min 6 characters" }, { status: 400 });
    }

    const displayName =
      name || (source === "iam" ? username : email.split("@")[0]);

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name: displayName,
        username,
        role,
        source,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        name: displayName,
        username,
        role,
        source,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Create failed" },
      { status: 500 }
    );
  }
}
