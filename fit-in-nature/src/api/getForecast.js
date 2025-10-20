// // getForecast.js
// const url = "https://api.weather.gov/gridpoints/LWX/97,71/forecast";

// (async () => {
//   try {
//     const res = await fetch(url, {
//       headers: {
//         "User-Agent": "fit-in-nature/1.0 (meghanachinta@example.com)",
//         Accept: "application/geo+json",
//       },
//     });
//     const data = await res.json();
//     const periods = data?.properties?.periods ?? [];

//     // Find tonight's forecast
//     const tonight = periods.find((p) =>
//       p.name.toLowerCase().includes("tonight")
//     );

//     if (!tonight) {
//       console.log("No forecast found for tonight.");
//       return;
//     }

//     // Return simplified result
//     const result = {
//       date: new Date(tonight.startTime).toLocaleDateString(),
//       temperature: `${tonight.temperature}°${tonight.temperatureUnit}`,
//       forecast: tonight.shortForecast,
//     };

//     console.log(result);
//   } catch (err) {
//     console.error("Error fetching forecast:", err);
//   }
// })();

const USER_AGENT = "fit-in-nature/1.0 (meghanachinta@example.com)";

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/geo+json",
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

// Public: get simplified "Tonight" (or next nighttime) forecast for a lat/lon
export async function getTonightForecastByLatLon(lat, lon) {
  // 1) Resolve grid for point
  const points = await fetchJson(
    `https://api.weather.gov/points/${lat},${lon}`
  );
  const forecastUrl = points?.properties?.forecast;
  if (!forecastUrl) return null;

  // 2) Get daily periods
  const data = await fetchJson(forecastUrl);
  const periods = data?.properties?.periods ?? [];
  if (!periods.length) return null;

  // 3) Pick Tonight or first nighttime period
  let tonight = periods.find((p) =>
    (p.name || "").toLowerCase().includes("tonight")
  );
  if (!tonight)
    tonight = periods.find((p) => p.isDaytime === false) || periods[0];

  return tonight
    ? {
        date: new Date(tonight.startTime).toLocaleDateString(),
        name: tonight.name || "Tonight",
        temperature: `${tonight.temperature}°${tonight.temperatureUnit}`,
        shortForecast: tonight.shortForecast,
        wind: `${tonight.windSpeed || ""} ${tonight.windDirection || ""}`.trim(),
        icon: tonight.icon || null,
      }
    : null;
}


// TODO check code

// Gets current temp (°F) + today's high/low (°F) + icons for each, by lat/lon
export async function getDailyWeatherByLatLon(lat, lon) {
  const points = await fetchJson(`https://api.weather.gov/points/${lat},${lon}`);
  const props = points?.properties || {};
  const forecastUrl       = props.forecast;             // daily
  const forecastHourlyUrl = props.forecastHourly;       // hourly
  const stationsUrl       = props.observationStations;  // obs
  const tz                = props.timeZone || 'UTC';
  if (!forecastUrl || !forecastHourlyUrl || !stationsUrl) return null;

  // Local YYYY-MM-DD in the site’s timezone
  const localNow = new Date(new Date().toLocaleString('en-US', { timeZone: tz }));
  const yyyy = localNow.getFullYear();
  const mm = String(localNow.getMonth() + 1).padStart(2, '0');
  const dd = String(localNow.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // -----------------------
  // 1) Current temperature & icon (observations; °C → °F)
  // -----------------------
  let currentF = null;
  let currentDescription = null;
  let currentIcon = null;

  try {
    const stations = await fetchJson(stationsUrl);
    const stationId = stations?.features?.[0]?.id;
    if (stationId) {
      const latest = await fetchJson(`${stationId}/observations/latest?require_qc=true`);
      const c = latest?.properties?.temperature?.value; // °C (may be null)
      currentDescription = latest?.properties?.textDescription || null;
      currentIcon = latest?.properties?.icon || null;   // often present (NWS icon URL)
      if (typeof c === 'number') currentF = Math.round(c * 9/5 + 32);
    }
  } catch (_) {}

  // If obs didn't have an icon, fall back to the current hourly forecast period's icon
  let hourlyForFallback = null;
  if (!currentIcon) {
    try {
      hourlyForFallback = await fetchJson(forecastHourlyUrl);
      const hours = hourlyForFallback?.properties?.periods ?? [];
      const nowISO = new Date().toISOString();
      const cur = hours.find(p => nowISO >= p.startTime && nowISO < p.endTime) || hours[0];
      if (cur?.icon) currentIcon = cur.icon;
      // If currentF is still null, we can also use hourly temperature
      if (currentF == null && typeof cur?.temperature === 'number') currentF = cur.temperature;
    } catch (_) {}
  }

  // -----------------------
  // 2) Today high/low + icons (prefer daily, fallback to hourly)
  // -----------------------
  let highF = null, lowF = null;
  let highIcon = null, lowIcon = null;
  let tempUnit = 'F';

  const daily = await fetchJson(forecastUrl);
  const periods = daily?.properties?.periods ?? [];

  // Try named daily periods first
  const todayDay   = periods.find(p => p.isDaytime && /today/i.test(p.name));
  const tonight    = periods.find(p => !p.isDaytime && /tonight/i.test(p.name));

  if (todayDay) {
    highF = todayDay.temperature ?? null;
    highIcon = todayDay.icon ?? null;
    tempUnit = todayDay.temperatureUnit || tempUnit;
  }
  if (tonight) {
    lowF = tonight.temperature ?? null;
    lowIcon = tonight.icon ?? null;
  }

  // Fallback: compute from HOURLY for the local calendar day (and grab matching icons)
  if (highF == null || lowF == null || !highIcon || !lowIcon) {
    try {
      // Reuse the already-fetched hourly (if available) or fetch now
      const hourly = hourlyForFallback || await fetchJson(forecastHourlyUrl);
      const hours = hourly?.properties?.periods ?? [];
      const todays = hours.filter(p => (p.startTime || '').slice(0,10) === todayStr);

      // Compute max/min AND remember which periods had them so we can take icons
      if (todays.length) {
        const temps = todays.map(p => p.temperature).filter(t => typeof t === 'number');
        if (temps.length) {
          // High
          if (highF == null) {
            let maxIdx = 0;
            for (let i = 1; i < todays.length; i++) {
              if ((todays[i].temperature ?? -Infinity) > (todays[maxIdx].temperature ?? -Infinity)) maxIdx = i;
            }
            highF = todays[maxIdx].temperature;
            highIcon = highIcon || todays[maxIdx].icon || null;
          }
          // Low
          if (lowF == null) {
            let minIdx = 0;
            for (let i = 1; i < todays.length; i++) {
              if ((todays[i].temperature ?? Infinity) < (todays[minIdx].temperature ?? Infinity)) minIdx = i;
            }
            lowF = todays[minIdx].temperature;
            lowIcon = lowIcon || todays[minIdx].icon || null;
          }
        }
      }
    } catch (_) {}
  }

  return {
    date: todayStr,
    unit: 'F',
    currentF,                         // number | null
    currentDescription,               // string | null
    currentIcon,                      // NWS icon URL or null
    highF: highF ?? null,
    highIcon: highIcon || null,       // icon representing the high period (daily or hourly)
    lowF:  lowF  ?? null,
    lowIcon:  lowIcon  || null,       // icon representing the low period (daily or hourly)
    meta: {
      forecastUrl,
      forecastHourlyUrl,
      stationsUrl,
      timeZone: tz
    }
  };
}
