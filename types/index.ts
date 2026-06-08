export type UserRole = "admin" | "manager" | "staff";
export type TenantStatus = "active" | "inactive";
export type PropertyStatus = "active" | "inactive";
export type RoomStatus = "vacant" | "occupied" | "maintenance";
export type BedStatus = "vacant" | "occupied";
export type PaymentMethod = "cash" | "bank_transfer" | "check" | "card";
export type PaymentStatus = "pending" | "paid" | "overdue" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tenant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  emergencyContact: string;
  emergencyPhone: string;
  address: string;
  idNumber: string;
  moveInDate: Date;
  status: string;
  notes?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  totalUnits: number;
  floorCount: number;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  type: string;
  capacity: number;
  monthlyRent: number;
  status: string;
  description: string | null;
  propertyId: string;
  property?: { id: string; name: string };
  beds: Bed[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Bed {
  id: string;
  bedNumber: string;
  status: string;
  roomId: string;
  tenantId?: string | null;
  tenant?: { id: string; firstName: string; lastName: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  amount: number;
  method: string;
  month: string;
  year: number;
  status: string;
  dueDate: Date;
  paidAt: Date | null;
  referenceNumber: string | null;
  notes: string | null;
  userId: string;
  tenantId: string;
  tenant: { id: string; firstName: string; lastName: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalProperties: number;
  totalTenants: number;
  occupiedRooms: number;
  vacantRooms: number;
  totalRevenue: number;
  recentPayments: Payment[];
}
