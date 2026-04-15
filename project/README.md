# Full-Stack FMS

## Structure

- `frontend/` - React UI application (Vite)
- `backend/` - Express API (in-memory storage, no database)
- `docs/` - contributor-facing project documentation

## Backend Run

```bash
cd backend
npm install
npm start
```

Backend starts on `http://localhost:5000`.

## Frontend Run

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5502`.

The frontend calls backend APIs at `http://localhost:5000/api`.

## Contributor Docs

- See `docs/STRUCTURE.md` for onboarding and runtime layout.

## API Endpoints

- `POST /api/user`
- `GET /api/user`
- `POST /api/analyze`
- `POST /api/recommend`
- `POST /api/chat`
- `GET /api/health`
