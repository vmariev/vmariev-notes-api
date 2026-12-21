import { createHmac } from 'node:crypto'

// Перец — один секретный ключ на все пароли. Живёт в .env, а не в базе:
// утечёт одна база — без ключа подбирать пароли бесполезно
const KEY = Buffer.from(process.env.PASSWORD_PEPPER ?? '', 'base64')
if (KEY.length < 32) {
  throw new Error('В .env нет PASSWORD_PEPPER из 32 байт: см. README')
}

// Второй слой поверх scrypt: хеш ещё раз через HMAC с этим ключом
export function pepper(hash) {
  return createHmac('sha256', KEY).update(hash).digest()
}
