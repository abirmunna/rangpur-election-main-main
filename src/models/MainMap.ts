import { mainMaps } from "@/lib/schema"

export interface IMainMap {
    id: number
    mapUrl: string
    title: string
    description?: string | null
    createdAt: Date
    updatedAt: Date
}

export { mainMaps as MainMapModel }
