import { fallbackWeather, type Weather } from "@/data/weather";
import "server-only";

const url = "https://api.open-meteo.com/v1/forecast?latitude=14.6819&longitude=77.6006&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FKolkata";

function condition(code: number): [string, string] {
  if (code === 0 || code === 1) return ["Clear", "ఆకాశం నిర్మలంగా ఉంది"];
  if (code === 2) return ["Partly Cloudy", "పాక్షికంగా మేఘావృతం"];
  if (code === 3) return ["Cloudy", "మేఘావృతం"];
  if (code === 45 || code === 48) return ["Fog", "పొగమంచు"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "చినుకులు"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Rain", "వర్షం"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow", "మంచు"];
  if ([95, 96, 97, 99].includes(code)) return ["Thunderstorm", "ఉరుములతో కూడిన వర్షం"];
  return ["Unknown", "సమాచారం అందుబాటులో లేదు"];
}

export async function getWeather(): Promise<Weather> {

  try {
    const response = await fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Weather request failed");
    const data = await response.json();
    const current = data?.current;
    if (![current?.temperature_2m, current?.relative_humidity_2m, current?.wind_speed_10m, current?.weather_code].every((value) => typeof value === "number" && Number.isFinite(value)) || typeof current.time !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(current.time)) throw new Error("Invalid weather data");
    const updatedAt = new Date(`${current.time}:00+05:30`);
    if (Number.isNaN(updatedAt.getTime())) throw new Error("Invalid weather time");
    const [conditionEn, conditionTe] = condition(current.weather_code);
    const weather: Weather = { tempC: current.temperature_2m, humidity: current.relative_humidity_2m, windKmh: current.wind_speed_10m, conditionEn, conditionTe, updatedAt: updatedAt.toISOString() };
    return weather;
  } catch {
    return fallbackWeather;
  }
}

