const USER_AGENT = 'fit-in-nature/1.0 (meghanachinta@example.com)';

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/geo+json',
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export async function getForecastByLatLon(lat, lon) {
  const points = await fetchJson(`https://api.weather.gov/points/${lat},${lon}`);
  const props = points?.properties || {};
  const forecastUrl = props.forecast;
  const forecastHourlyUrl = props.forecastHourly;
  const stationsUrl = props.observationStations;
  const tz = props.timeZone || 'UTC';
  if (!forecastUrl || !forecastHourlyUrl || !stationsUrl) return null;

  const localNow = new Date(new Date().toLocaleString('en-US', { timeZone: tz }));
  const yyyy = localNow.getFullYear();
  const mm = String(localNow.getMonth() + 1).padStart(2, '0');
  const dd = String(localNow.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  let tempUnit = 'F';
  let currentF = null;
  let currentDescription = null;
  let currentIcon = null;
  let highF = null;
  let lowF = null;

  try {
    const stations = await fetchJson(stationsUrl);
    const stationId = stations?.features?.[0]?.id;
    if (stationId) {
      const latest = await fetchJson(`${stationId}/observations/latest?require_qc=true`);
      const current = latest?.properties?.temperature?.value;

      currentDescription = latest?.properties?.textDescription || null;
      currentIcon = latest?.properties?.icon || null;
      if (typeof current === 'number') currentF = Math.round((current * 9) / 5 + 32);
    }
  } catch {
    // Do nothing
  }

  const daily = await fetchJson(forecastUrl);
  const periods = daily?.properties?.periods ?? [];
  const todayDay = periods.find((p) => p.isDaytime && /today/i.test(p.name));
  const tonight = periods.find((p) => !p.isDaytime && /tonight/i.test(p.name));

  if (todayDay) {
    highF = todayDay.temperature ?? null;
    tempUnit = todayDay.temperatureUnit || tempUnit;
  }
  if (tonight) {
    lowF = tonight.temperature ?? null;
  }

  if (highF == null || lowF == null) {
    try {
      const hourly = await fetchJson(forecastHourlyUrl);
      const hours = hourly?.properties?.periods ?? [];
      const todays = hours.filter((p) => (p.startTime || '').slice(0, 10) === todayStr);

      if (todays.length) {
        const temps = todays.map((p) => p.temperature).filter((t) => typeof t === 'number');
        if (temps.length) {
          for (let i = 1; i < todays.length; i++) {
            if (todays[i].temperature != null) {
              if (todays[i].temperature && todays[i].temperature > highF)
                highF = todays[i].temperature;
              if (todays[i].temperature && todays[i].temperature < lowF)
                lowF = todays[i].temperature;
            }
          }
        }
      }
    } catch {
      // Do nothing
    }
  }

  return {
    date: todayStr,
    unit: tempUnit,
    currentF: currentF || null,
    currentDescription: currentDescription || null,
    currentIcon: currentIcon || null,
    highF: highF || null,
    lowF: lowF || null,
  };
}
