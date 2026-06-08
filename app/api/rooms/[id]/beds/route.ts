import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bedSchema } from "@/lib/validations";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = bedSchema.parse(body);

    const bed = await db.bed.create({
      data: {
        ...validatedData,
        roomId: params.id,
      },
    });

    return NextResponse.json(bed, { status: 201 });
  } catch (error: any) {
    if (error.errors) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create bed" },
      { status: 500 }
    );
  }
}