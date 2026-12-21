import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { pepper } from './pepper.js'

// Асинхронный scrypt не останавливает сервер, пока считает
const scryptAsync = promisify(scrypt)

// Минимум по OWASP: 16 МиБ памяти на попытку (N, r) и 5 проходов (p).
// Больше 32 МиБ памяти (128 · N · r) Node даст только с опцией maxmem
const SCRYPT = { N: 2 ** 14, r: 8, p: 5 }
const KEYLEN = 32

const toB64 = (buf) => buf.toString('base64')
const fromB64 = (text) => Buffer.from(text, 'base64')

// В базу пишем строку scrypt$N$r$p$соль$хеш
export async function hashPassword(password) {
  const salt = randomBytes(16) // у каждого пароля своя соль
  const hash = await scryptAsync(password, salt, KEYLEN, SCRYPT)
  const { N, r, p } = SCRYPT
  return ['scrypt', N, r, p, toB64(salt), toB64(pepper(hash))].join('$')
}

// Тот же пароль + та же соль + те же параметры = тот же хеш
export async function verifyPassword(password, stored) {
  const [, N, r, p, salt, hash] = stored.split('$')
  const params = { N: Number(N), r: Number(r), p: Number(p) }
  const actual = await scryptAsync(password, fromB64(salt), KEYLEN, params)
  return timingSafeEqual(pepper(actual), fromB64(hash))
}

// Хеш-пустышка: для несуществующего email тоже считаем scrypt
export const DUMMY_HASH = await hashPassword('no-such-user')
