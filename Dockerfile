# Dockerfile для AI Release Notes Generator (Next.js приложение)

# ===============================
# Стадия 1: Базовый образ с зависимостями
# ===============================
FROM node:22-alpine AS base

WORKDIR /app

# Установка необходимых системных зависимостей
RUN apk add --no-cache libc6-compat wget

# Включаем Corepack для поддержки Yarn 4.9.1
RUN corepack enable

# Копируем файлы конфигурации Yarn (для кеширования)
COPY .yarnrc.yml ./
COPY .yarn/ ./.yarn/

# Копируем ТОЛЬКО файлы пакетного менеджера для кеширования зависимостей
COPY package*.json yarn.lock ./

# Устанавливаем зависимости (кешируется отдельно от кода)
RUN yarn install --immutable

# ===============================
# Стадия 2: Development образ (оптимизировано)
# ===============================
FROM base AS dev

# Копируем исходный код только после установки зависимостей
COPY . .

# Initialize Prisma (кешируется после копирования кода)
RUN yarn prisma generate

EXPOSE 3000
CMD ["yarn", "dev"]

# ===============================
# Стадия 3: Сборка приложения
# ===============================
FROM base AS builder

# Копируем исходный код
COPY . .

# Отключаем телеметрию Next.js
ENV NEXT_TELEMETRY_DISABLED 1

# Устанавливаем NODE_ENV для production сборки
ENV NODE_ENV production

# Initialize Prisma
RUN yarn prisma generate

# Собираем приложение
RUN yarn build

# ===============================
# Стадия 4: Production образ
# ===============================
FROM node:22-alpine AS production
WORKDIR /app

# Создаем пользователя без привилегий
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Устанавливаем правильные разрешения для публичных и статических файлов
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma

# Создаем директорию для standalone файлов
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Копируем собранное приложение
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Переключаемся на непривилегированного пользователя
USER nextjs

# Открываем порт
EXPOSE 3000

# Устанавливаем переменные окружения
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Запускаем приложение
CMD ["yarn", "start"]

# ===============================
# Стадия 5: E2E testing образ
# ===============================
FROM base AS e2e-test

# Install system dependencies needed for Playwright
RUN apk add --no-cache curl

# Copy source code
COPY . .

# Install Playwright browsers
RUN yarn playwright install --with-deps chromium

# Set up test database
ENV DATABASE_URL="file:./test-e2e.db"

# Initialize Prisma
RUN yarn prisma generate

EXPOSE 3055
CMD ["yarn", "test:e2e"]