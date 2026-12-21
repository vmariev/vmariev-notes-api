import { json } from 'node:stream/consumers'
import { db } from '../db.js'
import { send } from '../send.js'
import {
  hashPassword,
  verifyPassword,
  DUMMY_HASH,
} from '../auth/password.js'
import {
  retryAfter,
  countAttempt,
  resetAttempts,
} from '../auth/attempts.js'

// Занятый email: ON CONFLICT ничего не вставит, changes будет 0
const insertUser = db.prepare(`
  INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)
  ON CONFLICT (email) DO NOTHING
`)
const findUser = db.prepare('SELECT * FROM users WHERE email = ?')

// Берём только строки: объект вместо email не должен уронить сервер
const text = (value) => (typeof value === 'string' ? value : '')

// email и пароль из тела запроса
async function readCredentials(req) {
  const body = await json(req).catch(() => null)
  const email = text(body?.email).trim().toLowerCase()
  const password = text(body?.password)
  return { email, password }
}

export async function register(req, res) {
  const { email, password } = await readCredentials(req)
  if (!email.includes('@')) {
    return send(res, 400, { error: 'Invalid email' })
  }
  // NIST: от 15 символов, если пароль — единственная проверка
  if (password.length < 15 || password.length > 128) {
    return send(res, 400, { error: 'Password must be 15-128 characters' })
  }

  const hash = await hashPassword(password)
  const now = new Date().toISOString()
  const { changes } = insertUser.run(email, hash, now)
  if (changes === 0) {
    return send(res, 409, { error: 'Email already registered' })
  }

  send(res, 201, { email })
}

export async function login(req, res) {
  const { email, password } = await readCredentials(req)

  const key = `${req.socket.remoteAddress} ${email}`
  const wait = retryAfter(key)
  if (wait) {
    const headers = { 'Retry-After': String(wait) }
    return send(res, 429, { error: 'Too many attempts' }, headers)
  }
  // Считаем до проверки: параллельные запросы не проскочат
  countAttempt(key)

  const user = findUser.get(email)
  const stored = user ? user.password_hash : DUMMY_HASH
  const ok = await verifyPassword(password, stored)
  if (!user || !ok) {
    // Вход формой: схемы для WWW-Authenticate нет, заголовок не шлём
    return send(res, 401, { error: 'Invalid email or password' })
  }

  resetAttempts(key)
  send(res, 200, { id: user.id, email: user.email })
}
