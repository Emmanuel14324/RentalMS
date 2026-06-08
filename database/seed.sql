-- Rental Management System - Seed Data
-- Run after schema.sql

INSERT INTO "User" (id, name, email, password, role)
VALUES
  (gen_random_uuid(), 'Admin User', 'admin@rentalms.com', '$2a$10$rB4H.XI5KQqKqKqKqKqKqO5s7mN8pQ9rS2tU4vW6xY.zA1bC3dE4fG5hI6jK7lM', 'admin');

-- Insert sample property
INSERT INTO "Property" (id, name, address, type, "totalUnits", "floorCount", description, status)
VALUES
  (gen_random_uuid(), 'Sunset Hostel', '123 Main Street, City Center', 'Hostel', 20, 3, 'A modern hostel facility with shared and private rooms', 'active');

-- Insert sample rooms, beds, tenants, payments
DO $$
DECLARE
  v_property_id TEXT;
  v_user_id TEXT;
  v_room_101_id TEXT;
  v_room_102_id TEXT;
  v_room_201_id TEXT;
  v_room_203_id TEXT;
  v_room_101_a_id TEXT;
  v_room_101_b_id TEXT;
  v_room_102_a_id TEXT;
  v_room_102_b_id TEXT;
  v_room_201_a_id TEXT;
  v_room_201_b_id TEXT;
  v_room_201_c_id TEXT;
  v_room_203_a_id TEXT;
  v_room_203_b_id TEXT;
  v_room_203_c_id TEXT;
  v_tenant_john_id TEXT;
  v_tenant_jane_id TEXT;
  v_tenant_michael_id TEXT;
  v_tenant_sarah_id TEXT;
BEGIN
  SELECT id INTO v_property_id FROM "Property" WHERE name = 'Sunset Hostel' LIMIT 1;
  SELECT id INTO v_user_id FROM "User" WHERE email = 'admin@rentalms.com' LIMIT 1;

  INSERT INTO "Room" (id, "roomNumber", floor, type, capacity, "monthlyRent", status, "propertyId")
  VALUES
    (gen_random_uuid(), '101', 1, 'Single', 1, 150, 'occupied', v_property_id),
    (gen_random_uuid(), '102', 1, 'Double', 2, 200, 'occupied', v_property_id),
    (gen_random_uuid(), '103', 1, 'Single', 1, 150, 'vacant', v_property_id),
    (gen_random_uuid(), '201', 2, 'Double', 2, 200, 'occupied', v_property_id),
    (gen_random_uuid(), '202', 2, 'Single', 1, 150, 'vacant', v_property_id),
    (gen_random_uuid(), '203', 2, 'Triple', 3, 280, 'occupied', v_property_id),
    (gen_random_uuid(), '301', 3, 'Double', 2, 200, 'vacant', v_property_id),
    (gen_random_uuid(), '302', 3, 'Single', 1, 150, 'vacant', v_property_id)
  RETURNING id INTO v_room_101_id;

  SELECT id INTO v_room_101_id FROM "Room" WHERE "roomNumber" = '101' AND "propertyId" = v_property_id;
  SELECT id INTO v_room_102_id FROM "Room" WHERE "roomNumber" = '102' AND "propertyId" = v_property_id;
  SELECT id INTO v_room_201_id FROM "Room" WHERE "roomNumber" = '201' AND "propertyId" = v_property_id;
  SELECT id INTO v_room_203_id FROM "Room" WHERE "roomNumber" = '203' AND "propertyId" = v_property_id;

  INSERT INTO "Bed" (id, "bedNumber", status, "roomId")
  VALUES
    (gen_random_uuid(), 'A', 'occupied', v_room_101_id),
    (gen_random_uuid(), 'B', 'occupied', v_room_101_id),
    (gen_random_uuid(), 'A', 'occupied', v_room_102_id),
    (gen_random_uuid(), 'B', 'occupied', v_room_102_id),
    (gen_random_uuid(), 'A', 'occupied', v_room_201_id),
    (gen_random_uuid(), 'B', 'occupied', v_room_201_id),
    (gen_random_uuid(), 'C', 'occupied', v_room_201_id),
    (gen_random_uuid(), 'A', 'occupied', v_room_203_id),
    (gen_random_uuid(), 'B', 'occupied', v_room_203_id),
    (gen_random_uuid(), 'C', 'occupied', v_room_203_id);

  INSERT INTO "Tenant" (id, "firstName", "lastName", email, phone, "emergencyContact", "emergencyPhone", address, "idNumber", "moveInDate", status, "userId")
  VALUES
    (gen_random_uuid(), 'Ssekamatte', 'Emmanuel', 'emmanuel@email.com', '+254700000001', 'Emergency 1', '+254700000011', '456 Oak Street', 'ID001', '2024-01-15', 'active', v_user_id),
    (gen_random_uuid(), 'Makamba', 'Julius', 'julius@email.com', '+254700000002', 'Emergency 2', '+254700000012', '789 Pine Avenue', 'ID002', '2024-02-01', 'active', v_user_id),
    (gen_random_uuid(), 'Michael', 'Jasper', 'michael@email.com', '+254700000003', 'Emergency 3', '+254700000013', '321 Elm Street', 'ID003', '2024-02-15', 'active', v_user_id),
    (gen_random_uuid(), 'Sarah', 'Lee', 'sarah@email.com', '+254700000004', 'Emergency 4', '+254700000014', '654 Maple Drive', 'ID004', '2024-03-01', 'active', v_user_id)
  RETURNING id INTO v_tenant_john_id;

  SELECT id INTO v_tenant_john_id FROM "Tenant" WHERE email = 'emmanuel@email.com';
  SELECT id INTO v_tenant_jane_id FROM "Tenant" WHERE email = 'julius@email.com';
  SELECT id INTO v_tenant_michael_id FROM "Tenant" WHERE email = 'michael@email.com';
  SELECT id INTO v_tenant_sarah_id FROM "Tenant" WHERE email = 'sarah@email.com';

  SELECT bed.id INTO v_room_101_a_id FROM "Bed" WHERE "roomId" = v_room_101_id AND "bedNumber" = 'A';
  SELECT bed.id INTO v_room_101_b_id FROM "Bed" WHERE "roomId" = v_room_101_id AND "bedNumber" = 'B';
  SELECT bed.id INTO v_room_102_a_id FROM "Bed" WHERE "roomId" = v_room_102_id AND "bedNumber" = 'A';
  SELECT bed.id INTO v_room_102_b_id FROM "Bed" WHERE "roomId" = v_room_102_id AND "bedNumber" = 'B';
  SELECT bed.id INTO v_room_201_a_id FROM "Bed" WHERE "roomId" = v_room_201_id AND "bedNumber" = 'A';
  SELECT bed.id INTO v_room_201_b_id FROM "Bed" WHERE "roomId" = v_room_201_id AND "bedNumber" = 'B';
  SELECT bed.id INTO v_room_201_c_id FROM "Bed" WHERE "roomId" = v_room_201_id AND "bedNumber" = 'C';
  SELECT bed.id INTO v_room_203_a_id FROM "Bed" WHERE "roomId" = v_room_203_id AND "bedNumber" = 'A';
  SELECT bed.id INTO v_room_203_b_id FROM "Bed" WHERE "roomId" = v_room_203_id AND "bedNumber" = 'B';
  SELECT bed.id INTO v_room_203_c_id FROM "Bed" WHERE "roomId" = v_room_203_id AND "bedNumber" = 'C';

  UPDATE "Bed" SET "tenantId" = v_tenant_john_id WHERE id = v_room_101_a_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_jane_id WHERE id = v_room_101_b_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_jane_id WHERE id = v_room_102_a_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_john_id WHERE id = v_room_102_b_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_michael_id WHERE id = v_room_201_a_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_michael_id WHERE id = v_room_201_b_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_michael_id WHERE id = v_room_201_c_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_sarah_id WHERE id = v_room_203_a_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_sarah_id WHERE id = v_room_203_b_id;
  UPDATE "Bed" SET "tenantId" = v_tenant_sarah_id WHERE id = v_room_203_c_id;

  INSERT INTO "Payment" (id, amount, method, month, year, status, "dueDate", "userId", "tenantId")
  VALUES
    (gen_random_uuid(), 25000, 'mpesa', 'May', 2026, 'paid', '2026-05-01', v_user_id, v_tenant_john_id),
    (gen_random_uuid(), 18000, 'cash', 'May', 2026, 'paid', '2026-05-01', v_user_id, v_tenant_jane_id),
    (gen_random_uuid(), 40000, 'bank_transfer', 'June', 2026, 'pending', '2026-06-01', v_user_id, v_tenant_michael_id),
    (gen_random_uuid(), 15000, 'mpesa', 'June', 2026, 'paid', '2026-06-01', v_user_id, v_tenant_sarah_id),
    (gen_random_uuid(), 55000, 'card', 'April', 2026, 'overdue', '2026-04-01', v_user_id, v_tenant_john_id);
END $$;
