import { db } from '../db.js'
import { hashKey } from './hash.js'

// Ищем ключ в базе при каждом запросе:
// удалили запись — ключ перестал работать, перезапуск не нужен
const findKey = db.prepare(
  'SELECT name, scopes FROM api_keys WHERE hash = ?',
)

// По стандарту ответ 401 приходит с WWW-Authenticate.
// Окно входа браузер покажет только для Basic, эту схему он пропустит
const ASK_FOR_KEY = { 'WWW-Authenticate': 'ApiKey' }

// Кто это (401) и можно ли ему (403)?
// Вернёт { client } или { status, error }
export function checkApiKey(req, scope) {
  const key = req.headers['x-api-key']
  if (!key) {
    return { status: 401, error: 'API key required', headers: ASK_FOR_KEY }
  }

  const client = findKey.get(hashKey(key))
  if (!client) {
    return { status: 401, error: 'Invalid API key', headers: ASK_FOR_KEY }
  }

  // Права хранятся строкой через пробел: "notes:read notes:write"
  if (!client.scopes.split(' ').includes(scope)) {
    return { status: 403, error: `Missing scope: ${scope}` }
  }

  return { client }
}
