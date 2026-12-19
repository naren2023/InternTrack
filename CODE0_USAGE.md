# AI-Assisted Development Log (CODE0_USAGE.md)

This file documents genuine AI-assisted development activities performed during the creation of **InternTrack – Smart Internship and Job Application Tracker** using the Antigravity coding agent. Every activity listed below was actually executed and verified in this workspace session.

---

## Activity 1: Project Scaffolding, Architecture Design & Backend MVC Implementation

- **Goal:** Establish a clean MERN folder structure and build the Express REST API with MVC separation, MongoDB schemas, JWT authentication, and request validation.
- **Prompt / Intent:** Build InternTrack from scratch using Express, Mongoose, JWT, `bcryptjs`, `express-validator`, and structured folders (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `utils/`, `tests/`).
- **Work Performed:**
  - Created the `InternTrack/client/`, `InternTrack/server/`, and `InternTrack/screenshots/` directory hierarchy.
  - Implemented `User` and `Application` Mongoose models with schema validation, password hashing pre-save hook (`bcryptjs`, 12 rounds), and compound indexes (`userId` + `applicationDate`, `status`, `interviewDate`, `companyName`/`jobRole`).
  - Removed a redundant `userSchema.index({ email: 1 }, { unique: true })` declaration after noting `unique: true` was already defined inline on the `email` field.
  - Implemented JWT generation/cookie helpers (`utils/token.js`), `protect` auth middleware (`middleware/authMiddleware.js`), `validateRequest` middleware (`middleware/validateRequest.js`), and centralized Mongoose/JWT error handling (`middleware/errorMiddleware.js`).
  - Built `authController.js` (`register`, `login`, `logout`, `getMe`, `updateMe`) and `applicationController.js` (CRUD with ownership checks, regex-escaped search, filtering, sorting, and MongoDB aggregation pipelines in `GET /api/applications/stats`).
  - Configured `server.js` to connect to MongoDB **before** binding port `5000`, plus graceful `SIGINT`/`SIGTERM` shutdown.
- **Verification:** Confirmed the Express app loads and mounts all routes without syntax/module errors via `node -e "const app=require('./app'); ..."`.

---

## Activity 2: Responsive React + Vite + Tailwind CSS SaaS Frontend

- **Goal:** Create a modern, responsive multi-page frontend connected to the backend API via Axios.
- **Prompt / Intent:** Build all 9 required pages (`Login`, `Register`, `Dashboard`, `Applications`, `AddApplication`, `EditApplication`, `ApplicationDetails`, `InterviewTracker`, `Profile`) with Tailwind CSS, React Router DOM, Axios, Recharts, and Lucide React.
- **Work Performed:**
  - Configured Vite dev proxy (`/api` → `http://localhost:5000`), Tailwind custom theme (`brand` indigo palette, `Inter` font), and reusable utility classes in `client/src/index.css`.
  - Built Axios instance with JWT Bearer request interceptor and 401 unauthorized event dispatch (`client/src/services/api.js`), plus `AuthContext`, `ToastContext`, and `useDebounce` hook.
  - Created reusable components: `Layout`, `Sidebar` (with mobile drawer), `ProtectedRoute`, `StatCard`, `StatusBadge`, `ApplicationForm`, `ConfirmModal`, `LoadingSpinner`, and `EmptyState`.
  - Built all 9 pages including Recharts donut chart (status distribution) and 6-month activity bar chart on `Dashboard`, debounced search/filter/sort table + mobile cards on `Applications`, grouped interview tracker, and profile management.
- **Verification:** Executed `npm run build` (`vite build`), which succeeded with **0 errors** across 2,079 transformed modules (`dist/index.html`, CSS, and JS bundles generated cleanly).

---

## Activity 3: Automated API Testing & Environment Security Setup

- **Goal:** Verify authentication guards, input validation, error handling, and safe environment configuration without exposing or fabricating secrets.
- **Prompt / Intent:** Generate a secure local `server/.env` without inventing MongoDB credentials, exclude secrets from Git, and run automated API tests honestly reporting what passed vs. what awaits a real database URI.
- **Work Performed:**
  - Created `server/.env.example`, `client/.env.example`, and a local `server/.env` containing a cryptographically generated 64-character hex `JWT_SECRET` (via `crypto.randomBytes(32).toString('hex')`) while preserving the `MONGO_URI` placeholder.
  - Authored `server/tests/api.test.js` (15 end-to-end CRUD, auth, stats, and cross-user isolation tests requiring a real MongoDB Atlas URI) and `server/tests/validation.test.js` (9 unit/middleware tests covering health check, 401 token guards, 400 validation errors, logout, and 404 handling).
  - Diagnosed and fixed two environment issues during verification: sandboxed `npm install` hanging due to restricted network access, and sandboxed Supertest hanging due to loopback socket restriction. Re-ran installs and `validation.test.js` outside the sandbox.
- **Verification:**
  - `server/tests/validation.test.js`: **9 passed, 9 total** (Jest + Supertest).
  - `server/tests/api.test.js`: Properly **failed** with a clear notice (`MONGO_URI` still uses placeholder credentials; 15 DB-dependent integration tests skipped until real Atlas credentials are supplied).
  - Ran a regex scan across source files confirming **zero hardcoded `mongodb+srv://` credentials** exist outside `server/.env`.

---

## Activity 4: Documentation & GitHub Readiness Audit

- **Goal:** Prepare clean submission documentation and verify sensitive files are excluded before uploading to a public repository.
- **Prompt / Intent:** Write a professional `README.md`, create `CODE0_USAGE.md` strictly from real work, configure `.gitignore`, and prepare the repo without pushing without user confirmation.
- **Work Performed:**
  - Authored `README.md` with project overview, architecture Mermaid diagram, folder structure, Mongoose schema tables, REST API reference, environment setup, run/test commands, and future enhancements.
  - Configured `.gitignore` to exclude `node_modules/`, `.env` files (while keeping `*.env.example`), `dist/`, `build/`, `coverage/`, logs, and editor files.
  - Documented exact verification outcomes and honest remaining setup items (supplying real `MONGO_URI` in `server/.env` and running `npm test` + live server smoke test).
- **Verification:** Verified `.gitignore` rules and project file layout with zero secrets exposed in documentation or source code.

---

## Activity 5: MongoDB Atlas Connection Diagnostics & Git Exclusion Check

- **Goal:** Safely inspect updated `server/.env` without printing credentials, diagnose Atlas connectivity, and verify Git ignores sensitive and build files.
- **Work Performed:**
  - Wrote a non-leaking validation script checking keys, SRV URI syntax, placeholder tokens, whitespace, quotes, and encoding in `server/.env`.
  - Detected that `JWT_SECRET` had been replaced with a 21-character placeholder string; replaced only `JWT_SECRET` with a fresh cryptographically random 64-character hex secret while preserving `MONGO_URI` untouched.
  - Tested Mongoose connection against `cluster0.tdolkdu.mongodb.net` (`interntrack` DB) with `config/db.js` (and separately tested with `?authSource=admin`).
  - Initialized local Git repository (`git init -b main`) and verified ignore rules with `git check-ignore -v` and `git status -uall --short` (no commit or push performed).
- **Verification Results:**
  - `MONGO_URI` syntax is valid (`username: narendrabalam2005_db_user`, `host: cluster0.tdolkdu.mongodb.net`, `db: interntrack`, 16-char alphanumeric password, no whitespace/encoding issues).
  - DNS resolution, TLS handshake, and Network Access succeeded; MongoDB Atlas rejected authentication with **`MongoServerError 8000: bad auth : authentication failed`**.
  - Confirmed via `git check-ignore -v`: `server/.env`, `server/node_modules/`, `client/node_modules/`, and `client/dist/` are ignored, while `.env.example` files remain ready to commit.

---

## Activity 6: Live Atlas Connection, Full Test Suite Pass & Browser E2E Verification

- **Goal:** Verify MongoDB Atlas connectivity after credential rotation, run all automated tests, start both servers live, and verify every core user flow end-to-end in the browser.
- **Work Performed:**
  - Confirmed Mongoose connected to `ac-gjj0uyf-shard-00-00.tdolkdu.mongodb.net/interntrack` using updated `server/.env` (credentials never printed).
  - Executed `npm test` in `server/` running both `tests/validation.test.js` (9 tests) and `tests/api.test.js` (15 tests).
  - Started backend dev server (`npm run dev` on `http://localhost:5000`) and frontend dev server (`npm run dev` on `http://localhost:5173`).
  - Executed a 12-step live browser verification covering unauthenticated redirect, registration, adding a `Frigga Cloud` application with future interview date, dashboard KPIs & Recharts charts, search/status filter/reset, editing status to `Selected`, Interview Tracker, Profile page, delete confirmation modal, logout, invalid login `401` inline error, console error audit, and 390×844 mobile responsiveness.
  - Cleaned up the temporary E2E test account (`e2e.verify.1219@interntrack.test`) from MongoDB Atlas and re-verified `server/.env` remains excluded by `.gitignore`.
- **Verification Results:**
  - **MongoDB Atlas:** Connected (`interntrack` database).
  - **Jest + Supertest:** **2/2 test suites passed, 24/24 tests passed** (25.467 s).
  - **Live Browser E2E:** **12/12 steps passed**; zero console errors; only expected `HTTP 401` from intentional wrong-password test; zero horizontal overflow at `390×844`.
  - **Atlas Cleanup:** Confirmed `0` remaining applications and removed temporary E2E user.
  - **Git Exclusion:** `git check-ignore -v` confirmed `server/.env`, `server/node_modules/`, `client/node_modules/`, and `client/dist/` remain ignored.
