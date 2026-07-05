"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Entry } from "@/lib/types";
import { getPlantForEmotion } from "@/lib/plants";

const monthKey = (year: number, month: number) => year * 12 + month;

export default function GardenPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const now = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth(),
  });

  useEffect(() => {
    fetch("/api/entries")
      .then((res) => res.json())
      .then((data) => setEntries(data.entries));
  }, []);

  if (!entries) {
    return <p className="animate-fade-in text-muted">Loading…</p>;
  }

  if (entries.length === 0) {
    return <EmptyState />;
  }

  // Entries for the viewed month, oldest-first so the garden grows in order.
  const monthEntries = entries
    .filter((e) => {
      const d = new Date(e.timestamp);
      return d.getFullYear() === cursor.year && d.getMonth() === cursor.month;
    })
    .reverse();

  const keys = entries.map((e) => {
    const d = new Date(e.timestamp);
    return monthKey(d.getFullYear(), d.getMonth());
  });
  const earliestKey = Math.min(...keys);
  const currentKey = monthKey(now.getFullYear(), now.getMonth());
  const cursorKey = monthKey(cursor.year, cursor.month);

  const canPrev = cursorKey > earliestKey;
  const canNext = cursorKey < currentKey;

  function shift(delta: number) {
    setCursor((c) => {
      const total = c.year * 12 + c.month + delta;
      return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
    });
  }

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );
  const isCurrentMonth = cursorKey === currentKey;

  return (
    <div className="animate-fade-in space-y-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">
          Emotion Garden
        </p>
        <h1 className="font-serif text-4xl">
          A fresh garden grows each month
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          Each entry plants one bloom, colored by its mood. Every month starts a
          new plot — page back to revisit earlier ones.
        </p>
      </header>

      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => shift(-1)}
          disabled={!canPrev}
          aria-label="Previous month"
          className="btn-ghost h-10 w-10 !px-0"
        >
          ‹
        </button>
        <div className="text-center">
          <p className="font-serif text-xl">{monthLabel}</p>
          <p className="text-xs text-muted">
            {isCurrentMonth ? "This month" : "Earlier"} ·{" "}
            {monthEntries.length}{" "}
            {monthEntries.length === 1 ? "planting" : "plantings"}
          </p>
        </div>
        <button
          onClick={() => shift(1)}
          disabled={!canNext}
          aria-label="Next month"
          className="btn-ghost h-10 w-10 !px-0"
        >
          ›
        </button>
      </div>

      {monthEntries.length === 0 ? (
        <div className="card px-6 py-16 text-center text-muted">
          {isCurrentMonth
            ? "Nothing planted yet this month. Write an entry to begin."
            : `No plantings in ${monthLabel}.`}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4">
          {monthEntries.map((entry, i) => (
            <div
              key={entry.id}
              title={`${entry.primaryEmotion} — ${new Date(
                entry.timestamp
              ).toLocaleDateString()}`}
              className="group relative flex aspect-square animate-fade-up items-center justify-center overflow-hidden rounded-2xl border border-line shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              style={{
                backgroundImage: `linear-gradient(150deg, ${
                  entry.colorPalette.length > 1
                    ? entry.colorPalette.join(", ")
                    : `${entry.colorPalette[0]}, ${entry.colorPalette[0]}`
                })`,
                animationDelay: `${Math.min(i * 40, 600)}ms`,
              }}
            >
              <span className="absolute inset-0 bg-white/10 transition-colors duration-300 group-hover:bg-white/0" />
              <span className="relative text-3xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110 sm:text-4xl">
                {getPlantForEmotion(entry.primaryEmotion)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="animate-fade-in card flex flex-col items-center gap-4 px-6 py-16 text-center">
      <div className="text-4xl">🌱</div>
      <p className="max-w-xs text-muted">
        Your garden is empty. Write a journal entry to plant something.
      </p>
      <Link href="/" className="btn-primary">
        Plant your first
      </Link>
    </div>
  );
}
