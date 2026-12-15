# notes-api

Демо-проект серии «Авторизация в API на Node.js». Чистый Node 22+, без фреймворков и зависимостей: `npm install` не нужен.

Выпуск 1 — API-ключи и Basic Auth.

- [Что нужно](#что-нужно)
- [1. Установить Node.js и Git](#1-установить-nodejs-и-git): Windows, macOS, Linux
- [2. Скачать проект](#2-скачать-проект)
- [3. Настроить и запустить](#3-настроить-и-запустить)
- [4. Отправить запросы](#4-отправить-запросы)
- [Писать код вместе с выпуском](#писать-код-вместе-с-выпуском)
- [Если что-то не работает](#если-что-то-не-работает)
- [Что где лежит](#что-где-лежит)

## Что нужно

- **Node.js 22 или новее.** Сервер читает `.env` флагом `--env-file`, а он появился только в Node 20.6.
- **Git** — чтобы скачать код и переключаться между ветками выпусков. Без Git можно скачать ZIP, но тогда каждую ветку придётся качать отдельно.
- **Редактор.** В выпуске — VS Code с расширением [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client): с ним запросы из `requests.http` отправляются одним кликом. Без него запросы можно слать из терминала — команды ниже.

## 1. Установить Node.js и Git

Если Node и Git уже стоят, проверь версии и переходи к шагу 2:

```
node -v
git --version
```

`node -v` должен показать `v22.…` или больше.

### Windows

Проще всего через `winget` — он есть в Windows 10 и 11. Открой PowerShell и выполни:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
```

Или скачай установщики вручную: Node.js — на [nodejs.org](https://nodejs.org/), версия LTS; Git — на [git-scm.com](https://git-scm.com/download/win). В установщиках можно оставить все настройки по умолчанию.

**После установки закрой и заново открой терминал** (и VS Code, если работаешь в нём): иначе он не увидит `node` и `git`.

### macOS

Через [Homebrew](https://brew.sh/):

```bash
brew install node git
```

Без Homebrew: установщик Node.js (`.pkg`, версия LTS) — на [nodejs.org](https://nodejs.org/). Git ставится вместе с инструментами разработчика:

```bash
xcode-select --install
```

### Linux

Во многих дистрибутивах Node в стандартном репозитории старый: в Ubuntu 22.04, например, двенадцатая версия. Поэтому после установки обязательно проверь `node -v`.

**Ubuntu, Debian** — свежий Node из репозитория NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git
```

**Fedora:**

```bash
sudo dnf install nodejs git
```

**Arch:**

```bash
sudo pacman -S nodejs npm git
```

**Любой дистрибутив, а также macOS** — менеджер версий [fnm](https://github.com/Schniz/fnm), без `sudo`:

```bash
curl -fsSL https://fnm.vercel.app/install | bash
```

Потом открой новый терминал и поставь Node:

```bash
fnm install 22
```

## 2. Скачать проект

Команда одна на всех системах (в Windows — в PowerShell или Git Bash):

```
git clone --branch ep01-api-keys https://github.com/vmariev/vmariev-notes-api.git notes-api
cd notes-api
```

Ветка `ep01-api-keys` — готовый код выпуска 1. Без Git: открой [ветку `ep01-api-keys` на GitHub](https://github.com/vmariev/vmariev-notes-api/tree/ep01-api-keys), нажми **Code → Download ZIP** и распакуй архив.

## 3. Настроить и запустить

Все команды выполняются в папке `notes-api`.

**1) Логин и пароль админки.** Скопируй пример настроек в `.env`:

| Где | Команда |
|---|---|
| macOS, Linux, Git Bash | `cp .env.example .env` |
| Windows, PowerShell | `Copy-Item .env.example .env` |
| Windows, cmd | `copy .env.example .env` |

Открой `.env` и замени пароль на свой. В git файл `.env` не попадёт: он записан в `.gitignore`.

**2) Ключи.** Выдай два ключа: один только на чтение, другой с правом записи. Команды одинаковые на всех системах:

```
npm run key -- reader notes:read
npm run key -- writer notes:read notes:write
```

Каждая команда печатает ключ вида `nt_…`. **Сохрани его сразу**: второй раз скрипт его не покажет, ведь в `data/keys.json` лежит только SHA-256 ключа.

**3) Сервер:**

```
npm run dev
```

В терминале появится `Notes API: http://localhost:3000`. `npm run dev` перезапускает сервер при каждом сохранении файла, `npm start` запускает без перезапусков. Остановить сервер — `Ctrl+C`.

Ключи сервер читает из `data/keys.json` только при старте. Выдал или удалил ключ — перезапусти сервер: `Ctrl+C`, потом снова `npm run dev`.

## 4. Отправить запросы

| Запрос | Что нужно |
|---|---|
| `GET /health` | ничего |
| `GET /notes` | `X-API-Key` с правом `notes:read` |
| `POST /notes` | `X-API-Key` с правом `notes:write`, тело `{ "text": "…" }` |
| `GET /admin/stats` | Basic Auth: логин и пароль из `.env` |

Сервер должен работать в другом окне терминала.

### VS Code + REST Client — любая система

Открой `requests.http`, вставь ключи из шага 3 в `@readerKey` и `@writerKey` и нажимай **Send Request** над запросами по очереди. В заголовке каждого запроса написано, какой ответ должен прийти: 200, 401, 403 или 201. В последнем запросе замени пароль на свой из `.env`.

### macOS, Linux, Git Bash — curl

Подставь свои ключи и пароль:

```bash
READER=nt_ключ_reader
WRITER=nt_ключ_writer

curl -i http://localhost:3000/health                                  # 200
curl -i http://localhost:3000/notes                                   # 401: нет ключа
curl -i http://localhost:3000/notes -H "X-API-Key: $READER"           # 200: список заметок
curl -i -X POST http://localhost:3000/notes -H "X-API-Key: $READER" \
  -H "Content-Type: application/json" -d '{"text":"hello"}'          # 403: нет права notes:write
curl -i -X POST http://localhost:3000/notes -H "X-API-Key: $WRITER" \
  -H "Content-Type: application/json" -d '{"text":"hello"}'          # 201: заметка с author
curl -i http://localhost:3000/admin/stats                             # 401 + WWW-Authenticate
curl -i -u admin:твой_пароль http://localhost:3000/admin/stats        # 200: число заметок
```

`-u логин:пароль` — это Basic Auth: curl сам склеит логин с паролем и закодирует их в base64.

### Windows — PowerShell

В Windows PowerShell 5.1, который встроен в систему, `curl` — это другая команда. Поэтому здесь используется встроенный `Invoke-RestMethod`. Ответы 401 и 403 он показывает как ошибку с кодом: это и есть ответ сервера.

```powershell
$reader = 'nt_ключ_reader'
$writer = 'nt_ключ_writer'
$api = 'http://localhost:3000'

Invoke-RestMethod "$api/health"                                        # ok = True
Invoke-RestMethod "$api/notes"                                         # ошибка (401) Unauthorized: нет ключа
Invoke-RestMethod "$api/notes" -Headers @{ 'X-API-Key' = $reader }     # таблица заметок
Invoke-RestMethod "$api/notes" -Method Post -Headers @{ 'X-API-Key' = $reader } `
  -ContentType 'application/json' -Body '{"text":"hello"}'           # ошибка (403) Forbidden
Invoke-RestMethod "$api/notes" -Method Post -Headers @{ 'X-API-Key' = $writer } `
  -ContentType 'application/json' -Body '{"text":"hello"}'           # новая заметка, author = writer

# Basic Auth: «логин:пароль» в base64
$basic = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('admin:твой_пароль'))
Invoke-RestMethod "$api/admin/stats" -Headers @{ Authorization = "Basic $basic" }   # notes = число заметок
```

Чтобы увидеть ответ целиком, с заголовками и текстом ошибки, вызови curl с явным `.exe` — он есть в Windows 10 и 11:

```powershell
curl.exe -i http://localhost:3000/notes
```

## Писать код вместе с выпуском

В выпуске код пишется по шагам, начиная с ветки `ep01-start` — API заметок без защиты:

```
git switch ep01-start
npm run dev
```

Готовый результат — ветка `ep01-api-keys`. Посмотреть всё, что выпуск добавил к стартовой точке:

```
git diff ep01-start ep01-api-keys
```

## Если что-то не работает

| Что видишь | Что сделать |
|---|---|
| `node` или `git`: `is not recognized`, «не распознано как имя командлета», «не является внутренней или внешней командой», `command not found` | Закрой и заново открой терминал (и VS Code) после установки. Не помогло — переустанови и проверь, что установщик добавил программу в `PATH` |
| `node: bad option: --env-file=.env` | Node старше 20.6 — поставь 22 или новее (шаг 1) |
| `.env: not found` | Нет файла `.env` — шаг 3, пункт 1 |
| `TypeError [ERR_INVALID_ARG_TYPE] … Received undefined` при старте | В `.env` нет строки `ADMIN_USER=…` или `ADMIN_PASS=…` |
| Windows: `npm.ps1 cannot be loaded because running scripts is disabled on this system` («выполнение сценариев отключено в этой системе») | Разреши локальные скрипты для своего пользователя: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. Или вызывай `npm.cmd` вместо `npm` |
| `Error: listen EADDRINUSE: address already in use :::3000` | Порт 3000 занят — скорее всего, сервер уже запущен в другом окне: останови его `Ctrl+C`. Или поменяй порт в `src/config.js` (и в адресах в `requests.http`) |
| `401 Invalid API key` для только что выданного ключа | Сервер читает ключи при старте — перезапусти его |
| `401` на админке с верным паролем | Пароль сервер читает из `.env` при старте — после правки `.env` перезапусти его |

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
requests.http           запросы для REST Client
.env.example            пример настроек: скопируй в .env
```
