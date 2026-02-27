# 🌌 Brahmanda — Frontend

> React + TypeScript + Vite single-page application — the visual interface for exploring NASA exoplanet data and running AI predictions.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Installation & Running](#installation--running)
- [Pages & Routing](#pages--routing)
- [State Management](#state-management)
- [Component Architecture](#component-architecture)
- [API Layer](#api-layer)

---

## Overview

The frontend is a **React 19** SPA built with **Vite 7** that delivers:

- 🌠 **Interactive 3D planet visualization** using Three.js and React Three Fiber
- 📊 **Real-time dashboard** with Recharts showing disposition distributions
- 🔭 **Paginated Kepler & TESS dataset exploration** with filtering and sorting
- 🤖 **AI prediction form** — submit 16 photometric features and get instant exoplanet classification
- 📚 **Personal research notebook** — annotate and manage your prediction history
- 🔐 **JWT-authenticated** protected routes with Zustand state persistence

---

## Tech Stack

| Library | Version | Purpose |
|---|---|---|
| React | 19.1.0 | UI framework |
| TypeScript | ~5.8 | Type safety |
| Vite | ^7.0.0 | Build tool & dev server |
| Tailwind CSS | ^4.1.11 | Utility-first styling |
| React Router | ^7.6.3 | Client-side routing |
| Axios | ^1.10.0 | HTTP client |
| TanStack Query | ^5.81.5 | Server state & caching |
| Zustand | ^5.0.6 | Global client state (auth) |
| Framer Motion | ^12.18.1 | Page transitions & animations |
| Three.js | ^0.177.0 | 3D WebGL rendering |
| @react-three/fiber | ^9.1.2 | React renderer for Three.js |
| @react-three/drei | ^10.3.4 | Three.js helpers |
| Recharts | ^2.15.3 | Chart components |
| React Hook Form | ^7.57.0 | Form state management |
| Zod | ^3.25.61 | Schema validation |
| Radix UI | various | Accessible headless components |
| Lucide React | ^0.511.0 | Icon set |

---

## Project Structure

```
src/
├── api.ts                    # Axios instance with JWT interceptors
├── App.tsx                   # Root router config
├── main.tsx                  # Entry point
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx     # Authenticated shell (sidebar + header)
│   │   ├── AuthLayout.tsx    # Centered card for login/signup
│   │   ├── Header.tsx        # Top bar with user menu
│   │   ├── PublicLayout.tsx  # Landing page wrapper
│   │   └── Sidebar.tsx       # Navigation sidebar
│   ├── shared/
│   │   ├── AnimatedPageWrapper.tsx    # Framer Motion page fade
│   │   ├── ExoplanetVisualizer.tsx    # Three.js 3D planet sphere
│   │   ├── LiveCounter.tsx            # Animated stat counter
│   │   ├── LoadingScreen.tsx          # Full-screen spinner
│   │   ├── PageHeader.tsx             # Consistent page titles
│   │   └── ProtectedRoute.tsx         # Auth guard HOC
│   └── ui/                   # Radix-based design system components
│       ├── button.tsx, card.tsx, dialog.tsx, input.tsx
│       ├── select.tsx, table.tsx, tabs.tsx, tooltip.tsx
│       └── ...
├── hooks/
│   └── useDebounce.ts        # Debounce hook for search inputs
├── lib/
│   └── utils.ts              # Tailwind cn() helper
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── SignupPage.tsx
│   ├── dashboard/
│   │   └── DashboardPage.tsx # Stats, charts, recent activity
│   ├── kepler/
│   │   ├── KeplerPage.tsx        # Paginated KOI list with filters
│   │   └── KeplerDetailPage.tsx  # Single KOI detail view
│   ├── landing/
│   │   └── LandingPage.tsx   # Public marketing page
│   ├── my-research/
│   │   ├── MyResearchPage.tsx       # User's saved predictions
│   │   └── EditAnnotationModal.tsx  # Annotation editor
│   ├── search/
│   │   └── SearchPage.tsx    # Cross-dataset search
│   ├── settings/
│   │   └── SettingsPage.tsx
│   └── tess/
│       ├── TessPage.tsx          # Paginated TOI list
│       └── TessDetailPage.tsx    # Single TOI detail view
├── services/
│   └── stabilityApiService.ts    # Stability AI image generation
├── store/
│   └── authStore.ts          # Zustand auth state (token, user, logout)
└── types/
    └── index.ts              # Shared TypeScript interfaces
```

---

## Environment Variables

Create `.env` in the `frontend/` directory:

```env
# Backend API base URL (no trailing slash)
VITE_API_BASE_URL=http://localhost:8000/api/v1

# Stability AI key (for planet image generation, optional)
VITE_STABILITY_API_KEY=sk-...
```

> ⚠️ All Vite env vars must be prefixed with `VITE_` to be exposed to the browser.

---

## Installation & Running

```bash
cd frontend

# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Type-check
npm run tsc --noEmit

# Lint
npm run lint

# Production build
npm run build

# Preview production build locally
npm run preview
```

---

## Pages & Routing

| Route | Component | Auth Required | Description |
|---|---|---|---|
| `/` | `LandingPage` | No | Public landing page |
| `/login` | `LoginPage` | No | Email + password login |
| `/signup` | `SignupPage` | No | New account registration |
| `/app/dashboard` | `DashboardPage` | ✅ | Stats, charts, recent predictions |
| `/app/datasets/kepler` | `KeplerPage` | ✅ | Browse Kepler KOIs |
| `/app/datasets/kepler/:id` | `KeplerDetailPage` | ✅ | Kepler object detail |
| `/app/datasets/tess` | `TessPage` | ✅ | Browse TESS TOIs |
| `/app/datasets/tess/:id` | `TessDetailPage` | ✅ | TESS object detail |
| `/app/search` | `SearchPage` | ✅ | Search Kepler + TESS |
| `/app/predict` | *(prediction form)* | ✅ | Run AI prediction |
| `/app/my-research` | `MyResearchPage` | ✅ | Saved predictions history |
| `/app/settings` | `SettingsPage` | ✅ | User settings |

Protected routes are wrapped with `<ProtectedRoute>` — unauthenticated users are redirected to `/login`.

---

## State Management

### Zustand Auth Store (`store/authStore.ts`)

```typescript
interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  initialize: () => Promise<void>;  // restores from localStorage + validates token
}
```

Token is persisted to `localStorage`. On app load, `initialize()` calls `GET /auth/users/me` to validate the token.

### TanStack Query

Server data (datasets, predictions) is fetched and cached via TanStack Query v5. Cache keys are per-page/per-filter so navigating back is instant.

---

## Component Architecture

### `ExoplanetVisualizer`
A Three.js sphere rendered with React Three Fiber. Accepts `planetType` and `radius` props and adjusts color/size accordingly. Used on prediction result pages.

### `LiveCounter`
Animates a number from 0 to a target value over 1.5s using `requestAnimationFrame`. Used on the landing page to show dataset counts.

### `ProtectedRoute`
```tsx
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>
```
Checks `authStore.isAuthenticated` — redirects to `/login` if false, otherwise renders children.

### Design System (`components/ui/`)
All UI primitives are built on **Radix UI** with **Tailwind CSS** styling via `cn()` (class-variance-authority). Components: `Button`, `Card`, `Dialog`, `Input`, `Label`, `Select`, `Separator`, `Skeleton`, `Table`, `Tabs`, `Textarea`, `Tooltip`, `Alert`.

---

## API Layer

**`src/api.ts`** — single Axios instance:

```typescript
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,  // e.g. http://localhost:8000/api/v1
  headers: { 'Content-Type': 'application/json' }
});
```

**Request interceptor** — attaches `Authorization: Bearer <token>` from Zustand store.

**Response interceptor** — on 401, calls `logout()` and redirects to `/login`.
