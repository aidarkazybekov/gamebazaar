# ADR-001: Initial Architecture

#adr #architecture

**Status:** Accepted
**Date:** 2026-06-10
**Decision makers:** Aidar, Claude

## Context

Нужен прототип маркетплейса игровых товаров (аналог g2g), который быстро запускается, демонстрирует полный цикл «каталог → покупка → escrow» и при этом написан так, чтобы его можно было развивать до боевого продукта.

## Decision

**Раздельные backend + frontend:**
- **Backend** — Spring Boot 3.5 (Java 21), REST API под `/api/**`, слоистая архитектура, package-by-feature (`user`, `listing`, `order`, `common`).
- **Frontend** — Next.js 16 (App Router) + Tailwind, ходит на бэк через типизированный клиент (`src/lib/api.ts`).
- **БД** — H2 in-memory на этапе прототипа; миграция на Postgres запланирована (Phase 4).
- **Деньги** — не настоящие. Заказ проходит демо-escrow (`PAID_DEMO` симулирует заморозку средств). Платёжный провайдер интегрируется позже.
- **Auth (Phase 2)** — Spring Security + stateless JWT.

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| Full-stack Next.js (без Java) | один язык, быстрее | Aidar учит Java/Spring — мимо цели |
| Backend на Node/Nest | один язык с фронтом | то же — теряем Java-практику |
| **Spring Boot + Next.js** ✅ | прод-грейд бэк, Java-практика, чёткое разделение | два процесса, CORS |
| Postgres с самого начала | прод-паритет | лишняя настройка для прототипа; H2 быстрее на старте |

## Consequences

- ➕ Запуск в одну команду (`./mvnw spring-boot:run`), без Docker/БД-сервера.
- ➕ Чистое разделение ответственности; фронт и бэк деплоятся независимо.
- ➖ H2 сбрасывает данные при рестарте — ок для демо, не для прода.
- ➖ H2 не повторяет Postgres-специфику (enum'ы, типы) — поэтому при миграции тесты переедут на Testcontainers, а не H2.
- ➖ Два процесса + CORS-конфиг для dev (`localhost:3000` → `:8080`).

## Related
- [[Tech-Stack]]
- [[Schema-Overview]]
- [[Marketplace-MVP]]
