import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import type { Entry, EmotionExtraction, Gratitude } from "./types";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

declare global {
  // eslint-disable-next-line no-var
  var __moodscapeDb: Database.Database | undefined;
}

function getDb(): Database.Database {
  if (!global.__moodscapeDb) {
    const db = new Database(path.join(dataDir, "moodscape.db"));
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        primaryEmotion TEXT NOT NULL,
        secondaryEmotion TEXT NOT NULL,
        energy TEXT NOT NULL,
        tone TEXT NOT NULL,
        themes TEXT NOT NULL,
        colorPalette TEXT NOT NULL,
        reflectionPrompt TEXT NOT NULL
      )
    `);
    db.exec(`
      CREATE TABLE IF NOT EXISTS gratitudes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        timestamp TEXT NOT NULL
      )
    `);
    global.__moodscapeDb = db;
  }
  return global.__moodscapeDb;
}

interface EntryRow {
  id: number;
  text: string;
  timestamp: string;
  primaryEmotion: string;
  secondaryEmotion: string;
  energy: string;
  tone: string;
  themes: string;
  colorPalette: string;
  reflectionPrompt: string;
}

function rowToEntry(row: EntryRow): Entry {
  return {
    id: row.id,
    text: row.text,
    timestamp: row.timestamp,
    primaryEmotion: row.primaryEmotion,
    secondaryEmotion: row.secondaryEmotion,
    energy: row.energy as Entry["energy"],
    tone: row.tone,
    themes: JSON.parse(row.themes),
    colorPalette: JSON.parse(row.colorPalette),
    reflectionPrompt: row.reflectionPrompt,
  };
}

export function insertEntry(
  text: string,
  extraction: EmotionExtraction,
  colorPalette: string[]
): Entry {
  const db = getDb();
  const timestamp = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO entries (text, timestamp, primaryEmotion, secondaryEmotion, energy, tone, themes, colorPalette, reflectionPrompt)
    VALUES (@text, @timestamp, @primaryEmotion, @secondaryEmotion, @energy, @tone, @themes, @colorPalette, @reflectionPrompt)
  `);
  const info = stmt.run({
    text,
    timestamp,
    primaryEmotion: extraction.primaryEmotion,
    secondaryEmotion: extraction.secondaryEmotion,
    energy: extraction.energy,
    tone: extraction.tone,
    themes: JSON.stringify(extraction.themes),
    colorPalette: JSON.stringify(colorPalette),
    reflectionPrompt: extraction.reflectionPrompt,
  });
  return getEntryById(info.lastInsertRowid as number)!;
}

export function getEntryById(id: number): Entry | undefined {
  const db = getDb();
  const row = db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as
    | EntryRow
    | undefined;
  return row ? rowToEntry(row) : undefined;
}

export function getAllEntries(): Entry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM entries ORDER BY timestamp DESC")
    .all() as EntryRow[];
  return rows.map(rowToEntry);
}

export function getRecentEntries(limit: number): Entry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM entries ORDER BY timestamp DESC LIMIT ?")
    .all(limit) as EntryRow[];
  return rows.map(rowToEntry);
}

export function getEntriesSince(sinceIso: string): Entry[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM entries WHERE timestamp >= ? ORDER BY timestamp ASC"
    )
    .all(sinceIso) as EntryRow[];
  return rows.map(rowToEntry);
}

export function countEntries(): number {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as count FROM entries").get() as {
    count: number;
  };
  return row.count;
}

// --- Gratitude board ---

export function insertGratitude(text: string): Gratitude {
  const db = getDb();
  const timestamp = new Date().toISOString();
  const info = db
    .prepare("INSERT INTO gratitudes (text, timestamp) VALUES (?, ?)")
    .run(text, timestamp);
  return { id: info.lastInsertRowid as number, text, timestamp };
}

export function getAllGratitudes(): Gratitude[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM gratitudes ORDER BY timestamp DESC")
    .all() as Gratitude[];
}

export function deleteGratitude(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM gratitudes WHERE id = ?").run(id);
}
