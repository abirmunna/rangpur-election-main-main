import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { compare } from "bcryptjs"
import dbConnect from "@/lib/db"
import { users } from "@/lib/schema"
import { User, Role } from "@/types"
import { eq, and, isNotNull } from "drizzle-orm"


export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            authorize: async (credentials) => {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const db = await dbConnect();
                const [user] = await db.select().from(users).where(and(eq(users.email, credentials.email as string), isNotNull(users.role)))

                if (!user || !user.password) return null;

                const passwordsMatch = await compare(String(credentials?.password), user.password);
                if (passwordsMatch) {
                    if (!user.role) {
                        throw new Error("AccessDenied");
                    }

                    return {
                        id: user.id.toString(),
                        name: user.name,
                        email: user.email,
                        role: user.role as Role,
                    };
                }

                // Add explicit return for when passwords don't match
                return null;
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id as string;
                token.role = (user as any).role;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.email = token.email as string;
                session.user.name = token.name as string;
                session.user.id = token.id as string;
                session.user.role = token.role as Role;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    debug: false,
    secret: process.env.NEXTAUTH_SECRET,
    trustHost: true,
})
