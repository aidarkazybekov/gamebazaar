# GameBazaar — Dashboard

#dashboard #index

> **GameBazaar** — учебный маркетплейс игровых товаров (валюта, аккаунты, предметы, бустинг, пополнения). Свой аналог g2g. Реальные деньги не используются — платёж симулируется.

---

## Quick Navigation

### Project
- [[Project-Overview]] — что строим и зачем
- [[Project-Instructions]] — как Claude работает в этом проекте
- [[Tech-Stack]] — технологические решения
- [[Roadmap]] — этапы и план

### Architecture
- [[ADR-001-Initial-Architecture]] — стек, слои, демо-escrow, H2→Postgres
- [[Schema-Overview]] — таблицы, связи, enum'ы

### Features
- `03-Features/Backlog/` — идеи и незапланированное
- `03-Features/In-Progress/` — пусто
- `03-Features/Completed/` — [[Marketplace-MVP]], [[JWT-Authentication]], [[Seller-Profile-Reviews]]

### API
- `05-API/` — документация эндпоинтов → [[API-Overview]]

### Concepts (Knowledge Base)
- [[Concepts-Index]] — все концепты с категориями
- security: [[JWT-Authentication-Concept]], [[BCrypt-Password-Hashing]], [[Stateless-Authentication]]

### Tracking
- [[Sprint-Board]] — Kanban
- [[Session-Log]] — журнал сессий
- Логи бесед: `conversations/YYYY-MM/YYYY-MM-DD.md`

---

## Current Status

**Phase:** 2 — Auth & Trust
**Last session:** 2026-06-10 — профиль продавца + отзывы готовы и проверены
**Next:** чат покупатель↔продавец, затем Postgres

### Progress
- [x] Бэкенд-каркас (Spring Boot 3.5, Java 21, H2)
- [x] Домен: User / Listing / Order + репозитории, DTO, валидация
- [x] REST API: каталог, поиск, заказы, переходы статусов (демо-escrow)
- [x] Фронтенд: каталог, страница товара, заказы, форма продажи
- [x] Сквозная проверка покупки в браузере
- [x] Obsidian-vault настроен
- [x] JWT-авторизация (бэк): Security, register/login/me, защита эндпоинтов
- [x] Вход/регистрация (фронт): AuthProvider, страница /login, гарды
- [x] Профиль продавца + отзывы (рейтинг, страница /users/[id])
- [ ] Чат покупатель↔продавец
- [ ] Postgres вместо H2

---

## Projects

| Project | Purpose | Stack | Status |
|---------|---------|-------|--------|
| **GameBazaar backend** | REST API маркетплейса | Spring Boot 3.5 / Java 21 / H2 | MVP готов, идёт auth |
| **GameBazaar frontend** | Веб-витрина | Next.js 16 / React 19 / Tailwind | MVP готов |

*Код живёт в `backend/` и `frontend/`. Знания и решения — в этом vault.*
