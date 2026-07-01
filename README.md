# GameBazaar — демо-маркетплейс игровых товаров

Учебный прототип маркетплейса в духе g2g: каталог игровых товаров (валюта,
аккаунты, предметы, бустинг, пополнения), оформление заказов и демо-escrow.
**Реальные деньги не используются** — платёж симулируется.

## Стек

- **Backend** — Java 21 + Spring Boot 3.5 (Web, Data JPA, Validation), H2 in-memory.
- **Frontend** — Next.js 16 (App Router, TypeScript) + Tailwind CSS.

## Запуск

Нужны два терминала.

### 1. Backend (порт 8080)

```bash
cd backend
./mvnw spring-boot:run
```

База H2 — в памяти, наполняется демо-данными при старте (`DataSeeder`).
Данные сбрасываются при перезапуске. Консоль H2: http://localhost:8080/h2-console
(JDBC URL: `jdbc:h2:mem:gamebazaar`, user `sa`, пароль пустой).

### 2. Frontend (порт 3000)

```bash
cd frontend
npm install   # первый раз
npm run dev
```

Открой http://localhost:3000. Адрес API задаётся в `frontend/.env.local`
(`NEXT_PUBLIC_API_BASE`).

## Что умеет демо

- **Каталог** с поиском по названию/игре и фильтром по категории.
- **Переключатель пользователя** в шапке (демо вместо авторизации) — можно
  смотреть на площадку глазами разных продавцов/покупателей.
- **Страница товара** с покупкой (списывает остаток, нельзя купить свой товар).
- **Заказы** с ролевой логикой статусов (демо-escrow):
  `PENDING → PAID_DEMO → DELIVERED → COMPLETED`, плюс `CANCELLED` (возвращает остаток).
  Покупатель платит/подтверждает, продавец отмечает доставку.

## API (кратко)

| Метод | Путь | Назначение |
|-------|------|-----------|
| GET | `/api/listings?q=&game=&category=` | поиск товаров |
| GET | `/api/listings/{id}` | товар по id |
| POST | `/api/listings` | создать товар |
| GET | `/api/users` | список пользователей |
| GET | `/api/orders` | все заказы |
| POST | `/api/orders` | создать заказ |
| PATCH | `/api/orders/{id}/status?to=PAID_DEMO` | сменить статус |

## Что это НЕ делает (и для прода понадобится)

- Настоящую авторизацию (сейчас — переключатель пользователя).
- Реальные платежи и настоящий escrow (нужен платёжный провайдер).
- Чат, споры/арбитраж, антифрод, постоянную БД (Postgres вместо H2).

## Структура

```
gamebazaar/
  backend/   Spring Boot: user / listing / order / common (config, seeder, errors)
  frontend/  Next.js: app/ (catalog, listings/[id], orders, sell), lib/ (api, user ctx)
```
