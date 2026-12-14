FRONTEND := src/FG-ToolWatcher/frontend

.PHONY: help ui-install ui-dev ui-build ui-typecheck

help:
	@echo "ui-install   Install frontend dependencies"
	@echo "ui-dev       Start the Vite frontend"
	@echo "ui-build     Build the frontend"
	@echo "ui-typecheck Check frontend TypeScript types"

ui-install:
	cd "$(FRONTEND)" && npm ci

ui-dev:
	cd "$(FRONTEND)" && npm run dev

ui-build:
	cd "$(FRONTEND)" && npm run build

ui-typecheck:
	cd "$(FRONTEND)" && npm run typecheck
