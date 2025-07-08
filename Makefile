.PHONY: docker-build docker-up docker-down docker-clean docker-test-fast docker-test-full

# Docker E2E тестирование
docker-build:
	@echo "🔨 Сборка Docker образа с кешированием..."
	docker compose -f docker-compose.simple.yml build --build-arg BUILDKIT_INLINE_CACHE=1

docker-up:
	@echo "🚀 Запуск Docker контейнера..."
	docker compose -f docker-compose.simple.yml up -d

docker-wait:
	@echo "⏳ Ожидание готовности приложения..."
	docker compose -f docker-compose.simple.yml exec app sh -c 'timeout 60 sh -c "until wget --spider -q http://localhost:3000/; do sleep 2; done"'

docker-test:
	@echo "🧪 Запуск E2E тестов..."
	yarn playwright test --config=playwright.config.docker.ts __tests__/e2e/initial-setup.docker.spec.ts

docker-down:
	@echo "🛑 Остановка Docker контейнера..."
	docker compose -f docker-compose.simple.yml down -v

docker-clean:
	@echo "🧹 Очистка Docker ресурсов..."
	docker compose -f docker-compose.simple.yml down -v --remove-orphans
	docker system prune -f

# Быстрое тестирование (без пересборки)
docker-test-fast: docker-up docker-wait docker-test docker-down

# Полное тестирование (с пересборкой)
docker-test-full: docker-build docker-up docker-wait docker-test docker-down

# Команды для разработки
dev-setup:
	@echo "🔧 Настройка среды разработки..."
	yarn install
	yarn prisma generate

test-all:
	@echo "🧪 Запуск всех тестов..."
	yarn test:unit && yarn test:integration && yarn test:e2e

lint-all:
	@echo "🔍 Проверка качества кода..."
	yarn lint:all

# Очистка кешей
clean-cache:
	@echo "🧹 Очистка кешей..."
	rm -rf .next node_modules/.cache
	yarn cache clean

# Помощь
help:
	@echo "Доступные команды:"
	@echo "  docker-build      - Сборка Docker образа"
	@echo "  docker-up         - Запуск контейнера"
	@echo "  docker-down       - Остановка контейнера"
	@echo "  docker-clean      - Очистка Docker ресурсов"
	@echo "  docker-test-fast  - Быстрое E2E тестирование"
	@echo "  docker-test-full  - Полное E2E тестирование"
	@echo "  dev-setup         - Настройка среды разработки"
	@echo "  test-all          - Все тесты"
	@echo "  lint-all          - Проверка кода"
	@echo "  clean-cache       - Очистка кешей"