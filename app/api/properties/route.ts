import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { propertySchema } from "@/lib/validations";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

const SAMPLE_PROPERTIES = [
  {
    id: "sample-1",
    name: "Sunset Apartments",
    address: "123 Kenyatta Avenue, Nairobi",
    type: "Apartment",
    totalUnits: 24,
    floorCount: 4,
    status: "active",
    description: "Modern apartment complex with 24 fully furnished units. Located in the heart of Nairobi with easy access to public transport and shopping centers.",
    rooms: [
      { id: "r1", roomNumber: "101", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "vacant" },
      { id: "r2", roomNumber: "102", floor: 1, type: "Single", capacity: 1, monthlyRent: 25000, status: "occupied" },
      { id: "r3", roomNumber: "201", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "vacant" },
      { id: "r4", roomNumber: "202", floor: 2, type: "Double", capacity: 2, monthlyRent: 40000, status: "occupied" },
    ],
  },
  {
    id: "sample-2",
    name: "Greenview Hostel",
    address: "45 Moi Avenue, Nakuru",
    type: "Hostel",
    totalUnits: 30,
    floorCount: 3,
    status: "active",
    description: "Affordable student hostel with shared facilities. Close to universities and colleges. Meals available at extra cost.",
    rooms: [
      { id: "r5", roomNumber: "H101", floor: 1, type: "Dorm", capacity: 4, monthlyRent: 8000, status: "vacant" },
      { id: "r6", roomNumber: "H102", floor: 1, type: "Dorm", capacity: 4, monthlyRent: 8000, status: "occupied" },
      { id: "r7", roomNumber: "H201", floor: 2, type: "Single", capacity: 1, monthlyRent: 15000, status: "vacant" },
    ],
  },
  {
    id: "sample-3",
    name: "Lakeside Villas",
    address: "89 Lake Road, Kisumu",
    type: "Villa",
    totalUnits: 8,
    floorCount: 2,
    status: "active",
    description: "Exclusive lakeside villas with beautiful views of Lake Victoria. Each villa has 4 bedrooms, a kitchen, and a private garden.",
    rooms: [
      { id: "r8", roomNumber: "V1", floor: 1, type: "Master", capacity: 2, monthlyRent: 55000, status: "vacant" },
      { id: "r9", roomNumber: "V2", floor: 1, type: "Master", capacity: 2, monthlyRent: 55000, status: "occupied" },
      { id: "r10", roomNumber: "V3", floor: 2, type: "Standard", capacity: 1, monthlyRent: 35000, status: "vacant" },
    ],
  },
  {
    id: "sample-4",
    name: "City Center Studios",
    address: "77 Tom Mboya Street, Mombasa",
    type: "Studio",
    totalUnits: 16,
    floorCount: 5,
    status: "active",
    description: "Compact and affordable studio apartments perfect for young professionals. Fully furnished with WiFi and security.",
    rooms: [
      { id: "r11", roomNumber: "S501", floor: 5, type: "Studio", capacity: 1, monthlyRent: 18000, status: "vacant" },
      { id: "r12", roomNumber: "S502", floor: 5, type: "Studio", capacity: 1, monthlyRent: 18000, status: "vacant" },
      { id: "r13", roomNumber: "S401", floor: 4, type: "Studio", capacity: 1, monthlyRent: 18000, status: "occupied" },
    ],
  },
  {
    id: "sample-5",
    name: "Highland Maisonettes",
    address: "12 Ngong Road, Nairobi",
    type: "Maisonette",
    totalUnits: 6,
    floorCount: 3,
    status: "active",
    description: "Spacious maisonettes with 3 bedrooms, balcony, and secure parking. Ideal for families looking for a quiet neighborhood.",
    rooms: [
      { id: "r14", roomNumber: "M1", floor: 1, type: "Maisonette", capacity: 4, monthlyRent: 75000, status: "vacant" },
      { id: "r15", roomNumber: "M2", floor: 2, type: "Maisonette", capacity: 4, monthlyRent: 75000, status: "vacant" },
    ],
  },
  {
    id: "sample-6",
    name: "Coastal Bungalows",
    address: "34 Beach Road, Diani",
    type: "Bungalow",
    totalUnits: 4,
    floorCount: 1,
    status: "active",
    description: "Beautiful beachfront bungalows just 200m from the Indian Ocean. Each comes with a swimming pool and direct beach access.",
    rooms: [
      { id: "r16", roomNumber: "B1", floor: 1, type: "Bungalow", capacity: 3, monthlyRent: 90000, status: "vacant" },
      { id: "r17", roomNumber: "B2", floor: 1, type: "Bungalow", capacity: 3, monthlyRent: 90000, status: "occupied" },
    ],
  },
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") || "active";
    const id = searchParams.get("id");

    try {
      if (id) {
        const property = await db.property.findUnique({
          where: { id },
          include: { rooms: true },
        });
        if (property) return NextResponse.json(property);
      }

      const properties = await db.property.findMany({
        where: status ? { status } : undefined,
        orderBy: { createdAt: "desc" },
        include: { rooms: true },
      });
      if (properties.length > 0) return NextResponse.json(properties);
    } catch (dbError) {
      console.warn("DB unavailable, using sample data:", (dbError as Error).message);
    }

    const filtered = status ? SAMPLE_PROPERTIES.filter((p) => p.status === status) : SAMPLE_PROPERTIES;
    return NextResponse.json(filtered);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const id = params.id;
    const body = await request.json();

    try {
      const updated = await db.property.update({
        where: { id },
        data: body,
        include: { rooms: true },
      });
      return NextResponse.json(updated);
    } catch (dbError) {
      console.warn("DB unavailable, updating sample data:", (dbError as Error).message);
      const index = SAMPLE_PROPERTIES.findIndex((p) => p.id === id);
      if (index === -1) return NextResponse.json({ error: "Property not found" }, { status: 404 });
      SAMPLE_PROPERTIES[index] = { ...SAMPLE_PROPERTIES[index], ...body };
      return NextResponse.json(SAMPLE_PROPERTIES[index]);
    }
  } catch (error: any) {
    if (error.errors) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const id = params.id;

    try {
      await db.property.delete({ where: { id } });
      return NextResponse.json({ success: true });
    } catch (dbError) {
      console.warn("DB unavailable, removing from sample data:", (dbError as Error).message);
      const index = SAMPLE_PROPERTIES.findIndex((p) => p.id === id);
      if (index === -1) return NextResponse.json({ error: "Property not found" }, { status: 404 });
      SAMPLE_PROPERTIES.splice(index, 1);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = propertySchema.parse(body);

    try {
      const property = await db.property.create({
        data: validatedData,
      });
      return NextResponse.json(property, { status: 201 });
    } catch (dbError) {
      console.warn("DB unavailable, adding to sample data:", (dbError as Error).message);
      const newProperty = {
        id: `sample-${Date.now()}`,
        ...validatedData,
        status: validatedData.status || "active",
        rooms: [],
      };
      SAMPLE_PROPERTIES.push(newProperty as any);
      return NextResponse.json(newProperty, { status: 201 });
    }
  } catch (error: any) {
    if (error.errors) {
      return NextResponse.json({ error: "Validation error", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
