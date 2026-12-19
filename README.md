# InternTrack – Smart Internship & Job Application Tracker

InternTrack is a full-stack MERN web application designed for college students and early-career developers to track internship and job applications, manage interview schedules, and visualize application analytics in one clean SaaS workspace.

> Built for the **Frigga Cloud Software Developer Intern Assessment**.

---

## Problem Statement

Students applying to dozens of internships and graduate roles often rely on scattered spreadsheets, emails, and notes. It becomes easy to miss interview dates, forget follow-ups, or lose visibility into which stage each application is in.

## Objectives

- Provide a centralized, secure dashboard for managing internship and job applications.
- Support complete CRUD operations with search, filtering, and sorting.
- Track interview dates, meeting links, job descriptions, and personal notes.
- Deliver real-time application analytics with interactive charts.
- Enforce strict per-user data isolation using JWT authentication and Mongoose references.

---

## Key Features

- **Authentication & Security**
  - User registration and login with `bcryptjs` password hashing (12 salt rounds).
  - Stateless JWT authentication (Bearer header + HttpOnly cookie support).
  - Protected frontend routes and Express middleware.
  - Profile management (view stats, update name, logout).
  - Per-user ownership checks on every application read, update, and delete.
- **Interactive Dashboard**
  - Live KPI cards: Total, Applied, Shortlisted, Interview, Rejected, and Selected.
  - Response rate summary banner.
  - Application status distribution donut chart (Recharts).
  - 6-month application activity bar chart (Recharts).
  - Recent applications table and upcoming interviews card.
- **Application Management (Full CRUD)**
  - Track company name, job role, job type, location, application date, status, job description, personal notes, interview date, and interview details.
  - Debounced search across company, role, location, and notes.
  - Filter by status and job type; sort by applied date, interview date, company name, or status (ascending/descending).
  - Confirmation modal before deleting any record.
- **Interview Tracker**
  - Dedicated view grouped into **Upcoming**, **Pending Scheduling**, and **Past** interviews.
- **Responsive Modern UI**
  - SaaS-style sidebar layout with mobile drawer navigation, loading states, empty states, toast notifications, and inline validation errors.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React |
| Backend | Node.js, Express.js, express-validator, Helmet, CORS, Morgan, dotenv |
| Database | MongoDB Atlas, Mongoose |
| Auth & Security | JSON Web Tokens (JWT), bcryptjs |
| Testing | Jest, Supertest |

---

## Architecture Overview

```mermaid
flowchart LR
    A[React + Vite Frontend\nhttp://localhost:5173] -->|Axios + JWT Bearer| B[Express REST API\nhttp://localhost:5000/api]
    B --> C[Auth & Validation Middleware]
    C --> D[MVC Controllers]
    D --> E[(MongoDB Atlas\nUser & Application Collections)]
```

The backend follows a clean **MVC architecture**:
- `config/` – MongoDB Atlas connection setup (`db.js`)
- `models/` – Mongoose schemas with validation and indexes (`User.js`, `Application.js`)
- `middleware/` – JWT protection, request validation, and centralized error handling
- `controllers/` – Business logic for auth, applications, and dashboard aggregations
- `routes/` – REST endpoint declarations with `express-validator` rules
- `utils/` – JWT token signing and cookie options
- `tests/` – Jest + Supertest API integration test suite

---

## Project Structure

```text
InternTrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── AddApplication.jsx
│   │   │   ├── ApplicationDetails.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EditApplication.jsx
│   │   │   ├── InterviewTracker.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   └── authService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateRequest.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   └── token.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── screenshots/
├── .gitignore
├── CODE0_USAGE.md
└── README.md
```

---

## Database Schema

### `User` Collection
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–80 characters |
| `email` | String | Required, unique, lowercase, validated email |
| `password` | String | Required, min 6 chars, bcrypt-hashed, `select: false` |
| `createdAt` / `updatedAt` | Date | Managed via Mongoose timestamps |

### `Application` Collection
| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId | Ref: `User`, required, indexed |
| `companyName` | String | Required, trimmed, max 120 chars |
| `jobRole` | String | Required, trimmed, max 120 chars |
| `jobType` | String | Enum: `Internship`, `Full-time`, `Part-time`, `Contract`, `Remote` |
| `location` | String | Required, trimmed, max 120 chars |
| `applicationDate` | Date | Required, defaults to current date |
| `status` | String | Enum: `Applied`, `Shortlisted`, `Interview`, `Rejected`, `Selected` |
| `description` | String | Optional, max 3000 chars |
| `notes` | String | Optional, max 2000 chars |
| `interviewDate` | Date | Optional (`null` when not scheduled) |
| `interviewDetails` | String | Optional, max 1000 chars |
| `createdAt` / `updatedAt` | Date | Managed via Mongoose timestamps |

Compound indexes: `{ userId: 1, applicationDate: -1 }`, `{ userId: 1, status: 1 }`, `{ userId: 1, interviewDate: 1 }`, `{ userId: 1, companyName: 1, jobRole: 1 }`.

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server and database connection status |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register user, hash password, return JWT + user |
| `POST` | `/auth/login` | Public | Authenticate user, return JWT + user |
| `POST` | `/auth/logout` | Public | Clear session cookie and confirm logout |
| `GET` | `/auth/me` | Private | Get currently authenticated user |
| `PUT` | `/auth/me` | Private | Update authenticated user's name |

### Applications (All Private – require `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/applications` | List user's applications (query: `search`, `status`, `jobType`, `hasInterview`, `sortBy`, `order`) |
| `POST` | `/applications` | Create a new application for the logged-in user |
| `GET` | `/applications/stats` | Aggregated counts, response rate, distribution, 6-month trend, recent apps & upcoming interviews |
| `GET` | `/applications/:id` | Retrieve single application (owner verified) |
| `PUT` | `/applications/:id` | Update application (owner verified) |
| `DELETE` | `/applications/:id` | Delete application (owner verified) |

---

## Environment Setup

Copy `server/.env.example` to `server/.env` and fill in your real MongoDB Atlas URI and a secure random `JWT_SECRET`:

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER_HOST/interntrack?retryWrites=true&w=majority
JWT_SECRET=YOUR_RANDOM_64_CHAR_HEX_SECRET
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

To generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Optional frontend configuration (`client/.env`):
```env
VITE_API_URL=/api
```

> **Security Note:** Never commit `.env` files or database credentials. `.gitignore` already excludes all `.env` files except `.env.example`.

---

## Installation & Running Locally

### 1. Backend
```bash
cd server
npm install
npm run dev
```
The Express server connects to MongoDB Atlas **before** listening on `http://localhost:5000`.

### 2. Frontend (separate terminal)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Testing

The backend includes a Jest + Supertest integration suite covering:
1. User registration and duplicate email rejection.
2. Valid and invalid login credentials.
3. Protected route authorization checks (`401`).
4. Fetching current user profile (`/api/auth/me`).
5. Creating applications and invalid input validation (`400`).
6. Listing applications with search and status filters.
7. Updating applications.
8. Dashboard statistics aggregation accuracy.
9. User data isolation (`403` when User B accesses/edits/deletes User A's record).
10. Deleting applications and verifying `404` afterward.
11. Invalid ObjectId error handling (`400`).
12. Logout endpoint response.

Run all tests (unit + MongoDB integration suite):
```bash
cd server
npm test
```

Latest verified test results:
- **Backend Jest Suite (`npm test`):** **2/2 suites passed, 24/24 tests passed** (`tests/validation.test.js`: 9/9 passed, `tests/api.test.js`: 15/15 passed against live MongoDB Atlas).
- **Frontend Production Build (`npm run build`):** **Passed** (2,079 modules transformed, 0 errors).
- **Live Browser End-to-End Verification:** All 12 flows passed on `http://localhost:5173` proxied to `http://localhost:5000` (unauthenticated redirect, registration, dashboard KPIs & Recharts donut/bar charts, add application, search/filter/reset, edit, Interview Tracker, Profile, delete confirmation modal, sign out, invalid login 401 inline alert, and mobile 390×844 responsiveness with zero console errors).

Build verification for the frontend:
```bash
cd client
npm run build
```

---

## Screenshots

Place application screenshots inside the `screenshots/` directory and link them here:

- `screenshots/login.png` – Login & Registration pages
- `screenshots/dashboard.png` – Analytics Dashboard with KPI cards and charts
- `screenshots/applications.png` – Searchable & filterable Applications table
- `screenshots/interviews.png` – Interview Tracker view
- `screenshots/profile.png` – User Profile page

---

## Future Enhancements

- Email reminders for upcoming interviews using Nodemailer / cron jobs.
- Resume & cover letter version attachments per application (Cloud Storage / S3).
- Kanban drag-and-drop board view for moving applications across stages.
- CSV / PDF export of application history.
- Chrome extension to save job postings with one click.
