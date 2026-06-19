"""FRED data fetching and anomaly detection for the interest-rate dashboard."""

import os
import datetime
from pathlib import Path

import requests
import pandas as pd
from dotenv import load_dotenv

# backend/ is a subdir of the project root, so load the parent .env
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

FRED_URL = "https://api.stlouisfed.org/fred/series/observations"
SERIES_ID = "FEDFUNDS"


def fetch_series():
    """Fetch the last 5 years of the FEDFUNDS series from FRED.

    Returns a pandas DataFrame with a datetime index and a single `value`
    column (floats), sorted ascending by date.
    """
    api_key = os.environ.get("FRED_API_KEY")
    if not api_key:
        raise RuntimeError("FRED_API_KEY is missing; set it in the project-root .env")

    today = datetime.date.today()
    # ~5 years back; guard against Feb 29 by stepping a day if needed
    try:
        start = today.replace(year=today.year - 5)
    except ValueError:
        start = today.replace(year=today.year - 5, day=28)

    params = {
        "series_id": SERIES_ID,
        "api_key": api_key,
        "file_type": "json",
        "observation_start": start.strftime("%Y-%m-%d"),
    }

    resp = requests.get(FRED_URL, params=params, timeout=30)
    if resp.status_code != 200:
        raise RuntimeError(
            "FRED API returned HTTP {}: {}".format(resp.status_code, resp.text[:300])
        )

    payload = resp.json()
    if isinstance(payload, dict) and payload.get("error_code"):
        raise RuntimeError(
            "FRED API error {}: {}".format(
                payload.get("error_code"), payload.get("error_message")
            )
        )

    observations = payload.get("observations")
    if not observations:
        raise RuntimeError("FRED API returned no observations")

    rows = []
    for obs in observations:
        val = obs.get("value")
        if val == "." or val is None:  # FRED missing marker
            continue
        rows.append({"date": obs["date"], "value": float(val)})

    if not rows:
        raise RuntimeError("No valid observations after filtering missing values")

    df = pd.DataFrame(rows)
    df["date"] = pd.to_datetime(df["date"])
    df = df.set_index("date").sort_index()
    return df


def _to_native(x):
    """Convert numpy/pandas float to native float, NaN -> None, rounded."""
    if x is None:
        return None
    if pd.isna(x):
        return None
    return float(x)


def compute_anomalies(df):
    """Compute rolling-window anomalies and return the frontend JSON contract."""
    rolling_mean = df["value"].rolling(12, min_periods=12).mean()
    rolling_std = df["value"].rolling(12, min_periods=12).std()
    upper = rolling_mean + 2 * rolling_std
    lower = rolling_mean - 2 * rolling_std

    stats_valid = rolling_mean.notna() & rolling_std.notna()
    is_anomaly = stats_valid & ((df["value"] > upper) | (df["value"] < lower))

    series = []
    anomalies = []

    for idx in df.index:
        date_str = idx.strftime("%Y-%m-%d")
        value = df.loc[idx, "value"]

        rm = rolling_mean.loc[idx]
        rs = rolling_std.loc[idx]
        up = upper.loc[idx]
        lo = lower.loc[idx]

        rm_n = _to_native(rm)
        up_n = _to_native(up)
        lo_n = _to_native(lo)

        series.append(
            {
                "date": date_str,
                "value": round(float(value), 2),
                "rolling_mean": round(rm_n, 3) if rm_n is not None else None,
                "upper": round(up_n, 3) if up_n is not None else None,
                "lower": round(lo_n, 3) if lo_n is not None else None,
            }
        )

        if bool(is_anomaly.loc[idx]):
            rs_n = _to_native(rs)
            deviation = None
            if rm_n is not None and rs_n is not None and rs_n != 0:
                deviation = round((float(value) - rm_n) / rs_n, 2)
            anomalies.append(
                {
                    "date": date_str,
                    "value": round(float(value), 2),
                    "rolling_mean": round(rm_n, 3) if rm_n is not None else None,
                    "rolling_std": round(rs_n, 3) if rs_n is not None else None,
                    "deviation": deviation,
                }
            )

    result = {
        "series": series,
        "anomalies": anomalies,
        "meta": {
            "series_id": SERIES_ID,
            "count": len(series),
            "anomaly_count": len(anomalies),
            "last_updated": datetime.date.today().strftime("%Y-%m-%d"),
        },
    }
    return result
