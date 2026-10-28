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

The initial experience includes:
- Premium, responsive marketplace landing page
- Search across service title, category and provider
- Category and service-mode filters
- Service preview modal and save-to-favourites interaction (preview state)
- Editable location preference (preview state)
- Provider recruitment section
- Mobile bottom navigation
- Typed Axios API client ready for backend integration

Service cards and location are currently demo data. Booking, authentication, provider onboarding, and real nearby discovery are not connected yet. These will be integrated against the existing Express endpoints without changing the backend auth flow.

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
