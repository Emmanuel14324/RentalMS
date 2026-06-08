import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bedSchema } from "@/lib/validations";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = bedSchema.partial().parse(body);

    const bed = await db.bed.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        room: true,
        tenant: true,
      },
    });

    return NextResponse.json(bed);
  } catch (error: any) {
    if (error.errors) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update bed" },
      { status: 500 }
    );
  }
}