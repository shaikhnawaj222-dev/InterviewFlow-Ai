# InterviewFlow.AI — Full-Stack AI Mock Interview Platform

A production-ready **MERN stack** AI interview preparation studio that parses candidate resumes, runs **timed technical and behavioral interviews** with live voice dictation, evaluates responses via **Google Gemini**, and generates printable analytics scorecards.

---

## Key Features

- **JWT Authentication & Authorization**:
  - Secure Sign Up / Sign In with `bcryptjs` password hashing (`10` salt rounds) and signed JWTs (`7d` expiry).
  - Route-level protection (`ProtectedRoute`) and role/ownership-based authorization (`isAuth`, `authorize(...roles)`).
  - Auth and AI endpoint rate limiting, security headers, and production error masking.
- **Resume Parsing (`pdf-parse` + `pdfjs-dist`)**:
  - Extracts skills, projects, and experience summaries from uploaded `.pdf`, `.txt`, or `.md` resumes (up to 5 MB).
  - Supports manual project/skill additions with inline client-side validation.
- **Timed AI Interview Sessions**:
  - Choose **3, 5, 10, or 15-minute** sessions (10 credits/minute) across **Technical** or **HR** modes and **Fresher / Mid-Level / Senior** difficulty.
  - Dynamic question generation grounded in the candidate's resume, experience, and difficulty—with non-repeating pagination (`/next-question`) so sessions never run out of questions before the timer ends.
- **Voice & Filler-Word Coaching**:
  - Browser Speech-to-Text dictation (`SpeechRecognition`), Text-to-Speech question playback (`speechSynthesis`), real-time mic waveform visualizer, and filler-word detection.
- **Analytics & Printable PDF Reports**:
  - Scores each answer across **Confidence**, **Communication**, and **Correctness** (0–10) with actionable feedback, ideal STAR/technical answer structures, Chart.js trend graphs, and print-ready PDF export.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, React Router v6, Chart.js, Axios, Lucide Icons, `pdfjs-dist` |
| **Backend** | Node.js, Express 4, MongoDB + Mongoose 8, `bcryptjs`, `jsonwebtoken`, Multer, `pdf-parse`, Razorpay SDK |
| **AI** | Google Gemini REST API (`gemini-3.5-flash-lite`) / OpenRouter with resilient rubric fallback |

---

## Project Structure

```text
interviewflow-ai-mern/
├── client/                     # React + Vite + Tailwind CSS v4 frontend
│   ├── public/                 # Static images, robots.txt, llms.txt
│   └── src/
│       ├── components/         # Navbar, Footer, AuthModal, ProtectedRoute, TimerRing, MicVisualizer, BreakdownCard, etc.
│       ├── context/            # AppContext (Auth, Theme, Credits, History, Live Session)
│       ├── pages/              # HomePage, SetupPage, LiveInterviewPage, ReportPage, HistoryPage, PricingPage
│       ├── services/           # api.js (Axios + JWT interceptors), resumeParser.js
│       └── utils/              # questionEngine.js (filler counter, ideal answer templates)
├── server/                     # Node.js + Express + MongoDB backend
│   ├── config/                 # db.js (MongoDB connection + auto-retry)
│   ├── controllers/            # authController, interviewController, paymentController
│   ├── middleware/             # authMiddleware (JWT + role authorization), uploadMiddleware
│   ├── models/                 # User, Interview, Payment
│   ├── routes/                 # authRoutes, interviewRoutes, paymentRoutes
│   └── services/               # aiService (Gemini/OpenRouter + fallback), resumeService
├── .gitignore
└── README.md
```

---

## Local Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd interviewflow-ai-mern
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your credentials:
- `MONGO_URI`: Local MongoDB (`mongodb://127.0.0.1:27017/interviewflow_ai`) or MongoDB Atlas URI
- `JWT_SECRET`: A strong random string (minimum 24 characters in production)
- `GEMINI_API_KEY`: Your Google AI Studio key (optional—built-in fallback rubric works without it)

Start the backend server:
```bash
npm run dev
```
Backend runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB health status |
| `POST` | `/api/auth/register` | Public | Register a new user (`1000` starter credits) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | JWT | Get current authenticated user |
| `POST` | `/api/interviews/analyze-resume` | JWT | Parse uploaded PDF/TXT/MD resume |
| `POST` | `/api/interviews/start` | JWT | Start a timed interview (`10 credits/min`) |
| `POST` | `/api/interviews/:id/answer` | JWT | Submit and evaluate an answer |
| `POST` | `/api/interviews/:id/next-question` | JWT | Generate non-repeating questions for active session |
| `POST` | `/api/interviews/:id/complete` | JWT | Finalize scores and mark interview completed |
| `GET` | `/api/interviews/history` | JWT | Fetch user's interview history |
| `GET` | `/api/interviews/:id` | JWT | Fetch a specific interview report |
| `DELETE` | `/api/interviews/:id` | JWT | Delete an interview from history |
| `POST` | `/api/payments/create-order` | JWT | Create Razorpay order |
| `POST` | `/api/payments/verify` | JWT | Verify Razorpay signature and credit account |

---

## Production Deployment

- **Backend (Render / Railway)**:
  - Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (24+ chars), `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, and `CLIENT_URL=https://your-frontend-domain`.
- **Frontend (Vercel / Netlify)**:
  - Set `VITE_API_URL=https://your-backend-domain/api` and build with `npm run build` (output: `dist/`).
