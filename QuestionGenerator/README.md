# Question Paper Generator (Gemini + Bloom’s Taxonomy)

Generate complete, structured question papers (with answers and Bloom’s Taxonomy tagging) using Google’s Gemini models. The project provides a React UI for configuring exam parameters and a Node/Express backend that calls the Generative Language API to produce a JSON question paper, which can then be previewed, saved to a question bank, and exported to PDF.

## Abstract

This project automates the creation of academic question papers based on user-defined parameters such as subject, syllabus coverage, difficulty, exam type, section structure, and a required distribution across Bloom’s Taxonomy levels. A web interface collects the criteria and sends them to a backend service that prompts Google Gemini to return a strictly formatted JSON paper including questions, options (for MCQs), answers, and a short justification for each question’s Bloom’s level classification. The generated paper can be previewed and exported as PDF, improving speed, consistency, and cognitive-level coverage compared to manual paper setting.

## Problem Statement

Creating balanced examination papers is time-consuming and requires:

- **Consistent difficulty and coverage**
- **A deliberate distribution across cognitive levels (Bloom’s Taxonomy)**
- **Answer keys and clear marking schemes**

Manual paper creation often results in uneven coverage and significant effort.

## Objectives

- **Automate paper generation** from structured inputs.
- **Enforce Bloom’s Taxonomy distribution** across the overall paper.
- Produce **machine-readable JSON** output containing:
  - `questionText`
  - `options` (for MCQ)
  - `answer`
  - `difficulty`
  - `cognitiveCategory` and `categoryReasoning`
- Provide a UI to:
  - Configure exam parameters and sections
  - Save papers to a question bank
  - Export question paper and answer key as PDFs

## Key Features

- **Criteria-driven generation**
  - Subject, topic/chapter, syllabus, exam type, difficulty, duration, institution name
- **Section-based paper design**
  - Multiple sections with question type, number of questions, and marks per question
- **Bloom’s Taxonomy control**
  - Slider-based percentage distribution that must sum to 100%
- **Answer key generation**
  - Every question includes an `answer`
- **Bloom’s reasoning**
  - Every question includes `categoryReasoning`
- **PDF export**
  - Exports question paper PDF and answer key PDF
- **Question bank support**
  - Save and retrieve generated papers (PostgreSQL)
- **Authentication (JWT)**
  - Signup/login
  - Protected endpoints and UI routes (generate/save/list only when logged in)

## Tech Stack

### Frontend

- React (Vite)
- React Router
- Fetch API
- jsPDF + jspdf-autotable (PDF export)

### Backend

- Node.js
- Express
- Google Generative Language API (Gemini) via REST `v1` endpoint
- Prisma ORM
- JWT authentication

### Database

- PostgreSQL

## Tools Used

- VS Code / IDE
- Node.js runtime
- npm
- Google AI Studio (Gemini API key)
- Docker Desktop + Docker Compose

## System Design (High Level)

1. User configures paper criteria in the UI.
2. Frontend sends a POST request to the backend `/api/generate`.
3. Backend constructs a strict prompt that mandates JSON output.
4. Backend calls Gemini (`generateContent`).
5. Backend parses the model output into JSON.
6. Frontend previews the paper and provides save/export actions.
7. Saved papers + criteria templates are stored per-user in PostgreSQL.

## API Endpoints

- **`GET /api/health`**
  - Health check.
- **`GET /api/generate/test`**
  - Verifies Gemini connectivity.
- **`POST /api/generate`**
  - Generates a paper (JSON response). (Auth required)
- **`GET /api/generate/models`**
  - Lists available Gemini models for the configured API key.
- **`GET /api/papers`, `POST /api/papers`, `DELETE /api/papers/:id`**
  - Question bank operations. (Auth required)
- **`GET /api/criteria`, `POST /api/criteria`, `DELETE /api/criteria/:id`**
  - Criteria templates (Bloom’s + section presets). (Auth required)
- **`POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`**
  - Authentication.

## Task Implementation: Run Multiple Services with Docker Compose

### Scenario

Developers need to run a web server and database together.

### Objective

Manage services using Docker Compose.

### What is implemented in this repo

- **Docker Compose stack** (multi-service)
  - `qpg-frontend` (React UI)
  - `qpg-backend` (Node/Express + Prisma + JWT)
  - `qpg-db` (PostgreSQL)
- **Start/Stop** using Docker Compose
  - `docker compose up --build`
  - `docker compose down`
- **Deliverable**
  - `docker-compose.yml` at the repo root

## Setup & Run (Docker Compose)

### Prerequisites

- Docker Desktop (Windows)
- Docker Compose
- A Gemini API key (Google AI Studio)

### Environment file

Create/update:

`QuestionGenerator/backend/.env`

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Use any model returned by: GET /api/generate/models
# Recommended default:
GEMINI_MODEL=gemini-2.5-flash

# Optional fallback model (recommended):
GEMINI_FALLBACK_MODEL=gemini-2.5-flash-lite

PORT=5000

# Auth
JWT_SECRET=CHANGE_ME_TO_A_LONG_RANDOM_STRING

# PostgreSQL (Docker Compose)
DATABASE_URL=postgresql://qpguser:qpgpassword@qpg-db:5432/qpgdb?schema=public

# Retry tuning (optional)
GEMINI_MAX_ATTEMPTS=4
GEMINI_RETRY_BASE_DELAY_MS=1000
```

### Run

From the repo root:

```bash
docker compose up --build
```

### URLs

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:5000/api/health`
- Models list: `http://localhost:5000/api/generate/models`

### Stop

```bash
docker compose down
```

## Database (PostgreSQL)

### What is stored

- Users: `"User"`
- Saved Papers: `"Paper"` (full paper stored as JSON in `"paperJson"`)
- Criteria Templates: `"CriteriaTemplate"`

### View data using psql (inside Docker)

```bash
docker compose exec qpg-db psql -U qpguser -d qpgdb
```

Examples:

```sql
\dt

SELECT id, email, "createdAt" FROM "User" ORDER BY "createdAt" DESC;
SELECT id, title, subject, "userId", "createdAt" FROM "Paper" ORDER BY "createdAt" DESC;
SELECT id, name, "isDefault", "userId", "createdAt" FROM "CriteriaTemplate" ORDER BY "createdAt" DESC;
```

### View data using a GUI (pgAdmin / DBeaver)

Connect to:

- Host: `localhost`
- Port: `5433`
- Database: `qpgdb`
- User: `qpguser`
- Password: `qpgpassword`

## Usage

1. Open the app in the browser.
2. Sign up / login.
3. Fill exam details (subject is required).
4. Configure sections (MCQ/Short/Long/True-False/Fill-in-the-blanks).
5. Adjust Bloom’s distribution (must total 100%).
6. Click **Generate Question Paper**.
7. Preview the paper, then:
   - Save to bank
   - Download Question Paper PDF
   - Download Answer Key PDF

## Methodology / Implementation Notes

- A strict prompt is used to force **JSON-only** output.
- The backend strips code fences if the model returns them.
- The backend validates the response by attempting `JSON.parse`.
- The frontend includes robust handling of non-JSON/empty responses to surface backend errors.

## Results

- Successfully generates a structured paper with:
  - Multiple sections
  - Correct marking breakdown
  - Answers for every question
  - Bloom’s Taxonomy tag + brief reasoning for every question
- Produces PDF exports suitable for printing.

## Conclusion

The Question Paper Generator demonstrates how LLMs can assist educators by producing complete examination papers quickly while maintaining pedagogical structure through Bloom’s Taxonomy. It reduces manual effort, improves consistency, and supports rapid iteration on paper designs.

## Future Enhancements

- Add rubric/marking scheme generation for descriptive answers
- Add difficulty calibration via item analysis and historical performance
- Add editing/creating criteria templates from the Criteria page UI
- Add streaming generation and partial previews
- Add server-side schema validation for stronger guarantees

## Security Notes (Important)

- Never commit `.env` files.
- If an API key is exposed, rotate it immediately.
- Avoid pasting keys in screenshots/logs.
