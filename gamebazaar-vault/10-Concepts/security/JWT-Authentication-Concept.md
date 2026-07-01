---
tags: [concept, security]
track: security
difficulty: intermediate
status: draft
interview_relevance: high
---

# JWT Authentication

## What Is It?
JSON Web Token — компактный подписанный токен (`header.payload.signature`, base64url). Сервер подписывает его секретом при входе; клиент шлёт обратно в каждом запросе. Сервер проверяет подпись — и доверяет содержимому без обращения к БД.

## Why It Matters
Позволяет делать **stateless**-аутентификацию: сервер не хранит сессии. Стандарт для REST API и SPA.

## How It Works
1. Login: проверяем логин/пароль → генерируем JWT с `sub` (id/username) и `exp`.
2. Подпись HS256 секретом (или RS256 ключевой парой).
3. Клиент шлёт `Authorization: Bearer <token>`.
4. Фильтр на каждом запросе валидирует подпись+срок, кладёт `Authentication` в `SecurityContext`.
5. Истечение по `exp`; «отзыв» — отдельная история (короткий TTL + refresh, либо blacklist).

## gbContext
`JwtService` (генерация/валидация), `JwtAuthFilter` (на каждый запрос), `SecurityConfig` (stateless). Токен → `Authorization` header из фронтового api-клиента. Замена демо-переключателя пользователя.

## Interview Angle
- JWT нельзя «отозвать» как сессию → держим TTL коротким, refresh-токены — отдельно.
- Не клади в payload секреты — он base64, не зашифрован, только подписан.
- Stateful-сессии vs stateless-JWT: trade-off масштабируемость ↔ мгновенный отзыв.

## Related
- [[Stateless-Authentication]] · [[BCrypt-Password-Hashing]] · [[JWT-Authentication]]
