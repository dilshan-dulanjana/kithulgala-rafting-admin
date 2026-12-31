# Kithulgala Rafting: staff app

Bookings and every part of the website, managed from a phone. Next.js 16, React 19 and Tailwind CSS 4. The API and the instructions for running the whole platform are in the `White-water-Rafting-Kithulgala` repository.

```bash
npm ci
cp .env.example .env.local   # the API must be running on port 8000
npm run dev                  # http://localhost:3001
```

**Install it on a phone.** Android: open it in Chrome, then menu, Add to Home screen. iPhone: open it in Safari, then Share, Add to Home Screen.

**Roles.** Super Admin and Admin do everything, and only a Super Admin manages Admins. Content editors change the website. Booking agents handle bookings. The app hides what a role cannot use, and the API refuses it as well.

| Check | Command |
|---|---|
| Lint, types, unit tests | `npm run lint && npm run typecheck && npm test` |
| Browser tests, on a running stack | `E2E_ADMIN_PASSWORD=… npm run test:e2e`, with a Super Admin called `e2e-admin@example.com` |

Never run the browser tests on the live website: they create bookings, customers and staff.

**Add a content screen.** Describe its fields and pass them to `<Crud>`; `src/app/faqs/page.tsx` is the shortest example. Field types are in `src/lib/fields.ts`.

Both settings are read when building: `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`.
