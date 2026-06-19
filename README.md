# Interest-Rate Anomaly Dashboard

A small full-stack app that charts the U.S. Federal Funds Rate (FRED `FEDFUNDS`
series) and flags statistical anomalies. A Flask backend fetches and analyzes
the data; a React + Vite frontend visualizes it with Plotly.

## Project structure

```
.
├── backend/    # Flask API (FRED fetch + anomaly detection)
└── frontend/   # React + Vite + Tailwind dashboard
```

## Prerequisites

- Python 3.9+
- Node.js 18+
- A free FRED API key: https://fred.stlouisfed.org/docs/api/api_key.html

## Setup

### 1. Configure your API key

Copy the example env file and add your FRED API key:

```bash
cp .env.example .env
# then edit .env and set FRED_API_KEY
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API runs at `http://127.0.0.1:5001`.

| Endpoint         | Description                          |
| ---------------- | ------------------------------------ |
| `/api/health`    | Health check                         |
| `/api/anomalies` | FEDFUNDS series + detected anomalies |

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite serves the dashboard (default `http://localhost:5173`).

## Notes

- The `.env` file holds your FRED API key and is git-ignored — never commit it.
