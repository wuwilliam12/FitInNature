import React, { useEffect, useState } from "react";
import { parseLatLon } from "../utils/coords";
import { getForecastByLatLon } from "../../api/getForecast";

export default function ForecastCard({ location }) {
  const [state, setState] = useState({ data: null, status: "idle", err: null });

  useEffect(() => {
    const { lat, lon } = parseLatLon(location);
    if (lat == null || lon == null || Number.isNaN(lat) || Number.isNaN(lon)) {
        setState({ data: null, status: "error", err: "No/invalid coordinates" });
        return;
    }

    let cancel = false;
    (async () => {
        setState({ data: null, status: "loading", err: null });
        try {
        const wx = await getForecastByLatLon(lat, lon);
        if (cancel) return;
        if (!wx) {
            setState({ data: null, status: "error", err: "No forecast for this location" });
        } else {
            setState({ data: wx, status: "success", err: null });
        }
        } catch (e) {
        if (!cancel) setState({ data: null, status: "error", err: String(e) });
        }
    })();

    return () => { cancel = true; };
  }, [location]);

  const { data, status, err } = state;

  return (
    <div className="card shadow-sm mt-4">
      <div className="card-body">
        <h5 className="card-title mb-2">Today’s Weather</h5>
        {status === "loading" && (
          <div className="text-muted">Loading forecast…</div>
        )}
        {status === "error" && (
          <div className="text-danger">
            Couldn’t load forecast{err ? `: ${err}` : ""}
          </div>
        )}
        {status === "success" && data && (
            <div className="d-flex align-items-center gap-3">
                {data.currentIcon && (
                <img
                    alt={data.currentDescription || "Current weather"}
                    src={data.currentIcon}
                    style={{ width: 48, height: 48 }}
                />
                )}
                <div>
                <div>
                    <strong>{data.currentF}°{data.unit}</strong>
                    {data.currentDescription != null && (
                      <strong>{'\u00A0•\u00A0'}{data.currentDescription}</strong>
                    )}
                </div>
                {data.highF !== null && data.highF !== undefined && (
                    <div className="text-muted small mt-1">High: {data.highF}°{data.unit}</div>
                )}
                {data.lowF !== null && data.lowF !== undefined && (
                    <div className="text-muted small mt-1">Low: {data.lowF}°{data.unit}</div>
                )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
}