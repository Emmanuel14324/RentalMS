import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const tenantSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  emergencyContact: z.string().min(1, "Emergency contact is required"),
  emergencyPhone: z.string().min(1, "Emergency phone is required"),
  address: z.string().min(1, "Address is required"),
  idNumber: z.string().min(1, "ID number is required"),
  moveInDate: z.string().min(1, "Move-in date is required"),
  status: z.enum(["active", "inactive"]).default("active"),
  notes: z.string().optional(),
});

export const propertySchema = z.object({
  name: z.string().min(1, "Property name is required"),
  address: z.string().min(1, "Address is required"),
  type: z.string().min(1, "Property type is required"),
  totalUnits: z.number().min(1, "Total units must be at least 1"),
  floorCount: z.number().min(1, "Floor count must be at least 1"),
  description: z.string().optional(),
  status: z.enum(["active", "inactive"]).default("active"),
  imageUrl: z.string().optional(),
  landlordName: z.string().optional(),
  landlordPhone: z.string().optional(),
  landlordEmail: z.string().optional(),
});

export const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  floor: z.number().min(0, "Floor must be non-negative"),
  type: z.string().min(1, "Room type is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  monthlyRent: z.number().min(0, "Rent must be non-negative"),
  status: z.enum(["vacant", "occupied", "maintenance"]).default("vacant"),
  description: z.string().optional(),
  images: z.array(z.string()).optional(),
  propertyId: z.string().min(1, "Property ID is required"),
});

export const bedSchema = z.object({
  bedNumber: z.string().min(1, "Bed number is required"),
  status: z.enum(["vacant", "occupied"]).default("vacant"),
  tenantId: z.string().optional(),
});

export const paymentSchema = z.object({
  amount: z.number().min(1, "Amount must be greater than 0"),
  method: z.enum(["cash", "bank_transfer", "check", "card"]).default("cash"),
  month: z.string().min(1, "Month is required"),
  year: z.number().min(2000, "Year must be valid"),
  dueDate: z.string().min(1, "Due date is required"),
  paidAt: z.string().optional(),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
  tenantId: z.string().min(1, "Tenant ID is required"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password is required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type TenantInput = z.infer<typeof tenantSchema>;
export type PropertyInput = z.infer<typeof propertySchema>;
export type RoomInput = z.infer<typeof roomSchema>;
export type BedInput = z.infer<typeof bedSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;