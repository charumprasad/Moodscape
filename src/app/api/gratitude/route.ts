import { NextRequest, NextResponse } from "next/server";
import { getAllGratitudes, insertGratitude } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ gratitudes: getAllGratitudes() });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!text) {
    return NextResponse.json({ error: "Gratitude text is required" }, { status: 400 });
  }

  const gratitude = insertGratitude(text);
  return NextResponse.json({ gratitude });
}
