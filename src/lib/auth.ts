import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { DefaultSession } from "next-auth";
import { db } from "./db";
import authConfig from "../../auth.config";
import { getUserByEmail, getUserById } from "./data/user";
import { getAccountByUserId } from "./data/account";

export type ExtendedUser = {
  isOAuth: boolean;
  stripeConnectAccountId: string | null;
} & DefaultSession["user"];

declare module "next-auth" {
  interface Session {
    user: ExtendedUser;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") {
        return true;
      }

      const existingUser = await getUserByEmail(user.email!);

      if (!existingUser) {
        return false;
      }

      return true;
    },
    async jwt({ token }) {
      if (!token.sub) {
        return token;
      }

      const existingUser = await getUserById(token.sub);

      if (!existingUser) {
        return token;
      }

      token.name = existingUser.name || token.name || "";
      token.email = existingUser.email || token.email || "";
      token.stripeConnectAccountId =
        existingUser.stripeConnectAccountId || null;

      const existingAccount = await getAccountByUserId(existingUser.id);
      token.isOAuth = !!existingAccount; // Check if the user has an account linked to OAuth

      return token;
    },
    async session({ session, token }) {
      if (token && token.sub && session.user) {
        session.user.id = token.sub;
        session.user.email = token.email!;
        session.user.name = token.name!;
        session.user.isOAuth = token.isOAuth as boolean;
        session.user.stripeConnectAccountId = token.stripeConnectAccountId as string | null;
      }
      return session;
    },
  },
  ...authConfig,
});
