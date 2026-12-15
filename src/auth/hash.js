import { createHash } from 'node:crypto'

// В базе лежат не ключи, а их SHA-256.
// Утечёт файл — ключей в нём нет.
export function hashKey(key) {
  return createHash('sha256').update(key).digest('hex')
}
