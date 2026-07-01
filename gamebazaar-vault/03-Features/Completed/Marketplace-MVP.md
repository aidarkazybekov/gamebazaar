# Feature: Marketplace MVP

#feature

**Status:** Completed (2026-06-10)

## Purpose
Базовая площадка: каталог товаров, страница товара, покупка с демо-escrow, список заказов с управлением статусами, форма создания товара.

## User Story
Как покупатель, я хочу найти игровой товар и оформить заказ; как продавец — выставить товар и провести его через статусы доставки.

## API Endpoints
См. [[API-Overview]] (listings, users, orders).

## What Was Built
- **Backend:** `User`/`Listing`/`Order` + репозитории, DTO (records), `OrderService` (escrow-логика), `GlobalExceptionHandler`, `WebConfig` (CORS), `DataSeeder` (4 юзера, 6 товаров).
- **Frontend:** каталог с поиском/фильтром, `listings/[id]` с покупкой, `orders` с ролевыми переходами статусов, `sell` форма, переключатель пользователя (заглушка вместо auth).

## Design Decisions
- H2 in-memory — нулевая настройка для прототипа.
- Демо-escrow вместо реальных платежей.
- Фронт-страницы как клиентские компоненты → обход async `params` в Next 16.

## Edge Cases (covered)
- Покупка своего товара → 400.
- `quantity > stock` → 400.
- Невалидный переход статуса → 400.
- CANCELLED возвращает остаток.

## Verification
Проверено в браузере: каталог тянет данные, покупка Valorant как DanBuyer → остаток 1→0, переход PENDING→PAID_DEMO, консоль без ошибок.

## Related
- [[ADR-001-Initial-Architecture]]
- [[JWT-Authentication]]
