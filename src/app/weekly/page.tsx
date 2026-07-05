"use client";

import { useState } from "react";

export default function WeeklyPage() {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  async function generateSummary() {
    setLoading(true);
    setError(null);
    setSummary(null);
    setReason(null);

    try {
      const res = await fetch("/api/weekly-summary");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Something went wrong");
      }
      setSummary(data.summary);
      setReason(data.reason ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  }

  return (
    <div className="animate-fade-in space-y-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">
          Past seven days
        </p>
        <h1 className="font-serif text-4xl">Weekly Reflection</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          A gentle summary of recurring themes and shifts in tone across this
          week&apos;s entries — only what&apos;s literally there in your words.
        </p>
      </header>

      {!hasFetched && !loading && (
        <button onClick={generateSummary} className="btn-primary">
          Generate this week&apos;s reflection
        </button>
      )}

      {loading && (
        <div className="card flex items-center gap-3 px-6 py-8 text-muted">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />
          Reading back through your week…
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {hasFetched && !loading && !error && (
        <div className="animate-fade-up space-y-6">
          {summary ? (
            <blockquote className="card border-l-[3px] border-l-accent p-6 sm:p-8">
              <p className="font-serif text-xl leading-relaxed text-balance sm:text-2xl">
                {summary}
              </p>
            </blockquote>
          ) : (
            <div className="card px-6 py-10 text-center text-muted">
              {reason ?? "Not enough data yet."}
            </div>
          )}

          <button onClick={generateSummary} className="btn-ghost">
            Regenerate
          </button>
        </div>
      )}
    </div>
  );
}
