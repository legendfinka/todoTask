# Todo Task

A React/Express full-stack application in which you can add, complete and delete tasks with predefined general categories

## Tech Stack

- **Frontend:** React, TypeScript, Vite, React Hook Form, Axios, React Hot Toast
- **Backend:** Node.js, Express.js, SQLite (`better-sqlite3`), `tsx` (TypeScript Execute)
- **DevOps:** Docker, Docker Compose

## Project Structure

```text
uitop-task/
├── frontend/    # React SPA Client
└── backend/     # Express REST API & SQLite DB
├── docker-compose.yml # Single-command multi-containe orchestrator
└── README.md          # Documentation
```

## Usage

Docker
```bash
docker compose up --build
```

Locally
```bash
cd backend
npm install
npm run dev
cd ..
cd frontend
npm install
npm run dev
```

## AI Usage

1. Yes, I used AI to speed up environment setup and debug errors during containerization.

2. There were some architecture conflicts when build failed by running linux docker containers on apple silicon hardware because of some packages.