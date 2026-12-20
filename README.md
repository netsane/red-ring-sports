# Red Ring Sports Monolith (Live + Backlog)

Stack: **React (Vite) + Express + PostgreSQL**

## Setup
```bash
# create DB
psql -U postgres -c "CREATE DATABASE red_ring_sports;"

cd server
cp .env.example .env   # set DB_PASSWORD
npm install
npm run db:init

cd ../client && npm install

# from repo root
cd .. && npm install
npm run dev
```
- UI: http://localhost:5173  
- API: http://localhost:4010/api  

## API
- `GET /api/live` — live + scheduled
- `GET /api/backlog` — finished fixtures + highlights
- `GET /api/fixtures` — all (optional `?league=Premier League`)
