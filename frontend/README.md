# Frontend — Interest-Rate Anomaly Dashboard

React + Vite + Tailwind UI that visualizes the Federal Funds Rate and its
anomalies using Plotly. It consumes the Flask backend's `/api/anomalies`
endpoint.

> For full setup (backend + frontend + API key), see the [root README](../README.md).

## Develop

```bash
npm install
npm run dev      # start the Vite dev server (http://localhost:5173)
```

During development, requests to `/api/*` are proxied to the backend at
`http://127.0.0.1:5001` (see `vite.config.js`), so the Flask server must be
running too.

## Other scripts

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # run ESLint
```

## Structure

```
src/
├── App.jsx                  # page layout + data fetching
└── components/
    ├── AlertBanner.jsx      # summary banner
    ├── RateChart.jsx        # Plotly rate chart + ±2σ band
    └── AnomalyTable.jsx     # table of detected anomalies
```
