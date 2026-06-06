import * as SQLite from 'expo-sqlite';

let db: SQLite.WebSQLDatabase | null = null;

export function getDatabase(): SQLite.WebSQLDatabase {
  if (!db) {
    db = SQLite.openDatabase('voicenotes.db');
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(database: SQLite.WebSQLDatabase): void {
  database.transaction((tx) => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT,
        transcript TEXT,
        audio_path TEXT,
        duration_seconds INTEGER,
        created_at INTEGER,
        updated_at INTEGER,
        is_pinned INTEGER DEFAULT 0,
        reminder_at INTEGER
      )`,
      [],
      () => {},
      (_, error) => {
        console.error('Error creating notes table:', error);
        return false;
      }
    );

    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )`,
      [],
      () => {
        tx.executeSql(
          `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
          ['theme', 'system']
        );
        tx.executeSql(
          `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
          ['font_size', 'medium']
        );
        tx.executeSql(
          `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
          ['transcription_language', 'auto']
        );
        tx.executeSql(
          `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
          ['is_premium', 'false']
        );
        tx.executeSql(
          `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`,
          ['note_count', '0']
        );
      },
      (_, error) => {
        console.error('Error creating settings table:', error);
        return false;
      }
    );
  });
}

export function getAllNotes(): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `SELECT * FROM notes ORDER BY is_pinned DESC, created_at DESC`,
        [],
        (_, result) => {
          resolve(result.rows._array);
        },
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function getNoteById(id: string): Promise<any | null> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `SELECT * FROM notes WHERE id = ?`,
        [id],
        (_, result) => {
          if (result.rows.length > 0) {
            resolve(result.rows.item(0));
          } else {
            resolve(null);
          }
        },
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function insertNote(note: {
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
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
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
        ],
        () => resolve(),
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function updateNote(
  id: string,
  updates: {
    title?: string;
    transcript?: string;
    is_pinned?: number;
    reminder_at?: number | null;
    updated_at?: number;
  }
): Promise<void> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.transcript !== undefined) {
      fields.push('transcript = ?');
      values.push(updates.transcript);
    }
    if (updates.is_pinned !== undefined) {
      fields.push('is_pinned = ?');
      values.push(updates.is_pinned);
    }
    if (updates.reminder_at !== undefined) {
      fields.push('reminder_at = ?');
      values.push(updates.reminder_at);
    }
    if (updates.updated_at !== undefined) {
      fields.push('updated_at = ?');
      values.push(updates.updated_at);
    }

    if (fields.length === 0) {
      resolve();
      return;
    }

    values.push(id);

    database.transaction((tx) => {
      tx.executeSql(
        `UPDATE notes SET ${fields.join(', ')} WHERE id = ?`,
        values,
        () => resolve(),
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function deleteNote(id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `DELETE FROM notes WHERE id = ?`,
        [id],
        () => resolve(),
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function getSetting(key: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `SELECT value FROM settings WHERE key = ?`,
        [key],
        (_, result) => {
          if (result.rows.length > 0) {
            resolve(result.rows.item(0).value);
          } else {
            resolve(null);
          }
        },
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function setSetting(key: string, value: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
        [key, value],
        () => resolve(),
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function getNoteCount(): Promise<number> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `SELECT COUNT(*) as count FROM notes`,
        [],
        (_, result) => {
          resolve(result.rows.item(0).count);
        },
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}

export function searchNotes(query: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    database.transaction((tx) => {
      tx.executeSql(
        `SELECT * FROM notes WHERE transcript LIKE ? OR title LIKE ? ORDER BY is_pinned DESC, created_at DESC`,
        [`%${query}%`, `%${query}%`],
        (_, result) => {
          resolve(result.rows._array);
        },
        (_, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
}
