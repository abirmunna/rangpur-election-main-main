'use server'

import { auth } from "@/auth"
import dbConnect from "@/lib/db"
import { users } from "@/lib/schema"
import { Role, User } from "@/types"
import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"

/**
 * Checks if the current user is a superadmin.
 * This is used for general administrative tasks like user management.
 */
async function checkSuperAdmin() {
    const session = await auth()
    if (session?.user?.role !== "superadmin" || session?.user?.email !== "co1sigbn@gmail.com") {
        throw new Error("Unauthorized: Superadmin access required")
    }
    return true
}

export async function getAllUsers(): Promise<User[]> {
    await checkSuperAdmin()
    const db = await dbConnect()

    const allUsers = await db.select().from(users)

    return allUsers.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as Role | undefined
    }))
}

export async function updateUserRole(userId: number, role: string | undefined): Promise<void> {
    await checkSuperAdmin()
    const db = await dbConnect()

    await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, userId))
    revalidatePath("/admin/users")
}

export async function deleteUser(userId: number): Promise<void> {
    await checkSuperAdmin()
    const db = await dbConnect()

    await db.delete(users).where(eq(users.id, userId))
    revalidatePath("/admin/users")
}
