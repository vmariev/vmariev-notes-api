import { readFileSync } from 'node:fs'
import { hashKey } from './hash.js'

// Ключи читаем один раз при старте. В настоящем проекте они лежат в базе
const file = new URL('../../data/keys.json', import.meta.url)
const keys = JSON.parse(readFileSync(file, 'utf8'))
const byHash = new Map(keys.map((k) => [k.hash, k]))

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

  const client = byHash.get(hashKey(key))
  if (!client) {
    return { status: 401, error: 'Invalid API key', headers: ASK_FOR_KEY }
  }

  if (!client.scopes.includes(scope)) {
    return { status: 403, error: `Missing scope: ${scope}` }
  }

  return { client }
}
