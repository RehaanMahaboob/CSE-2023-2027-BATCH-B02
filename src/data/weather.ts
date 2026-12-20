import { anantapurWeather } from "./mockData";

export type Weather = { tempC: number; humidity: number; windKmh: number; conditionEn: string; conditionTe: string; updatedAt: string | null };
export const fallbackWeather: Weather = { tempC: anantapurWeather.temperatureC, humidity: anantapurWeather.humidityPercent, windKmh: anantapurWeather.windKmh, conditionEn: "Sunny", conditionTe: "ఎండగా", updatedAt: null };
