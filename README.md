# notes-api

Демо-проект серии «Авторизация в API на Node.js». Чистый Node 22+, без фреймворков и зависимостей.

Выпуск 1 — API-ключи и Basic Auth.

## Запуск

```bash
cp .env.example .env      # логин и пароль админки
npm run key -- reader notes:read
npm run key -- writer notes:read notes:write
npm run dev
```

Запросы — в `requests.http` (расширение VS Code «REST Client»). Вставь ключи из вывода `npm run key` в `@readerKey` и `@writerKey`.

| Запрос | Что нужно |
|---|---|
| `GET /health` | ничего |
| `GET /notes` | `X-API-Key` с правом `notes:read` |
| `POST /notes` | `X-API-Key` с правом `notes:write`, тело `{ "text": "…" }` |
| `GET /admin/stats` | Basic Auth: логин и пароль из `.env` |

## Что где лежит

```
src/
  server.js        сервер: путь → метод → проверка доступа → обработчик
  routes.js        таблица маршрутов: кто может вызвать и что сделать
  config.js        порт
  handlers/        обработчики: health, notes, admin
  auth/            проверки: API-ключ (apiKey.js), Basic Auth (basic.js), хеш ключа (hash.js)
  send.js          ответ в JSON и отказ 401/403
scripts/create-key.js   выдать ключ: npm run key
data/keys.json          хеши ключей, имена и права
```

Сервер читает `data/keys.json` при старте: после `npm run key` или удаления ключа перезапусти его.
