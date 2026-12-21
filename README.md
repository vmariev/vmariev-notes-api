# notes-api

Демо-проект серии «Авторизация в API на Node.js». Чистый Node 22.15+, без фреймворков и зависимостей: `npm install` не нужен.

Выпуск 2 — пароли: регистрация и вход. Что добавилось к [выпуску 1](https://github.com/vmariev/vmariev-notes-api/tree/ep01-api-keys):

- `POST /register` и `POST /login` — пользователи с email и паролем;
- пароль хранится как scrypt с солью и перцем: в базе строка `scrypt$N$r$p$соль$хеш`, перец — в `.env`;
- пользователи и API-ключи — в базе SQLite, встроенной в Node (`node:sqlite`), один файл `data/notes.db`;
- неверный пароль и несуществующий email получают один и тот же ответ 401 за одно и то же время;
- не больше 5 попыток входа за 15 минут, дальше — 429;
- ключ можно отозвать командой, перезапуск сервера не нужен.

- [Что нужно](#что-нужно)
- [1. Установить Node.js и Git](#1-установить-nodejs-и-git): Windows, macOS, Linux
- [2. Скачать проект](#2-скачать-проект)
- [3. Настроить и запустить](#3-настроить-и-запустить)
- [4. Отправить запросы](#4-отправить-запросы)
- [Демо из выпуска](#демо-из-выпуска)
- [Писать код вместе с выпуском](#писать-код-вместе-с-выпуском)
- [Если что-то не работает](#если-что-то-не-работает)
- [Что где лежит](#что-где-лежит)

## Что нужно

- **Node.js 22.15 или новее.** С этой версии встроенная база `node:sqlite` открывает файл по пути-`URL`. Сервер читает `.env` флагом `--env-file`, а он появился только в Node 20.6.
- **Git** — чтобы скачать код и переключаться между ветками выпусков. Без Git можно скачать ZIP, но тогда каждую ветку придётся качать отдельно.
- **Редактор.** В выпуске — VS Code с расширением [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client): с ним запросы из `requests.http` отправляются одним кликом. Без него запросы можно слать из терминала — команды ниже.

## 1. Установить Node.js и Git

Если Node и Git уже стоят, проверь версии и переходи к шагу 2:

```
node -v
git --version
```

`node -v` должен показать `v22.15.…` или больше.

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
git clone --branch ep02-passwords https://github.com/vmariev/vmariev-notes-api.git notes-api
cd notes-api
```

Ветка `ep02-passwords` — готовый код выпуска 2. Без Git: открой [ветку `ep02-passwords` на GitHub](https://github.com/vmariev/vmariev-notes-api/tree/ep02-passwords), нажми **Code → Download ZIP** и распакуй архив.

**Уже скачал выпуск 1?** Тогда в его папке:

```
git restore data/keys.json
git fetch
git switch ep02-passwords
```

Первая команда возвращает `data/keys.json` к исходному виду. Если ты выдавал ключи в выпуске 1, файл изменён, и без этой команды `git switch` откажется переключать ветку. Сами ключи не пригодятся: в выпуске 2 они живут в базе, выдай их заново (шаг 3, пункт 2). Старый `.env` останется, но в нём нет перца — добавь его (шаг 3, пункт 1).

## 3. Настроить и запустить

Все команды выполняются в папке `notes-api`.

**1) Логин и пароль админки, перец для паролей.** Скопируй пример настроек в `.env`:

| Где | Команда |
|---|---|
| macOS, Linux, Git Bash | `cp .env.example .env` |
| Windows, PowerShell | `Copy-Item .env.example .env` |
| Windows, cmd | `copy .env.example .env` |

Открой `.env` и замени пароль админки на свой. В git файл `.env` не попадёт: он записан в `.gitignore`.

Перец — секретный ключ, который сервер подмешивает к хешам паролей. В базе его нет: если утечёт одна база, подбирать пароли бесполезно. Создай свой командой (она одинаковая на всех системах) и вставь результат после `PASSWORD_PEPPER=`:

```
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Получится строка из 44 символов, она кончается на `=`. Без перца сервер не запустится. Перец не теряй и не меняй: с другим ключом не войдёт ни один пользователь.

**2) Ключи.** Выдай два ключа: один только на чтение, другой с правом записи. Команды одинаковые на всех системах:

```
npm run key -- reader notes:read
npm run key -- writer notes:read notes:write
```

Каждая команда печатает ключ вида `nt_…`. **Сохрани его сразу**: второй раз скрипт его не покажет, ведь в базе лежит только SHA-256 ключа. Файл базы `data/notes.db` появится сам при первой команде; в git он не попадёт.

Отозвать ключ — по имени:

```
npm run revoke -- writer
```

Сервер ищет ключ в базе на каждом запросе: выданный ключ работает сразу, отозванный перестаёт работать сразу, перезапускать сервер не нужно.

**3) Сервер:**

```
npm run dev
```

В терминале появится `Notes API: http://localhost:3000`. `npm run dev` перезапускает сервер при каждом сохранении файла, `npm start` запускает без перезапусков. Остановить сервер — `Ctrl+C`.

На Node 22 при старте будет предупреждение `ExperimentalWarning: SQLite is an experimental feature and might change at any time` — это нормально, всё работает.

## 4. Отправить запросы

| Запрос | Что нужно |
|---|---|
| `GET /health` | ничего |
| `POST /register` | тело `{ "email": "…", "password": "…" }`, пароль от 15 до 128 символов |
| `POST /login` | тело `{ "email": "…", "password": "…" }` |
| `GET /notes` | `X-API-Key` с правом `notes:read` |
| `POST /notes` | `X-API-Key` с правом `notes:write`, тело `{ "text": "…" }` |
| `GET /admin/stats` | Basic Auth: логин и пароль из `.env` |

Ответы регистрации: 201 — пользователь создан, 400 — нет `@` в email или пароль не той длины, 409 — email уже занят (без учёта регистра и пробелов по краям). Ответы входа: 200 — вошёл, 401 — неверный email или пароль (один ответ на оба случая), 429 — пять неудачных попыток за 15 минут; сколько ждать, сервер пишет в заголовке `Retry-After`.

Сервер должен работать в другом окне терминала.

### VS Code + REST Client — любая система

Открой `requests.http`, вставь ключи из шага 3 в `@readerKey` и `@writerKey` и нажимай **Send Request** над запросами по очереди. В заголовке каждого запроса написано, какой ответ должен прийти. В запросе к админке замени пароль на свой из `.env`.

Регистрацию и вход проверяй сверху вниз: короткий пароль → 400, регистрация → 201, вход → 200, неверный пароль → 401. Отправь неверный пароль шесть раз подряд — шестой ответ будет 429.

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

Регистрация и вход:

```bash
API=http://localhost:3000
JSON="Content-Type: application/json"

curl -i -X POST $API/register -H "$JSON" \
  -d '{"email":"boris@example.com","password":"qwerty123"}'                          # 400: короче 15 символов
curl -i -X POST $API/register -H "$JSON" \
  -d '{"email":"boris@example.com","password":"lamp-quietly-chews-green-elephant"}'  # 201
curl -i -X POST $API/register -H "$JSON" \
  -d '{"email":"Boris@Example.com","password":"lamp-quietly-chews-green-elephant"}'  # 409: email занят
curl -i -X POST $API/login -H "$JSON" \
  -d '{"email":"boris@example.com","password":"lamp-quietly-chews-green-elephant"}'  # 200
curl -i -X POST $API/login -H "$JSON" \
  -d '{"email":"boris@example.com","password":"qwerty123"}'                          # 401
curl -i -X POST $API/login -H "$JSON" \
  -d '{"email":"ghost@example.com","password":"qwerty123"}'                          # тот же 401
```

### Windows — PowerShell

В Windows PowerShell 5.1, который встроен в систему, `curl` — это другая команда. Поэтому здесь используется встроенный `Invoke-RestMethod`. Ответы 400, 401, 403 и 409 он показывает как ошибку с кодом: это и есть ответ сервера.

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

Регистрация и вход:

```powershell
$api = 'http://localhost:3000'
$good = '{"email":"boris@example.com","password":"lamp-quietly-chews-green-elephant"}'
$bad = '{"email":"boris@example.com","password":"qwerty123"}'

Invoke-RestMethod "$api/register" -Method Post -ContentType 'application/json' -Body $bad    # ошибка (400) Bad Request
Invoke-RestMethod "$api/register" -Method Post -ContentType 'application/json' -Body $good   # email = boris@example.com
Invoke-RestMethod "$api/register" -Method Post -ContentType 'application/json' -Body $good   # ошибка (409) Conflict
Invoke-RestMethod "$api/login" -Method Post -ContentType 'application/json' -Body $good      # id и email
Invoke-RestMethod "$api/login" -Method Post -ContentType 'application/json' -Body $bad       # ошибка (401) Unauthorized
```

Чтобы увидеть ответ целиком, с заголовками и текстом ошибки, вызови curl с явным `.exe` — он есть в Windows 10 и 11:

```powershell
curl.exe -i http://localhost:3000/notes
```

## Демо из выпуска

Сервер для них не нужен, `.env` тоже.

```
node demo/crack.js sha256
```

Подбор паролей по словарю из 98 частых паролей. Утекла база, где пароли хранятся как SHA-256: соли нет, поэтому каждое слово хешируется один раз и сверяется сразу со всеми. Пять паролей из шести находятся за миллисекунды.

```
node demo/crack.js scrypt
```

Та же утечка, но пароли в scrypt с солью. Скрипт пробует ровно секунду и успевает несколько попыток: каждое слово для каждого пользователя считается заново.

```
node demo/race.js
```

Две регистрации одновременно, пользователи — в JSON-файле: в файле остаётся один пользователь из двух, а иногда ломается и сам файл. Поэтому в выпуске пользователи живут в базе.

## Писать код вместе с выпуском

Выпуск 2 начинается с готового кода выпуска 1 — ветки `ep01-api-keys`:

```
git switch ep01-api-keys
npm run dev
```

Готовый результат — ветка `ep02-passwords`. Посмотреть всё, что выпуск добавил к выпуску 1:

```
git diff ep01-api-keys ep02-passwords
```

## Если что-то не работает

| Что видишь | Что сделать |
|---|---|
| `node` или `git`: `is not recognized`, «не распознано как имя командлета», «не является внутренней или внешней командой», `command not found` | Закрой и заново открой терминал (и VS Code) после установки. Не помогло — переустанови и проверь, что установщик добавил программу в `PATH` |
| `node: bad option: --env-file=.env` | Node старше 20.6 — поставь 22.15 или новее (шаг 1) |
| Ошибка про `node:sqlite` при старте или при `npm run key` | Node старше 22.15 — обнови его (шаг 1) |
| `ExperimentalWarning: SQLite is an experimental feature` | Это не ошибка: на Node 22 SQLite ещё помечена экспериментальной. Сервер работает |
| `.env: not found` | Нет файла `.env` — шаг 3, пункт 1 |
| `Error: В .env нет PASSWORD_PEPPER из 32 байт` при старте | Перец не задан или короче 32 байт — создай его (шаг 3, пункт 1) и перезапусти сервер |
| `TypeError [ERR_INVALID_ARG_TYPE] … Received undefined` при старте | В `.env` нет строки `ADMIN_USER=…` или `ADMIN_PASS=…` |
| Windows: `npm.ps1 cannot be loaded because running scripts is disabled on this system` («выполнение сценариев отключено в этой системе») | Разреши локальные скрипты для своего пользователя: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. Или вызывай `npm.cmd` вместо `npm` |
| `Error: listen EADDRINUSE: address already in use :::3000` | Порт 3000 занят — скорее всего, сервер уже запущен в другом окне: останови его `Ctrl+C`. Или поменяй порт в `src/config.js` (и в адресах в `requests.http`) |
| `Your local changes to the following files would be overwritten by checkout: data/keys.json` при `git switch` | Это ключи выпуска 1, в выпуске 2 они не нужны: `git restore data/keys.json`, потом снова `git switch` |
| `401 Invalid API key` для ключа из выпуска 1 | Ключи теперь в базе, а не в `data/keys.json` — выдай их заново: `npm run key` |
| `409 Email already registered` | Этот email уже зарегистрирован — войди с ним или возьми другой |
| `429 Too many attempts` при входе | Пять неудачных попыток за 15 минут. Подожди столько секунд, сколько в заголовке `Retry-After`, или перезапусти сервер: счётчик попыток живёт в памяти |
| `401` при входе с верным паролем после смены перца | С другим перцем старые пароли не проверить. Верни прежний перец в `.env` или удали `data/notes.db` и зарегистрируйся заново (ключи тоже придётся выдать заново) |
| `401` на админке с верным паролем | Пароль сервер читает из `.env` при старте — после правки `.env` перезапусти его |
| Заметки пропали после перезапуска | Так и задумано: заметки живут в памяти, после перезапуска остаётся одна — «Купить молоко». Пользователи и ключи хранятся в базе и не пропадают |

## Что где лежит

```
src/
  server.js        сервер: путь → метод → проверка доступа → обработчик
  routes.js        таблица маршрутов: кто может вызвать и что сделать
  config.js        порт
  db.js            база SQLite: таблицы users и api_keys
  handlers/        обработчики: health, notes, users (регистрация и вход), admin
  auth/            проверки: API-ключ (apiKey.js), Basic Auth (basic.js), хеш ключа (hash.js),
                   хеш пароля (password.js), перец (pepper.js), лимит попыток входа (attempts.js)
  send.js          ответ в JSON и отказ 401/403
scripts/create-key.js   выдать ключ: npm run key
scripts/revoke-key.js   отозвать ключ: npm run revoke
demo/                   демо из выпуска: подбор паролей по утечке, гонка при регистрации
data/notes.db           база: пользователи и хеши ключей; создаётся сама, в git не попадает
requests.http           запросы для REST Client
.env.example            пример настроек: скопируй в .env
```
