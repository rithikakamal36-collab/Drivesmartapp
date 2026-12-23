# DriveSmart Web Application

A modern, responsive **React + Vite + TypeScript** web portal for **DriveSmart**, providing feature parity with the DriveSmart Android application while connecting directly to the existing **PHP REST APIs** (`C:\xampp\htdocs\drivesmart`) and shared **MySQL (`drivesmart`)** database.

---

## 1. Project Overview

DriveSmart enables learner drivers and driving school administrators to manage lessons, study traffic signs, take practice tests, and evaluate exam readiness:

- **Learner Portal**: Dashboard with upcoming session & test stats, driving slot booking, booking management (cancel/reschedule), practice tests with mandatory study reviewer gate, interactive 3D traffic sign & hand signal flashcards, AI eligibility prediction, and profile management.
- **Admin Portal**: Admin authentication, password reset, KPI overview, and searchable/filterable tables for all booked slots and registered learners.

---

## 2. Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router DOM v7 (`React.lazy` route-based code splitting)
- **HTTP Client**: Axios (centralized instance + unified error extraction)
- **Icons**: Lucide React + custom inline SVG traffic signs/hand signals
- **Backend (Unmodified)**: PHP 8.x (XAMPP Apache)
- **Database (Unmodified)**: MySQL / MariaDB (`drivesmart`)

---

## 3. System Architecture

```text
DriveSmart Android App ──┐
                         ├──▶ Existing PHP REST APIs (XAMPP /drivesmart) ──▶ Shared MySQL (`drivesmart`)
DriveSmart React Web ────┘              │
  (Vite proxy /api -> PHP)              └──▶ Optional Local Python ML API (127.0.0.1:5000/predict)
```

---

## 4. Folder Structure

```text
web-app/
├── .env
├── .env.example
├── index.html
├── package.json
├── vite.config.ts
├── README.md
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   └── ui/
    │       ├── Button.tsx
    │       ├── Card.tsx
    │       ├── EmptyState.tsx
    │       ├── Input.tsx
    │       ├── Modal.tsx
    │       ├── Skeleton.tsx
    │       ├── StatusBadge.tsx
    │       └── TrafficSignIcon.tsx
    ├── hooks/
    │   └── useDebounce.ts
    ├── layouts/
    │   ├── AdminLayout.tsx
    │   └── UserLayout.tsx
    ├── pages/
    │   ├── AdminDashboardPage.tsx
    │   ├── AdminForgotPasswordPage.tsx
    │   ├── AdminLoginPage.tsx
    │   ├── AiResultPage.tsx
    │   ├── BookSlotPage.tsx
    │   ├── FlashcardsPage.tsx
    │   ├── LandingPage.tsx
    │   ├── MyBookingsPage.tsx
    │   ├── PracticeTestsPage.tsx
    │   ├── ProfilePage.tsx
    │   ├── QuizPage.tsx
    │   ├── ReviewerPage.tsx
    │   ├── RoleSelectionPage.tsx
    │   ├── SubscriptionPage.tsx
    │   ├── UserDashboardPage.tsx
    │   ├── UserForgotPasswordPage.tsx
    │   ├── UserLoginPage.tsx
    │   └── UserSignupPage.tsx
    ├── routes/
    │   └── ProtectedRoute.tsx
    ├── services/
    │   ├── apiClient.ts
    │   ├── authService.ts
    │   ├── bookingService.ts
    │   ├── profileService.ts
    │   └── testService.ts
    ├── store/
    │   ├── AuthContext.tsx
    │   └── ToastContext.tsx
    ├── types/
    │   └── index.ts
    └── utils/
        ├── constants.ts
        └── formatters.ts
```

---

## 5. Android & Web Feature Comparison

| Feature / Module | Android Screen | Web Route | Status |
|---|---|---|---|
| Splash / Landing | `MainActivity` | `/` | Complete |
| Role Selection | `RoleSelectionActivity` | `/role` | Complete |
| User Login / Signup / Reset | `userlogin`, `user_signup`, `user_forgotpassword` | `/login`, `/signup`, `/forgot-password` | Complete |
| Admin Login / Reset | `AdminLoginActivity`, `AdminForgotPasswordActivity` | `/admin/login`, `/admin/forgot-password` | Complete (fixes Android forgot-password routing bug) |
| Subscription | `SubscriptionActivity` | `/subscription` | Web info view + Continue without Premium (Google Play Billing is Android-only) |
| User Dashboard | `HomeFragment` | `/dashboard` | Complete (live upcoming booking + live test stats) |
| Book Slot | `activity_book_slot` | `/book-slot` | Complete (past-today slots disabled, instructor profile preview) |
| My Bookings | `MyBookingsFragment` | `/bookings` | Complete (Upcoming/Completed/Cancelled tabs, cancel & reschedule modals) |
| Practice Tests Hub | `activity_practice_test` | `/tests` | Complete (live stats, review-first gate, test catalog) |
| Study Reviewer | `ReviewerActivity` | `/tests/:testId/review` | Complete |
| Quiz Runner | `activity_question` | `/tests/:testId/take` | Complete |
| AI Eligibility Result | `AiResultActivity` | `/ai-result` | Complete (graceful fallback if Python port 5000 is offline) |
| Flashcards | `FlashcardsActivity` | `/flashcards` | Complete (all 10 cards, 3D flip, mastery tracker) |
| Profile & Edit | `activity_profile` | `/profile` | Complete (avatar initials, stats, edit modal, logout) |
| Admin Dashboard | `AdminDashboardActivity` | `/admin/dashboard` | Complete (KPIs + searchable/filterable Bookings & Users tables) |

---

## 6. API Integration Documentation

All requests go through `src/services/apiClient.ts` (`VITE_API_BASE_URL=/api`, proxied in development to `VITE_PHP_BACKEND_URL=http://127.0.0.1/drivesmart`):

- **Auth**: `POST /login.php`, `POST /signup.php`, `POST /forgot_password.php`, `POST /admin_login.php`, `POST /admin_reset_password.php`
- **Bookings**: `POST /book_slot.php`, `GET /get_user_bookings.php`, `POST /cancel_booking.php`, `POST /reschedule_booking.php`
- **Tests & AI**: `GET /get_tests.php`, `GET /get_test_questions.php`, `POST /save_test_result.php`, `GET /get_user_test_stats.php`, `POST /predict_result.php`
- **Profile**: `GET /get_profile.php`, `POST /update_profile.php`
- **Admin**: `GET /admin_get_bookings.php`, `GET /admin_get_users.php`

---

## 7. Database Integration Overview

The web app shares the `drivesmart` MySQL database with the Android app without schema changes:
- `users`, `admins`, `bookings`, `tests_master`, `questions`, `user_test_results`.

---

## 8. AI, SLM and RAG Integration Details

- **AI Pass-Eligibility Prediction**: Integrated via `POST /predict_result.php`, which forwards `{ road_rules_score, traffic_rules_score }` to `http://127.0.0.1:5000/predict`. When both Traffic Signs and Road Rules tests have been completed in a session, the Quiz Runner navigates to `/ai-result` and displays Eligible / Not Eligible with confidence %. If the local Python service on port `5000` is offline, the UI displays an informative message and a **Retry Prediction** button.
- **SLM / RAG**: Not present in the DriveSmart Android app or PHP backend; not invented.

---

## 9. Installation & Execution

1. Ensure **XAMPP Apache** and **MySQL** (`drivesmart` database) are running.
2. Open a terminal in `web-app`:
   ```bash
   cd web-app
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## 10. Environment Variable Configuration

Configured in `.env` (see `.env.example`):

```env
VITE_API_BASE_URL=/api
VITE_PHP_BACKEND_URL=http://127.0.0.1/drivesmart
```

---

## 11. Production Deployment

1. Build the static bundle:
   ```bash
   npm run build
   ```
2. Serve `dist/` from Apache/Nginx (or copy to XAMPP `htdocs`) and configure either a reverse proxy `/api -> /drivesmart` or set `VITE_API_BASE_URL` to your PHP backend URL (ensuring CORS headers are enabled if served from a different origin).

---

## 12. Testing & Verification Report

Verified in this environment:
- `npm run build` (`tsc -b && vite build`): **Passed** with 0 TypeScript or bundler errors.
- `npm run lint` (`oxlint`): **Passed** with 0 errors.
- Vite dev proxy (`http://127.0.0.1:5173/api/...` → `http://127.0.0.1/drivesmart/...`): **Verified** live responses from `get_tests.php`, `get_profile.php`, and `admin_get_users.php` against the running XAMPP MySQL database.

Not run in an automated browser test:
- Interactive end-to-end UI flows (login, booking creation/reschedule/cancel, quiz submission, profile update, and live Python ML server on port 5000) should be manually exercised in your browser with XAMPP running.

---

## 13. Known Limitations

1. **Missing CORS headers on 3 PHP endpoints**: `get_profile.php`, `update_profile.php`, and `predict_result.php` omit `Access-Control-Allow-Origin`. Handled in development via the Vite `/api` proxy without modifying PHP.
2. **No backend JWT/session tokens**: Endpoints accept `email` / `user_id` directly; session state is stored client-side in `localStorage` matching Android's `SharedPreferences`.
3. **Test 1 question count mismatch**: `tests_master` lists `25` questions for Traffic Signs (`test_id = 1`), while `questions` contains `20` rows for `test_id = 1`.
4. **Admin bookings fields**: `admin_get_bookings.php` returns `id`, `user_name`, `phone`, `booking_date`, `booking_time`, and `status` (omits `instructor`, `vehicle`, and `user_email`).
5. **Google Play Billing**: `SubscriptionActivity` in-app purchases cannot run in a web browser; `/subscription` presents the plans and lets users continue to `/dashboard`.
6. **External Python ML server**: `/ai-result` requires the separate local Python service on `127.0.0.1:5000` to be running.
