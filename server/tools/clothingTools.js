// Actual functions that query MySql
import db from "../config/db.js";

export async function searchClothing(uid, filters = {}) {
  const {
    category,
    subcategory,
    styles,
    colors,
    excludeColors,
    pattern,
    fit,
    sleeveLength,
    limit = 10,
    offset = 0,
  } = filters;

  let query = `SELECT cid, category, subcategory, styles, colors, pattern, fit, sleeveLength FROM clothing WHERE uid = ?`;

  const params = [uid];

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }

  if (subcategory) {
    query += " AND subcategory = ?";
    params.push(subcategory);
  }

  if (styles?.length) {
    query += " AND JSON_OVERLAPS(styles, ?)";
    params.push(JSON.stringify(styles));
  }

  if (colors?.length) {
    query += " AND JSON_OVERLAPS(colors, ?)";
    params.push(JSON.stringify(colors));
  }

  if (excludeColors?.length) {
    query += " AND NOT JSON_OVERLAPS(colors, ?)";
    params.push(JSON.stringify(excludeColors));
  }

  if (pattern) {
    query += " AND pattern = ?";
    params.push(pattern);
  }

  if (fit) {
    query += " AND fit = ?";
    params.push(fit);
  }

  if (sleeveLength) {
    query += " AND sleeveLength = ?";
    params.push(sleeveLength);
  }

  // Prevent excessively large queries
  const safeLimit = Number.isInteger(limit)
    ? Math.min(Math.max(limit, 1), 20)
    : 10;

  const safeOffset = Number.isInteger(offset) ? Math.max(offset, 0) : 0;

  query += " ORDER BY cid ASC LIMIT ? OFFSET ?";
  params.push(safeLimit, safeOffset);

  const [rows] = await db.execute(query, params);

  return rows;
}

export async function getWeather(location, { date }) {
  const { latitude, longitude } = location;

  const headers = {
    "User-Agent": "VirtualClosetApp/1.0 (your-email@example.com)",
    Accept: "application/geo+json",
  };

  const response = await fetch(
    `https://api.weather.gov/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`,
    {
      headers,
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok) {
    throw new Error(`Location request failed: ${response.status}`);
  }

  const data = await response.json();

  const forecastUrl = data.properties?.forecastHourly;

  if (!forecastUrl) {
    throw new Error("Forecast URL not found.");
  }

  const forecastResponse = await fetch(forecastUrl, {
    headers,
    signal: AbortSignal.timeout(10000),
  });

  if (!forecastResponse.ok) {
    throw new Error(`Weather request failed: ${forecastResponse.status}`);
  }

  const forecastData = await forecastResponse.json();

  const periods = forecastData.properties.periods.filter((period) =>
    period.startTime.startsWith(date),
  );

  if (periods.length === 0) {
    return {
      error: "Weather forecast unavailable for the requested date.",
      date,
    };
  }

  const minTemp = periods.reduce((a, period) => {
    return Math.min(a, period.temperature);
  }, Infinity);

  const maxTemp = periods.reduce((a, period) => {
    return Math.max(a, period.temperature);
  }, -Infinity);

  const maxPrecipitation = periods.reduce((a, period) => {
    return Math.max(a, period.probabilityOfPrecipitation?.value ?? 0);
  }, 0);

  const conditions = [
    ...new Set(periods.map((period) => period.shortForecast)),
  ];

  return {
    date,
    minTemp,
    maxTemp,
    temperatureUnit: periods[0].temperatureUnit,
    maxPrecipitation,
    conditions,
  };
}
