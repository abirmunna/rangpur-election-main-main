'use server'

import dbConnect from "@/lib/db"
import { armyCamps } from "@/lib/schema"
import { ArmyCamp } from "@/types"
import { revalidatePath } from "next/cache"
import { checkAdmin } from "./auth.service"
import { eq } from "drizzle-orm"

export async function getArmyCampsByUpazila(upazilaId: string): Promise<ArmyCamp[]> {
    try {
        const db = await dbConnect()
        const result = await db.select().from(armyCamps).where(eq(armyCamps.upazilaId, upazilaId))

        return result.map((c: any) => ({
            ...c,
            _id: c.id
        })) as ArmyCamp[]
    } catch (error) {
        console.error("Error fetching army camps:", error)
        return []
    }
}

export async function createArmyCamp(data: Omit<ArmyCamp, "_id" | "id">) {
    await checkAdmin(data.upazilaId)
    const db = await dbConnect()

    const [newCamp] = await db.insert(armyCamps).values(data).returning()
    revalidatePath(`/district/${data.districtId}/${data.upazilaId}/army-camps`)
    return newCamp
}

export async function updateArmyCamp(id: number, data: Partial<ArmyCamp>) {
    const db = await dbConnect()
    const [currentCamp] = await db.select().from(armyCamps).where(eq(armyCamps.id, id))
    if (!currentCamp) throw new Error("Army Camp not found")

    await checkAdmin(currentCamp.upazilaId)

    const [updatedCamp] = await db.update(armyCamps).set({ ...data, updatedAt: new Date() }).where(eq(armyCamps.id, id)).returning()
    if (!updatedCamp) throw new Error("Army Camp not found")

    revalidatePath(`/district/${updatedCamp.districtId}/${updatedCamp.upazilaId}/army-camps`)
    return updatedCamp
}

export async function deleteArmyCamp(id: number, districtId: string, upazilaId: string) {
    await checkAdmin(upazilaId)
    const db = await dbConnect()

    await db.delete(armyCamps).where(eq(armyCamps.id, id))
    revalidatePath(`/district/${districtId}/${upazilaId}/army-camps`)
    return { success: true }
}
