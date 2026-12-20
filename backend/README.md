# Securify Backend (Render)

Node/Express API for:
- `POST /api/compliance-check` (Resend owner + submitter emails)
- `GET /api/reviews` / `POST /api/reviews` (MongoDB Atlas)
- `POST /api/media/upload` (Cloudinary server-side upload)
- `GET /health`

## Local
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill values
4. `npm run dev`

## Render (Web Service)
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`

Set env vars (see root `.env.example`). Do NOT commit secrets.
