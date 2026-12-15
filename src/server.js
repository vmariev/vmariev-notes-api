import { createServer } from 'node:http'
import { PORT } from './config.js'
import { routes } from './routes.js'
import { send, deny } from './send.js'

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  const path = routes[pathname]
  if (!path) return send(res, 404, { error: 'Not found' })

  const route = path[req.method]
  if (!route) {
    const headers = { Allow: Object.keys(path).join(', ') }
    return send(res, 405, { error: 'Method not allowed' }, headers)
  }

  // Проверка доступа — одна на все маршруты
  const auth = route.auth ? route.auth(req) : {}
  if (auth.error) return deny(res, auth)

  return route.handler(req, res, auth)
})

server.listen(PORT, () => {
  console.log(`Notes API: http://localhost:${PORT}`)
})
