import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"
import { sql } from "drizzle-orm"

// Users table
export const users = sqliteTable("users", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    password: text("password"),
    role: text("role"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// Candidates table
export const candidates = sqliteTable("candidates", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    address: text("address").notNull(),
    constituency: text("constituency").notNull(),
    party: text("party").notNull(),
    contactNumber: text("contact_number").notNull(),
    districtId: text("district_id").notNull(),
    upazilaId: text("upazila_id").notNull(),
    driveFileId: text("drive_file_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// Updates table
export const updates = sqliteTable("updates", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    location: text("location").notNull(),
    incident: text("incident").notNull(),
    category: text("category").notNull(), // 'normal' | 'less-critical' | 'critical'
    requirements: text("requirements").default("None"),
    action: text("action").notNull(),
    districtId: text("district_id").notNull(),
    upazilaId: text("upazila_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// ArmyCamps table
export const armyCamps = sqliteTable("army_camps", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    unit: text("unit").notNull(),
    location: text("location").notNull(),
    map: text("map").notNull(),
    manpower: integer("manpower").notNull(),
    contactNumber: text("contact_number").notNull(),
    districtId: text("district_id").notNull(),
    upazilaId: text("upazila_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// PollingInfo table
export const pollingInfo = sqliteTable("polling_info", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    serial: text("serial").notNull(),
    name: text("name").notNull(),
    union: text("union").notNull(),
    location: text("location").notNull(),
    map: text("map").notNull(),
    maleVoters: integer("male_voters").notNull().default(0),
    femaleVoters: integer("female_voters").notNull().default(0),
    minority: integer("minority").notNull().default(0),
    presidingOfficer: text("presiding_officer").notNull(),
    contactDetails: text("contact_details").notNull(),
    category: text("category").notNull().default("normal"), // 'dangerous' | 'less-dangerous' | 'normal'
    districtId: text("district_id").notNull(),
    upazilaId: text("upazila_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// MainMap table
export const mainMaps = sqliteTable("main_maps", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    mapUrl: text("map_url").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// DistrictMap table
export const districtMaps = sqliteTable("district_maps", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    districtId: text("district_id").notNull().unique(),
    mapUrl: text("map_url").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// UpazilaMap table
export const upazilaMaps = sqliteTable("upazila_maps", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    districtId: text("district_id").notNull(),
    upazilaId: text("upazila_id").notNull(),
    mapUrl: text("map_url").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`)
})

// Type exports for use in services
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

export type Candidate = typeof candidates.$inferSelect
export type NewCandidate = typeof candidates.$inferInsert

export type Update = typeof updates.$inferSelect
export type NewUpdate = typeof updates.$inferInsert

export type ArmyCamp = typeof armyCamps.$inferSelect
export type NewArmyCamp = typeof armyCamps.$inferInsert

export type PollingInfo = typeof pollingInfo.$inferSelect
export type NewPollingInfo = typeof pollingInfo.$inferInsert

export type MainMap = typeof mainMaps.$inferSelect
export type NewMainMap = typeof mainMaps.$inferInsert

export type DistrictMap = typeof districtMaps.$inferSelect
export type NewDistrictMap = typeof districtMaps.$inferInsert

export type UpazilaMap = typeof upazilaMaps.$inferSelect
export type NewUpazilaMap = typeof upazilaMaps.$inferInsert
