import { useEffect, useState } from 'react'

const WMO_CODES = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Moderate drizzle", icon: "🌦️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌧️" },
  63: { label: "Moderate rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  71: { label: "Slight snow", icon: "🌨️" },
  73: { label: "Moderate snow", icon: "🌨️" },
  75: { label: "Heavy snow", icon: "❄️" },
  77: { label: "Snow grains", icon: "❄️" },
  80: { label: "Slight rain showers", icon: "🌦️" },
  81: { label: "Moderate rain showers", icon: "🌧️" },
  82: { label: "Violent rain showers", icon: "⛈️" },
  85: { label: "Slight snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with hail", icon: "⛈️" },
  99: { label: "Thunderstorm with heavy hail", icon: "⛈️" },
};

function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: "Unknown", icon: "🌡️" };
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
}

function formatDay(isoString) {
  const date = new Date(isoString + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.getTime() === today.getTime()) return "Today";
  if (date.getTime() === tomorrow.getTime()) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function getCurrentHourIndex(times) {
  const now = new Date();
  const currentHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours()).toISOString().slice(0, 16);
  const idx = times.findIndex(t => t === currentHour);
  return idx >= 0 ? idx : 0;
}

export default function Home() {
  const [weather, setWeather] = useState({});

  useEffect(() => {
    (async function fetchWeather() {
      try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto")
        const data = await response.json();
        setWeather(data);
      } catch {
        console.error("Failed to fetch weather data.");
      }
    })();
  }, []);

  if (!weather.hourly) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100">
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-10 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-3 border-sky-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-slate-600 text-lg font-medium">Loading weather…</span>
          </div>
        </div>
      </div>
    );
  }

  const idx = getCurrentHourIndex(weather.hourly.time);
  const currentTemp = weather.hourly.temperature_2m[idx];
  const currentHumidity = weather.hourly.relative_humidity_2m[idx];
  const currentWind = weather.hourly.wind_speed_10m[idx];
  const currentCode = weather.hourly.weather_code[idx];
  const { label: currentLabel, icon: currentIcon } = getWeatherInfo(currentCode);

  const next24 = Array.from({ length: 24 }, (_, i) => {
    const hIdx = idx + i;
    return hIdx < weather.hourly.time.length ? hIdx : null;
  }).filter(i => i !== null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="text-center pt-4 pb-2">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">Berlin</h1>
          <p className="text-slate-500 mt-1 text-sm">52.52°N, 13.42°E · {weather.timezone}</p>
        </div>

        {/* Current Weather Card */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-8 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <div className="text-7xl md:text-8xl font-extralight text-slate-800">{currentTemp}°</div>
              <div className="flex items-center gap-2 mt-2 justify-center md:justify-start">
                <span className="text-3xl">{currentIcon}</span>
                <span className="text-lg text-slate-600 font-medium">{currentLabel}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Humidity</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{currentHumidity}%</div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Wind</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{currentWind}<span className="text-sm font-normal ml-0.5">km/h</span></div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">High</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{weather.daily.temperature_2m_max[0]}°</div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Low</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{weather.daily.temperature_2m_min[0]}°</div>
              </div>
            </div>
          </div>
        </div>

        {/* Hourly Forecast */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Next 24 Hours</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {next24.map((hIdx) => {
              const info = getWeatherInfo(weather.hourly.weather_code[hIdx]);
              return (
                <div key={hIdx} className="flex-shrink-0 bg-white/50 backdrop-blur-lg rounded-2xl p-3 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[72px]">
                  <div className="text-xs text-slate-400 font-medium">{formatTime(weather.hourly.time[hIdx])}</div>
                  <div className="text-2xl my-1">{info.icon}</div>
                  <div className="text-sm font-semibold text-slate-700">{weather.hourly.temperature_2m[hIdx]}°</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">7-Day Forecast</h2>
          <div className="space-y-3">
            {weather.daily.time.map((day, i) => {
              const info = getWeatherInfo(weather.daily.weather_code[i]);
              const maxTemp = weather.daily.temperature_2m_max[i];
              const minTemp = weather.daily.temperature_2m_min[i];
              const allMax = Math.max(...weather.daily.temperature_2m_max);
              const allMin = Math.min(...weather.daily.temperature_2m_min);
              const range = allMax - allMin || 1;
              const barLeft = ((minTemp - allMin) / range) * 100;
              const barWidth = ((maxTemp - minTemp) / range) * 100;
              return (
                <div key={day} className="flex items-center gap-4 bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)]">
                  <div className="w-24 text-sm font-medium text-slate-600 flex-shrink-0">{formatDay(day)}</div>
                  <div className="text-2xl flex-shrink-0 w-8 text-center">{info.icon}</div>
                  <div className="text-sm text-slate-400 w-10 text-right flex-shrink-0">{minTemp}°</div>
                  <div className="flex-1 h-2 bg-slate-200/60 rounded-full relative mx-2">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 to-orange-400"
                      style={{ left: `${barLeft}%`, width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="text-sm font-semibold text-slate-700 w-10 flex-shrink-0">{maxTemp}°</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 pb-4">
          Powered by <a href="https://open-meteo.com/" className="underline hover:text-slate-600">Open-Meteo</a>
        </p>
      </div>
    </div>
  );
}