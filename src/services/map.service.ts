'use server'

import dbConnect from "@/lib/db"
import { mainMaps } from "@/lib/schema"
import { IMainMap } from "@/models/MainMap"
import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { eq } from "drizzle-orm"

export async function getMainMap(): Promise<IMainMap | null> {
    try {
        const db = await dbConnect()
        const [map] = await db.select().from(mainMaps).limit(1)

        if (!map) return null

        return {
            ...map,
            _id: map.id,
            description: map.description ?? undefined
        } as IMainMap
    } catch (error) {
        console.error("Error fetching main map:", error)
        return null
    }
}

export async function createOrUpdateMainMap(data: { mapUrl: string; title: string; description?: string }) {
    const session = await auth()
    if (!session?.user || session.user.role !== "superadmin") {
        throw new Error("Unauthorized: Only superadmin can update main map")
    }

    const db = await dbConnect()

    // Check if a map already exists
    const [existingMap] = await db.select().from(mainMaps).limit(1)

    let result
    if (existingMap) {
        [result] = await db.update(mainMaps).set({ ...data, updatedAt: new Date() }).where(eq(mainMaps.id, existingMap.id)).returning()
    } else {
        [result] = await db.insert(mainMaps).values(data).returning()
    }

    revalidatePath("/")
    return result
}

export async function deleteMainMap() {
    const session = await auth()
    if (!session?.user || session.user.role !== "superadmin") {
        throw new Error("Unauthorized: Only superadmin can delete main map")
    }

    const db = await dbConnect()
    await db.delete(mainMaps)
    revalidatePath("/")
    return { success: true }
}
