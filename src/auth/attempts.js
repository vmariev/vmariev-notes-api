// Попытки входа: не больше 5 за 15 минут на пару «адрес + email»
const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000

// Хранится в памяти и сбрасывается при перезапуске сервера
const attempts = new Map() // ключ → { count, resetAt }

// Сколько секунд ждать; 0 — можно пробовать
export function retryAfter(key) {
  const entry = attempts.get(key)
  if (!entry) return 0

  const left = entry.resetAt - Date.now()
  if (left <= 0) {
    attempts.delete(key)
    return 0
  }

  return entry.count >= MAX_ATTEMPTS ? Math.ceil(left / 1000) : 0
}

export function countAttempt(key) {
  const entry = attempts.get(key)
  if (entry) entry.count++
  else attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS })
}

export function resetAttempts(key) {
  attempts.delete(key)
}
