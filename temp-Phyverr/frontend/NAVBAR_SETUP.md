# PHYVERR Navbar — Phase 1

The navigation is implemented as independent React components under `src/components/navbar`.

## Structure

```text
src/
├── components/
│   └── navbar/
│       ├── Navbar.jsx
│       ├── BrandLogo.jsx
│       ├── LocationSelector.jsx
│       ├── SearchBar.jsx
│       ├── AuthSection.jsx
│       ├── ProfileMenu.jsx
│       ├── NotificationButton.jsx
│       └── ProviderButton.jsx
├── context/
│   └── AuthContext.jsx
├── data/
│   └── mockUser.js
├── App.jsx
├── index.css
└── main.jsx
```

## Run locally

From the frontend directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
npm run preview
```

## Preview the navbar states

The navbar reads its mock authentication state from `VITE_NAVBAR_DEMO_STATE`. Set one of these values before starting Vite:

| Value | Preview |
|---|---|
| `logged-out` (default) | Sign in + Become a Provider |
| `client` | Notifications + profile + Become a Provider |
| `provider` | Notifications + profile + Go to Dashboard |
| `pending` | Notifications + profile + Provider status |

Example in Git Bash:

```bash
VITE_NAVBAR_DEMO_STATE=provider npm run dev
```

Example in Windows PowerShell:

```powershell
$env:VITE_NAVBAR_DEMO_STATE="provider"
npm run dev
```

Change `provider` to `client`, `pending`, or `logged-out` to preview the other states.

## Scope boundary

This phase contains UI interactions only. Search, authentication, geolocation, provider onboarding, notifications, and dashboard actions are placeholders for later integration. Manual location text is kept in component state and is not persisted or sent to the backend.

The brand palette is black, white, and PHYVERR green (`#1DB954`), with neutral grey shades for borders and secondary text.
