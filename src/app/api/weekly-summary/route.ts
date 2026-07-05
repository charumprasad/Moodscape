import { NextResponse } from "next/server";
import { getWeeklySummary } from "@/lib/anthropic";
import { countEntries, getEntriesSince } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const total = countEntries();

  if (total < 5) {
    return NextResponse.json({
      summary: null,
      reason: "Need at least 5 entries before a weekly reflection can be generated.",
    });
  }

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const entriesThisWeek = getEntriesSince(oneWeekAgo);

  if (entriesThisWeek.length === 0) {
    return NextResponse.json({
      summary: null,
      reason: "No entries in the past week yet.",
    });
  }

  try {
    const summary = await getWeeklySummary(entriesThisWeek);
    return NextResponse.json({ summary, entryCount: entriesThisWeek.length });
  } catch (error) {
    console.error("Failed to generate weekly summary:", error);
    return NextResponse.json(
      { error: "Failed to generate weekly summary" },
      { status: 500 }
    );
  }
}
