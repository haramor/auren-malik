import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { DefaultSession } from "next-auth";
import { db } from "./db";
import authConfig from "../../auth.config";
import { getUserByEmail, getUserById } from "./data/user";
import { getAccountByUserId } from "./data/account";
import { cookies } from "next/headers";

export type ExtendedUser = {
  isOAuth: boolean;
  stripeConnectAccountId: string | null;
  isImpersonated?: boolean;
  originalAdminId?: string;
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
        // Check for impersonation cookie
        try {
          const cookieStore = await cookies();
          const impersonatingUserId = cookieStore.get('impersonating')?.value;
          
          if (impersonatingUserId) {
            // Verify the original user is an admin before allowing impersonation
            const originalUser = await getUserById(token.sub);
            if (!originalUser) {
              console.error('Original user not found during impersonation check');
              return session;
            }

            // Check if original user is admin
            const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);
            const isAdmin = ADMIN_EMAILS.includes(originalUser.email);
            
            if (!isAdmin) {
              console.error('Non-admin user attempted impersonation:', originalUser.email);
              return session;
            }

            const impersonatedUser = await getUserById(impersonatingUserId);
            if (impersonatedUser) {
              session.user.id = impersonatedUser.id;
              session.user.email = impersonatedUser.email;
              session.user.name = impersonatedUser.name;
              session.user.stripeConnectAccountId = impersonatedUser.stripeConnectAccountId;
              session.user.isOAuth = false;
              session.user.isImpersonated = true;
              session.user.originalAdminId = token.sub;
              return session;
            }
          }
        } catch (error) {
          console.error('Error checking impersonation in session:', error);
        }

        // Normal session (not impersonating)
        session.user.id = token.sub;
        session.user.email = token.email!;
        session.user.name = token.name!;
        session.user.isOAuth = token.isOAuth as boolean;
        session.user.stripeConnectAccountId = token.stripeConnectAccountId as string | null;
        session.user.isImpersonated = false;
      }
      return session;
    },
  },
  ...authConfig,
});
