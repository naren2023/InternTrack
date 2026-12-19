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
- Deliver application analytics with interactive charts.
- Enforce per-user data isolation using JWT authentication and Mongoose references.

---

## Key Features

### Authentication & Security

- User registration and login with `bcryptjs` password hashing (12 salt rounds).
- Stateless JWT authentication (Bearer header + HttpOnly cookie support).
- Protected frontend routes and Express middleware.
- Profile management (view stats, update name, logout).
- Per-user ownership checks on every application read, update, and delete.
- IP-based rate limiting on login and registration endpoints.
- Request validation and centralized error handling.

### Interactive Dashboard

- KPI cards: Total, Applied, Shortlisted, Interview, Rejected, and Selected.
- Response rate summary.
- Application status distribution donut chart using Recharts.
- Six-month application activity bar chart using Recharts.
- Recent applications table.
- Upcoming interviews card.

### Application Management (Full CRUD)

- Track company name, job role, job type, location, application date, status, job description, personal notes, interview date, and interview details.
- Debounced search across company, role, location, and notes.
- Filter by status and job type.
- Sort by applied date, interview date, company name, or status.
- Ascending and descending sorting.
- Confirmation modal before deleting a record.

### Interview Tracker

- Dedicated interview tracking view.
- Interviews grouped into **Upcoming**, **Pending Scheduling**, and **Past**.

### Responsive Modern UI

- SaaS-style sidebar layout.
- Mobile drawer navigation.
- Loading and empty states.
- Toast notifications.
- Inline validation errors.
- Responsive layouts for different screen sizes.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React |
| Backend | Node.js, Express.js, express-validator, Helmet, CORS, Morgan, dotenv |
| Database | MongoDB Atlas, Mongoose |
| Authentication & Security | JSON Web Tokens (JWT), bcryptjs |
| Testing | Jest, Supertest |

---

## Architecture Overview

```mermaid
flowchart LR
    A[React + Vite Frontend] -->|Axios HTTP Requests + JWT| B[Express REST API]
    B --> C[Authentication and Validation Middleware]
    C --> D[MVC Controllers]
    D --> E[Mongoose Models]
    E --> F[(MongoDB Atlas)]
```

The backend follows a clean **MVC architecture**:

- `config/` – MongoDB Atlas connection setup.
- `models/` – Mongoose schemas, validation, and indexes (`User.js`, `Application.js`).
- `middleware/` – JWT protection, request validation, and centralized error handling.
- `controllers/` – Business logic for authentication, applications, and dashboard aggregations.
- `routes/` – REST endpoint declarations and validation rules.
- `utils/` – JWT token signing and cookie options.
- `tests/` – Jest and Supertest API integration test suite.

### Application Request Flow

1. The user performs an action through the React frontend.
2. Axios sends an HTTP request to the Express REST API.
3. Express routes direct the request to the appropriate middleware and controller.
4. Authentication and validation middleware verify the request.
5. Controllers execute the required business logic.
6. Mongoose communicates with MongoDB Atlas.
7. The backend returns a JSON response to the frontend.
8. React updates the interface based on the response.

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
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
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
│
├── screenshots/
├── .gitignore
├── CODE0_USAGE.md
└── README.md
```

---

## Database Schema

### User Collection

| Field | Type | Description |
|---|---|---|
| `name` | String | Required, trimmed, 2–80 characters |
| `email` | String | Required, unique, lowercase, validated email |
| `password` | String | Required, minimum 6 characters, bcrypt-hashed, `select: false` |
| `createdAt` / `updatedAt` | Date | Managed through Mongoose timestamps |

### Application Collection

| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId | Reference to User, required and indexed |
| `companyName` | String | Required, trimmed, maximum 120 characters |
| `jobRole` | String | Required, trimmed, maximum 120 characters |
| `jobType` | String | Internship, Full-time, Part-time, Contract, Remote |
| `location` | String | Required, trimmed, maximum 120 characters |
| `applicationDate` | Date | Required, defaults to current date |
| `status` | String | Applied, Shortlisted, Interview, Rejected, Selected |
| `description` | String | Optional, maximum 3000 characters |
| `notes` | String | Optional, maximum 2000 characters |
| `interviewDate` | Date | Optional, null when not scheduled |
| `interviewDetails` | String | Optional, maximum 1000 characters |
| `createdAt` / `updatedAt` | Date | Managed through Mongoose timestamps |

### Database Indexes

Compound indexes are used to support common user-scoped queries:

- `{ userId: 1, applicationDate: -1 }`
- `{ userId: 1, status: 1 }`
- `{ userId: 1, interviewDate: 1 }`
- `{ userId: 1, companyName: 1, jobRole: 1 }`

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Server and database connection status |

### Authentication APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user and return authentication details |
| POST | `/auth/login` | Public | Authenticate a user |
| POST | `/auth/logout` | Public | Clear the session cookie |
| GET | `/auth/me` | Private | Get the authenticated user's profile |
| PUT | `/auth/me` | Private | Update the authenticated user's name |

### Application APIs

All application endpoints are private and require authentication using a Bearer token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/applications` | List the logged-in user's applications |
| POST | `/applications` | Create a new application |
| GET | `/applications/stats` | Retrieve dashboard statistics and analytics |
| GET | `/applications/:id` | Retrieve a single application with ownership verification |
| PUT | `/applications/:id` | Update an application with ownership verification |
| DELETE | `/applications/:id` | Delete an application with ownership verification |

### Supported Application Query Parameters

- `search` – Search across supported application fields.
- `status` – Filter by application status.
- `jobType` – Filter by job type.
- `hasInterview` – Filter applications based on interview scheduling.
- `sortBy` – Sort using supported fields.
- `order` – Specify ascending or descending order.

Invalid or unsupported query parameters are rejected through request validation.

---

## Environment Setup

### Backend Environment Variables

Copy `server/.env.example` to `server/.env` and configure your own values.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Optional authentication rate-limit configuration:

```env
AUTH_RATE_LIMIT_MAX=10
AUTH_RATE_LIMIT_WINDOW_MS=900000
```

### Frontend Environment Variables

Create `client/.env` if required by your frontend configuration:

```env
VITE_API_URL=/api
```

Use the variable names defined in the actual project configuration.

### Generate a Secure JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Security Note:** Never commit `.env` files, database credentials, or private JWT secrets. The `.gitignore` file should exclude actual environment files while retaining `.env.example`.

---

## Installation & Running Locally

### Prerequisites

- Node.js and npm.
- MongoDB Atlas account or a local MongoDB instance.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/naren2023/InternTrack.git
cd InternTrack
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment

Create `server/.env` using the variables described in the Environment Setup section.

### 4. Start the Backend

```bash
npm run dev
```

The Express server connects to MongoDB before listening on `http://localhost:5000`.

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite. The default development URL is:

```text
http://localhost:5173
```

---

## Testing

The backend uses Jest and Supertest for automated API testing.

The test coverage includes:

1. User registration and duplicate email rejection.
2. Valid and invalid login credentials.
3. Protected route authorization checks.
4. Fetching the authenticated user's profile.
5. Creating applications and invalid input validation.
6. Listing applications with search and status filters.
7. Updating applications.
8. Dashboard statistics aggregation.
9. User data isolation.
10. Deleting applications.
11. Invalid ObjectId error handling.
12. Logout endpoint response.
13. Authentication rate limiting.
14. Application query validation and filtering regression cases.

### Run Backend Tests

```bash
cd server
npm test
```

### Build the Frontend

```bash
cd client
npm run build
```

### Recorded Development Verification

The following results were recorded during separate development and verification activities:

- **Backend baseline verification:** 2/2 suites and 24/24 tests passed.
- **Authentication rate-limiting activity:** 3 suites and 26/26 tests passed.
- **Application query validation activity:** 3 suites and 29/29 tests passed.
- **Frontend production build:** Reported successful during development.
- **Browser testing:** Reported successful for 12 application workflows, including registration, dashboard, CRUD operations, search, filters, interview tracking, profile, logout, invalid login, and mobile responsiveness.

These are results from their respective verification activities, not a claim that all three test counts belong to one test run. Run the current project test and build commands to reproduce the results.

---

## Screenshots

Application screenshots are stored in the `screenshots/` directory.

### Login Page

![Login Page](screenshots/login.png)

### Registration Page

![Registration Page](screenshots/register.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Applications

![Applications](screenshots/applications.png)

### Interview Tracker

![Interview Tracker](screenshots/interviews.png)

### Profile

![Profile](screenshots/profile.png)

---

## Code0-Assisted Development

Code0 was used as an AI development assistant during selected development activities. I reviewed the suggested changes, examined the relevant source files, and independently verified the implementation.

### 1. Architecture Analysis

- Used Code0 to analyze the frontend and backend project structure.
- Reviewed authentication flow, API request lifecycle, MVC architecture, and MongoDB models.
- Independently examined the source files to understand the application architecture.
- **Outcome:** Improved understanding of the existing codebase. No source files were modified during this activity.

### 2. Authentication Security – Rate Limiting

- Used Code0 to identify missing rate limiting on login and registration endpoints.
- Implemented configurable IP-based rate limiting.
- Added support for HTTP 429 responses and Retry-After headers.
- Independently reviewed the middleware, authentication routes, and regression tests.
- **Verification:** 3 test suites and 26 tests passed for this activity.
- **Limitation:** The rate limiter uses in-memory storage and requires a shared store for multi-instance deployment.

### 3. Application Query Validation and Filtering

- Used Code0 to analyze application search, filtering, and sorting behavior.
- Implemented strict query parameter validation and safe sorting rules.
- Improved handling of search terms and interview filters.
- Independently reviewed the controller, routes, frontend changes, and regression tests.
- **Verification:** 3 test suites and 29 tests passed for this activity.

These activities helped improve code understanding, authentication security, and application query handling while maintaining independent review and verification.

For more details, see [CODE0_USAGE.md](./CODE0_USAGE.md).

---

## Future Enhancements

- Email reminders for upcoming interviews using Nodemailer and scheduled jobs.
- Resume and cover letter attachments per application using cloud storage.
- Kanban drag-and-drop board view for moving applications across stages.
- CSV and PDF export of application history.
- Chrome extension to save job postings with one click.

---

## Author

**Narendra**

GitHub: [https://github.com/naren2023](https://github.com/naren2023)

Project Repository: [InternTrack](https://github.com/naren2023/InternTrack)

---

*Developed as part of the Frigga Cloud Software Developer Intern Assessment.*
