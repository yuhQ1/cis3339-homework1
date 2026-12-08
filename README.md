# CIS 3339 Homework 1: Student Management System

A full-stack application for managing **students, courses and enrollments**.

- **Frontend:** Vue 3 (Composition API, `<script setup>` only), Vue Router, Pinia, Vite
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB Community Edition running locally (no accounts, no passwords)

## Required software

| Software | Version |
| --- | --- |
| [Node.js](https://nodejs.org/) with npm | 18 or newer (developed and tested with 22) |
| [MongoDB Community Edition](https://www.mongodb.com/try/download/community) | A current version (developed and tested with 8.x), running on `localhost:27017` |
| A modern web browser | Chrome, Edge, Firefox or Safari |

## Environment variables

The real `.env` file is **committed** (the assignment requires it) and sits in the project root. It holds no passwords or secrets: it only points at the local MongoDB.

| Variable | Value in `.env` | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Connection string for local MongoDB (no authentication) |
| `PORT` | `3000` | Port the Express server listens on |

## Start MongoDB (local Community Edition)

Start the MongoDB service before the application. You do **not** need to create the database, collections, indexes or any data: the application creates everything it needs when it starts (see [Database](#database)).

| System | Command |
| --- | --- |
| Windows | MongoDB installs as a service that starts automatically. If it is stopped, run `net start MongoDB` in an administrator terminal, or start it from *Services*. |
| macOS (Homebrew) | `brew services start mongodb-community` |
| Linux (systemd) | `sudo systemctl start mongod` |

Check that it is running (optional): `mongosh --eval "db.runCommand({ ping: 1 })"`.

## Install, build and run (production)

Run these commands from the project root:

```bash
npm install        # installs the backend and the frontend (npm workspaces)
npm run build      # builds the Vue app into frontend/dist
npm start          # starts Express, which serves the API and the built Vue app
```

Then open **http://localhost:3000** in your browser.

Express serves the files in `frontend/dist`. Every non-API URL returns `index.html`, so refreshing a routed page such as `http://localhost:3000/courses` works (no 404).

If MongoDB is not running when the server starts, the server keeps running, prints a message, retries every 5 seconds, and answers API calls with `503` until the database is available.

## Run in development (optional)

Use two terminals from the project root:

```bash
npm run dev:backend    # Express on http://localhost:3000 (restarts on file changes)
npm run dev:frontend   # Vite dev server with hot reload; open the URL it prints (http://localhost:5173)
```

The Vite dev server forwards `/api` requests to the Express server.

## Run the automated API tests (optional)

The tests need MongoDB running. They use a **separate** database (`cis3339_homework1_test`) that is dropped before and after the run, so the real data is never touched.

```bash
npm test
```

## Features

**Students** (`/students`)
- Add a student: name, student ID, phone number and ZIP code (all required and validated; duplicate student IDs are rejected).
- Search by name or student ID (partial, case-insensitive). Searching with an empty box lists everyone.
- Display student information in a table and delete a student (with a confirmation dialog).

**Courses** (`/courses`)
- Add a course: course ID and course name (both required; duplicate course IDs are rejected, ignoring case and extra spaces).
- List all courses (click **List Courses** to refresh the list) and delete a course. The API also returns the number of enrolled students for each course.

**Enrollments** (`/enrollments`)
- Choose an existing student and an existing course (both dropdowns are filled from the backend) and enroll the student. Duplicate enrollments are rejected.
- Under **Students in Course**, choose a course and click **List Students** to show everyone enrolled in it (the course roster).

**Data integrity**
- An enrollment can only reference an existing student and an existing course.
- Deleting a student removes that student's enrollments. Deleting a course removes that course's enrollments.
- Duplicate students, courses and enrollments are rejected, both by the API checks and by unique indexes in MongoDB.

**Interface:** the pages replicate the starter template's plain look, headings and labels ("Search for a Student", "Add a Student", "Add a Course", "Courses List", "Enroll Student in Course", "Students in Course", `Students | Courses` navigation, bordered tables), with Vue Router navigation between pages. On top of that it adds labelled form controls, keyboard support (skip link, visible focus, focus moves to the first invalid field), usable layout from phone to desktop widths (wide tables scroll sideways), and clear loading, empty, error and success states.

> While testing duplicates, the browser console shows a red `409 (Conflict)` line for each rejected duplicate. That is the browser logging the API's intended "already exists" response, not an application error.

## Database

MongoDB holds three collections, defined as Mongoose schemas in `backend/models/`:

| Collection | Fields | Indexes |
| --- | --- | --- |
| `students` | `name`, `studentId`, `phone`, `zip` | unique on the lower-cased student ID |
| `courses` | `courseId`, `name` | unique on the lower-cased, whitespace-normalized course ID |
| `enrollments` | `student` (reference), `course` (reference) | unique on `student` + `course`; index on `course` |

On startup the backend connects with `MONGODB_URI` and calls `Model.init()` for each model. That creates the collections and indexes if they do not exist, so the application works against an empty or nonexistent database with **no manual setup, migration, seed, import or rebuild**. Data stays in MongoDB across restarts. The old `students.json` file is no longer used.

## REST API

All responses are JSON. Errors look like `{ "error": "message", "details": { "field": "message" } }`.

| Method and path | Purpose | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/health` | Server and database status | 200 | 503 database down |
| `GET /api/students?search=text` | List or search students | 200 | |
| `POST /api/students` | Add a student `{ name, studentId, phone, zip }` | 201 | 400 validation, 409 duplicate ID |
| `GET /api/students/:id` | One student | 200 | 400 bad id, 404 |
| `DELETE /api/students/:id` | Delete a student and their enrollments | 200 | 404 |
| `GET /api/courses` | List courses with `enrolledCount` | 200 | |
| `POST /api/courses` | Add a course `{ courseId, name }` | 201 | 400 validation, 409 duplicate ID |
| `GET /api/courses/:id/students` | Course roster | 200 | 404 |
| `DELETE /api/courses/:id` | Delete a course and its enrollments | 200 | 404 |
| `GET /api/enrollments` | List enrollments (optional `?course=` / `?student=`) | 200 | |
| `POST /api/enrollments` | Enroll `{ studentId, courseId }` | 201 | 400, 404 missing record, 409 duplicate |
| `DELETE /api/enrollments/:id` | Remove one enrollment | 200 | 404 |

The starter's old endpoints (`/find-student`, `/add-student`, `/delete-student`) were replaced by this REST API.

## Project structure

```
.env                      real local configuration (committed)
package.json              npm workspaces root: build, start, test scripts
backend/
  server.js               starts the server and connects to MongoDB (with retry)
  app.js                  Express app: API routes, static files, SPA fallback
  config.js, db.js        configuration and database connection
  models/                 Student, Course, Enrollment (Mongoose schemas)
  routes/                 students, courses, enrollments, shared helpers
  middleware/errors.js    JSON error handling, 503 while the database is down
  test/api.test.js        API tests
frontend/
  vite.config.js          Vite config (dev proxy for /api)
  src/main.js, App.vue    app entry and layout
  src/router/             Vue Router routes
  src/stores/             Pinia stores: students, courses, enrollments, notifications
  src/views/              Students, Courses, Enrollments, Not found pages
  src/components/         forms, tables, dialog, toasts, state messages ...
  src/composables/        useForm (shared form behaviour)
  src/api/                fetch wrapper and API functions
images/                   reference screenshots from the starter project
```

## Troubleshooting

- **"The database is not available" or `ECONNREFUSED 127.0.0.1:27017`:** MongoDB is not running. Start it (see above); the server reconnects within 5 seconds.
- **"The frontend has not been built yet":** run `npm run build`, then restart `npm start`.
- **`EADDRINUSE` (port in use):** change `PORT` in `.env` or stop the other program using port 3000.
