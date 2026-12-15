import { send } from '../send.js'

// Проверка, что сервер жив
export function health(req, res) {
  send(res, 200, { ok: true })
}
