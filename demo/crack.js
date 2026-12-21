// Подбор паролей по словарю из утёкшей базы:
// node demo/crack.js sha256   или   node demo/crack.js scrypt
import { readFileSync } from 'node:fs'
import { createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const mode = process.argv[2] === 'scrypt' ? 'scrypt' : 'sha256'
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const words = read('top-passwords.txt').split('\n').filter(Boolean)
const leak = JSON.parse(read(`leak-${mode}.json`))
const sha256 = (text) => createHash('sha256').update(text).digest('hex')

// Хеши в leak-scrypt.json — scrypt с солью, но без перца: так база
// выглядит до перца. С перцем взломщику нужен ещё и ключ из .env
const scryptAsync = promisify(scrypt)
async function verifyPassword(password, stored) {
  const [, N, r, p, salt, hash] = stored.split('$')
  const params = { N: Number(N), r: Number(r), p: Number(p) }
  const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), 32, params)
  return timingSafeEqual(actual, Buffer.from(hash, 'base64'))
}

let tries = 0
const start = performance.now()

if (mode === 'sha256') {
  // Соли нет: хеш слова считаем один раз и сверяем сразу со всеми
  for (const word of words) {
    const hash = sha256(word)
    tries++
    for (const user of leak) {
      if (user.hash === hash) console.log(user.email.padEnd(18), word)
    }
  }
} else {
  // У каждого своя соль: каждое слово — отдельный scrypt для каждого
  search: for (const user of leak) {
    for (const word of words) {
      if (performance.now() - start > 1000) break search // ждём 1 секунду
      tries++
      if (await verifyPassword(word, user.hash)) {
        console.log(user.email.padEnd(18), word)
        break
      }
    }
  }
}

const ms = (performance.now() - start).toFixed(2)
console.log(`Попыток: ${tries}, время: ${ms} мс`)
