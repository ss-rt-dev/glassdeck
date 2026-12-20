import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "gd_admin_session";
const MAX_AGE_SEC = 60 * 60 * 12; // 12 hours

function secret() {
  return process.env.NEXTAUTH_SECRET || process.env.ADMIN_SECRET || "glassdeck-admin-dev-secret";
}

export function getAdminCredentials() {
  return {
    username: (process.env.ADMIN_USERNAME || "admin").trim(),
    password: process.env.ADMIN_PASSWORD || "Jopo23%?06",
  };
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createAdminToken(username: string): string {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const body = `${username}.${exp}`;
  return `${body}.${sign(body)}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [username, expStr, sig] = parts;
  const body = `${username}.${expStr}`;
  const expected = sign(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const { username: expectedUser } = getAdminCredentials();
  return username === expectedUser;
}

export function checkAdminPassword(username: string, password: string): boolean {
  const creds = getAdminCredentials();
  if (username.trim() !== creds.username) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(creds.password);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function adminCookieOptions(maxAge = MAX_AGE_SEC) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export { COOKIE_NAME, MAX_AGE_SEC };
