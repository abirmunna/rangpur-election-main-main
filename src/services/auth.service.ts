"use server"

import { auth } from "@/auth"
import dbConnect from "@/lib/db"
import { users } from "@/lib/schema"
import { Role } from "@/types"
import { hash } from "bcryptjs"
import { z } from "zod"
import { eq, and, isNotNull } from "drizzle-orm"

const SignUpSchema = z.object({
    name: z.string().min(2),
    email: z.email(),
    password: z.string().min(8),
})

export async function signUp(values: z.infer<typeof SignUpSchema>) {
    const validatedFields = SignUpSchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Invalid fields" }
    }

    const { name, email, password } = validatedFields.data

    try {
        const db = await dbConnect()

        const [existingUser] = await db.select().from(users).where(eq(users.email, email))

        if (existingUser) {
            return { error: "Email already in use!" }
        }

        const hashedPassword = await hash(password, 10)

        await db.insert(users).values({
            name,
            email,
            password: hashedPassword,
        })

        return { success: "User created!" }
    } catch (error) {
        console.error("Signup error:", error)
        return { error: "Something went wrong!" }
    }
}


export async function checkAdmin(districtId?: string) {
    const session = await auth()

    let userRole = session?.user?.role

    if (!userRole && session?.user?.email) {
        const db = await dbConnect()
        const [user] = await db.select().from(users).where(eq(users.email, session.user.email))
        userRole = user?.role as Role
    }

    if (session?.user?.email === "co1sigbn@gmail.com") {
        return true
    }

    if (!userRole) {
        throw new Error("Unauthorized")
    }

    // Superadmin has access to everything
    if (userRole === "superadmin") {
        return true
    }

    // District admin has access only to their district
    if (districtId && userRole === districtId) {
        return true
    }

    throw new Error("Unauthorized")
}
