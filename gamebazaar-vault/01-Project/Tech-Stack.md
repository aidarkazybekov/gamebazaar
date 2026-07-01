# Tech Stack

#project #tech-stack #architecture

## Backend

| Layer | Technology | Reason | Locked? |
|-------|-----------|--------|---------|
| **Language** | Java 21 (Corretto) | установлен локально, LTS | No |
| **Framework** | Spring Boot 3.5 | Web, Data JPA, Validation, Security | No |
| **Database (now)** | H2 in-memory | нулевая настройка для прототипа | No |
| **Database (target)** | PostgreSQL | постоянство, прод-паритет | No |
| **Auth** | Spring Security + JWT (jjwt 0.12) | stateless, без серверных сессий | No |
| **Build** | Maven (через `./mvnw`) | враппер в репо, без глобального mvn | No |

## Frontend

| Layer | Technology | Reason | Locked? |
|-------|-----------|--------|---------|
| **Framework** | Next.js 16 (App Router) | ⚠️ ломающие изменения vs тренинг-данных | No |
| **UI** | React 19 + TypeScript | стандарт | No |
| **Styling** | Tailwind CSS v4 | быстрый UI | No |

> ⚠️ **Next.js 16 — НЕ тот, что в памяти модели.** Перед написанием кода сверяйся с `frontend/node_modules/next/dist/docs/`. Ключевое: `params`/`searchParams`/`cookies` — только async; Turbopack по умолчанию; `useSearchParams` требует `<Suspense>`. В этом проекте страницы — клиентские компоненты с хуками `useParams`/`useSearchParams`, что обходит async-params.

## Current Versions (на 2026-06-10)

- Node 22.22, npm 10.9
- Java 21.0.11 (Corretto)
- Spring Boot **3.5.14** (важно: артефакт `3.5.14`, НЕ `3.5.14.RELEASE` — Initializr отдаёт id с суффиксом, но в Maven Central версия без него)
- Next 16.2.7, React 19.2

## Ports

- Backend: **8080** (`/api/**`, H2-консоль `/h2-console`)
- Frontend dev: **3000**
- CORS: бэк разрешает origin `http://localhost:3000`

## Related
- [[ADR-001-Initial-Architecture]]
- [[Project-Overview]]
