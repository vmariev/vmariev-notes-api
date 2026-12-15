# notes-api

Код серии «Авторизация в API на Node.js». Защищаем небольшой API заметок шаг за шагом: API-ключи, Basic Auth, пароли, сессии, JWT. Чистый Node 22+, без фреймворков и зависимостей: `npm install` не нужен.

Каждый выпуск — своя ветка с готовым кодом. В README ветки — установка и запуск на Windows, macOS и Linux.

## Выпуски

| # | Тема | Код |
|---|---|---|
| 1 | API-ключи и Basic Auth | [ep01-api-keys](https://github.com/vmariev/vmariev-notes-api/tree/ep01-api-keys) |
| 2 | Пароли | в планах |
| 3 | Сессии | в планах |
| 4 | JWT | в планах |

Какие выпуски делать дальше — решаешь ты: голосуй за темы и смотри, что сейчас в производстве → [vmariev.pro](https://vmariev.pro/)

## Как взять код выпуска

Готовый код выпуска 1:

```
git clone --branch ep01-api-keys https://github.com/vmariev/vmariev-notes-api.git notes-api
cd notes-api
```

Дальше — README в этой ветке: настройка `.env`, ключи, запуск, запросы.

Писать код вместе с роликом: стартовая точка выпуска 1 — ветка `ep01-start`, API заметок без защиты. Каждый следующий выпуск начинается с готового кода предыдущего.

```
git switch ep01-start
```
