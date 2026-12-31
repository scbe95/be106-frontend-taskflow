# Taskflow Llama – React task manager

Taskflow Llama is a small, authenticated task manager built with React and Vite. It talks to a FastAPI backend for user accounts and per-user task lists.

- Live app: https://be106-frontend.onrender.com
- Backend repo: https://github.com/scbe95/be106-api-taskflow

## Tech stack

- **Frontend:** React, Vite, React Router v6
- **State / context:** React Context for auth
- **API client:** `fetch` wrapper (`apiFetch`) with centralized error handling
- **Styling:** CSS (mobile-first layout with a centered app shell)

## Features

- User registration and login with JWT-based auth
- Session check on app load (`/profile`) and protected routes
- Personal task list with pagination via `?page=`
- Create, view, edit, and delete tasks
- Inline validation on task forms
- Friendly error handling for 401 / 403 / 404 and network errors
- Mobile-first UI with llama-themed branding

## Setup

### Prerequisites

- Node.js 18+ installed
- npm (comes with Node), or pnpm/yarn if you prefer
- The Taskflow backend running locally, or access to the deployed API

### 1. Clone the repo

```bash
git clone https://github.com/scbe95/be106-frontend-taskflow.git
cd be106-frontend-taskflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and edit it:

```bash
cp .env.example .env.local
```

Set `VITE_API_URL` to point at your backend:

For local dev (if backend runs on port 8000):

```env
VITE_API_URL=http://localhost:8000
```

Or use the deployed backend:

```env
VITE_API_URL=https://be106-api.onrender.com
```

### 4. Run the dev server

```bash
npm run dev
```

Then open the URL printed in the terminal (usually http://localhost:5173).
