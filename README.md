# Health Hub Frontend

This frontend is a Next.js + TypeScript single-page application for Health Hub. It provides authentication, appointment booking, lab request viewing, and prescription access through a unified dashboard.

## Features

- Next.js 14 app router
- Tailwind CSS styling
- Client-side authentication and token persistence
- Role-aware forms and navigation
- API integration with backend routes
- Lightweight UI states for loading and empty data

## Requirements

- Node.js 20+ (or compatible LTS)
- npm
- A running Health Hub backend API
- `NEXT_PUBLIC_API_URL` set to the backend API base URL

## Getting Started

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in `frontend` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Update the value if your backend runs on a different host, port, or deployed URL.

### 3. Run the development server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Build for production

```bash
npm run build
npm start
```

## Project Structure

- `app/layout.tsx` — global HTML layout and metadata
- `app/page.tsx` — main client-side dashboard component
- `app/globals.css` — global Tailwind and app-wide styles
- `app/types.ts` — shared TypeScript models and API response types
- `app/components/UIState.tsx` — reusable loading and empty-state UI components

## App Behavior

### Authentication

- Supports login and registration flows
- Stores JWT token and user profile in `localStorage`
- Displays role-specific data and controls based on `PATIENT`, `DOCTOR`, `PHARMACIST`, or `ADMIN`

### Dashboard Tabs

- `Appointments` — view and book health schedule entries
- `Labs` — view lab orders and submit lab requests (for doctors)
- `Pharmacy` — view prescriptions (pharmacists, doctors, admins)

### API Integration

Uses the backend API base URL from `NEXT_PUBLIC_API_URL` and sends JWT tokens in the `Authorization` header.

## Development Notes

- The frontend is fully client-side within the `app` router, using React hooks and effect-driven data loading.
- API routes are hardwired to `/api` endpoints and expect the backend to handle authentication and role-based access.
- `framer-motion` is used for subtle UX animation.
- `lucide-react` supplies iconography throughout the dashboard.

## Important Environment

- `NEXT_PUBLIC_API_URL` — base URL for backend API requests

Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Useful Commands

- `npm run dev` — start frontend in development mode
- `npm run build` — build the production app
- `npm start` — start the production server
- `npm run lint` — run Next.js linting
