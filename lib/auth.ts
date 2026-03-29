import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getServiceClient } from "./db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const supabase = getServiceClient();
        const { data: user, error } = await supabase
          .from("users")
          .select("*")
          .eq("username", credentials.username as string)
          .single();

        if (error || !user) {
          return null;
        }

        const passwordValid = await bcrypt.compare(
          credentials.password as string,
          user.password_hash
        );

        if (!passwordValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.username,
          email: user.email,
          awaiting2FA: user.two_fa_method ? true : false,
          twoFAMethod: user.two_fa_method || null,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.awaiting2FA = (user as Record<string, unknown>).awaiting2FA as boolean;
        token.twoFAMethod = (user as Record<string, unknown>).twoFAMethod as string | null;
      }
      // Allow updating the token (e.g., after OTP verification)
      if (trigger === "update" && session) {
        if (session.awaiting2FA !== undefined) {
          token.awaiting2FA = session.awaiting2FA;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session as unknown as Record<string, unknown>).awaiting2FA = token.awaiting2FA;
        (session as unknown as Record<string, unknown>).twoFAMethod = token.twoFAMethod;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
});
