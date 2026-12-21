// npm run key -- billing notes:read notes:write
import { randomBytes } from 'node:crypto'
import { db } from '../src/db.js'
import { hashKey } from '../src/auth/hash.js'

const [name, ...scopes] = process.argv.slice(2)
if (!name || scopes.length === 0) {
  console.error('Использование: npm run key -- <имя> <право> [право…]')
  process.exit(1)
}

// 32 случайных байта: подобрать такой ключ перебором невозможно
const key = 'nt_' + randomBytes(32).toString('base64url')

const insert = db.prepare(`
  INSERT INTO api_keys (name, scopes, hash, created_at)
  VALUES (?, ?, ?, ?)
`)
insert.run(name, scopes.join(' '), hashKey(key), new Date().toISOString())

console.log(`Ключ для «${name}». Сохрани — второй раз не покажу:`)
console.log(key)
