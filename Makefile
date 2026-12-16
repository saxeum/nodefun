.DEFAULT_GOAL := help

.PHONY: help install dev dev-server dev-client build typecheck deploy clean \
        9term 9termr acme sam

help: ## Show this help
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  %-11s %s\n", $$1, $$2}'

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

# --- Plan 9 (plan9port) terminals -------------------------------------------
# These run the plan9port tools with the Monofur Nerd Font Mono at 40px.
# fontsrv (shipped with plan9port) serves host TTFs as Plan 9 fonts under
# /mnt/font/<name>/<size>a/font; Openfont starts it on demand, so it need not
# be running first.  Override with `make acme FONT=/mnt/font/Iosevka/40a/font`.
# sam has no font flag: it takes the font from $font (libdraw's initdraw), so
# `make sam` sets that in the environment.  Pass a file with `make sam FILE=x`.
PLAN9 ?= /usr/lib/plan9
FONT  ?= /mnt/font/MonofurNFM/40a/font
# 9termr runs reverse video (white on black).  -r is not in stock 9term; it
# comes from the patched build in plan9-hidpi, which the /usr/local/bin/9term
# shim puts on PATH -- the same pattern as the patched acme.
9term: ## Run 9term with Monofur Nerd Font Mono at 40px
	PLAN9=$(PLAN9) 9term -f $(FONT)

9termr: ## Run 9term in reverse video: white on black, Monofur 40px
	PLAN9=$(PLAN9) 9term -r -f $(FONT)

acme: ## Run acme with Monofur Nerd Font Mono at 40px (body and tag)
	acme -F $(FONT) -f $(FONT)

sam: ## Run sam with Monofur Nerd Font Mono at 40px (set $font)
	font=$(FONT) sam $(FILE)
