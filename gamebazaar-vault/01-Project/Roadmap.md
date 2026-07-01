# Roadmap

#project #roadmap

## Phase 1 — MVP ✅ (done 2026-06-10)
- [x] Spring Boot каркас + H2
- [x] Домен User / Listing / Order
- [x] REST API: каталог, поиск, заказы, статусы
- [x] Next.js витрина: каталог, товар, заказы, продажа
- [x] Демо-escrow жизненный цикл заказа
- [x] Сквозная проверка в браузере

## Phase 2 — Auth & Trust 🔄 (current)
- [ ] **JWT-авторизация** (бэк: Spring Security, register/login, фильтр токена) → [[JWT-Authentication]]
- [ ] Вход/регистрация на фронте, хранение токена, `Authorization` header
- [ ] Эндпоинты выводят продавца/покупателя из токена (не из тела запроса)
- [ ] Профиль продавца + отзывы после завершённых заказов

## Phase 3 — Communication
- [ ] Чат покупатель↔продавец по заказу (polling, потом WebSocket)
- [ ] Уведомления о смене статуса

## Phase 4 — Production-readiness
- [ ] Postgres вместо H2 (Docker compose) → конвенция Testcontainers вместо H2 в тестах
- [ ] Flyway-миграции
- [ ] Реальный платёжный провайдер + настоящий escrow
- [ ] Споры/арбитраж, базовый антифрод

## Related
- [[Sprint-Board]]
- [[Project-Overview]]
