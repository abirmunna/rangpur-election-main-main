import { users } from "@/lib/schema"
import { Role } from "@/types"

export interface IUser {
    id: number
    name: string
    email: string
    password?: string
    role: Role | undefined
    createdAt: Date
    updatedAt: Date
}

export { users as UserModel }
