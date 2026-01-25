'use server'

import dbConnect from "@/lib/db"
import { pollingInfo } from "@/lib/schema"
import { PollingInfo } from "@/types"
import { checkAdmin } from "./auth.service"
import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"

export async function getPollingInfoByUpazila(districtId: string, upazilaId: string): Promise<PollingInfo[]> {
    try {
        const db = await dbConnect()
        const result = await db.select().from(pollingInfo).where(eq(pollingInfo.upazilaId, upazilaId))

        console.log(`[Server] Fetched ${result.length} polling centers for ${upazilaId}`)
        if (result.length > 0) {
            console.log('[Server] First polling center map:', result[0].map)
        }

        // Convert to match frontend expectations
        return result.map((p: any) => ({
            ...p,
            _id: p.id
        })) as PollingInfo[]
    } catch (error) {
        console.error("Error fetching polling information:", error)
        return []
    }
}

export async function createPollingInfo(data: Omit<PollingInfo, "_id" | "id">) {
    await checkAdmin(data.upazilaId)
    const db = await dbConnect()

    const [newPollingInfo] = await db.insert(pollingInfo).values(data).returning()
    revalidatePath(`/district/${data.districtId}/${data.upazilaId}/polling`)
    return newPollingInfo
}

export async function updatePollingInfo(id: number, data: Partial<PollingInfo>) {
    const db = await dbConnect()
    const [currentPollingInfo] = await db.select().from(pollingInfo).where(eq(pollingInfo.id, id))
    if (!currentPollingInfo) throw new Error("Polling information not found")

    await checkAdmin(currentPollingInfo.upazilaId)

    const [updatedPollingInfo] = await db.update(pollingInfo).set({ ...data, updatedAt: new Date() }).where(eq(pollingInfo.id, id)).returning()
    if (!updatedPollingInfo) throw new Error("Polling information not found")

    revalidatePath(`/district/${updatedPollingInfo.districtId}/${updatedPollingInfo.upazilaId}/polling`)
    return updatedPollingInfo
}

export async function deletePollingInfo(id: number, districtId: string, upazilaId: string) {
    await checkAdmin(upazilaId)
    const db = await dbConnect()

    await db.delete(pollingInfo).where(eq(pollingInfo.id, id))
    revalidatePath(`/district/${districtId}/${upazilaId}/polling`)
    return { success: true }
}
