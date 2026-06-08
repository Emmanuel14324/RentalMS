import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const landlord = await prisma.user.upsert({
    where: { email: "emmanuel@rentalms.com" },
    update: {},
    create: {
      name: "Emmanuel Admin",
      email: "emmanuel@rentalms.com",
      password: await require("bcryptjs").hash("emmanuel123", 10),
      role: "admin",
    },
  });

  const properties = [
    {
      name: "Sunset Apartments",
      address: "123 Kenyatta Avenue, Nairobi",
      type: "Apartment",
      totalUnits: 24,
      floorCount: 4,
      description: "Modern apartment complex with 24 fully furnished units.",
      status: "active",
      rooms: {
        create: [
          { roomNumber: "101", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "vacant" },
          { roomNumber: "102", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "occupied" },
          { roomNumber: "201", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "vacant" },
          { roomNumber: "202", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "occupied" },
        ],
      },
    },
    {
      name: "Greenview Hostel",
      address: "45 Moi Avenue, Nakuru",
      type: "Hostel",
      totalUnits: 30,
      floorCount: 3,
      description: "Affordable student hostel with shared facilities.",
      status: "active",
      rooms: {
        create: [
          { roomNumber: "H101", floor: 1, type: "Dorm", capacity: 4, monthlyRent: 8000, status: "vacant" },
          { roomNumber: "H102", floor: 1, type: "Dorm", capacity: 4, monthlyRent: 8000, status: "occupied" },
          { roomNumber: "H201", floor: 2, type: "Single", capacity: 1, monthlyRent: 15000, status: "vacant" },
        ],
      },
    },
    {
      name: "Lakeside Villas",
      address: "89 Lake Road, Kisumu",
      type: "Villa",
      totalUnits: 8,
      floorCount: 2,
      description: "Exclusive lakeside villas with beautiful views.",
      status: "active",
      rooms: {
        create: [
          { roomNumber: "V1", floor: 1, type: "Master", capacity: 2, monthlyRent: 55000, status: "vacant" },
          { roomNumber: "V2", floor: 1, type: "Master", capacity: 2, monthlyRent: 55000, status: "occupied" },
          { roomNumber: "V3", floor: 2, type: "Standard", capacity: 1, monthlyRent: 35000, status: "vacant" },
        ],
      },
    },
  ];

  for (const prop of properties) {
    await prisma.property.create({
      data: prop,
    });
  }

  const sunset = await prisma.property.findFirst({ where: { name: "Sunset Apartments" } });
  if (!sunset) throw new Error("Property not found after seeding");

  const room101 = await prisma.room.create({
    data: { roomNumber: "101", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "occupied", propertyId: sunset.id },
  });
  const room102 = await prisma.room.create({
    data: { roomNumber: "102", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "occupied", propertyId: sunset.id },
  });
  const room201 = await prisma.room.create({
    data: { roomNumber: "201", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "occupied", propertyId: sunset.id },
  });
  const room202 = await prisma.room.create({
    data: { roomNumber: "202", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "vacant", propertyId: sunset.id },
  });

  const bed101a = await prisma.bed.create({ data: { bedNumber: "A", status: "occupied", roomId: room101.id } });
  const bed101b = await prisma.bed.create({ data: { bedNumber: "B", status: "occupied", roomId: room101.id } });
  const bed102a = await prisma.bed.create({ data: { bedNumber: "A", status: "occupied", roomId: room102.id } });
  const bed102b = await prisma.bed.create({ data: { bedNumber: "B", status: "occupied", roomId: room102.id } });
  const bed201a = await prisma.bed.create({ data: { bedNumber: "A", status: "occupied", roomId: room201.id } });
  const bed201b = await prisma.bed.create({ data: { bedNumber: "B", status: "occupied", roomId: room201.id } });
  const bed202a = await prisma.bed.create({ data: { bedNumber: "A", status: "vacant", roomId: room202.id } });
  const bed202b = await prisma.bed.create({ data: { bedNumber: "B", status: "vacant", roomId: room202.id } });

  const tenant1 = await prisma.tenant.upsert({
    where: { idNumber: "ID001" },
    update: {},
    create: {
      firstName: "Ssekamatte",
      lastName: "Emmanuel",
      email: "emmanuel@email.com",
      phone: "+254700000001",
      emergencyContact: "+254700000011",
      emergencyPhone: "+254700000001",
      address: "456 Oak Street",
      idNumber: "ID001",
      moveInDate: new Date("2024-01-15"),
      status: "active",
      userId: landlord.id,
    },
  });

  const tenant2 = await prisma.tenant.upsert({
    where: { idNumber: "ID002" },
    update: {},
    create: {
      firstName: "Makamba",
      lastName: "Julius",
      email: "julius@email.com",
      phone: "+254700000002",
      emergencyContact: "+254700000012",
      emergencyPhone: "+254700000002",
      address: "789 Pine Avenue",
      idNumber: "ID002",
      moveInDate: new Date("2024-02-01"),
      status: "active",
      userId: landlord.id,
    },
  });

  const tenant3 = await prisma.tenant.upsert({
    where: { idNumber: "ID003" },
    update: {},
    create: {
      firstName: "Michael",
      lastName: "Jasper",
      email: "michael@email.com",
      phone: "+254700000003",
      emergencyContact: "+254700000013",
      emergencyPhone: "+254700000003",
      address: "321 Elm Street",
      idNumber: "ID003",
      moveInDate: new Date("2024-02-15"),
      status: "active",
      userId: landlord.id,
    },
  });

  const tenant4 = await prisma.tenant.upsert({
    where: { idNumber: "ID004" },
    update: {},
    create: {
      firstName: "Sarah",
      lastName: "Lee",
      email: "sarah@email.com",
      phone: "+254700000004",
      emergencyContact: "+254700000014",
      emergencyPhone: "+254700000004",
      address: "654 Maple Drive",
      idNumber: "ID004",
      moveInDate: new Date("2024-03-01"),
      status: "active",
      userId: landlord.id,
    },
  });

  await prisma.payment.createMany({
    data: [
      { amount: 25000, method: "mpesa", month: "May", year: 2026, status: "paid", dueDate: new Date("2026-05-01"), userId: landlord.id, tenantId: tenant1!.id },
      { amount: 18000, method: "cash", month: "May", year: 2026, status: "paid", dueDate: new Date("2026-05-01"), userId: landlord.id, tenantId: tenant2!.id },
      { amount: 40000, method: "bank_transfer", month: "June", year: 2026, status: "pending", dueDate: new Date("2026-06-01"), userId: landlord.id, tenantId: tenant3!.id },
      { amount: 15000, method: "mpesa", month: "June", year: 2026, status: "paid", dueDate: new Date("2026-06-01"), userId: landlord.id, tenantId: tenant4!.id },
      { amount: 55000, method: "card", month: "April", year: 2026, status: "overdue", dueDate: new Date("2026-04-01"), userId: landlord.id, tenantId: tenant1!.id },
    ],
  });

  console.log("Seed data inserted successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
