# Лабораторна робота 6 — сервіс скорочення посилань

Сервіс на **Express.js 5** перетворює довгу адресу на коротку (`http://localhost:8080/aB3xK9p`),
перенаправляє за нею на оригінальну сторінку та рахує переходи. Дані зберігаються в **PostgreSQL**,
сервер і база працюють у **Docker**. API спроєктоване за підходом design-first і описане
у файлі [`openapi.yaml`](openapi.yaml).

## Вимоги

* Docker Desktop (Docker Engine 24+ з Compose v2)
* Git
* (необов'язково) Node.js 20+ — лише для запуску без Docker або для `npm run lint:api`

## Запуск

```bash
git clone https://github.com/mwelkq/lab6.git
cd lab6
cp .env.sample .env          # у PowerShell: Copy-Item .env.sample .env
# відредагуйте .env: задайте власний POSTGRES_PASSWORD
docker compose up --build
```

Після запуску:

| Адреса | Що там |
|---|---|
| http://localhost:8080/api-docs | Swagger UI (документація та тестування API) |
| http://localhost:8080/health | Стан сервера і бази даних |
| http://localhost:8080/api/links | REST API посилань |
| http://localhost:8080/{code} | Перехід за коротким посиланням |

Зупинка: `docker compose down` (дані зберігаються в томі `pgdata`).
Повне очищення разом із даними: `docker compose down --volumes`.

## Приклади

```bash
# створити посилання (код згенерує сервер)
curl -i -X POST http://localhost:8080/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://expressjs.com/en/5x/api.html"}'

# створити посилання з власним кодом
curl -i -X POST http://localhost:8080/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.postgresql.org/docs/","alias":"pg-docs"}'

# перейти (302 + Location)
curl -i http://localhost:8080/pg-docs
```

Повний перелік перевірених запитів — у файлі [`test.txt`](test.txt).

## Структура проєкту

```
lab6/
├── openapi.yaml          # специфікація API — єдине джерело правди
├── compose.yaml          # сервіси app і db
├── Dockerfile            # образ сервера
├── .env.sample           # шаблон змінних оточення (.env не комітиться)
├── db/init.sql           # створення таблиці links
├── src/
│   ├── server.js         # точка входу, запуск HTTP-сервера
│   ├── app.js            # middleware і порядок маршрутів
│   ├── config.js         # змінні оточення (dotenv)
│   ├── db.js             # підключення pg-promise
│   ├── repository.js     # SQL-запити до таблиці links
│   ├── swagger.js        # Swagger UI з openapi.yaml
│   ├── routes/
│   │   ├── links.js      # /api/links
│   │   ├── redirect.js   # /{code}
│   │   └── health.js     # /health
│   └── lib/
│       ├── code.js       # генерація короткого коду
│       ├── validate.js   # перевірка вхідних даних
│       └── errors.js     # формат помилок і обробник
└── test.txt              # curl-команди з Swagger UI
```

## Перевірка специфікації

```bash
npx @redocly/cli lint openapi.yaml
```

## Запуск без Docker (для розробки)

Потрібна запущена PostgreSQL з таблицею з `db/init.sql`. У `.env` вкажіть `DB_HOST=localhost`, далі:

```bash
npm install
npm run dev
```
