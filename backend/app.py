"""Flask backend for the interest-rate anomaly dashboard."""

import os

from flask import Flask, jsonify
from flask_cors import CORS

from fred import fetch_series, compute_anomalies

app = Flask(__name__)

# Restrict CORS to the frontend origin(s). Override with a comma-separated
# CORS_ORIGINS env var; defaults to the local Vite dev server.
_origins = os.environ.get("CORS_ORIGINS", "http://localhost:5173")
CORS(app, origins=[o.strip() for o in _origins.split(",") if o.strip()])


@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.route("/api/anomalies")
def anomalies():
    try:
        df = fetch_series()
        result = compute_anomalies(df)
        return jsonify(result)
    except Exception as e:  # noqa: BLE001 - surface any failure as 502
        # Log the detail server-side; return a generic message to the client.
        app.logger.exception("Failed to compute anomalies")
        return jsonify({"error": "Failed to fetch or process anomaly data."}), 502


if __name__ == "__main__":
    # Debug mode is OFF by default. It enables the Werkzeug interactive
    # debugger (arbitrary code execution) and must never run in production.
    # Enable locally with: FLASK_DEBUG=1 python app.py
    debug = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")
    app.run(host="127.0.0.1", port=5001, debug=debug)
