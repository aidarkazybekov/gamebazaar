# Feature: JWT Authentication

#feature

**Status:** Completed (2026-06-10)

## Purpose
Заменить демо-переключатель пользователя на настоящую авторизацию: регистрация/вход, stateless JWT, защита эндпоинтов. Продавец/покупатель определяется из токена, а не из тела запроса (нельзя действовать от чужого имени).

## User Story
Как пользователь, я хочу зарегистрироваться и войти, чтобы выставлять товары и покупать от своего имени безопасно.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | `{username,email,displayName,password}` → `{token, user}` |
| POST | /api/auth/login | `{username,password}` → `{token, user}` |
| GET | /api/auth/me | по токену → текущий `user` |

## What Was Built

### Backend
- [x] Зависимости: `spring-boot-starter-security`, `jjwt-api/impl/jackson` 0.12.6
- [x] `User.passwordHash` (BCrypt)
- [x] `JwtService` — HS256, secret из `JWT_SECRET`, без него — случайный на каждый старт (24ч TTL); jjwt 0.12 API
- [x] `JwtAuthFilter` (`OncePerRequestFilter`) — токен → грузит User → `Authentication` в `SecurityContext`; principal = `User`
- [x] `SecurityConfig` — public: `GET /api/listings|users/**`, `/api/auth/{register,login}`; остальное authenticated; STATELESS; BCrypt; CORS-бин; 401 entry point
- [x] `AuthController` — register/login/me; `@AuthenticationPrincipal User`
- [x] Контроллеры берут продавца/покупателя из токена; `sellerId`/`buyerId` убраны из DTO
- [x] `OrderService.advance` — проверка, что actor это покупатель или продавец (иначе 403)
- [x] `DataSeeder` — пароль демо-юзеров `password` (BCrypt)
- [x] Исключён дефолтный `UserDetailsServiceAutoConfiguration` (убран generated-password шум)

### Frontend
- [x] `lib/auth.tsx` (`AuthProvider`) — login/register/logout, токен в localStorage, `me()` при старте
- [x] заменён `CurrentUserProvider` на `AuthProvider`
- [x] страница `/login` (вход + регистрация в одном экране)
- [x] api-клиент шлёт `Authorization: Bearer <token>`
- [x] шапка: имя + «Выйти» / «Войти»; гарды-редиректы на `/login?next=` для `/sell` и `/orders`

## Verification (browser + curl)
- unauth POST `/orders` → 401; дубликат username → 409; чужой заказ → 403; свой → 200.
- Логин `dan/password` → шапка показывает DanBuyer; покупка OSRS Gold → заказ создан (buyer из токена) → редирект на «Заказы». Консоль без ошибок.

## Status codes
- 200/201 ok · 400 неверный ввод/пароль · 401 нет токена · 403 не сторона заказа · 409 занятый username.

## Design Decisions
- **Stateless JWT**, а не серверные сессии — проще масштабировать, нет server-side хранилища. См. [[Stateless-Authentication]].
- **BCrypt** для паролей — медленный по умолчанию, с солью. См. [[BCrypt-Password-Hashing]].
- Источник истины о текущем пользователе — токен на бэке, не тело запроса (защита от подмены).

## Edge Cases
- Дубликат username при регистрации → 409.
- Невалидный/просроченный токен → 401.
- Действие от чужого имени невозможно — id берётся из токена.

## Concepts
- [[JWT-Authentication-Concept]] · [[BCrypt-Password-Hashing]] · [[Stateless-Authentication]]

## Related
- [[API-Overview]] · [[Marketplace-MVP]]
