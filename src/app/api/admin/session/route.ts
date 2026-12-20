import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_NAME, verifyAdminToken, getAdminCredentials } from "@/lib/admin-auth";

export async function GET() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  const ok = verifyAdminToken(token);
  return NextResponse.json({
    ok,
    user: ok ? getAdminCredentials().username : null,
  });
}
