import { upazilaMaps } from "@/lib/schema"

export interface IUpazilaMap {
    id: number
    districtId: string
    upazilaId: string
    mapUrl: string
    title: string
    description?: string | null
    createdAt: Date
    updatedAt: Date
}

export { upazilaMaps as UpazilaMapModel }
