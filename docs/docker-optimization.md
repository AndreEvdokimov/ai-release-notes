# Оптимизация Docker E2E тестирования

## Введение

Этот документ описывает оптимизации, применённые для ускорения Docker E2E тестирования в проекте AI Release Notes Generator.

## Проблемы до оптимизации

1. **Медленная сборка**: Каждый запуск пересобирал весь образ заново
2. **Неэффективное ожидание**: Фиксированный sleep 30s не учитывал реальную готовность приложения
3. **Монолитная команда**: Всё в одной команде без возможности переиспользования
4. **Избыточный контекст**: Ненужные файлы попадали в Docker context

## Оптимизации

### 1. Кеширование слоёв Docker

**Dockerfile оптимизации:**
- Разделение установки зависимостей и копирования кода
- Использование `--cache-folder` для Yarn
- BuildKit кеширование с `BUILDKIT_INLINE_CACHE=1`

**Docker Compose оптимизации:**
- `cache_from` для использования существующих образов
- Persistent volume для Yarn кеша

### 2. Улучшенная проверка готовности

Заменили `sleep 30` на:
```bash
timeout 60 sh -c "until wget --spider -q http://localhost:3000/; do sleep 2; done"
```

**Преимущества:**
- Динамическое ожидание готовности
- Максимальный таймаут 60s
- Проверка каждые 2s
- Завершение сразу при готовности

### 3. Модульные команды

Разбили монолитную команду на:
- `test:e2e:docker:build` - только сборка
- `test:e2e:docker:up` - только запуск
- `test:e2e:docker:wait` - ожидание готовности
- `test:e2e:docker:test` - только тесты
- `test:e2e:docker:fast` - быстрый запуск без пересборки

### 4. Улучшенный .dockerignore

Исключили из контекста сборки:
- Тестовые файлы и репорты
- Документацию
- Git файлы
- IDE конфигурации
- Временные файлы

### 5. Оптимизированный healthcheck

```yaml
healthcheck:
  test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000"]
  interval: 5s      # было 10s
  timeout: 3s       # было 5s
  retries: 10       # было 5
  start_period: 15s # было 30s
```

## Доступные команды

### Yarn скрипты

```bash
# Полная сборка и тестирование
yarn test:e2e:docker

# Быстрое тестирование (без пересборки)
yarn test:e2e:docker:fast

# Модульные команды
yarn test:e2e:docker:build
yarn test:e2e:docker:up
yarn test:e2e:docker:wait
yarn test:e2e:docker:test
yarn test:e2e:docker:cleanup
```

### Makefile команды

```bash
# Быстрое тестирование
make docker-test-fast

# Полное тестирование
make docker-test-full

# Отдельные команды
make docker-build
make docker-up
make docker-wait
make docker-test
make docker-down
make docker-clean
```

## Результаты оптимизации

1. **Ускорение повторных запусков**: ~70% при использовании `test:e2e:docker:fast`
2. **Более надёжное ожидание**: Динамическая проверка готовности
3. **Лучшее кеширование**: Persistent Yarn кеш и слои Docker
4. **Гибкость**: Возможность запуска отдельных этапов

## Рекомендации по использованию

### Для разработки
```bash
# Первый запуск или после изменений в Dockerfile/зависимостях
yarn test:e2e:docker

# Повторные запуски при изменениях только в коде
yarn test:e2e:docker:fast
```

### Для CI/CD
```bash
# Всегда полная сборка для чистоты
yarn test:e2e:docker
```

### Для отладки
```bash
# Запуск контейнера без остановки
yarn test:e2e:docker:up

# Ручной запуск тестов
yarn test:e2e:docker:test

# Очистка после отладки
yarn test:e2e:docker:cleanup
```

## Дополнительные возможности

### Очистка кешей
```bash
make clean-cache
docker system prune -f
```

### Мониторинг ресурсов
```bash
docker stats
docker system df
```

### Логи контейнера
```bash
docker compose -f docker-compose.simple.yml logs -f app
``` 