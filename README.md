# PM Onboarding — Inventory Dashboard

Built with React (frontend) and Node/Express (backend).

**Frontend:** https://pm-onboarding-lemon.vercel.app
**Backend:** https://pm-onboarding.onrender.com

Data is stored in-memory on the backend — no database. Items reset every time the server restarts.

## API

- `GET /inventory` — returns all items
- `POST /inventory` — adds a new item

An item needs a `name` and `category` (text, up to 100 characters), a `quantity` (whole number, 0 or more) and a `status` (`Available` or `Unavailable`). Anything else gets a `400` with the reason in `error`. The list holds up to 500 items.

## Run locally

In two terminals:

```bash
cd backend && npm install && npm start      # http://localhost:3001
cd frontend && npm install && npm run dev   # http://localhost:5173
```

`npm run dev` talks to the local backend, a production build to the live one. Set `VITE_API_URL` to use another. `npm test` works in both folders.
