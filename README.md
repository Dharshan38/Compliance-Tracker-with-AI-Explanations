# Clearmark — Compliance Tracker with AI Explanations (Frontend)

Modern React SaaS frontend featuring a clean light canvas (`#F6F7F9`), crisp white surfaces, a dark charcoal navigation sidebar (`#20262E`), muted blue accents (`#426BCE`), role-based access control (`OWNER` / `STAFF`), Recharts analytics, and a FastAPI-ready AI Compliance Assistant.

## Tech Stack

- **React + Vite**
- **Tailwind CSS v4**
- **React Router DOM** (with lazy-loaded route chunks & role-protected routes)
- **Axios** (dual API clients for Express & FastAPI)
- **Lucide React**
- **Recharts**

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

Configure backend origins in `.env` (no private API keys or DB secrets belong in frontend code):

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_AI_API_BASE_URL=http://localhost:8000/api/v1
VITE_USE_MOCK_DATA=true
```

- Keep `VITE_USE_MOCK_DATA=true` to explore the full UI with persistent client-side mock data (`src/data/mockData.js`).
- Set `VITE_USE_MOCK_DATA=false` when your **Node.js + Express** and **Python + FastAPI** services are live.

## Role Demo Access

On the Login page, use **Owner Demo** or **Staff Demo** (or the profile menu switcher inside the app) to preview role-based navigation and protected routes.

## Production Build

```bash
npm run build
npm run preview
```
