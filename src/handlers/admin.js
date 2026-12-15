import { send } from '../send.js'
import { notes } from './notes.js'

export function stats(req, res) {
  send(res, 200, { notes: notes.length })
}
