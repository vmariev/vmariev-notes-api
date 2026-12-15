// Ответ в JSON
export function send(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  })
  res.end(JSON.stringify(data))
}

// Отказ: 401 или 403 из проверки
export function deny(res, { status, error, headers }) {
  send(res, status, { error }, headers)
}
