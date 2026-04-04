# Frontend

## Overview

This is the React frontend for HDVSHOP, a badminton sports store. It provides three screens: đăng ký, đăng nhập, and home, and all API calls go through the API Gateway.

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
- The home page reads the logged-in profile from `GET /api/users/me` and presents HDVSHOP member information.
- React Router handles `/`, `/login`, and `/register`, with Nginx fallback configured for SPA routing.
