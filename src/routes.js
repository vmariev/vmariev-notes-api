import { health } from './handlers/health.js'
import { listNotes, createNote } from './handlers/notes.js'

// Маршруты: путь → метод → что сделать (handler)
export const routes = {
  '/health': {
    GET: { handler: health }, // проверка, что сервер жив
  },
  '/notes': {
    GET: { handler: listNotes },
    POST: { handler: createNote },
  },
}
