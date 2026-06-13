# DeskGuard - Smart Library Seat Booking System (MVP)

This repository contains a full-stack MVP for DeskGuard: a smart library seat booking system.

Folders:
- `server` - Express + MongoDB backend
- `client` - React + Vite frontend

Quick setup

1. Backend

- Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
- Install and seed:

```bash
cd server
npm install
npm run seed
npm run dev
```

2. Frontend

- Copy `client/.env.example` to `client/.env` and set `VITE_API_URL` if needed (defaults to `http://localhost:5000/api`).

```bash
cd client
npm install
npm run dev
```

The client runs on port 3000 by default and the server on 5000.

Seed credentials:
- Admin: `admin@deskguard.local` / `adminpass`

Features implemented:
- Student registration & login
- Admin login
- JWT protected routes
- Seat map (32 seats A1-D8)
- Booking, release, my booking
- Admin: view seats, users, release any seat, statistics

