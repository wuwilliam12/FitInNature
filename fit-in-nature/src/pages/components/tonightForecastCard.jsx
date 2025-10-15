import React, { useEffect, useState } from "react";
import { parseLatLon } from "../utils/coords";
import { getTonightForecastByLatLon } from "../../api/getForecast";

export default function TonightForecastCard({ location }) {
  const [state, setState] = useState({ data: null, status: "idle", err: null });

  useEffect(() => {
    const { lat, lon } = parseLatLon(location);
    if (lat == null || lon == null) {
      setState({ data: null, status: "error", err: "No coordinates" });
      return;
    }

    let cancel = false;
    (async () => {
      setState({ data: null, status: "loading", err: null });
      try {
        const wx = await getTonightForecastByLatLon(lat, lon);
        if (!cancel) setState({ data: wx, status: "success", err: null });
      } catch (e) {
        if (!cancel) setState({ data: null, status: "error", err: String(e) });
      }
    })();
    return () => {
      cancel = true;
    };
  }, [location]);

  const { data, status, err } = state;

  return (
    <div className="card shadow-sm mt-4">
      <div className="card-body">
        <h5 className="card-title mb-2">Tonight’s Weather</h5>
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
            {data.icon && (
              <img
                alt={data.shortForecast}
                src={data.icon}
                style={{ width: 48, height: 48 }}
              />
            )}
            <div>
              <div>
                <strong>{data.name}</strong> • {data.date}
              </div>
              <div className="fs-5">{data.temperature}</div>
              <div>{data.shortForecast}</div>
              {data.wind && (
                <div className="text-muted small mt-1">Wind: {data.wind}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
