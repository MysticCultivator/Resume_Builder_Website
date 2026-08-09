# Resume Builder

A full-stack resume builder built for a college project: sign up / log in, fill out a
form, watch a live preview update as you type, save resumes to your account, and
export the final result as a PDF.

## Tech Stack

- **Frontend:** HTML, Tailwind CSS (CDN), vanilla JavaScript
- **Backend:** Node.js + Express
- **Database:** SQLite (via `better-sqlite3`) — a single local file, no server to install or run
- **Auth:** JWT + `bcryptjs` password hashing
- **PDF export:** `html2pdf.js` (client-side, no server round trip)

> Note: SQLite was used instead of MongoDB so the project runs with zero external
> services — just `npm install` and `npm start`. The `models/` folder is written so
> swapping in MongoDB/Mongoose later only touches `User.js` and `Resume.js`.

## Project Structure

```
resume-builder/
├── backend/
│   ├── config/
│   │   └── db.js           # SQLite connection + table creation
│   ├── middleware/
│   │   └── auth.js         # JWT verification middleware
│   ├── models/
│   │   ├── User.js
│   │   └── Resume.js
│   ├── routes/
│   │   ├── auth.js         # /api/auth/signup, /login, /me
│   │   └── resume.js       # /api/resumes CRUD (protected)
│   ├── server.js           # Express app entry point (also serves the frontend)
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html           # Landing page
    ├── signup.html
    ├── login.html
    ├── dashboard.html       # List / create / delete resumes
    ├── builder.html         # Split-screen form + live preview + PDF export
    ├── css/style.css
    └── js/
        ├── api.js           # fetch wrapper, JWT storage helpers
        ├── auth.js          # signup/login form handlers
        ├── dashboard.js
        └── builder.js        # dynamic sections, live preview, save, PDF export
```

## Setup & Run

Requires Node.js 18+.

```bash
cd resume-builder/backend
npm install
cp .env.example .env      # edit JWT_SECRET if you like
npm start
```

Then open **http://localhost:5000** in your browser. The Express server serves
both the API (`/api/...`) and the frontend static files, so there's only one
process to run — no separate frontend dev server needed.

The SQLite database file is created automatically at
`backend/data/resume_builder.db` on first run.

For auto-restart on file changes during development:

```bash
npm run dev
```

## How It Works

1. **Sign up / Log in** (`/api/auth/signup`, `/api/auth/login`) — passwords are
   hashed with bcrypt before being stored; a JWT is returned and kept in
   `localStorage` on the client.
2. **Protected routes** — `dashboard.html` and `builder.html` check for a token
   on load (`requireAuthOrRedirect()`) and every API call attaches
   `Authorization: Bearer <token>`. The backend's `middleware/auth.js` rejects
   any resume request without a valid token, and `routes/resume.js` only ever
   returns/modifies resumes owned by the requesting user.
3. **Builder page** — each resume section (Education, Skills, Projects,
   Experience) is a repeatable list backed by a small in-memory `state` object.
   Every keystroke updates `state` and re-renders `#resumePreview`, giving the
   live split-screen preview.
4. **Save** — `POST /api/resumes` (new) or `PUT /api/resumes/:id` (existing)
   stores the resume's JSON data tied to `user_id`.
5. **PDF export** — the "Download PDF" button runs `html2pdf.js` directly on
   the rendered preview `<div>`, so the exported PDF matches exactly what's
   on screen. No server-side rendering needed.

## Database Schema (SQLite)

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE resumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Resume',
  data TEXT NOT NULL,             -- JSON: { personal, education[], skills[], projects[], experience[] }
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
```

## API Reference

| Method | Route               | Auth | Description                     |
|--------|----------------------|------|----------------------------------|
| POST   | /api/auth/signup     | No   | Create account, returns JWT      |
| POST   | /api/auth/login      | No   | Log in, returns JWT              |
| GET    | /api/auth/me         | Yes  | Get current user                 |
| GET    | /api/resumes         | Yes  | List current user's resumes      |
| POST   | /api/resumes         | Yes  | Create a resume                  |
| GET    | /api/resumes/:id     | Yes  | Get one resume                   |
| PUT    | /api/resumes/:id     | Yes  | Update a resume                  |
| DELETE | /api/resumes/:id     | Yes  | Delete a resume                  |

## Switching to MongoDB (optional)

If your project requires MongoDB specifically:

1. `npm install mongoose` in `backend/`.
2. Replace `config/db.js` with a `mongoose.connect(...)` call.
3. Rewrite `models/User.js` and `models/Resume.js` as Mongoose schemas
   (`username`, `email`, `passwordHash` / `userId`, `title`, `data`).
4. The routes and middleware don't need to change — they only call the model
   functions (`User.create`, `Resume.findAllByUser`, etc.), so keep those
   function names the same and everything else keeps working.
