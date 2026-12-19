import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Demo account
        if (
          credentials.email === "demo@glassdeck.app" &&
          credentials.password === "demo1234"
        ) {
          return {
            id: "demo-user",
            name: "Demo User",
            email: "demo@glassdeck.app",
            image: null,
          };
        }

        // Any email + password works (client stores profile after register)
        const name =
          (credentials.name && credentials.name.trim()) ||
          credentials.email.split("@")[0];

        return {
          id: credentials.email.toLowerCase(),
          name,
          email: credentials.email.toLowerCase(),
          image: null,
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
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        session.user.name = token.name as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "glassdeck-dev-secret-change-me",
};
