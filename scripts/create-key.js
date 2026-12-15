// npm run key -- billing notes:read notes:write
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { hashKey } from '../src/auth/hash.js'

const [name, ...scopes] = process.argv.slice(2)
if (!name || scopes.length === 0) {
  console.error('Использование: npm run key -- <имя> <право> [право…]')
  process.exit(1)
}

// 32 случайных байта: подобрать такой ключ перебором невозможно
const key = 'nt_' + randomBytes(32).toString('base64url')

const file = new URL('../data/keys.json', import.meta.url)
const keys = JSON.parse(readFileSync(file, 'utf8'))
keys.push({
  name,
  scopes,
  hash: hashKey(key),
  createdAt: new Date().toISOString(),
})
writeFileSync(file, JSON.stringify(keys, null, 2) + '\n')

console.log(`Ключ для «${name}». Сохрани — второй раз не покажу:`)
console.log(key)
