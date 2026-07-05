import { NextResponse } from "next/server";
import { getCompareToBeforeNudge } from "@/lib/anthropic";
import { getRecentEntries } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const recent = getRecentEntries(3);

  if (recent.length < 3) {
    return NextResponse.json({ nudge: null });
  }

  try {
    const themes = recent.map((e) => e.themes);
    const nudge = await getCompareToBeforeNudge(themes);
    return NextResponse.json({ nudge });
  } catch (error) {
    console.error("Failed to generate nudge:", error);
    return NextResponse.json({ nudge: null });
  }
}
