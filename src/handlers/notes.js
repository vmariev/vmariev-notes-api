import { json } from 'node:stream/consumers'
import { send } from '../send.js'

export const notes = [{ id: 1, text: 'Купить молоко', author: 'demo' }]

export function listNotes(req, res) {
  send(res, 200, notes)
}

export async function createNote(req, res) {
  const body = await json(req).catch(() => null)
  if (typeof body?.text !== 'string') {
    return send(res, 400, { error: 'Field "text" is required' })
  }

  const note = { id: notes.length + 1, text: body.text }
  notes.push(note)
  send(res, 201, note)
}
