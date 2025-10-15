import React, { useEffect, useState } from "react";
import { parseLatLon } from "../utils/coords";
import { getTonightForecastByLatLon } from "../../api/getForecast";

export default function WeatherBadge({ location }) {
  const [{ data, status }, setState] = useState({ data: null, status: "idle" });

  useEffect(() => {
    const { lat, lon } = parseLatLon(location);
    if (lat == null || lon == null) {
      setState({ data: null, status: "error" });
      return;
    }

    let cancel = false;
    (async () => {
      setState({ data: null, status: "loading" });
      try {
        const wx = await getTonightForecastByLatLon(lat, lon);
        if (!cancel) setState({ data: wx, status: "success" });
      } catch {
        if (!cancel) setState({ data: null, status: "error" });
      }
    })();
    return () => {
      cancel = true;
    };
  }, [location]);

  if (status === "loading")
    return <span className="badge bg-secondary">Weather…</span>;
  if (!data) return null;

  return (
    <span className="badge bg-info text-dark">
      {data.name}: {data.temperature} • {data.shortForecast}
    </span>
  );
}
