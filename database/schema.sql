-- Rental Management System - PostgreSQL Schema
-- Matches Prisma schema in prisma/schema.prisma
-- Generated for reference; use `npx prisma migrate dev` for actual DB creation

-- Enable UUID extension (run once)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users Table
CREATE TABLE "User" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tenants Table
CREATE TABLE "Tenant" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  "emergencyContact" TEXT NOT NULL,
  "emergencyPhone" TEXT NOT NULL,
  address TEXT NOT NULL,
  "idNumber" TEXT NOT NULL UNIQUE,
  "moveInDate" TIMESTAMP NOT NULL,
  status TEXT DEFAULT 'active',
  notes TEXT,
  "userId" TEXT NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  FOREIGN KEY ("userId") REFERENCES "User"(id)
);

-- Properties Table
CREATE TABLE "Property" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  type TEXT NOT NULL,
  "totalUnits" INT NOT NULL,
  "floorCount" INT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Rooms Table
CREATE TABLE "Room" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "roomNumber" TEXT NOT NULL,
  floor INT NOT NULL,
  type TEXT NOT NULL,
  capacity INT NOT NULL,
  "monthlyRent" INT NOT NULL,
  status TEXT DEFAULT 'vacant',
  description TEXT,
  "propertyId" TEXT NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  FOREIGN KEY ("propertyId") REFERENCES "Property"(id) ON DELETE CASCADE,
  UNIQUE ("propertyId", "roomNumber")
);

-- Beds Table
CREATE TABLE "Bed" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "bedNumber" TEXT NOT NULL,
  status TEXT DEFAULT 'vacant',
  "roomId" TEXT NOT NULL,
  "tenantId" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  FOREIGN KEY ("roomId") REFERENCES "Room"(id) ON DELETE CASCADE,
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id) ON DELETE SET NULL,
  UNIQUE ("roomId", "bedNumber")
);

-- Payments Table
CREATE TABLE "Payment" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  amount INT NOT NULL,
  method TEXT DEFAULT 'cash',
  month TEXT NOT NULL,
  year INT NOT NULL,
  status TEXT DEFAULT 'pending',
  "dueDate" TIMESTAMP NOT NULL,
  "paidAt" TIMESTAMP,
  "referenceNumber" TEXT,
  notes TEXT,
  "userId" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  FOREIGN KEY ("userId") REFERENCES "User"(id),
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id),
  UNIQUE ("tenantId", month, year)
);

-- Indexes for performance
CREATE INDEX idx_tenants_status ON "Tenant"(status);
CREATE INDEX idx_tenants_user_id ON "Tenant"("userId");
CREATE INDEX idx_properties_status ON "Property"(status);
CREATE INDEX idx_rooms_property_id ON "Room"("propertyId");
CREATE INDEX idx_rooms_status ON "Room"(status);
CREATE INDEX idx_beds_room_id ON "Bed"("roomId");
CREATE INDEX idx_beds_status ON "Bed"(status);
CREATE INDEX idx_beds_tenant_id ON "Bed"("tenantId");
CREATE INDEX idx_payments_tenant_id ON "Payment"("tenantId");
CREATE INDEX idx_payments_status ON "Payment"(status);
CREATE INDEX idx_payments_user_id ON "Payment"("userId");
CREATE INDEX idx_payments_due_date ON "Payment"("dueDate");
