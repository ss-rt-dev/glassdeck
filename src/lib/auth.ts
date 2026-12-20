import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getSupabaseAnon, getSupabaseAdmin } from "@/lib/supabase";

const GDID_DOMAIN = "gdid.glassdeck.local";
const LEGACY_IAM_DOMAIN = "iam.glassdeck.local";

function isGdidSource(source: string) {
  return source === "gdid" || source === "iam";
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "GlassDeckID",
      credentials: {
        email: { label: "Email or username", type: "text" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
        portal: { label: "Portal", type: "text" }, // "gdid" | "app"
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const raw = credentials.email.trim().toLowerCase();
        const password = credentials.password;
        const portal = (credentials.portal || "app").toLowerCase();

        const candidates: string[] = [];
        if (raw.includes("@")) {
          candidates.push(raw);
        } else {
          // GDID username → internal emails
          candidates.push(`${raw}@${GDID_DOMAIN}`);
          candidates.push(`${raw}@${LEGACY_IAM_DOMAIN}`);
        }

        const supabase = getSupabaseAnon();
        if (!supabase) {
          console.error("Supabase anon client not configured");
          return null;
        }

        let data: { user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } } | null =
          null;

        for (const email of candidates) {
          const res = await supabase.auth.signInWithPassword({ email, password });
          if (!res.error && res.data.user) {
            data = res.data;
            break;
          }
        }

        if (!data?.user) return null;

        const meta = data.user.user_metadata || {};
        const source =
          typeof meta.source === "string" ? String(meta.source) : "app";

        // Dedicated GDID portal only accepts GDID identities
        if (portal === "gdid" || portal === "iam") {
          if (!isGdidSource(source)) return null;
        }

        // Ban check
        try {
          const admin = getSupabaseAdmin();
          if (admin) {
            const { data: full } = await admin.auth.admin.getUserById(data.user.id);
            const bannedUntil = (full?.user as { banned_until?: string } | undefined)?.banned_until;
            if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) {
              return null;
            }
          }
        } catch {
          /* ignore */
        }

        const username =
          (typeof meta.username === "string" && meta.username.trim()) ||
          (data.user.email || raw).split("@")[0];

        const name = isGdidSource(source)
          ? `GDID · ${username}`
          : (typeof meta.name === "string" && meta.name.trim()) ||
            (typeof meta.full_name === "string" && meta.full_name.trim()) ||
            username;

        return {
          id: data.user.id,
          name,
          email: data.user.email || candidates[0],
          image: null,
          identitySource: isGdidSource(source) ? "gdid" : "app",
          role: typeof meta.role === "string" ? meta.role : "user",
        } as {
          id: string;
          name: string;
          email: string;
          image: null;
          identitySource: string;
          role: string;
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        const u = user as { identitySource?: string; role?: string };
        token.identitySource = u.identitySource || "app";
        token.role = u.role || "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        session.user.name = token.name as string;
        (session.user as { identitySource?: string }).identitySource =
          (token.identitySource as string) || "app";
        (session.user as { role?: string }).role = (token.role as string) || "user";
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "glassdeck-dev-secret-change-me",
};
