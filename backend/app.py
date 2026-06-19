"""Flask backend for the interest-rate anomaly dashboard."""

from flask import Flask, jsonify
from flask_cors import CORS

from fred import fetch_series, compute_anomalies

app = Flask(__name__)
CORS(app)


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
        return jsonify({"error": str(e)}), 502


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
