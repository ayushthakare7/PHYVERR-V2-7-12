# PHYVERR Frontend

A responsive React + TypeScript + Vite frontend for the PHYVERR services marketplace.

## Requirements

- Node.js 20 or newer
- The PHYVERR Express backend running locally for live API integration

## Run locally

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Current milestone

The client marketplace currently includes:
- Premium, responsive marketplace landing page
- Live categories and subcategories from the Express API
- Live service search across title, description, category, subcategory and tags
- Filters for all available, nearby physical, and remote services
- Service detail preview with packages, provider profile summary, rating and price/quote display
- Browser geolocation prompt for physical-service radius filtering
- Loading, retry, empty, and API error states
- Provider recruitment section and mobile bottom navigation
- Typed Axios API client and React Query caching

The marketplace no longer uses fabricated service-card fixtures. Public service discovery endpoints have been added under `GET /api/services/public` and `GET /api/services/public/:serviceId`. Physical services are returned only when coordinates are supplied and the client is within the provider's configured radius; remote services remain browseable without location permission. Exact provider street addresses are not included in public service responses.

Booking, sign-in, saved-service persistence, and provider onboarding still need their dedicated frontend flows. The booking button explains the next step instead of pretending that a booking has been created.

## Structure

```
frontend/
├── index.html
├── src/
│   ├── App.tsx                  # Route entry point
│   ├── main.tsx                 # React, router and query provider setup
│   ├── pages/
│   │   └── ExplorePage.tsx      # Marketplace home page
│   ├── components/
│   │   ├── Brand.tsx
│   │   ├── ServiceCard.tsx
│   │   └── ServiceDetailModal.tsx
│   ├── data/
│   │   └── services.ts          # Temporary presentation data
│   ├── lib/
│   │   └── api.ts               # Shared API client and error handling
│   ├── styles/
│   │   └── globals.css
│   └── types/
│       └── service.ts
├── .env.example
├── package.json
├── tailwind.config.js
├── tsconfig*.json
└── vite.config.ts
```

## Design principles

- Mobile-first, comfortable tap targets and readable type
- Plain-language labels and visible pricing
- Client, provider and admin experiences will have separate routes and layouts
- Real marketplace data must come from the backend; demo fixtures should be removed during API integration
- Authentication and payment state must be enforced by the backend, never trusted from the UI alone
