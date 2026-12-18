import type { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    // Real Microsoft / Azure AD login
    // Requires AZURE_AD_CLIENT_ID, AZURE_AD_CLIENT_SECRET, AZURE_AD_TENANT_ID in .env
    ...(process.env.AZURE_AD_CLIENT_ID && process.env.AZURE_AD_CLIENT_SECRET
      ? [
          AzureADProvider({
            clientId: process.env.AZURE_AD_CLIENT_ID,
            clientSecret: process.env.AZURE_AD_CLIENT_SECRET,
            tenantId: process.env.AZURE_AD_TENANT_ID || "common",
          }),
        ]
      : []),

    // Demo / fallback login (always available)
    CredentialsProvider({
      name: "Demo Login",
      credentials: {
        email: { label: "E-Mail", type: "email", placeholder: "demo@glassdeck.app" },
        password: { label: "Passwort", type: "password" },
      },
      async authorize(credentials) {
        // Simple demo auth – replace with real DB check in production
        if (
          credentials?.email === "demo@glassdeck.app" &&
          credentials?.password === "demo1234"
        ) {
          return {
            id: "demo-user",
            name: "Demo User",
            email: "demo@glassdeck.app",
            image: null,
          };
        }
        // Accept any email for easy testing (remove in production!)
        if (credentials?.email) {
          return {
            id: credentials.email,
            name: credentials.email.split("@")[0],
            email: credentials.email,
            image: null,
          };
        }
        return null;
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
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "glassdeck-dev-secret-change-me",
};
