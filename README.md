# Kithulgala Rafting – Mobile-First Admin Dashboard (PWA)

Standalone Next.js 16 Progressive Web App designed so the business owner can edit **every section of the landing page** and manage bookings directly from a **mobile phone**.

## Quick Start
```bash
npm install
npm run dev
# Opens on http://localhost:3001
```

## Install on a Mobile Phone
- **Android (Chrome):** Open `https://admin.yourdomain.com`, tap the 3-dot menu → **Add to Home screen** (or tap the Install button on the More tab).
- **iPhone (Safari):** Open `https://admin.yourdomain.com`, tap **Share** → **Add to Home Screen**.

## Environment Variables (`.env.local`)
- `NEXT_PUBLIC_API_URL` – FastAPI backend URL (default `http://localhost:8000/api/v1`)
- `NEXT_PUBLIC_SITE_URL` – Public landing page URL (default `http://localhost:3000`)
