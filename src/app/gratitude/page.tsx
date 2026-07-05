"use client";

import { useEffect, useState } from "react";
import type { Gratitude } from "@/lib/types";

const PAPER_COLORS = ["#FFF7D6", "#FDE2C4", "#E7F0C9", "#FAD4D8", "#DCEAF7"];
const PIN_COLORS = ["#D1495B", "#3E7CB1", "#5B8C5A", "#E0A458"];
const ROTATIONS = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2];

export default function GratitudePage() {
  const [notes, setNotes] = useState<Gratitude[] | null>(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/gratitude")
      .then((res) => res.json())
      .then((data) => setNotes(data.gratitudes))
      .catch(() => setNotes([]));
  }, []);

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value || saving) return;

    setSaving(true);
    try {
      const res = await fetch("/api/gratitude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotes((prev) => [data.gratitude, ...(prev ?? [])]);
        setText("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function removeNote(id: number) {
    setNotes((prev) => (prev ?? []).filter((n) => n.id !== id));
    await fetch(`/api/gratitude/${id}`, { method: "DELETE" }).catch(() => {});
  }

  return (
    <div className="animate-fade-in space-y-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">
          Gratitude
        </p>
        <h1 className="font-serif text-4xl">The tack board</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          Pin the small things you&apos;re grateful for. They stay here for
          whenever you need reminding.
        </p>
      </header>

      <form onSubmit={addNote} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder="Today I'm grateful for…"
          className="field flex-1"
        />
        <button
          type="submit"
          disabled={saving || !text.trim()}
          className="btn-primary shrink-0"
        >
          {saving ? "Pinning…" : "Pin it"}
        </button>
      </form>

      <Board notes={notes} onRemove={removeNote} />
    </div>
  );
}

function Board({
  notes,
  onRemove,
}: {
  notes: Gratitude[] | null;
  onRemove: (id: number) => void;
}) {
  return (
    <div
      className="relative rounded-3xl border-[6px] border-[#7a5a34] p-5 shadow-lift sm:p-7"
      style={{
        backgroundColor: "#c19a6b",
        backgroundImage:
          "radial-gradient(rgba(0,0,0,0.10) 1px, transparent 1.6px), radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1.6px)",
        backgroundSize: "9px 9px, 13px 13px",
        backgroundPosition: "0 0, 5px 7px",
      }}
    >
      {notes === null ? (
        <p className="py-10 text-center text-[#4a3a24]">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="py-12 text-center font-hand text-lg text-[#4a3a24]">
          Nothing pinned yet — add your first moment of gratitude above.
        </p>
      ) : (
        <div className="gap-4 [column-fill:_balance] sm:columns-2 lg:columns-3">
          {notes.map((note, i) => (
            <Note key={note.id} note={note} index={i} onRemove={onRemove} />
          ))}
        </div>
      )}
    </div>
  );
}

function Note({
  note,
  index,
  onRemove,
}: {
  note: Gratitude;
  index: number;
  onRemove: (id: number) => void;
}) {
  const paper = PAPER_COLORS[index % PAPER_COLORS.length];
  const pin = PIN_COLORS[index % PIN_COLORS.length];
  const rotation = ROTATIONS[index % ROTATIONS.length];

  return (
    <figure
      className="group relative mb-4 inline-block w-full break-inside-avoid rounded-sm p-4 pt-6 shadow-md transition-transform duration-200 hover:z-10 hover:!rotate-0"
      style={{ backgroundColor: paper, transform: `rotate(${rotation}deg)` }}
    >
      <span
        className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full shadow"
        style={{
          background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${pin} 60%)`,
        }}
        aria-hidden
      />
      <button
        onClick={() => onRemove(note.id)}
        aria-label="Remove note"
        className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-xs text-neutral-500 opacity-0 transition-opacity hover:bg-black/10 hover:text-neutral-800 group-hover:opacity-100"
      >
        ✕
      </button>
      <p className="whitespace-pre-wrap font-hand text-lg leading-snug text-neutral-800">
        {note.text}
      </p>
      <figcaption className="mt-3 font-hand text-xs text-neutral-500">
        {new Date(note.timestamp).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        })}
      </figcaption>
    </figure>
  );
}
