"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Entry } from "@/lib/types";
import PaletteBar from "@/components/PaletteBar";
import { getQuoteForEntry } from "@/lib/quotes";

export default function JournalPage() {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Entry | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/nudge")
      .then((res) => res.json())
      .then((data) => setNudge(data.nudge))
      .catch(() => setNudge(null));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Something went wrong");
      }
      setResult(data.entry);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (result) {
    return <ResultCard entry={result} onReset={() => setResult(null)} />;
  }

  return (
    <div className="animate-fade-in space-y-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">{today}</p>
        <h1 className="font-serif text-4xl leading-tight text-balance sm:text-5xl">
          How are you feeling today?
        </h1>
      </header>

      {nudge && (
        <div className="flex gap-3 rounded-2xl border border-line bg-accent-soft/50 px-5 py-4">
          <span aria-hidden className="text-lg leading-none">
            ✷
          </span>
          <p className="text-sm italic leading-relaxed text-foreground/80">
            {nudge}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          autoFocus
          placeholder="Write whatever's on your mind…"
          className="field resize-none text-lg leading-relaxed"
        />
        {error && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            Your words stay private on this device.
          </p>
          <button
            type="submit"
            disabled={submitting || !text.trim()}
            className="btn-primary"
          >
            {submitting ? "Reflecting…" : "Reflect"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ResultCard({ entry, onReset }: { entry: Entry; onReset: () => void }) {
  const meta = [
    { label: "Primary", value: entry.primaryEmotion },
    { label: "Secondary", value: entry.secondaryEmotion },
    { label: "Energy", value: entry.energy },
    { label: "Tone", value: entry.tone },
  ];

  return (
    <div className="animate-fade-up space-y-8">
      <p className="text-sm uppercase tracking-[0.2em] text-muted">
        What came through
      </p>

      <div className="card overflow-hidden">
        <PaletteBar colors={entry.colorPalette} className="h-28 sm:h-36" />

        <div className="space-y-7 p-6 sm:p-8">
          <div>
            <h1 className="font-serif text-3xl capitalize sm:text-4xl">
              {entry.primaryEmotion}
            </h1>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="text-xs uppercase tracking-wider text-muted">
                  {m.label}
                </dt>
                <dd className="mt-1 capitalize text-foreground/90">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-muted">
              Themes
            </p>
            <div className="flex flex-wrap gap-2">
              {entry.themes.map((theme) => (
                <span
                  key={theme}
                  className="rounded-full border border-line bg-background/60 px-3 py-1 text-sm text-foreground/80"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>

          <blockquote className="border-l-2 border-accent/60 pl-4">
            <p className="text-xs uppercase tracking-wider text-muted">
              A prompt to sit with
            </p>
            <p className="mt-1.5 font-serif text-xl italic leading-snug text-balance">
              {entry.reflectionPrompt}
            </p>
          </blockquote>
        </div>
      </div>

      <QuoteCard entryId={entry.id} />

      <div className="flex items-center gap-3">
        <button onClick={onReset} className="btn-primary">
          Write another
        </button>
        <Link href="/timeline" className="btn-ghost">
          View timeline
        </Link>
      </div>
    </div>
  );
}

function QuoteCard({ entryId }: { entryId: number }) {
  const quote = getQuoteForEntry(entryId);
  return (
    <figure className="card flex flex-col items-center gap-3 bg-accent-soft/40 px-6 py-8 text-center">
      <span className="text-xs uppercase tracking-[0.2em] text-muted">
        A line to carry
      </span>
      <blockquote className="max-w-md font-serif text-xl italic leading-snug text-balance">
        {quote.text}
      </blockquote>
      <figcaption className="text-sm text-muted">— {quote.source}</figcaption>
    </figure>
  );
}
