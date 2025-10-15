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
