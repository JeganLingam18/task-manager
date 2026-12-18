# Task & Issue Management System

A role-based task management application built for the **Full Stack Developer Machine Round** at Elephant in the Boardroom.

An **Admin** creates, assigns, edits and deletes tasks. A **Team Member** can see only the tasks assigned to them and can change only their status. All access rules are enforced **on the server**, not just in the UI.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, Tailwind CSS, lucide-react icons |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| ORM | Prisma 6 (schema, migrations, seed) |
| Auth | JWT (jsonwebtoken) + bcrypt password hashing (bcryptjs) |
| Validation | Zod (request body, query and URL params) |

---

## Features

- **Authentication**: login with JWT, hashed passwords, `GET /api/auth/me` to restore the session on page reload
- **Role-based access control** enforced in backend middleware and queries
- **Task management** (Admin): create, edit, delete, assign, set priority, status and due date
- **Team Member view**: only their own tasks; can change status only
- **Dashboard**: statistics (total, pending, in progress, completed, high priority) **calculated by the backend**, plus a 3-column task board
- **Search, filter, sort and pagination**, all handled by the backend API
- **Consistent JSON responses** and **centralized error handling**
- **UI states**: loading spinners, error messages with Retry, empty states, form validation, delete confirmation, responsive layout

---

## Project Structure

```
task-manager/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database models (User, Task) and enums
│   │   ├── migrations/          # SQL migrations
│   │   └── seed.js              # Seed data (users + tasks)
│   ├── src/
│   │   ├── config/prisma.js     # Shared Prisma client
│   │   ├── controllers/         # Request handlers (auth, task, user, dashboard)
│   │   ├── middleware/          # auth (JWT + roles), validate (Zod), errorHandler
│   │   ├── routes/              # Express routers
│   │   ├── utils/               # AppError, response helper, date helpers
│   │   ├── validators/          # Zod schemas
│   │   ├── app.js               # Express app setup
│   │   └── server.js            # Entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js        # Axios instance (adds token, handles 401)
    │   ├── context/AuthContext.jsx
    │   ├── components/          # Layout, Sidebar, Topbar, TaskCard, FilterBar, etc.
    │   ├── pages/               # Login, Dashboard, Tasks, TaskDetail, TaskForm, Team
    │   └── utils/format.js
    └── .env.example
```

---

## Prerequisites

- **Node.js** 20 or higher
- **PostgreSQL** 14 or higher (running locally)
- **npm**

---

## Local Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd task-manager
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file from the example:

```bash
# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env
```

Edit `.env` and set your PostgreSQL username and password:

```
DATABASE_URL="DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/task_manager""
JWT_SECRET="any-long-random-secret"
JWT_EXPIRES_IN="1d"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

Run the migrations. This creates the `task_manager` database if it does not exist, creates the tables and generates the Prisma client:

```bash
npx prisma migrate dev
```

Load the seed data:

```bash
npx prisma db seed
```

Start the backend:

```bash
npm run dev
```

The API runs at **http://localhost:5000**. Health check: `GET http://localhost:5000/api/health`

### 3. Frontend setup

Open a **second terminal**:

```bash
cd frontend
npm install
```

Create `.env` from the example (`copy .env.example .env` on Windows, `cp .env.example .env` on macOS/Linux):

```
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open **http://localhost:5173**.

---

## Test Credentials (from seed data)

| Role | Email | Password |
|---|---|---|
| Admin | admin@taskapp.com | Admin@123 |
| Team Member | arun@taskapp.com | Member@123 |
| Team Member | priya@taskapp.com | Member@123 |
| Team Member | rahul@taskapp.com | Member@123 |

The seed creates **1 admin, 3 team members and 14 tasks** across all statuses and priorities. Running `npx prisma db seed` again resets the data and IDs.

---

## Database Schema

### `users`

| Column | Type | Constraint |
|---|---|---|
| id | Integer | Primary key, auto-increment |
| name | String | Required |
| email | String | **Unique** |
| password | String | bcrypt hash (never plain text) |
| role | Enum `ADMIN` / `MEMBER` | Default `MEMBER` |
| created_at | Timestamp | Default now |

### `tasks`

| Column | Type | Constraint |
|---|---|---|
| id | Integer | Primary key, auto-increment |
| title | String | Required |
| description | Text | Optional |
| assigned_to | Integer | **Foreign key → users.id** (`ON DELETE RESTRICT`), indexed |
| priority | Enum `LOW` / `MEDIUM` / `HIGH` | Default `MEDIUM` |
| status | Enum `PENDING` / `IN_PROGRESS` / `COMPLETED` | Default `PENDING` |
| due_date | Date | Required |
| created_at | Timestamp | Default now |
| updated_at | Timestamp | Updated automatically |

**Relationship:** one user has many tasks (one-to-many). A user who still has tasks cannot be deleted (`RESTRICT`), so no task is left without an assignee.

Migrations are in `backend/prisma/migrations/`.

---

## API Documentation

**Base URL:** `http://localhost:5000/api`

Protected endpoints need the header:

```
Authorization: Bearer <token>
```

### Response format

Success:

```json
{
  "success": true,
  "message": "Tasks fetched successfully",
  "data": [ ... ],
  "meta": { "total": 14, "page": 1, "limit": 10, "totalPages": 2 }
}
```

`meta` is included only on paginated lists.

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "title", "message": "Title is required" }]
}
```

`errors` is included only for validation errors.

### Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/users` | Admin | List team members (with task counts) |
| POST | `/tasks` | Admin | Create a task |
| GET | `/tasks` | Logged in | List tasks (Admin: all, Member: own only) |
| GET | `/tasks/:id` | Admin or assigned member | Task details |
| PUT / PATCH | `/tasks/:id` | Admin | Update task details |
| DELETE | `/tasks/:id` | Admin | Delete a task |
| PATCH | `/tasks/:id/status` | Admin or assigned member | Update status only |
| GET | `/dashboard/stats` | Logged in | Statistics (Admin: all tasks, Member: own tasks) |

### POST `/auth/login`

```json
{ "email": "admin@taskapp.com", "password": "Admin@123" }
```

Response `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "name": "Krishna S", "email": "admin@taskapp.com", "role": "ADMIN" }
  }
}
```

### GET `/tasks`: query parameters

| Param | Values | Default |
|---|---|---|
| `search` | Text, matched against the title (case-insensitive) | none |
| `status` | `PENDING`, `IN_PROGRESS`, `COMPLETED` | none |
| `priority` | `LOW`, `MEDIUM`, `HIGH` | none |
| `sortBy` | `createdAt`, `dueDate` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |
| `page` | Integer ≥ 1 | `1` |
| `limit` | Integer 1–100 | `10` |

Example: `GET /tasks?search=login&status=PENDING&priority=HIGH&sortBy=dueDate&order=asc&page=1&limit=10`

### POST `/tasks` (Admin)

```json
{
  "title": "Implement login API",
  "description": "Create secure login endpoint with JWT",
  "assignedTo": 2,
  "priority": "HIGH",
  "status": "PENDING",
  "dueDate": "2026-12-25"
}
```

- Required: `title`, `assignedTo`, `dueDate` (format `YYYY-MM-DD`, not in the past)
- Optional: `description`, `priority` (default `MEDIUM`), `status` (default `PENDING`)
- Response: `201 Created` with the task, including `assignee { id, name, email }`

### PUT/PATCH `/tasks/:id` (Admin)

Send any of the fields above (at least one). A past due date is rejected only if the due date is being **changed**, so older tasks can still be edited.

### PATCH `/tasks/:id/status`

```json
{ "status": "IN_PROGRESS" }
```

Only the `status` field is updated. Any other fields in the body are ignored.

### GET `/dashboard/stats`

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": { "total": 14, "pending": 5, "inProgress": 4, "completed": 5, "highPriority": 5 }
}
```

### HTTP status codes used

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Task created |
| 400 | Validation error, invalid JSON, invalid assignee |
| 401 | Not logged in, invalid or expired token, wrong credentials |
| 403 | Logged in but not allowed (wrong role or not the task owner) |
| 404 | Task or route not found |
| 409 | Duplicate unique value |
| 500 | Unexpected server error (details are logged, not exposed) |

---

## Authorization Rules

| Capability | Admin | Team Member |
|---|---|---|
| Log in | ✅ | ✅ |
| Create / assign / edit / delete tasks | ✅ | ❌ (403) |
| View tasks | All | Assigned only |
| View another member's task | ✅ | ❌ (403) |
| Update task status | ✅ | Assigned tasks only |
| List team members | ✅ | ❌ (403) |

How the server enforces this:

1. **`authenticate` middleware** verifies the JWT and loads the user from the database (a deleted user's token stops working).
2. **`requireRole('ADMIN')` middleware** protects admin-only routes.
3. **Ownership checks in the controller**: for a member, task queries are scoped with `assignedTo = currentUser.id`, and single-task access checks that the task belongs to them.

Middleware order on each route: **authenticate → role check → validation → controller**. So a request without a token gets 401 before anything else, and a member's delete attempt gets 403 before the body is checked.

The frontend also hides admin-only buttons and routes, but that is only for user experience. Security is enforced on the backend.

---

## Edge Cases Handled

| # | Scenario | Result |
|---|---|---|
| 1 | Admin creates a task without a title | `400` "Title is required" (also blocked by form validation) |
| 2 | Task assigned to a non-existent user | `400` "Assigned user does not exist" |
| 3 | Member changes the task ID in the URL to open another member's task | `403` "You do not have access to this task" |
| 4 | Member tries to delete a task | `403` (blocked by role middleware) |
| 5 | Update without authentication | `401` "Authentication required" |
| 6 | Invalid status or priority | `400` with the allowed values (Zod enums + database enums) |
| 7 | Search returns no matches | `200` with an empty list; UI shows an empty state |
| 8 | Invalid `page` / `limit` (e.g. `-1`, `abc`, `limit=1000`) | `400` with a clear message |
| 9 | Due date earlier than today | `400` "Due date cannot be in the past"; date picker also blocks past dates |
| 10 | API fails while the frontend is loading | Error message with a **Retry** button; network errors show "Cannot reach the server" |

Also handled: invalid JSON body (`400`), unknown routes (`404`), non-numeric task IDs (`400`), expired token (frontend logs out and redirects to login), assigning a task to an admin (`400`, tasks go to team members only).

---

## Design Decisions

- **Prisma 6** was chosen over Prisma 7 for a stable, well-documented setup (Prisma 7 moves connection config to `prisma.config.ts` and requires driver adapters).
- **Layered structure** (routes → middleware → controllers, with validators and utils separate) keeps each file focused and easy to test.
- **Zod validation** cleans the input and strips unknown fields, so the status endpoint can only change `status`.
- **Database enums** for role, priority and status mean invalid values are rejected at both the API and database level.
- **Dates** are stored as `DATE` at UTC midnight, so a due date shows the same day in every timezone.
- **Pagination** uses `skip`/`take` with a separate `count`, both run in one Prisma transaction. Results are ordered by the chosen field with `id` as a tie-breaker for stable pages.
- **Dashboard stats** are counted in the database with `COUNT` queries and scoped by role.
- **Dashboard board** loads each status column with its own API call (up to 50 tasks per column); the column counts come from the backend `meta.total`. The full paginated list is on the **All Tasks / My Tasks** page.
- **Session**: the JWT is stored in `localStorage` and verified with `/auth/me` on page load. In production, an httpOnly cookie with refresh tokens would be safer against XSS.
- **Access to another member's task returns `403`** to make the reason clear. Returning `404` instead would hide whether the task exists; both are valid choices.

---

## Scripts

**Backend** (`backend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start with auto-reload (nodemon) |
| `npm start` | Start normally |
| `npx prisma migrate dev` | Apply migrations |
| `npx prisma db seed` | Reset and load seed data |
| `npx prisma studio` | Browse the database in the browser |

**Frontend** (`frontend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
