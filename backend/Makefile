.PHONY: install dev migrate seed setup shell db db-stop

# Install all dependencies (generates poetry.lock on first run)
install:
	poetry install

# Start a local postgres container for development
db:
	docker compose -f ../docker-compose.yml up postgres -d

# Stop the postgres container
db-stop:
	docker compose -f ../docker-compose.yml stop postgres

# Run database migrations
migrate:
	poetry run alembic upgrade head

# Seed the admin user
seed:
	poetry run python seed.py

# First-time local setup: install deps, start db, migrate, seed
setup: install db migrate seed

# Start the dev server with hot reload (requires db to be running)
dev: db
	poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Open an interactive Poetry shell
shell:
	poetry shell
