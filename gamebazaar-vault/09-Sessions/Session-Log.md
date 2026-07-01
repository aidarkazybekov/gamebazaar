# Session Log

#session #index

## Session 1 — 2026-06-10 — MVP + vault setup
**Focus:** собрать прототип маркетплейса, настроить vault и Claude-конфигурацию.

**What we built:**
- Spring Boot бэкенд (User/Listing/Order, REST API, демо-escrow, H2, seeder).
- Next.js фронтенд (каталог, товар, заказы, продажа, переключатель пользователя).
- Сквозная проверка покупки в браузере.
- Obsidian-vault по образцу iz-vault + `CLAUDE.md` с адаптированными конвенциями.

**Key decisions:** H2 для прототипа; демо-escrow; клиентские компоненты под Next 16; auth — следующим этапом (JWT).

**Concepts captured:** [[JWT-Authentication-Concept]], [[BCrypt-Password-Hashing]], [[Stateless-Authentication]].

**Next:** дописать JWT-авторизацию (бэк + фронт) → [[JWT-Authentication]].

## Session 2 — 2026-06-10 — JWT authentication
**Focus:** настоящая авторизация вместо демо-переключателя.

**What we built:**
- Бэк: Spring Security + stateless JWT (jjwt 0.12), `JwtService`/`JwtAuthFilter`/`SecurityConfig`, `AuthController` (register/login/me), BCrypt, `User.passwordHash`. Продавец/покупатель из токена; `OrderService.advance` авторизует сторону заказа (403). 401 entry point.
- Фронт: `AuthProvider`, страница `/login` (вход+регистрация), Bearer в api-клиенте, гарды на `/sell` и `/orders`, шапка со статусом входа.

**Verification:** curl (401/409/403/200) + браузер (логин dan → покупка → заказ от токена). Консоль чистая.

**Concepts:** дозрели [[JWT-Authentication-Concept]], [[BCrypt-Password-Hashing]], [[Stateless-Authentication]].

**Next:** профиль продавца + отзывы.

## Session 3 — 2026-06-10 — Seller profile & reviews
**Focus:** доверие — профиль продавца и отзывы.

**What we built:**
- Бэк: `Review` entity (1 отзыв/заказ), `ReviewService` (валидация: покупатель + COMPLETED + не дубликат), инкрементальный рейтинг, `User.reviewCount`, эндпоинты профиля (`/users/{id}/listings|reviews`) и отзывов (`POST /reviews`, `/reviews/mine`).
- Фронт: страница `/users/[id]` (товары + отзывы), ссылка на продавца, инлайн-форма отзыва на завершённых заказах, состояние «уже оставлен».

**Verification:** curl (400/409/403/201, рейтинг 312→314) + браузер (профиль Alice, форма отзыва 4★ → «✓ оставлен»). Консоль чистая.

**Next:** чат покупатель↔продавец.

## Related
- [[Sprint-Board]] · [[Dashboard]] · [[Seller-Profile-Reviews]]
