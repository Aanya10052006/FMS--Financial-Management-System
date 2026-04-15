# Project Structure Guide

This project is organized to make onboarding and collaboration straightforward.

## Top-Level Layout

- `frontend/`: React + Vite client application
- `backend/`: Node.js Express backend (in-memory store)
- `docs/`: Project documentation for contributors

## Runtime Model

Backend (`backend/`) runs on port `5000`.

Frontend (`frontend/`) runs on port `5502` and consumes `http://localhost:5000/api`.

## Contributor Quick Start

1. Start backend (`npm start` in `backend/`).
2. Start frontend (`npm run dev` in `frontend/`).
3. Open `http://localhost:5502`.

## API Contract

- `POST /api/user`
- `GET /api/user`
- `POST /api/analyze`
- `POST /api/recommend`
- `POST /api/chat`
- `GET /api/health`
