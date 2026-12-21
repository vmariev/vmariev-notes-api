import { DatabaseSync } from 'node:sqlite'

// Вся база — один файл. SQLite встроен в Node: npm install не нужен
const file = new URL('../data/notes.db', import.meta.url)
export const db = new DatabaseSync(file)

// Таблицы создаются при первом запуске
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS api_keys (
    name TEXT NOT NULL,
    scopes TEXT NOT NULL,
    hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );
`)
