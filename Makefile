# Healthcare Appointment & Queue Optimization System - Makefile

.PHONY: install-backend install-frontend install migrate run-backend run-frontend test-backend test-frontend build

install-backend:
	cd backend && python -m venv venv && venv\Scripts\pip install -r requirements.txt

install-frontend:
	cd frontend && npm install

install: install-backend install-frontend

migrate:
	cd backend && venv\Scripts\python manage.py migrate

run-backend:
	cd backend && venv\Scripts\python manage.py runserver 8080

run-frontend:
	cd frontend && npm start

test-backend:
	cd backend && venv\Scripts\pytest

test-frontend:
	cd frontend && npm test

build:
	cd frontend && npm run build
