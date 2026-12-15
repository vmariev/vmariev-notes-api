import { checkApiKey } from './auth/apiKey.js'
import { checkBasic } from './auth/basic.js'
import { health } from './handlers/health.js'
import { listNotes, createNote } from './handlers/notes.js'
import { stats } from './handlers/admin.js'

// Ключ с нужным правом
const apiKey = (scope) => (req) => checkApiKey(req, scope)

// Маршруты: путь → метод → кто может вызвать (auth) и что сделать (handler)
export const routes = {
  '/health': {
    GET: { handler: health }, // открытый: проверка, что сервер жив
  },
  '/notes': {
    GET: { auth: apiKey('notes:read'), handler: listNotes },
    POST: { auth: apiKey('notes:write'), handler: createNote },
  },
  '/admin/stats': {
    GET: { auth: checkBasic, handler: stats }, // админка: логин и пароль
  },
}
