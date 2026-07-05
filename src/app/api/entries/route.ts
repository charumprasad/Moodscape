import { NextRequest, NextResponse } from "next/server";
import { extractEmotion } from "@/lib/anthropic";
import { getPaletteForEmotion } from "@/lib/colors";
import { insertEntry, getAllEntries } from "@/lib/db";

export async function GET() {
  const entries = getAllEntries();
  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!text) {
    return NextResponse.json({ error: "Journal text is required" }, { status: 400 });
  }

  try {
    const extraction = await extractEmotion(text);
    const colorPalette = getPaletteForEmotion(extraction.primaryEmotion);
    const entry = insertEntry(text, extraction, colorPalette);
    return NextResponse.json({ entry });
  } catch (error) {
    console.error("Failed to process journal entry:", error);
    return NextResponse.json(
      { error: "Failed to process journal entry" },
      { status: 500 }
    );
  }
}
