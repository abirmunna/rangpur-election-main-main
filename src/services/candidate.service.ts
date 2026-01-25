'use server'

import dbConnect from "@/lib/db"
import { candidates } from "@/lib/schema"
import { Candidate } from "@/types"
import { checkAdmin } from "./auth.service"
import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"

export async function getCandidatesByUpazila(districtId: string, upazilaId: string): Promise<Candidate[]> {
    try {
        const db = await dbConnect()
        const result = await db.select().from(candidates).where(eq(candidates.upazilaId, upazilaId))

        // Convert to match frontend expectations
        return result.map((c: any) => ({
            ...c,
            _id: c.id
        })) as Candidate[]
    } catch (error) {
        console.error("Error fetching candidates:", error)
        return []
    }
}

export async function createCandidate(data: Omit<Candidate, "_id" | "id">) {
    await checkAdmin(data.upazilaId)
    const db = await dbConnect()

    const [newCandidate] = await db.insert(candidates).values(data).returning()
    revalidatePath(`/district/${data.districtId}/${data.upazilaId}/candidates`)
    return newCandidate
}

export async function updateCandidate(id: number, data: Partial<Candidate>) {
    const db = await dbConnect()
    const [currentCandidate] = await db.select().from(candidates).where(eq(candidates.id, id))
    if (!currentCandidate) throw new Error("Candidate not found")

    await checkAdmin(currentCandidate.upazilaId)

    const [updatedCandidate] = await db.update(candidates).set({ ...data, updatedAt: new Date() }).where(eq(candidates.id, id)).returning()
    if (!updatedCandidate) throw new Error("Candidate not found")

    revalidatePath(`/district/${updatedCandidate.districtId}/${updatedCandidate.upazilaId}/candidates`)
    return updatedCandidate
}

export async function deleteCandidate(id: number, districtId: string, upazilaId: string) {
    await checkAdmin(upazilaId)
    const db = await dbConnect()

    await db.delete(candidates).where(eq(candidates.id, id))
    revalidatePath(`/district/${districtId}/${upazilaId}/candidates`)
    return { success: true }
}
