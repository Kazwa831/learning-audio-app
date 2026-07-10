import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "../../data");
mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, "app.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS materials (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER,
    title        TEXT NOT NULL,
    content_text TEXT NOT NULL,
    source_type  TEXT NOT NULL DEFAULT 'text',
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);
