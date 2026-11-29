import { getWeather } from "../tools/clothingTools.js";

try {
  const result = await getWeather(
    {
      latitude: 39.9523,
      longitude: -75.1638,
    },
    {
      date: "2026-11-29",
    },
  );

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Weather test failed : ", error);
}
