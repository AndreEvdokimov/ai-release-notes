# AI Release Notes

Pet-проект: веб-приложение для сборки release notes по milestones и merge requests из GitLab, с опциональной помощью LLM (Ollama) и настройками публикации.

Full-stack на **TypeScript**: UI и API на Next.js, Prisma/SQLite, клиент GitLab API, автотесты (Jest + Playwright).

## Стек

- **Приложение:** Next.js 15, React, TypeScript, Mantine
- **Данные:** Prisma, SQLite
- **Интеграции:** GitLab API (`@gitbeaker`), Ollama (опционально)
- **Тесты:** Jest (unit/integration), Playwright (e2e)

## Требования

- Node.js **22** (см. `.nvmrc`; при использовании nvm — `nvm use`)
- npm или yarn

## Установка

```bash
cp .env.example .env   # если файл есть; иначе создайте .env вручную
```

Минимальный `.env` для локального запуска и e2e (живой GitLab для suite настроек не нужен):

```env
DATABASE_URL="file:./dev.db"
```

Опционально для синка с GitLab в UI:

```env
GITLAB_HOST="https://gitlab.com"
GITLAB_TOKEN="glpat-..."
```

Далее:

```bash
npm install
npx prisma migrate dev
npm run dev
```

Приложение: [http://localhost:3000](http://localhost:3000)

## Тесты

### Unit / integration (Jest)

```bash
npm run test:unit
npm run test:integration
```

### E2E (Playwright)

Playwright сам поднимает приложение на порту **3055** (`webServer` в `playwright.config.ts`). Для suite initial setup не нужны Loginom и живой GitLab.

```bash
npx playwright install chromium   # один раз
npm run test:e2e
```

**Что покрывает e2e (фокус):**

- редирект на `/setup` при первом запуске
- полный сценарий настроек (обязательные и опциональные поля) через **Page Object**
- валидация обязательных полей
- arrange/assert через **API-хелперы** (`page.request` к `/api/settings`)
- прямой заход на setup с предзаполненной формой после seed через API
- очистка настроек до/после тестов

Хелперы: `__tests__/e2e/helpers/` (`initialSetupPage`, `api`).

Опциональный e2e в Docker: `docs/docker-e2e-testing.md` (`npm run test:e2e:docker`).

## Структура (кратко)

| Путь | Назначение |
|------|------------|
| `app/` | Next.js App Router (UI + API routes) |
| `components/` | UI-компоненты |
| `lib/` | сервисы, GitLab/LLM |
| `prisma/` | схема и миграции |
| `__tests__/unit` | unit-тесты Jest |
| `__tests__/integration` | integration-тесты Jest |
| `__tests__/e2e` | Playwright e2e + POM / API-хелперы |

## Полезные скрипты

| Скрипт | Описание |
|--------|----------|
| `npm run dev` | dev-сервер |
| `npm run build` / `npm start` | production-сборка / запуск |
| `npm run test:unit` | Jest unit |
| `npm run test:integration` | Jest integration |
| `npm run test:e2e` | Playwright e2e (без `@docker`) |
| `npm run test:e2e:ui` | Playwright UI mode |
| `npm run typecheck` / `npm run lint` | типы / линт |

## Примечание

Проект в процессе дебага и добавления новых тестов
