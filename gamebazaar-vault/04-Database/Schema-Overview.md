# Schema Overview

#database #schema

> H2 in-memory, схема генерируется Hibernate (`ddl-auto=create-drop`). Наполняется `DataSeeder` при старте. При миграции на Postgres → Flyway-миграции (Phase 4).

## Tables

### users
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | identity |
| username | VARCHAR, UNIQUE, NOT NULL | логин |
| email | VARCHAR, NOT NULL | |
| display_name | VARCHAR, NOT NULL | отображаемое имя |
| rating | DOUBLE, NOT NULL | 0.0–5.0 |
| review_count | INT, NOT NULL | число отзывов (база сидится) |
| sales_count | INT, NOT NULL | растёт при COMPLETED |
| created_at | TIMESTAMP, NOT NULL | `Instant`, `@PrePersist` |
| password_hash | VARCHAR, NOT NULL | BCrypt-хеш (добавлено в Phase 2 / JWT) |

### listings
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | identity |
| title | VARCHAR, NOT NULL | |
| description | VARCHAR(2000) | |
| game | VARCHAR, NOT NULL | напр. "Valorant" |
| category | VARCHAR (enum STRING) | `ListingCategory` |
| price | DECIMAL(12,2), NOT NULL | |
| currency | VARCHAR(3), NOT NULL | "USD" |
| stock | INT, NOT NULL | списывается при заказе |
| seller_id | BIGINT FK → users | `@ManyToOne` |
| created_at | TIMESTAMP, NOT NULL | |

### orders
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | identity |
| listing_id | BIGINT FK → listings | |
| buyer_id | BIGINT FK → users | |
| quantity | INT, NOT NULL | |
| total_price | DECIMAL(12,2), NOT NULL | price × quantity |
| currency | VARCHAR(3), NOT NULL | |
| status | VARCHAR (enum STRING) | `OrderStatus` |
| created_at | TIMESTAMP, NOT NULL | |

### reviews
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | identity |
| order_id | BIGINT FK → orders, UNIQUE | один отзыв на заказ (`@OneToOne`) |
| reviewer_id | BIGINT FK → users | покупатель |
| seller_id | BIGINT FK → users | продавец заказа |
| rating | INT, NOT NULL | 1..5 |
| comment | VARCHAR(1000) | необязательный |
| created_at | TIMESTAMP, NOT NULL | |

## Enums

- **ListingCategory:** `CURRENCY`, `ACCOUNT`, `ITEM`, `BOOSTING`, `TOPUP`
- **OrderStatus:** `PENDING`, `PAID_DEMO`, `DELIVERED`, `COMPLETED`, `CANCELLED`

> Хранятся через `@Enumerated(EnumType.STRING)` — НЕ `ORDINAL` (иначе порядок enum'а ломает данные). UPPERCASE с обеих сторон.

## Conventions in effect
- Timestamps: `Instant` (не `LocalDateTime`/`Date`).
- Деньги: `BigDecimal`, не `double`.
- Enum в БД: STRING, UPPERCASE.

## Related
- [[ADR-001-Initial-Architecture]]
- [[Marketplace-MVP]]
