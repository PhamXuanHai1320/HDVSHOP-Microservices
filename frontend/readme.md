# Frontend

## Overview

This is the React frontend for HDVSHOP, a badminton sports store. It provides authentication, product browsing, cart, checkout, order history/detail, and payment result flows. All API calls go through the API Gateway.

## Tech Stack

| Component       | Choice    |
| --------------- | --------- |
| Framework       | React     |
| Styling         | Plain CSS |
| Package Manager | npm       |
| Build Tool      | Vite      |

## Getting Started

```bash
# From project root
docker compose up frontend --build

# Or run locally
cd frontend
npm install
npm run dev
```

## Project Structure

```
frontend/
├── Dockerfile
├── index.html
├── nginx.conf
├── package.json
├── readme.md
├── src/
│   ├── App.jsx
│   ├── components/
│   ├── lib/
│   ├── main.jsx
│   ├── pages/
│   └── styles.css
└── vite.config.js
```

## Environment Variables

| Variable            | Description            | Default                 |
| ------------------- | ---------------------- | ----------------------- |
| `VITE_API_BASE_URL` | URL of the API Gateway | `http://localhost:8080` |

## Build for Production

```bash
cd frontend
npm run build
```

## Notes

- All API calls go through the **API Gateway** (`gateway`), not directly to `user-service`.
- Main routes include `/`, `/login`, `/register`, `/products/:id`, `/cart`, `/checkout`, `/orders`, `/orders/:id`, and `/payment-result`.
- The home page reads the logged-in profile from `GET /api/users/me`.
- Nginx fallback is configured for SPA routing.
