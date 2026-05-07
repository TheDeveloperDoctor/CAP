.PHONY: help install dev dev-backend dev-frontend build build-backend build-frontend \
        test test-backend lint typecheck clean db-migrate db-seed \
        docker-build docker-up docker-down docker-seed logs ps env

SHELL := /bin/bash
COMPOSE := docker compose

help: ## Show available targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

env: ## Copy .env.example to .env if missing
	@test -f .env || cp .env.example .env

install: ## Install all dependencies
	cd apps/backend && npm install
	cd apps/frontend && npm install

db-migrate: env ## Run DB migrations
	cd apps/backend && npm run db:migrate

db-seed: env ## Run migrations + seed admin user
	cd apps/backend && npm run db:seed

dev-backend: env ## Run backend in dev mode
	cd apps/backend && npm run dev

dev-frontend: ## Run frontend in dev mode
	cd apps/frontend && npm run dev

dev: ## Run backend + frontend concurrently
	$(MAKE) -j2 dev-backend dev-frontend

build-backend: ## Build backend (TS -> JS)
	cd apps/backend && npm run build

build-frontend: ## Build frontend (Vite production bundle)
	cd apps/frontend && npm run build

build: build-backend build-frontend ## Build everything

test-backend: ## Run backend tests
	cd apps/backend && npm test

test: test-backend ## Run all tests

lint: ## Lint everything
	cd apps/backend && npm run lint || true
	cd apps/frontend && npm run lint || true

typecheck: ## Typecheck everything
	cd apps/backend && npm run typecheck
	cd apps/frontend && npm run typecheck

clean: ## Remove build artefacts and node_modules
	rm -rf apps/backend/{dist,node_modules,coverage,tmp}
	rm -rf apps/frontend/{dist,node_modules,coverage}

docker-build: ## Build Docker images
	$(COMPOSE) build

docker-up: env ## Start full stack via docker compose
	$(COMPOSE) up -d backend frontend

docker-seed: env ## Run the seed user job (creates the admin user)
	$(COMPOSE) run --rm seed

docker-down: ## Stop docker compose stack
	$(COMPOSE) down

logs: ## Tail docker logs
	$(COMPOSE) logs -f

ps: ## Show running containers
	$(COMPOSE) ps
