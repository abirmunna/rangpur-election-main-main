'use server'

import dbConnect from "@/lib/db"
import { districtMaps, upazilaMaps } from "@/lib/schema"
import { IDistrictMap } from "@/models/DistrictMap"
import { IUpazilaMap } from "@/models/UpazilaMap"
import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { eq, and } from "drizzle-orm"

// District Map Functions
export async function getDistrictMap(districtId: string): Promise<IDistrictMap | null> {
    try {
        const db = await dbConnect()
        const [map] = await db.select().from(districtMaps).where(eq(districtMaps.districtId, districtId))

        if (!map) return null

        return {
            ...map,
            _id: map.id,
            description: map.description ?? undefined
        } as IDistrictMap
    } catch (error) {
        console.error("Error fetching district map:", error)
        return null
    }
}

export async function createOrUpdateDistrictMap(districtId: string, data: { mapUrl: string; title: string; description?: string }) {
    const session = await auth()
    if (!session?.user) {
        throw new Error("Unauthorized: Must be logged in")
    }

    // Check if user is superadmin or district admin
    const userRole = session.user.role
    if (userRole !== "superadmin" && userRole !== districtId) {
        throw new Error("Unauthorized: Only superadmin or district admin can update district map")
    }

    const db = await dbConnect()

    const [existingMap] = await db.select().from(districtMaps).where(eq(districtMaps.districtId, districtId))

    let result
    if (existingMap) {
        [result] = await db.update(districtMaps).set({ ...data, updatedAt: new Date() }).where(eq(districtMaps.id, existingMap.id)).returning()
    } else {
        [result] = await db.insert(districtMaps).values({ ...data, districtId }).returning()
    }

    revalidatePath(`/district/${districtId}`)
    return result
}

export async function deleteDistrictMap(districtId: string) {
    const session = await auth()
    if (!session?.user) {
        throw new Error("Unauthorized: Must be logged in")
    }

    const userRole = session.user.role
    if (userRole !== "superadmin" && userRole !== districtId) {
        throw new Error("Unauthorized: Only superadmin or district admin can delete district map")
    }

    const db = await dbConnect()
    await db.delete(districtMaps).where(eq(districtMaps.districtId, districtId))
    revalidatePath(`/district/${districtId}`)
    return { success: true }
}

// Upazila Map Functions
export async function getUpazilaMap(districtId: string, upazilaId: string): Promise<IUpazilaMap | null> {
    try {
        const db = await dbConnect()
        const [map] = await db.select().from(upazilaMaps).where(and(eq(upazilaMaps.districtId, districtId), eq(upazilaMaps.upazilaId, upazilaId)))

        if (!map) return null

        return {
            ...map,
            _id: map.id,
            description: map.description ?? undefined
        } as IUpazilaMap
    } catch (error) {
        console.error("Error fetching upazila map:", error)
        return null
    }
}

export async function createOrUpdateUpazilaMap(districtId: string, upazilaId: string, data: { mapUrl: string; title: string; description?: string }) {
    const session = await auth()
    if (!session?.user) {
        throw new Error("Unauthorized: Must be logged in")
    }

    const userRole = session.user.role
    if (userRole !== "superadmin" && userRole !== districtId) {
        throw new Error("Unauthorized: Only superadmin or district admin can update upazila map")
    }

    const db = await dbConnect()

    const [existingMap] = await db.select().from(upazilaMaps).where(and(eq(upazilaMaps.districtId, districtId), eq(upazilaMaps.upazilaId, upazilaId)))

    let result
    if (existingMap) {
        [result] = await db.update(upazilaMaps).set({ ...data, updatedAt: new Date() }).where(eq(upazilaMaps.id, existingMap.id)).returning()
    } else {
        [result] = await db.insert(upazilaMaps).values({ ...data, districtId, upazilaId }).returning()
    }

    revalidatePath(`/district/${districtId}/${upazilaId}`)
    return result
}

export async function deleteUpazilaMap(districtId: string, upazilaId: string) {
    const session = await auth()
    if (!session?.user) {
        throw new Error("Unauthorized: Must be logged in")
    }

    const userRole = session.user.role
    if (userRole !== "superadmin" && userRole !== districtId) {
        throw new Error("Unauthorized: Only superadmin or district admin can delete upazila map")
    }

    const db = await dbConnect()
    await db.delete(upazilaMaps).where(and(eq(upazilaMaps.districtId, districtId), eq(upazilaMaps.upazilaId, upazilaId)))
    revalidatePath(`/district/${districtId}/${upazilaId}`)
    return { success: true }
}
