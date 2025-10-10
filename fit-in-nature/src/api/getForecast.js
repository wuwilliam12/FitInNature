// getForecast.js
const url = "https://api.weather.gov/gridpoints/LWX/97,71/forecast";

(async () => {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "fit-in-nature/1.0 (meghanachinta@example.com)",
        Accept: "application/geo+json",
      },
    });
    const data = await res.json();
    const periods = data?.properties?.periods ?? [];

    // Find tonight's forecast
    const tonight = periods.find((p) =>
      p.name.toLowerCase().includes("tonight")
    );

    if (!tonight) {
      console.log("No forecast found for tonight.");
      return;
    }

    // Return simplified result
    const result = {
      date: new Date(tonight.startTime).toLocaleDateString(),
      temperature: `${tonight.temperature}°${tonight.temperatureUnit}`,
      forecast: tonight.shortForecast,
    };

    console.log(result);
  } catch (err) {
    console.error("Error fetching forecast:", err);
  }
})();
