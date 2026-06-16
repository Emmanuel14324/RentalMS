import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

async function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files: string[] = [];
    const uploadDir = path.join(process.cwd(), "public", "uploads", "rooms");
    await ensureDir(uploadDir);

    for (const entry of form.entries()) {
      const [key, value] = entry as [string, any];
      if (value && typeof value === "object" && typeof value.arrayBuffer === "function") {
        const buffer = Buffer.from(await value.arrayBuffer());
        const ext = (value.name && value.name.split(".").pop()) || "jpg";
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, buffer);
        const baseUrl = process.env.NEXTAUTH_URL || `http://localhost:${process.env.PORT || 3001}`;
        files.push(`${baseUrl}/uploads/rooms/${fileName}`);
      }
    }

    return NextResponse.json({ urls: files });
  } catch (err) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
