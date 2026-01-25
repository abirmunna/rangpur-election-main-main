import { DistrictName } from "@/lib/constants";

export interface Candidate {
  id?: number;
  _id?: number;
  name: string;
  address: string;
  constituency: string;
  party: string;
  contactNumber: string;
  districtId: string;
  upazilaId: string;
  driveFileId: string;
}

export interface ArmyCamp {
  id?: number;
  _id?: number;
  unit: string;
  location: string;
  map: string;
  manpower: number;
  contactNumber: string;
  districtId: string;
  upazilaId: string;
}

export type IncidentCategory = "normal" | "less-critical" | "critical";

export interface Update {
  id?: number;
  _id?: number;
  location: string;
  incident: string;
  category: IncidentCategory;
  requirements?: string;
  action: string;
  districtId: string;
  upazilaId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PollingCenterCategory = "dangerous" | "less-dangerous" | "normal";

export interface PollingInfo {
  id?: number;
  _id?: number;
  serial: string;
  name: string;
  union: string;
  location: string;
  map: string;
  maleVoters: number;
  femaleVoters: number;
  minority: number;
  presidingOfficer: string;
  contactDetails: string;
  category: PollingCenterCategory;
  districtId: string;
  upazilaId: string;
}

export type Role = "superadmin" | DistrictName

export interface User {
  id: number;
  email: string;
  role?: Role;
  name: string;
  password?: string;
}

export interface MainMap {
  id?: number;
  _id?: number;
  mapUrl: string;
  title: string;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DistrictMap {
  id?: number;
  _id?: number;
  districtId: string;
  mapUrl: string;
  title: string;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UpazilaMap {
  id?: number;
  _id?: number;
  districtId: string;
  upazilaId: string;
  mapUrl: string;
  title: string;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}