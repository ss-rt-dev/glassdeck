import type { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import CredentialsProvider from "next-auth/providers/credentials";

const azureConfigured =
  !!process.env.AZURE_AD_CLIENT_ID && !!process.env.AZURE_AD_CLIENT_SECRET;

export const authOptions: NextAuthOptions = {
  providers: [
    ...(azureConfigured
      ? [
          AzureADProvider({
            clientId: process.env.AZURE_AD_CLIENT_ID!,
            clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
            tenantId: process.env.AZURE_AD_TENANT_ID || "common",
            authorization: {
              params: {
                // offline_access = refresh token; Files.ReadWrite = OneDrive
                scope:
                  "openid profile email offline_access User.Read Files.ReadWrite",
              },
            },
          }),
        ]
      : []),

    CredentialsProvider({
      name: "Demo Login",
      credentials: {
        email: { label: "E-Mail", type: "email", placeholder: "demo@glassdeck.app" },
        password: { label: "Passwort", type: "password" },
      },
      async authorize(credentials) {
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
    async jwt({ token, user, account }) {
      if (user) token.id = user.id;
      // Persist Microsoft Graph access token for OneDrive
      if (account?.provider === "azure-ad") {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
        token.provider = "azure-ad";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session as any).accessToken = token.accessToken;
        (session as any).provider = token.provider;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "glassdeck-dev-secret-change-me",
};

export const isAzureConfigured = azureConfigured;
