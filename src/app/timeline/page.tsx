"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Entry } from "@/lib/types";
import PaletteBar from "@/components/PaletteBar";

interface DayGroup {
  key: string;
  label: string;
  items: Entry[];
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function dayLabel(d: Date): string {
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Group entries (already newest-first) under calendar-day headers. */
function groupByDay(entries: Entry[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const entry of entries) {
    const d = new Date(entry.timestamp);
    const key = d.toDateString();
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, label: dayLabel(d), items: [] };
      groups.push(group);
    }
    group.items.push(entry);
  }
  return groups;
}

export default function TimelinePage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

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

  const groups = groupByDay(entries);

  return (
    <div className="animate-fade-in space-y-10">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </p>
        <h1 className="font-serif text-4xl">Timeline</h1>
      </header>

      {groups.map((group) => (
        <section key={group.key} className="space-y-3">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-medium uppercase tracking-wider text-muted">
              {group.label}
            </h2>
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs text-muted">{group.items.length}</span>
          </div>

          {group.items.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              expanded={expandedId === entry.id}
              onToggle={() =>
                setExpandedId(expandedId === entry.id ? null : entry.id)
              }
            />
          ))}
        </section>
      ))}
    </div>
  );
}

function EntryCard({
  entry,
  expanded,
  onToggle,
}: {
  entry: Entry;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="card overflow-hidden transition-shadow duration-200 hover:shadow-lift">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 p-3 text-left"
      >
        <PaletteBar
          colors={entry.colorPalette}
          className="h-14 w-14 shrink-0 rounded-xl shadow-soft"
        />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg capitalize leading-tight">
            {entry.primaryEmotion}
          </p>
          <p className="text-xs text-muted">
            {new Date(entry.timestamp).toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
        <svg
          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${
            expanded ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {expanded && (
        <div className="animate-fade-up space-y-5 border-t border-line px-4 pb-5 pt-5">
          <p className="whitespace-pre-wrap leading-relaxed text-foreground/90">
            {entry.text}
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span className="text-muted">
              Secondary:{" "}
              <span className="capitalize text-foreground/90">
                {entry.secondaryEmotion}
              </span>
            </span>
            <span className="text-muted">
              Energy:{" "}
              <span className="text-foreground/90">{entry.energy}</span>
            </span>
            <span className="text-muted">
              Tone:{" "}
              <span className="capitalize text-foreground/90">{entry.tone}</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {entry.themes.map((theme) => (
              <span
                key={theme}
                className="rounded-full border border-line bg-background/60 px-3 py-1 text-xs text-foreground/80"
              >
                {theme}
              </span>
            ))}
          </div>

          <blockquote className="border-l-2 border-accent/60 pl-4">
            <p className="text-xs uppercase tracking-wider text-muted">
              Reflection prompt
            </p>
            <p className="mt-1 font-serif italic leading-snug">
              {entry.reflectionPrompt}
            </p>
          </blockquote>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="animate-fade-in card flex flex-col items-center gap-4 px-6 py-16 text-center">
      <div className="text-4xl">🕰️</div>
      <p className="max-w-xs text-muted">
        No entries yet. Write your first journal entry to see it appear here.
      </p>
      <Link href="/" className="btn-primary">
        Start journaling
      </Link>
    </div>
  );
}
