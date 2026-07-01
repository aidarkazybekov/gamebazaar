# Feature: Seller Profile & Reviews

#feature

**Status:** Completed (2026-06-10)

## Purpose
Профиль продавца (товары + рейтинг + отзывы) и возможность покупателю оставить отзыв на **завершённый** заказ. Рейтинг продавца пересчитывается при каждом отзыве.

## User Story
Как покупатель, я хочу видеть рейтинг и отзывы продавца перед покупкой и оставить свой отзыв после завершения сделки.

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/users/{id} | public | профиль (с `rating`, `reviewCount`, `salesCount`) |
| GET | /api/users/{id}/listings | public | товары продавца |
| GET | /api/users/{id}/reviews | public | отзывы о продавце |
| POST | /api/reviews | 🔒 token | оставить отзыв `{orderId, rating, comment}` |
| GET | /api/reviews/mine | 🔒 token | отзывы текущего пользователя (для UI «уже оставлен») |

## What Was Built

### Backend
- `Review` entity: `@OneToOne` order (unique), reviewer, seller, rating 1–5, comment, createdAt.
- `ReviewService.create` — валидация: заказ существует; actor == покупатель (иначе 403); статус COMPLETED (иначе 400); нет существующего отзыва (иначе 409).
- **Инкрементальный рейтинг:** `newRating = (rating*reviewCount + new) / (reviewCount+1)`, округление до 0.1. Учитывает seeded-базу.
- `User.reviewCount` (+ baseline в сидере); `UserResponse` отдаёт `reviewCount`.
- `UserController`: `/{id}/listings`, `/{id}/reviews`. `ReviewController`: POST, `/mine`.

### Frontend
- Страница профиля `/users/[id]` — аватар-инициал, рейтинг/отзывы/продажи, грид товаров, список отзывов (звёзды + комментарий).
- Продавец на странице товара → ссылка на профиль.
- Заказы: для COMPLETED-заказов покупателя — инлайн-форма отзыва (звёзды + комментарий); состояние «уже оставлен» через `/reviews/mine`.

## Verification (curl + browser)
- review до COMPLETED → 400; дубликат → 409; не-покупатель → 403; happy path → 201.
- Рейтинг Alice: 312→314 отзывов по мере добавления; профиль показывает товары и отзывы.
- UI: вход dan → форма отзыва на завершённом заказе → отправка (4★ + комментарий) → «✓ Вы оставили отзыв»; отзыв виден в профиле Alice. Консоль чистая.

## Related
- [[JWT-Authentication]] · [[API-Overview]] · [[Schema-Overview]]
