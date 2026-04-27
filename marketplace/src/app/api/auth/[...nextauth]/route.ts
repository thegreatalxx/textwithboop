import NextAuth, { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import { ConvexClient } from "convex/server";
import { ConvexAuthAdapter } from "@auth/nextjs/adapter";

const convex = new ConvexClient(process.env.CONVEX_URL || "http://localhost:3000");

export const authOptions: NextAuthOptions = {
  adapter: ConvexAuthAdapter(convex),
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};

export default NextAuth(authOptions);