# Encore Frontend (`GVSU_SE530_EncoreFrontend`)

React + Vite single-page web application for **Encore** — a community-driven concert marketplace and social discovery platform built for GVSU SE 530 (Software Construction and Delivery).

---

## Features

- **Discover Events:** Browse all shows with live text search, genre filter chips, vertical mood filtering (`Happy`, `Sad`, `Angry`), a **"Filter out cancelled shows"** checkbox, and average star ratings.
- **Mood-Tinted Cover Artwork:** Uploaded event cover images automatically display a transparent tint matching the show's mood (yellow for Happy, blue for Sad, red for Angry) across Discover, Event Details, My Reservations, My Shows, Dashboard, and live form previews.
- **Event Details & Reservations:** View venue details, live weather forecast, clickable Google Maps directions, attendee lists, persistent comment threads, and a dynamic **seat-selection slider** (`1` up to the organizer's `Max Reservation per User` or remaining seats).
- **Event Ratings (0–5 Half-Star System):** Attendees who reserved an event can click **"Rate this event"** on My Reservations or Event Details to submit/update a `0`–`5` rating in `0.5` increments (`0.5, 1.5, 2.5, 3.5, 4.5`) and see the live community average.
- **Post & Edit Shows:** Organizers can publish new shows or edit/cancel their existing shows, set a custom **Max Reservation per User**, and attach a cover image via **click/drag-and-drop file upload** (automatically resized & compressed client-side) or by **pasting an image URL**.
- **My Reservations:** Displays each booked show with a red **Cancelled** badge when cancelled, exact **`__ seats remaining`** counts, personal seat totals, and the **Rate this event** modal.
- **Account & Profile Management:** Sign up with a live strong-password checklist (8+ chars, uppercase, lowercase, number, special character), silent JWT token refresh via Axios interceptors, and an **Edit Profile** page to update name/username/email, change password, or permanently delete your account.

---

## Tech Stack

- **UI & Bundler:** React 19, Vite 8, React Router v6, Fluent UI Icons
- **State Management:** Redux + Redux-Saga + Reselect
- **HTTP Client:** Axios (with automatic Bearer token injection and 401 refresh-token retry)
- **Linting & Testing:** ESLint (`--max-warnings=0`), Jest / React Testing Library
- **Containerization & Delivery:** Multi-stage `Dockerfile` (Node 22 → `nginx:alpine`), GitHub Actions CI/CD, GitHub Container Registry (`ghcr.io`)

---

## Running Locally for Development

> **Note:** The frontend connects to the Encore backend API at `http://127.0.0.1:8000/api/v1/` (configured in `encore/src/services/api/apiConstants.js` and `encore/src/services/auth/auth.api.js`). Make sure the backend is running first (see `GVSU_SE530_EncoreServicePeer/README.md`).

### Prerequisites
- **Node.js 22+** (or Node 20.19+) and `npm`

### Commands (run inside the `encore/` folder)

```bash
cd encore
npm install --legacy-peer-deps
npm start
```

Open **http://localhost:5173** in your browser.

### Available Scripts (inside `encore/`)

| Script | Description |
| --- | --- |
| `npm start` | Starts the Vite development server with hot module reload |
| `npm run lint` | Runs ESLint on `src/` (fails on any error or warning) |
| `npm test -- --watchAll=false` | Runs the unit test suite once |
| `npm run build` | Compiles the optimized production bundle into `encore/dist/` |

---

## Running with Docker (Production CD Image)

### Option 1 — Full Stack (Recommended)
The easiest way to run the entire Encore application (PostgreSQL + Backend + Frontend) is via `docker-compose.yml` in the backend repository (`GVSU_SE530_EncoreServicePeer`), which automatically pulls and starts the CD-published image `ghcr.io/blessedneelesh/gvsu_se530_encorefrontend:latest` on **http://localhost:5173**:

```bash
cd GVSU_SE530_EncoreServicePeer
docker compose pull
docker compose up -d
```

### Option 2 — Frontend Container Standalone
To pull and run just the frontend Docker image (assuming the backend is already running on port `8000`):

```bash
docker pull ghcr.io/blessedneelesh/gvsu_se530_encorefrontend:latest
docker run --rm -p 5173:80 ghcr.io/blessedneelesh/gvsu_se530_encorefrontend:latest
```

Or build it locally from this repository root:

```bash
docker build -t encore-frontend:local .
docker run --rm -p 5173:80 encore-frontend:local
```

---

## Application Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | Login | Sign in to Encore |
| `/signup` | SignupPage | Register a new account with live password validation |
| `/dashboard` | DashboardPage | Overview and upcoming show previews |
| `/discover` | DiscoverPage | Search, genre/mood filters, hide-cancelled toggle, ratings |
| `/events/:eventId` | EventDetailsPage | Full show details, weather/Maps, seat slider, rating, comments |
| `/events/:eventId/edit` | PostShowPage (Edit mode) | Edit an existing show (owner only) |
| `/post-show` | PostShowPage | Create a new show with cover upload & per-user seat cap |
| `/organizer` | OrganizerPage | Manage and edit shows you created ("My Shows") |
| `/reservations` | ReservationsPage | Track booked shows, remaining seats, and rate events |
| `/profile/edit` | EditProfilePage | Update profile info, change password, or delete account |

---

## Project Structure

```text
GVSU_SE530_EncoreFrontend/
├── .github/workflows/
│   ├── ci.yml                     # Node 22 lint, test, vite build & Docker build check
│   └── cd.yml                     # Publishes production Nginx Docker image to ghcr.io
├── Dockerfile                     # Multi-stage build (Node 22 builder -> nginx:alpine)
├── nginx.conf                     # SPA routing config (try_files -> /index.html)
└── encore/
    ├── package.json
    ├── vite.config.mjs
    └── src/
        ├── app/                   # App shell, header/profile dropdown, routes, app.css
        ├── components/            # Reusable UI components (StarRating & RatingModal)
        ├── hooks/                 # useConcerts custom Redux hook
        ├── pages/                 # Discover, EventDetails, PostShow, Organizer, Reservations, EditProfile, Signup
        ├── redux/                 # auth & concerts actions, reducers, sagas, selectors
        ├── services/              # Axios apiClient (with token refresh), API modules, mappers
        └── utils/                 # Shared password complexity validator
```

---

## CI/CD Pipeline

- **CI (`.github/workflows/ci.yml`):** Triggers on every push and pull request to `main`. Installs dependencies with Node 22 (`npm ci --legacy-peer-deps`), runs ESLint (`--max-warnings=0`), runs Jest tests, builds the Vite production bundle (`npm run build`), and verifies the multi-stage `Dockerfile` build (`docker-build-check`).
- **CD (`.github/workflows/cd.yml`):** Triggers automatically only when `CI` succeeds on `main`. Builds the multi-stage Node/Nginx production image from the verified commit SHA and publishes `ghcr.io/blessedneelesh/gvsu_se530_encorefrontend:latest` and `:sha-<commit>` to GitHub Container Registry.
