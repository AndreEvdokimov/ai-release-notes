# GitLab CI/CD Pipeline Setup Guide

## Обзор

Данный проект использует GitLab CI/CD для автоматизации процессов сборки, тестирования и развертывания. Пайплайн настроен для обеспечения высокого качества кода и автоматического развертывания в production.

## Структура пайплайна

### Стадии (Stages)

1. **install** - Установка зависимостей
2. **lint** - Проверка качества кода
3. **test** - Выполнение тестов
4. **build** - Сборка приложения
5. **deploy** - Развертывание (только main ветка)
6. **notify** - Уведомления о статусе

### Схема выполнения

```
install
   ↓
lint ← depends on install
   ↓
test (unit, integration, e2e) ← parallel, depends on install
   ↓
build ← depends on install, lint, test:unit, test:integration
   ↓
deploy ← depends on build (only main branch)
   ↓
notify ← depends on deploy, runs on success/failure
```

## Детальное описание стадий

### 1. Install Stage

**Цель**: Установка всех зависимостей проекта

**Конфигурация**:

- Использует `yarn install --frozen-lockfile` для воспроизводимых сборок
- Создает артефакт `node_modules/` с временем жизни 1 час
- Использует кеширование для ускорения последующих запусков

**Команды**:

```yaml
install:
  stage: install
  script:
    - yarn install --frozen-lockfile
  artifacts:
    paths:
      - node_modules/
    expire_in: 1 hour
```

### 2. Lint Stage

**Цель**: Проверка качества кода, форматирования и типов

**Проверки**:

- ESLint для проверки качества JavaScript/TypeScript кода
- Prettier для проверки форматирования
- TypeScript compiler для проверки типов

**Команды**:

```yaml
lint:
  stage: lint
  needs:
    - install
  script:
    - yarn lint
    - yarn prettier:check
    - yarn typecheck
```

### 3. Test Stage

**Цель**: Выполнение всех видов тестов

#### 3.1 Unit Tests

- Выполняет unit тесты с использованием Jest
- Генерирует отчет о покрытии кода
- Создает артефакты с результатами тестирования

#### 3.2 Integration Tests

- Выполняет интеграционные тесты
- Проверяет взаимодействие между модулями

#### 3.3 E2E Tests

- Использует Playwright для end-to-end тестирования
- Работает с Docker-in-Docker для изоляции
- Тестирует полные пользовательские сценарии

**Особенности E2E тестов**:

```yaml
test:e2e:
  stage: test
  image: mcr.microsoft.com/playwright:v1.52.0-focal
  services:
    - docker:dind
  variables:
    DOCKER_DRIVER: overlay2
    DOCKER_TLS_CERTDIR: '/certs'
```

### 4. Build Stage

**Цель**: Сборка production-готового приложения

**Процесс**:

- Запускается только после успешного прохождения всех предыдущих стадий
- Создает optimized build с помощью Next.js
- Сохраняет артефакты сборки (`.next/`) на 1 неделю

### 5. Deploy Stage

**Цель**: Развертывание приложения в production

**Условия запуска**:

- Только на main ветке (`$CI_COMMIT_BRANCH == "main"`)
- Только после успешной сборки
- Настроено для production окружения

**Плейсхолдер команды**:

```bash
echo "Deploying application..."
echo "This is a placeholder for actual deployment logic"
```

### 6. Notify Stage

**Цель**: Уведомления о результатах пайплайна

#### 6.1 Success Notifications

- Запускается при успешном завершении пайплайна
- Уведомляет о успешном развертывании
- Только для main ветки

#### 6.2 Failure Notifications

- Запускается при неудачном завершении пайплайна
- Предоставляет детали о причине ошибки
- Настроено как `allow_failure: true`

## Настройка переменных окружения

### Обязательные переменные

В GitLab CI/CD Settings → Variables настройте следующие переменные:

1. **DOCKER_DRIVER**: `overlay2` (для e2e тестов)
2. **DOCKER_TLS_CERTDIR**: `/certs` (для e2e тестов)

### Дополнительные переменные (опционально)

- **SLACK_WEBHOOK_URL**: Для уведомлений в Slack
- **DEPLOYMENT_URL**: URL production окружения
- **NOTIFICATION_EMAIL**: Email для уведомлений

## Оптимизация производительности

### Кеширование

```yaml
cache:
  paths:
    - node_modules/
```

Глобальное кеширование `node_modules` ускоряет выполнение пайплайна.

### Параллельное выполнение

Тесты выполняются параллельно на стадии `test`, что значительно сокращает общее время выполнения:

- `test:unit`
- `test:integration`
- `test:e2e`

### Использование `needs` вместо `dependencies`

Для оптимизации используется `needs` вместо устаревшего `dependencies`, что позволяет более гибко управлять зависимостями между заданиями.

## Артефакты и их использование

### Install Stage

- **Артефакт**: `node_modules/`
- **Время жизни**: 1 час
- **Назначение**: Переиспользование установленных зависимостей

### Test Stage

- **Unit Tests**: Coverage reports, результаты тестов
- **E2E Tests**: Screenshots, videos, test results
- **Время жизни**: 1 неделя

### Build Stage

- **Артефакт**: `.next/` (built application)
- **Время жизни**: 1 неделя
- **Назначение**: Готовое для развертывания приложение

## Мониторинг и отладка

### Просмотр логов

1. Перейдите в GitLab Project → CI/CD → Pipelines
2. Выберите нужный pipeline
3. Кликните на конкретное задание для просмотра логов

### Распространенные проблемы

#### 1. Ошибки установки зависимостей

```bash
# Решение: Очистка кеша
gitlab-runner exec docker install --docker-cache-dir /tmp/cache
```

#### 2. Ошибки E2E тестов

```bash
# Проверка Docker-in-Docker
docker info
```

#### 3. Ошибки сборки

```bash
# Проверка переменных окружения
echo $NODE_ENV
echo $CI_COMMIT_BRANCH
```

### Debug Mode

Для отладки можно временно добавить в `.gitlab-ci.yml`:

```yaml
debug:
  stage: test
  script:
    - echo "Debug information:"
    - env
    - ls -la
    - cat package.json
  when: manual
```

## Локальное тестирование

### Требования

- Docker
- GitLab Runner (опционально)

### Запуск локально

```bash
# Установка GitLab Runner
curl -L --output /usr/local/bin/gitlab-runner https://gitlab-runner-downloads.s3.amazonaws.com/latest/binaries/gitlab-runner-linux-amd64

# Запуск конкретного задания
gitlab-runner exec docker test:unit
```

## Расширение пайплайна

### Добавление новых стадий

1. Добавьте стадию в секцию `stages`
2. Создайте соответствующее задание
3. Настройте зависимости через `needs`

### Добавление новых окружений

```yaml
deploy:staging:
  stage: deploy
  script:
    - echo "Deploy to staging"
  environment:
    name: staging
    url: https://staging.example.com
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"
```

### Интеграция с внешними сервисами

```yaml
deploy:
  stage: deploy
  script:
    - curl -X POST $WEBHOOK_URL -d "Deployment successful"
  after_script:
    - echo "Cleanup tasks"
```

## Безопасность

### Секретные переменные

- Используйте GitLab CI/CD Variables для хранения секретов
- Отмечайте переменные как "Masked" и "Protected"
- Не выводите секретные данные в логи

### Ограничения доступа

```yaml
deploy:
  stage: deploy
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual # Требует ручного подтверждения
```

## Поддержка и обслуживание

### Регулярные задачи

1. **Еженедельно**: Проверка времени выполнения пайплайна
2. **Ежемесячно**: Обновление версий Docker образов
3. **По мере необходимости**: Оптимизация кеширования

### Обновление зависимостей

```yaml
update:dependencies:
  stage: install
  script:
    - yarn upgrade
    - yarn audit
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
```

### Резервное копирование артефактов

Важные артефакты автоматически сохраняются в GitLab и доступны для скачивания в течение указанного времени.

## Заключение

Данный CI/CD пайплайн обеспечивает:

- ✅ Автоматизированное тестирование
- ✅ Контроль качества кода
- ✅ Безопасное развертывание
- ✅ Быструю обратную связь
- ✅ Масштабируемость

Для дополнительной информации обращайтесь к [документации GitLab CI/CD](https://docs.gitlab.com/ee/ci/).
