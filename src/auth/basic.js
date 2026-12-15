import { createHash, timingSafeEqual } from 'node:crypto'

// Хеш выравнивает длину: timingSafeEqual сравнивает только буферы одной длины
const sha256 = (text) => createHash('sha256').update(text).digest()

const USER = sha256(process.env.ADMIN_USER)
const PASS = sha256(process.env.ADMIN_PASS)

// Браузер, открывший адрес, покажет окно входа.
// Другие клиенты (curl, приложения) просто получат 401
const LOGIN_REQUIRED = {
  status: 401,
  error: 'Login required',
  headers: { 'WWW-Authenticate': 'Basic realm="notes-admin", charset="UTF-8"' },
}

// Вернёт { user } или LOGIN_REQUIRED
export function checkBasic(req) {
  const [scheme, encoded] = (req.headers.authorization ?? '').split(' ')
  if (scheme?.toLowerCase() !== 'basic' || !encoded) {
    return LOGIN_REQUIRED
  }

  // base64 — не шифрование: внутри просто «логин:пароль»
  const decoded = Buffer.from(encoded, 'base64').toString('utf8')
  const colon = decoded.indexOf(':')
  if (colon === -1) {
    return LOGIN_REQUIRED
  }

  const user = decoded.slice(0, colon)
  const pass = decoded.slice(colon + 1)

  // Сравниваем оба поля всегда и за одинаковое время
  const userOk = timingSafeEqual(sha256(user), USER)
  const passOk = timingSafeEqual(sha256(pass), PASS)
  if (!userOk || !passOk) {
    return LOGIN_REQUIRED
  }

  return { user }
}
