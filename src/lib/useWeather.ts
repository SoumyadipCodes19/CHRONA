"use client";
import { useState, useEffect } from "react";

export interface WeatherData {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
}

export function useWeather() {
  const [weather, setWeather] = useState<Record<string, { code: number; max: number; min: number }> | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        // Attempt to guess coordinates via IP. Fallback to NYC if fails.
        let lat = "40.7128";
        let lon = "-74.0060";
        try {
           const ipRes = await fetch("https://ipapi.co/json/");
           const ipData = await ipRes.json();
           if (ipData.latitude && ipData.longitude) {
              lat = ipData.latitude;
              lon = ipData.longitude;
           }
        } catch(e) {} // ignore ip failure

        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`);
        if (!res.ok) return;

        const data = await res.json();
        if (data && data.daily) {
          const map: Record<string, { code: number; max: number; min: number }> = {};
          const daily = data.daily;
          for (let i = 0; i < daily.time.length; i++) {
            map[daily.time[i]] = {
              code: daily.weathercode[i],
              max: daily.temperature_2m_max[i],
              min: daily.temperature_2m_min[i]
            };
          }
          setWeather(map);
        }
      } catch (e) {
        console.error("Failed to fetch weather");
      }
    }
    
    fetchWeather();
  }, []);

  return weather;
}

export function getWeatherEmoji(code: number): string {
  // WMO Weather interpretation codes (WW)
  if (code === 0) return "☀️"; // Clear sky
  if (code === 1 || code === 2 || code === 3) return "⛅"; // Mainly clear, partly cloudy, and overcast
  if (code >= 45 && code <= 48) return "🌫️"; // Fog
  if (code >= 51 && code <= 57) return "🌧️"; // Drizzle
  if (code >= 61 && code <= 67) return "🌧️"; // Rain
  if (code >= 71 && code <= 77) return "❄️"; // Snow fall
  if (code >= 80 && code <= 82) return "🌦️"; // Rain showers
  if (code >= 85 && code <= 86) return "🌨️"; // Snow showers
  if (code >= 95 && code <= 99) return "⛈️"; // Thunderstorm
  return "☁️";
}
