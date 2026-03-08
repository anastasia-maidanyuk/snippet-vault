# 📦 Snippet Vault

A mini service for saving and organizing useful snippets — links, notes, and commands — with tags, full-text search, and pagination.

**Stack:** Next.js 14 (App Router) · NestJS 10 · MongoDB (Mongoose) · TypeScript · Tailwind CSS

---

## 📁 Project Structure

```
snippet-vault/
├── backend/         # NestJS API
│   ├── src/
│   │   ├── snippets/
│   │   │   ├── snippet.schema.ts    # Mongoose schema + indexes
│   │   │   ├── snippet.dto.ts       # Create/Update/Query DTOs
│   │   │   ├── snippets.service.ts  # Business logic
│   │   │   ├── snippets.controller.ts
│   │   │   └── snippets.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   └── package.json
│
└── frontend/        # Next.js App
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx             # List + create + search + filter
    │   │   ├── layout.tsx
    │   │   └── snippets/[id]/page.tsx  # Detail + edit + delete
    │   ├── components/
    │   │   ├── SnippetCard.tsx
    │   │   ├── SnippetForm.tsx
    │   │   └── ui.tsx               # Shared UI primitives
    │   ├── lib/api.ts               # Axios API client
    │   └── types/snippet.ts
    ├── .env.example
    └── package.json
```

---

## 🚀 Running Locally

### Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017, **or** a MongoDB Atlas URI

### 1. Backend

```bash
cd backend

# Install dependencies
npm install

# Copy env and configure
cp .env.example .env
# Edit .env if needed (default: mongodb://localhost:27017/snippet-vault)

# Development (hot reload)
npm run start:dev

# Production build
npm run build
npm run start
```

API will be available at: `http://localhost:3001/api`

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env.local
# Edit NEXT_PUBLIC_API_URL if backend is on a different port

# Development
npm run dev

# Production build
npm run build
npm run start
```

Frontend will be available at: `http://localhost:3000`

---

## 🌍 Environment Variables

### Backend — `backend/.env`

| Variable      | Default                                      | Description              |
|---------------|----------------------------------------------|--------------------------|
| `MONGODB_URI` | `mongodb://localhost:27017/snippet-vault`    | MongoDB connection string |
| `PORT`        | `3001`                                       | API server port          |
| `FRONTEND_URL`| `http://localhost:3000`                      | CORS allowed origin      |

### Frontend — `frontend/.env.local`

| Variable                | Default                        | Description          |
|-------------------------|--------------------------------|----------------------|
| `NEXT_PUBLIC_API_URL`   | `http://localhost:3001/api`    | Backend API base URL |

---

## 🔌 API Reference

Base URL: `http://localhost:3001/api`

### Endpoints

#### `GET /snippets`
List snippets with optional search, tag filter, and pagination.

**Query params:**
| Param   | Type    | Description                         |
|---------|---------|-------------------------------------|
| `q`     | string  | Full-text search (title + content)  |
| `tag`   | string  | Filter by tag (exact match)         |
| `page`  | number  | Page number (default: 1)            |
| `limit` | number  | Items per page (default: 10, max: 100) |

**Response:**
```json
{
  "data": [...],
  "total": 42,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

#### `POST /snippets`
Create a new snippet.

**Body:**
```json
{
  "title": "Useful curl command",
  "content": "curl -X POST http://localhost:3001/api/snippets",
  "tags": ["curl", "api", "http"],
  "type": "command"
}
```

**Response:** `201 Created` with the created snippet.

#### `GET /snippets/tags`
Get all unique tags across snippets.

**Response:** `["api", "curl", "react", ...]`

#### `GET /snippets/:id`
Get a single snippet by ID.

**Response:** `200 OK` or `404 Not Found`

#### `PUT /snippets/:id`
Update a snippet (partial update supported).

**Body:** (all fields optional)
```json
{
  "title": "Updated title",
  "tags": ["new-tag"]
}
```

#### `DELETE /snippets/:id`
Delete a snippet.

**Response:** `204 No Content`

---

### Example curl requests

```bash
# Create a snippet
curl -X POST http://localhost:3001/api/snippets \
  -H "Content-Type: application/json" \
  -d '{"title":"Docker run","content":"docker run -it ubuntu bash","tags":["docker","linux"],"type":"command"}'

# List all snippets
curl http://localhost:3001/api/snippets

# Search by text
curl "http://localhost:3001/api/snippets?q=docker"

# Filter by tag
curl "http://localhost:3001/api/snippets?tag=docker"

# Combined search + pagination
curl "http://localhost:3001/api/snippets?q=linux&page=1&limit=5"

# Get a single snippet (replace ID)
curl http://localhost:3001/api/snippets/6507c9e2f3a4b5d1e2f3a4b5

# Update a snippet
curl -X PUT http://localhost:3001/api/snippets/6507c9e2f3a4b5d1e2f3a4b5 \
  -H "Content-Type: application/json" \
  -d '{"tags":["docker","devops","updated"]}'

# Delete a snippet
curl -X DELETE http://localhost:3001/api/snippets/6507c9e2f3a4b5d1e2f3a4b5
```

---

## 🐳 Docker Compose (optional)

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      MONGODB_URI: mongodb://mongo:27017/snippet-vault
      PORT: 3001
      FRONTEND_URL: http://localhost:3000
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001/api
    depends_on:
      - backend

volumes:
  mongo_data:
```

```bash
docker-compose up --build
```

---

## ✅ Key Features

- **CRUD** — create, list, view, edit, delete snippets
- **Types** — `link`, `note`, `command` with visual distinction
- **Full-text search** — MongoDB text index on `title` + `content`
- **Tag filtering** — click any tag to filter; visual active state
- **Pagination** — configurable page/limit with page controls
- **Validation** — `class-validator` DTOs on backend; form validation on frontend
- **Error handling** — 400/404 responses; loading/empty/error states in UI
- **Copy to clipboard** — one-click copy on detail page

---

## 🏗️ Production Build

```bash
# Backend
cd backend && npm run build && npm run start

# Frontend
cd frontend && npm run build && npm run start
```
