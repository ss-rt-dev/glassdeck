import { NextResponse } from "next/server";
import {
  checkAdminPassword,
  createAdminToken,
  adminCookieOptions,
  COOKIE_NAME,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!checkAdminPassword(username, password)) {
      return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 });
    }

    const token = createAdminToken(username);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, token, adminCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
}
