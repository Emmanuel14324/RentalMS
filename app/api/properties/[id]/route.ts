import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { propertySchema } from "@/lib/validations";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

const SAMPLE_PROPERTIES: any[] = [];

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;

    try {
      const property = await db.property.findUnique({
        where: { id },
        include: { rooms: true },
      });
      if (property) return NextResponse.json(property);
    } catch (dbError) {
      console.warn("DB unavailable, using sample data:", (dbError as Error).message);
    }

    const property = SAMPLE_PROPERTIES.find((p) => p.id === id);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    return NextResponse.json(property);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch property" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = params.id;
    const body = await request.json();
    const validatedData = propertySchema.parse(body);

    try {
      const updated = await db.property.update({
        where: { id },
        data: validatedData,
        include: { rooms: true },
      });
      return NextResponse.json(updated);
    } catch (dbError) {
      console.warn("DB unavailable, updating sample data:", (dbError as Error).message);
      const index = SAMPLE_PROPERTIES.findIndex((p) => p.id === id);
      if (index === -1) {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
      SAMPLE_PROPERTIES[index] = { ...SAMPLE_PROPERTIES[index], ...validatedData };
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
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = params.id;

    try {
      await db.property.delete({ where: { id } });
      return NextResponse.json({ success: true });
    } catch (dbError) {
      console.warn("DB unavailable, removing from sample data:", (dbError as Error).message);
      const index = SAMPLE_PROPERTIES.findIndex((p) => p.id === id);
      if (index === -1) {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
      SAMPLE_PROPERTIES.splice(index, 1);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
