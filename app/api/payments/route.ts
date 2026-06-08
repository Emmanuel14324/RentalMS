import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentSchema } from "@/lib/validations";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") || undefined;
    const tenantId = searchParams.get("tenantId") || undefined;
    const month = searchParams.get("month") || undefined;
    const year = searchParams.get("year") || undefined;

    const where = {
      ...(status ? { status } : {}),
      ...(tenantId ? { tenantId } : {}),
      ...(month ? { month } : {}),
      ...(year ? { year: parseInt(year) } : {}),
    };

    const payments = await db.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        tenant: true,
      },
    });

    return NextResponse.json(payments);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch payments" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = paymentSchema.parse(body);

    const payment = await db.payment.create({
      data: {
        ...validatedData,
        dueDate: new Date(validatedData.dueDate),
        paidAt: validatedData.paidAt ? new Date(validatedData.paidAt) : undefined,
        userId: session.user.id,
      },
    });

    return NextResponse.json(payment, { status: 201 });
  } catch (error: any) {
    if (error.errors) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}