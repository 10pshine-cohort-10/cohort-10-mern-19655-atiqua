# Notes App

A full-stack Notes App developed as part of the **10Pearls Shine Internship Program – Cohort 10**.

The application allows users to create an account, log in, and manage their personal notes. It includes a rich text editor, protected routes, and a profile page.

## Features

- User registration and login
- Password hashing and JWT-based authentication
- Protected frontend routes and backend API endpoints
- Create, view, update, and delete notes
- Rich text editing with TipTap
- Text formatting: bold, italic, bullet lists, and numbered lists
- Dashboard with note cards and clean content previews
- User profile page
- Editor locking while saving or deleting notes
- Structured backend logging with Pino
- Unit tests and code coverage for frontend and backend

## Tech Stack

### Backend
- Node.js 24
- Express 5
- TypeScript
- PostgreSQL
- `pg` for database queries
- JSON Web Tokens (JWT)
- bcryptjs
- Pino and pino-http

### Frontend
- React 19
- Vite
- TypeScript
- Tailwind CSS 4
- React Router 7
- Axios
- TipTap
- DOMPurify

### Testing
- Backend: Mocha, Chai, Sinon, c8
- Frontend: Jest, React Testing Library

## Prerequisites

Make sure you have the following installed:

- Node.js 24
- PostgreSQL
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/10pshine-cohort-10/cohort-10-mern-19655-atiqua.git
cd cohort-10-mern-19655-atiqua
```

### 2. Backend Setup

Open a terminal in the backend directory:

```bash
cd backend
npm install
```

Create a PostgreSQL database named `notes_app` (or use your own database name).

Copy the example environment file:

**Windows CMD:**
```cmd
copy .env.example .env
```

**macOS/Linux:**
```bash
cp .env.example .env
```

Update the `.env` file with your PostgreSQL credentials and JWT secret.

#### Backend Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Application environment | `development` |
| `LOG_LEVEL` | Logging level | `info` |
| `DB_HOST` | PostgreSQL host | Required |
| `DB_PORT` | PostgreSQL port | Required |
| `DB_NAME` | Database name | Required |
| `DB_USER` | PostgreSQL username | Required |
| `DB_PASSWORD` | PostgreSQL password | Required |
| `JWT_SECRET` | Secret used to sign JWTs | Required |
| `JWT_EXPIRES_IN` | Token expiration time | `1d` |

Run the database initialization script:

```bash
npm run db:init
```

This command creates the required database tables and index using the SQL schema. Make sure the PostgreSQL database already exists before running it.

Start the backend development server:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

For a production build:

```bash
npm run build
npm start
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` and configure the API URL:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

## API Endpoints

All API endpoints use the `/api` prefix.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new user | No |
| POST | `/api/auth/login` | Log in a user | No |
| GET | `/api/auth/me` | Get current user details | Required |

### Notes

All note endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Get all notes |
| GET | `/api/notes/:id` | Get a note by ID |
| POST | `/api/notes/create` | Create a new note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

## Running Tests

### Backend Tests

From the `backend` directory:

```bash
npm test
```

To generate coverage reports:

```bash
npm run test:coverage
```

### Frontend Tests

From the `frontend` directory:

```bash
npm test
```

To generate coverage reports:

```bash
npm run test:coverage
```

Coverage reports are generated locally and are not committed to the repository.

## Project Structure

```text
cohort-10-mern-19655-atiqua/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   └── test/
│
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── __tests__/
│
└── README.md
```

## Design Decisions

- **PostgreSQL with `pg`:** The backend uses PostgreSQL with direct SQL queries through the `pg` library. This keeps database operations explicit and avoids adding an ORM.
- **JWT authentication:** Users log in and receive a token. Protected frontend routes and backend middleware help prevent unauthenticated access.
- **User-specific notes:** Note operations are handled through authenticated routes so users can manage their own notes.
- **Coverage exclusions:** Some files, such as application entry points, configuration, database setup, and route wiring, are excluded from unit test coverage because they mainly connect application components rather than contain isolated business logic.

## Internship

Developed as part of the **10Pearls Shine Internship Program – Cohort 10 (MERN Stack)**.