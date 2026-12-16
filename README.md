# SensorLab — лабораторна №3

NestJS API і Next.js інтерфейс для температури та вологості. API зберігає записи в оперативній пам’яті; графіки отримують справжні відповіді API та повторюють GET кожні 10 секунд. Початкових випадкових показників у клієнті немає.

## Структура

- `backend/` — CRUD `/sensors` і `/humidity-sensors`, DTO, CORS, PORT/HOST/FRONTEND_URL.
- `frontend/` — головна, два графіки, заблокована форма входу, стан завантаження, порожнє сховище та помилка API.
- `postman/` — окрема колекція для Render, середовища Local і Render, POST-наповнення для обох графіків.
- `scripts/` — наповнення API та перевірка CORS.
- `render.yaml` — Render Blueprint, безкоштовний Web Service з rootDir `backend`.

## Локальний запуск

Потрібен Node.js 22.18+ та npm. Команди виконуються з відповідних папок.

Бекенд, перший термінал:

```sh
cd backend
npm ci
npm run build
npm start
```

За замовчуванням API: http://127.0.0.1:3003, CORS: http://127.0.0.1:3004 і http://localhost:3004. Для власних налаштувань скопіюйте `.env.example` до `.env` і запускайте `node --env-file=.env dist/main.js`. У production обов’язковий FRONTEND_URL — точний origin без кінцевого `/`.

Клієнт, другий термінал:

```sh
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

Відкрити http://127.0.0.1:3004. Для виробничого режиму: `npm run build`, потім `npm start`.

Третій термінал, із кореня репозиторію:

```sh
node scripts/seed.mjs
```

Наповнення створює 12 температурних і 12 вологісних показників через POST. Скрипт нічого не видаляє; при повторному запуску додає нові записи. Для іншого сервера: `BASE_URL=https://YOUR-SERVICE.onrender.com node scripts/seed.mjs`.

## Розгортання

Render: створити Web Service із цього репозиторію, rootDir `backend`, runtime Node, план **Free**, build `npm ci && npm run build`, start `npm start`, health check `/`. Змінні: `NODE_ENV=production`, `HOST=0.0.0.0`, `FRONTEND_URL=https://YOUR-PROJECT.vercel.app`. PORT надає Render. Автоматичне розгортання після комітів увімкнене.

Vercel: імпортувати цей репозиторій, root directory `frontend`, framework Next.js, встановити **до збірки** `NEXT_PUBLIC_API_URL` = URL Render. Після зміни цієї публічної змінної потрібно перебудувати клієнт. `.env.local` не входить у Git; `.env.example` входить. NEXT_PUBLIC_API_URL є публічною адресою API, а не секретом.

Після появи кінцевого домену Vercel перевірити FRONTEND_URL у Render. Потім заповнити API через Postman або `scripts/seed.mjs` і відкрити обидві сторінки графіків. При перезапуску API записи з пам’яті зникають, тому наповнення треба повторити.

## Postman Web

Імпортувати `postman/ЛР3_Render.postman_collection.json` та потрібне середовище. Для Render встановити `baseUrl` у `Render_Lab3.postman_environment.json` на фактичну адресу сервісу. Для локального API вибрати Local_Lab3 і Desktop Agent. Колекція містить 21 CRUD-запит та 24 додаткові POST для графіків. Папку наповнення запускати **після** CRUD-перевірок. Базовий GET повертає `{"status":"ok"}`, а GET списків — масиви.

У методичці назви sensor1/temperature-sensors наведено як приклади; у цьому проєкті збережено реальні маршрути з лабораторної №1: `/sensors` та `/humidity-sensors`.

## Перевірки

```sh
cd frontend
npm run lint
npm run typecheck
npm test
npm run build
```

На окремому порожньому API: `BASE_URL=http://127.0.0.1:3003 node backend/scripts/verify-api.mjs` із кореня. Це 41 HTTP-запит та 56 перевірок Node.js fetch/test-скриптів колекції, не Postman GUI. Скрипт створює й видаляє тестові записи та очікує порожні кінцеві списки, тому запускати до демонстраційного наповнення.

`node scripts/verify-cors.mjs` перевіряє дозволений origin, JSON preflight, відсутність дозволу для стороннього origin і відмову production без FRONTEND_URL. Протоколи записуються локально до `results/` та не публікуються в Git.
