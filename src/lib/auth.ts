import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getSupabaseAnon, getSupabaseAdmin } from "@/lib/supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
        portal: { label: "Portal", type: "text" }, // "iam" | "app"
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        let email = credentials.email.trim().toLowerCase();
        const password = credentials.password;
        const portal = (credentials.portal || "app").toLowerCase();

        // IAM portal: allow username without @ → map to IAM email domain
        if (portal === "iam" && !email.includes("@")) {
          email = `${email}@iam.glassdeck.local`;
        }

        const supabase = getSupabaseAnon();
        if (!supabase) {
          console.error("Supabase anon client not configured");
          return null;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error || !data.user) {
          return null;
        }

        const meta = data.user.user_metadata || {};
        const source =
          typeof meta.source === "string" ? meta.source : "app";

        // IAM portal only accepts IAM identities
        if (portal === "iam" && source !== "iam") {
          return null;
        }
        // App login: block pure IAM identities (they use /iam)
        if (portal === "app" && source === "iam") {
          return null;
        }

        // Check ban via admin if available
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
          email.split("@")[0];
        const name =
          source === "iam"
            ? `IAM · ${username}`
            : (typeof meta.name === "string" && meta.name.trim()) ||
              (typeof meta.full_name === "string" && meta.full_name.trim()) ||
              email.split("@")[0];

        return {
          id: data.user.id,
          name,
          email: data.user.email || email,
          image: null,
          identitySource: source,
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
        const u = user as {
          identitySource?: string;
          role?: string;
        };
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
