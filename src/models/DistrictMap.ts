import { districtMaps } from "@/lib/schema"

export interface IDistrictMap {
    id: number
    districtId: string
    mapUrl: string
    title: string
    description?: string | null
    createdAt: Date
    updatedAt: Date
}

export { districtMaps as DistrictMapModel }
