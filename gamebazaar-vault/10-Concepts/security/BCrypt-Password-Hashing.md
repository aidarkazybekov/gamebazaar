---
tags: [concept, security]
track: security
difficulty: beginner
status: draft
interview_relevance: high
---

# BCrypt Password Hashing

## What Is It?
Алгоритм хеширования паролей с встроенной солью и настраиваемой «стоимостью» (work factor). Намеренно медленный, чтобы перебор был дорогим.

## Why It Matters
Пароли **никогда** не хранятся в открытом виде. Обычные хеши (MD5/SHA) слишком быстрые → уязвимы к брутфорсу и rainbow-таблицам. BCrypt решает это солью + цена-фактором.

## How It Works
- Соль генерируется автоматически и встраивается в итоговую строку (`$2b$10$...`).
- Cost-фактор (напр. 10) → 2^10 итераций; растёт с ростом железа.
- Проверка: `encoder.matches(raw, hash)` — заново хеширует с той же солью и сравнивает.

## gbContext
Spring Security `BCryptPasswordEncoder` бин. При регистрации `passwordHash = encoder.encode(raw)`; при логине `encoder.matches(...)`. `DataSeeder` хеширует пароль демо-юзеров.

## Interview Angle
- Почему не SHA-256? Слишком быстрый — миллиарды хешей/сек на GPU.
- Соль защищает от rainbow-таблиц и делает одинаковые пароли разными хешами.
- Альтернативы: Argon2 (современнее, память-жёсткий), scrypt, PBKDF2.

## Related
- [[JWT-Authentication-Concept]] · [[JWT-Authentication]]
