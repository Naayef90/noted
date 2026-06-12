import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('voicenotes.db');
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(database: SQLite.SQLiteDatabase): void {
  database.execSync(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT,
      transcript TEXT,
      audio_path TEXT,
      duration_seconds INTEGER,
      created_at INTEGER,
      updated_at INTEGER,
      is_pinned INTEGER DEFAULT 0,
      reminder_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    INSERT OR IGNORE INTO settings (key, value) VALUES ('theme', 'system');
    INSERT OR IGNORE INTO settings (key, value) VALUES ('font_size', 'medium');
    INSERT OR IGNORE INTO settings (key, value) VALUES ('transcription_language', 'auto');
    INSERT OR IGNORE INTO settings (key, value) VALUES ('is_premium', 'false');
    INSERT OR IGNORE INTO settings (key, value) VALUES ('note_count', '0');
  `);
}

export async function getAllNotes(): Promise<any[]> {
  const database = getDatabase();
  return database.getAllAsync(
    `SELECT * FROM notes ORDER BY is_pinned DESC, created_at DESC`
  );
}

export async function getNoteById(id: string): Promise<any | null> {
  const database = getDatabase();
  return database.getFirstAsync(`SELECT * FROM notes WHERE id = ?`, [id]);
}

export async function insertNote(note: {
  id: string;
  title: string;
  transcript: string;
  audio_path: string;
  duration_seconds: number;
  created_at: number;
  updated_at: number;
  is_pinned: number;
  reminder_at: number | null;
}): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT INTO notes (id, title, transcript, audio_path, duration_seconds, created_at, updated_at, is_pinned, reminder_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      note.id,
      note.title,
      note.transcript,
      note.audio_path,
      note.duration_seconds,
      note.created_at,
      note.updated_at,
      note.is_pinned,
      note.reminder_at,
    ]
  );
}

export async function updateNote(
  id: string,
  updates: {
    title?: string;
    transcript?: string;
    is_pinned?: number;
    reminder_at?: number | null;
    updated_at?: number;
  }
): Promise<void> {
  const database = getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.title !== undefined) { fields.push('title = ?'); values.push(updates.title); }
  if (updates.transcript !== undefined) { fields.push('transcript = ?'); values.push(updates.transcript); }
  if (updates.is_pinned !== undefined) { fields.push('is_pinned = ?'); values.push(updates.is_pinned); }
  if (updates.reminder_at !== undefined) { fields.push('reminder_at = ?'); values.push(updates.reminder_at); }
  if (updates.updated_at !== undefined) { fields.push('updated_at = ?'); values.push(updates.updated_at); }

  if (fields.length === 0) return;

  values.push(id);
  await database.runAsync(
    `UPDATE notes SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
}

export async function deleteNote(id: string): Promise<void> {
  const database = getDatabase();
  await database.runAsync(`DELETE FROM notes WHERE id = ?`, [id]);
}

export async function getSetting(key: string): Promise<string | null> {
  const database = getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    `SELECT value FROM settings WHERE key = ?`,
    [key]
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
    [key, value]
  );
}

export async function getNoteCount(): Promise<number> {
  const database = getDatabase();
  const row = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM notes`
  );
  return row?.count ?? 0;
}

export async function deleteAllNotes(): Promise<void> {
  const database = getDatabase();
  await database.runAsync(`DELETE FROM notes`);
}

export async function searchNotes(query: string): Promise<any[]> {
  const database = getDatabase();
  return database.getAllAsync(
    `SELECT * FROM notes WHERE transcript LIKE ? OR title LIKE ? ORDER BY is_pinned DESC, created_at DESC`,
    [`%${query}%`, `%${query}%`]
  );
}
