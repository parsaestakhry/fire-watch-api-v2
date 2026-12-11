<div align="center">

# 🔥 Ember API: Fire Watch Backend

**The NestJS + TypeScript backend of Ember. It handles authentication, video uploads, streaming and the orchestration of smoke and fire detection jobs on a Python YOLO service.**

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Kysely](https://img.shields.io/badge/Kysely-type--safe%20SQL-2F5D8C)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-auth-000000?logo=jsonwebtokens&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)

Part of **Ember (Fire Watch)** · [AI service](https://github.com/parsaestakhry/Smoke-Fire-Detection) · [Web client](https://github.com/parsaestakhry/fire-watch-client)

</div>

---

## Overview

Ember lets users upload videos and find out whether they contain smoke or fire. This API is the central piece that connects the web client to the AI model:

```mermaid
flowchart LR
    C[Next.js client] -- REST + JWT --> A[NestJS API]
    A -- users, uploads, jobs, alerts --> P[(PostgreSQL)]
    A -- detection results --> M[(MongoDB)]
    A -- POST /predict --> Y[Python YOLO26n service]
    Y -- annotated video + summary --> A
```

## Features

- 🔐 **Authentication**: registration and login with **bcrypt**-hashed passwords; **JWT** access tokens plus **refresh tokens** that are rotated and stored only as hashes.
- 📤 **Video uploads**: Multer handles multipart uploads; files get UUID names and their metadata is stored in PostgreSQL.
- 📺 **Streaming with HTTP range requests**: `206 Partial Content` responses let the browser seek through long videos without downloading them first.
- 🤖 **Detection job orchestration**: forwards a stored video to the [Python AI service](https://github.com/parsaestakhry/Smoke-Fire-Detection), records the job and saves the result (top class, confidence, frames) in MongoDB.
- 🚨 **Alerts module**: an `alerts` table and service for recording fire and smoke events (top class, confidence, time). It isn't connected to the processing flow yet.
- 🧱 **Type-safe SQL**: queries are written with **Kysely** against a typed schema (`src/db/db.d.ts`).

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Sign in and receive access and refresh tokens |
| `POST` | `/auth/refresh` | Exchange a refresh token for a new token pair |
| `GET` | `/users/verify` | Check the current access token |
| `POST` | `/uploads/upload` | Upload a video (`multipart/form-data`) |
| `GET` | `/uploads/get-uploads` | List the user's uploads with their detection jobs |
| `GET` | `/uploads/:id` | Stream an uploaded video (supports `Range`) |
| `POST` | `/uploads/process-video/:id` | Run smoke and fire detection on an upload |
| `GET` | `/uploads/processed-video/:job_id` | Stream the annotated result video |
| `GET` | `/uploads/get-upload-jobs/:id` | Detection jobs for one upload |

## Getting started

Requirements: Node.js 20+, PostgreSQL, MongoDB, and the [AI service](https://github.com/parsaestakhry/Smoke-Fire-Detection) running.

```bash
git clone https://github.com/parsaestakhry/fire-watch-api-v2.git
cd fire-watch-api-v2
npm install
cp .env.example .env      # then fill in your values
npm run start:dev
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `8000`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` / `DATABASE_URL` | PostgreSQL connection |
| `JWT_SECRET` | Secret used to sign tokens; use a long random value |
| `MONGODB_URI` | MongoDB connection for detection results |
| `PYTHON_API_URL` | Base URL of the AI service, e.g. `http://localhost:9000` |

### Database

PostgreSQL tables: `user`, `uploads`, `jobs`, `alerts`, `detections`. The column types are listed in [`src/db/db.d.ts`](src/db/db.d.ts). Detection results are stored in the MongoDB collection defined in [`src/schemas/ember.schema.ts`](src/schemas/ember.schema.ts).

### Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start in watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run the compiled build |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests |
| `npm run lint` | Lint with oxlint |

## Project structure

```
src/
├── auth/       # register, login, refresh tokens, JWT guard
├── users/      # user lookup and token verification
├── uploads/    # upload, range streaming, detection jobs
├── alerts/     # fire and smoke alerts
├── schemas/    # MongoDB schema for detection results
├── db/         # Kysely database and typed schema
└── main.ts
```

## Author

**Parsa Estakhri**: M.Sc. Embedded Systems Engineering, University of Freiburg
[GitHub](https://github.com/parsaestakhry) · [LinkedIn](https://www.linkedin.com/in/parsa-estakhri)
