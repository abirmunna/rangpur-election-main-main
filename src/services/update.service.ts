'use server'

import dbConnect from "@/lib/db"
import { updates } from "@/lib/schema"
import { Update } from "@/types"
import { checkAdmin } from "./auth.service"
import { revalidatePath } from "next/cache"
import { eq, and, desc, count } from "drizzle-orm"

export async function getUpdatesByDistrict(upazilaId: string): Promise<Update[]> {
    try {
        const db = await dbConnect()
        // Sort by time descending (newest first)
        const result = await db.select().from(updates).where(eq(updates.upazilaId, upazilaId)).orderBy(desc(updates.updatedAt))

        return result.map((u: any) => ({
            ...u,
            _id: u.id
        })) as Update[]

    } catch (error) {
        console.error("Error fetching updates:", error)
        return []
    }
}

export async function getCriticalUpdatesCountByDistrict(upazilaId: string): Promise<number> {
    try {
        const db = await dbConnect()
        const [result] = await db.select({ count: count() }).from(updates).where(and(eq(updates.upazilaId, upazilaId), eq(updates.category, "critical")))
        return result?.count || 0
    } catch (error) {
        console.error("Error fetching updates:", error)
        return 0
    }
}

export async function createUpdate(data: Omit<Update, "_id" | "id">) {
    await checkAdmin(data.upazilaId)
    const db = await dbConnect()

    const [newUpdate] = await db.insert(updates).values(data).returning()
    revalidatePath(`/district/${data.districtId}/${data.upazilaId}/updates`)
    return newUpdate
}

export async function updateUpdate(id: number, data: Partial<Update>) {
    // We need to find the update first to get its districtId
    const db = await dbConnect()
    const [currentUpdate] = await db.select().from(updates).where(eq(updates.id, id))
    if (!currentUpdate) throw new Error("Update not found")

    await checkAdmin(currentUpdate.upazilaId)

    const [updatedUpdate] = await db.update(updates).set({ ...data, updatedAt: new Date() }).where(eq(updates.id, id)).returning()
    if (!updatedUpdate) throw new Error("Update not found")

    revalidatePath(`/district/${updatedUpdate.districtId}/${updatedUpdate.upazilaId}/updates`)
    return updatedUpdate
}

export async function deleteUpdate(id: number, districtId: string, upazilaId: string) {
    await checkAdmin(upazilaId)
    const db = await dbConnect()

    await db.delete(updates).where(eq(updates.id, id))
    revalidatePath(`/district/${districtId}/${upazilaId}/updates`)
    return { success: true }
}
