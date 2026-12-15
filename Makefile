.DEFAULT_GOAL := help

.PHONY: help install dev dev-server dev-client build typecheck deploy clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-11s\033[0m %s\n", $$1, $$2}'

install: ## Install workspace dependencies
	npm install

dev: ## Run the API (workerd) and the web dev server together
	npm run dev

dev-server: ## Run only the API on :8787 (wrangler dev)
	npm run dev:server

dev-client: ## Run only the web dev server on :5173
	npm run dev:client

build: ## Type-check and build both packages
	npm run build

typecheck: ## Type-check both packages without emitting
	npm run typecheck

deploy: ## Deploy the Worker to Cloudflare (needs `wrangler login`)
	npm run deploy -w server

clean: ## Remove build output and local wrangler state
	rm -rf client/dist server/dist server/.wrangler
