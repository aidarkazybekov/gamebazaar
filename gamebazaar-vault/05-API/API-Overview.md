# API Overview

#api #endpoint

Base URL: `http://localhost:8080/api`

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | public | регистрация → `{token, user}` |
| POST | `/auth/login` | public | вход → `{token, user}` |
| GET | `/auth/me` | 🔒 token | текущий пользователь по токену |
| GET | `/listings?q=&game=&category=` | public | поиск товаров |
| GET | `/listings/{id}` | public | товар по id |
| POST | `/listings` | 🔒 token | создать товар (продавец = из токена) |
| GET | `/users`, `/users/{id}` | public | пользователи |
| GET | `/users/{id}/listings` | public | товары продавца |
| GET | `/users/{id}/reviews` | public | отзывы о продавце |
| POST | `/reviews` | 🔒 token | оставить отзыв `{orderId,rating,comment}` |
| GET | `/reviews/mine` | 🔒 token | отзывы текущего пользователя |
| GET | `/orders`, `/orders/{id}` | 🔒 token | свои заказы (покупатель или продавец); чужой заказ → 403 |
| POST | `/orders` | 🔒 token | создать заказ (покупатель = из токена) |
| PATCH | `/orders/{id}/status?to=PAID_DEMO` | 🔒 token | сменить статус: `DELIVERED` — продавец, остальное — покупатель |

> 🔒 = требует `Authorization: Bearer <token>`. Источник личности — токен, не тело запроса.

## Conventions (target, см. CLAUDE.md)
- JSON-ключи: `camelCase`. Время: ISO-8601 UTC.
- Ошибки: текущая форма `{timestamp,status,error,message}`; цель — RFC 7807 `ProblemDetail`.
- Версионирование `/api/v1/...` — ввести при стабилизации контракта.

## Business Rules (orders)
- Нельзя купить свой собственный товар (400).
- `quantity` ≤ `stock`, иначе 400; при создании остаток списывается.
- Переходы статусов строгие (см. [[Project-Overview]] lifecycle); CANCELLED возвращает остаток; COMPLETED растит `salesCount` продавца.

## Related
- [[Marketplace-MVP]]
- [[JWT-Authentication]]
