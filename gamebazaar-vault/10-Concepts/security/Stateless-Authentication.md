---
tags: [concept, security, system-design]
track: security
difficulty: intermediate
status: draft
interview_relevance: high
---

# Stateless Authentication

## What Is It?
Сервер не хранит данные о сессии. Вся информация о пользователе — в самом запросе (подписанный токен). Любой инстанс сервера может обработать любой запрос.

## Why It Matters
Горизонтальное масштабирование без общего хранилища сессий (Redis/sticky sessions). Идеально для REST API за балансировщиком.

## How It Works
- Stateful: сервер держит `sessionId → данные` в памяти/Redis; клиент шлёт cookie.
- Stateless (JWT): подписанный токен у клиента; сервер только проверяет подпись.
- В Spring Security: `SessionCreationPolicy.STATELESS` + кастомный JWT-фильтр вместо стандартного логин-флоу.

## gbContext
`SecurityConfig` ставит `STATELESS`, добавляет `JwtAuthFilter` перед `UsernamePasswordAuthenticationFilter`. Сессий нет — каждый запрос аутентифицируется токеном.

## Interview Angle
- Цена stateless: токен нельзя мгновенно отозвать → короткий TTL + refresh.
- Stateful плюс: мгновенный отзыв, меньше payload; минус: общее хранилище сессий.
- CSRF менее актуален для Bearer-токенов в header (vs cookie), но XSS-кража токена — реальный риск (где хранить: memory vs localStorage).

## Related
- [[JWT-Authentication-Concept]] · [[BCrypt-Password-Hashing]]
