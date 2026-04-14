import { useEffect, useState } from 'react'

const WMO_CODES = {
  0: { en: "Clear sky", fr: "Ciel dégagé", icon: "☀️" },
  1: { en: "Mainly clear", fr: "Principalement dégagé", icon: "🌤️" },
  2: { en: "Partly cloudy", fr: "Partiellement nuageux", icon: "⛅" },
  3: { en: "Overcast", fr: "Couvert", icon: "☁️" },
  45: { en: "Fog", fr: "Brouillard", icon: "🌫️" },
  48: { en: "Depositing rime fog", fr: "Brouillard givrant", icon: "🌫️" },
  51: { en: "Light drizzle", fr: "Bruine légère", icon: "🌦️" },
  53: { en: "Moderate drizzle", fr: "Bruine modérée", icon: "🌦️" },
  55: { en: "Dense drizzle", fr: "Bruine dense", icon: "🌧️" },
  61: { en: "Slight rain", fr: "Pluie légère", icon: "🌧️" },
  63: { en: "Moderate rain", fr: "Pluie modérée", icon: "🌧️" },
  65: { en: "Heavy rain", fr: "Pluie forte", icon: "🌧️" },
  71: { en: "Slight snow", fr: "Neige légère", icon: "🌨️" },
  73: { en: "Moderate snow", fr: "Neige modérée", icon: "🌨️" },
  75: { en: "Heavy snow", fr: "Forte neige", icon: "❄️" },
  77: { en: "Snow grains", fr: "Grésil", icon: "❄️" },
  80: { en: "Slight rain showers", fr: "Averses légères", icon: "🌦️" },
  81: { en: "Moderate rain showers", fr: "Averses modérées", icon: "🌧️" },
  82: { en: "Violent rain showers", fr: "Averses violentes", icon: "⛈️" },
  85: { en: "Slight snow showers", fr: "Averses de neige légères", icon: "🌨️" },
  86: { en: "Heavy snow showers", fr: "Averses de neige fortes", icon: "❄️" },
  95: { en: "Thunderstorm", fr: "Orage", icon: "⛈️" },
  96: { en: "Thunderstorm with hail", fr: "Orage avec grêle", icon: "⛈️" },
  99: { en: "Thunderstorm with heavy hail", fr: "Orage avec forte grêle", icon: "⛈️" },
};

const TRANSLATIONS = {
  en: {
    loading: "Loading weather…",
    location: "Detecting location…",
    locationError: "Unable to detect location. Using Berlin as default.",
    humidity: "Humidity",
    wind: "Wind",
    high: "High",
    low: "Low",
    next24Hours: "Next 24 Hours",
    next3Hours: "Next 3 Hours",
    forecast16Days: "16-Day Forecast",
    today: "Today",
    tomorrow: "Tomorrow",
    unknown: "Unknown",
    feelsLike: "Feels like",
    temperature: "Temperature",
    language: "Language",
    searchCity: "Search city…",
    search: "Search",
    noResults: "No cities found",
    currentConditions: "Current Conditions",
    useLocation: "Use my location",
  },
  fr: {
    loading: "Chargement…",
    location: "Localisation en cours…",
    locationError: "Impossible de détecter la position. Berlin par défaut.",
    humidity: "Humidité",
    wind: "Vent",
    high: "Max",
    low: "Min",
    next24Hours: "Prochaines 24 heures",
    next3Hours: "3 prochaines heures",
    forecast16Days: "Prévisions sur 16 jours",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    unknown: "Inconnu",
    feelsLike: "Ressenti",
    temperature: "Température",
    language: "Langue",
    searchCity: "Rechercher une ville…",
    search: "Rechercher",
    noResults: "Aucune ville trouvée",
    currentConditions: "Conditions actuelles",
    useLocation: "Utiliser ma position",
  },
};

function getWeatherInfo(code, lang = "en") {
  const entry = WMO_CODES[code];
  if (!entry) return { label: TRANSLATIONS[lang].unknown, icon: "🌡️" };
  return { label: entry[lang] || entry.en, icon: entry.icon };
}

function t(lang, key) {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
}

function formatTime(isoString, lang) {
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  return new Date(isoString).toLocaleTimeString(locale, { hour: "numeric", hour12: lang !== "fr" });
}

function formatDay(isoString, lang) {
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const date = new Date(isoString + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.getTime() === today.getTime()) return t(lang, "today");
  if (date.getTime() === tomorrow.getTime()) return t(lang, "tomorrow");
  return date.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });
}

function getCurrentHourIndex(times) {
  const now = new Date();
  const currentHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours()).toISOString().slice(0, 16);
  const idx = times.findIndex(t => t === currentHour);
  return idx >= 0 ? idx : 0;
}

export default function Home() {
  const [weather, setWeather] = useState({});
  const [lang, setLang] = useState("en");
  const [coords, setCoords] = useState({ lat: 52.52, lon: 13.41, name: "Berlin" });
  const [locError, setLocError] = useState(!navigator.geolocation);
  const [searchInput, setSearchInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = async (query) => {
    setSearchInput(query);
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=8&language=${lang}`);
      const data = await res.json();
      setSearchResults(data.results || []);
      setShowResults(true);
    } catch {
      setSearchResults([]);
    }
  };

  const selectCity = (result) => {
    setCoords({
      lat: result.latitude,
      lon: result.longitude,
      name: `${result.name}${result.admin1 ? ", " + result.admin1 : ""}${result.country ? ", " + result.country : ""}`
    });
    setSearchInput("");
    setShowResults(false);
    loadWeatherData(result.latitude, result.longitude);
  };

  const loadWeatherData = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto&forecast_days=16`
      );
      const data = await response.json();
      setWeather(data);
    } catch {
      console.error("Failed to fetch weather data.");
    }
  };

  useEffect(() => {
    const initWeather = async (lat, lon) => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto&forecast_days=16`
        );
        const data = await response.json();
        setWeather(data);
      } catch {
        console.error("Failed to fetch weather data.");
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            const geo = await res.json();
            const city = geo.address?.city || geo.address?.town || geo.address?.village || geo.address?.county || "Your Location";
            setCoords({ lat: latitude, lon: longitude, name: city });
          } catch {
            setCoords({ lat: latitude, lon: longitude, name: "Your Location" });
          }
          initWeather(latitude, longitude);
        },
        () => {
          setLocError(true);
          initWeather(52.52, 13.41);
        }
      );
    } else {
      initWeather(52.52, 13.41);
    }
  }, []);

  if (!weather.hourly) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100">
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-10 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-3 border-sky-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-slate-600 text-lg font-medium">{locError ? t(lang, "locationError") : t(lang, "location")}</span>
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
  const { label: currentLabel, icon: currentIcon } = getWeatherInfo(currentCode, lang);

  const next24 = Array.from({ length: 24 }, (_, i) => {
    const hIdx = idx + i;
    return hIdx < weather.hourly.time.length ? hIdx : null;
  }).filter(i => i !== null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header & Search */}
        <div className="relative">
          <div className="text-center pt-4 pb-2 relative">
            <div className="absolute top-0 right-0 flex gap-2">
              <button
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((pos) => {
                      loadWeatherData(pos.coords.latitude, pos.coords.longitude);
                      setCoords({ ...coords, lat: pos.coords.latitude, lon: pos.coords.longitude });
                    });
                  }
                }}
                className="bg-white/60 backdrop-blur-xl rounded-xl px-3 py-1.5 text-sm text-slate-600 font-medium shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] border-0 outline-none cursor-pointer hover:bg-white/80"
                title={t(lang, "useLocation")}
              >
                📍
              </button>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-white/60 backdrop-blur-xl rounded-xl px-3 py-1.5 text-sm text-slate-600 font-medium shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] border-0 outline-none cursor-pointer hover:bg-white/80"
              >
                <option value="en">🇬🇧 English</option>
                <option value="fr">🇫🇷 Français</option>
              </select>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">{coords.name}</h1>
            <p className="text-slate-500 mt-1 text-sm">{coords.lat.toFixed(2)}°N, {coords.lon.toFixed(2)}°E · {weather.timezone}</p>
            {locError && <p className="text-amber-500 text-xs mt-1">{t(lang, "locationError")}</p>}
          </div>

          {/* Search Bar */}
          <div className="mt-4 relative">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder={t(lang, "searchCity")}
                  value={searchInput}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() => searchInput.length > 1 && setShowResults(true)}
                  className="w-full bg-white/60 backdrop-blur-xl rounded-2xl px-4 py-3 text-slate-700 placeholder-slate-400 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] border border-white/40 outline-none focus:border-sky-300"
                />
                {showResults && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg z-50 max-h-64 overflow-y-auto">
                    {searchResults.map((result, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectCity(result)}
                        className="w-full text-left px-4 py-2.5 hover:bg-sky-100/50 border-b border-white/40 last:border-b-0 text-sm text-slate-700 font-medium transition"
                      >
                        {result.name}
                        {result.admin1 && <span className="text-slate-400 ml-1">({result.admin1})</span>}
                      </button>
                    ))}
                  </div>
                )}
                {showResults && searchResults.length === 0 && searchInput.length > 1 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg z-50 px-4 py-3 text-sm text-slate-500">
                    {t(lang, "noResults")}
                  </div>
                )}
              </div>
            </div>
          </div>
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
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t(lang, "humidity")}</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{currentHumidity}%</div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t(lang, "wind")}</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{currentWind}<span className="text-sm font-normal ml-0.5">km/h</span></div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t(lang, "high")}</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{weather.daily.temperature_2m_max[0]}°</div>
              </div>
              <div className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[110px]">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t(lang, "low")}</div>
                <div className="text-2xl font-semibold text-slate-700 mt-1">{weather.daily.temperature_2m_min[0]}°</div>
              </div>
            </div>
          </div>
        </div>

        {/* Next 3 Hours Detailed Forecast */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{t(lang, "next3Hours")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {next24.slice(0, 3).map((hIdx) => {
              const info = getWeatherInfo(weather.hourly.weather_code[hIdx], lang);
              return (
                <div key={hIdx} className="bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)]">
                  <div className="text-sm font-semibold text-slate-500 mb-2">{formatTime(weather.hourly.time[hIdx], lang)}</div>
                  <div className="text-4xl mb-2">{info.icon}</div>
                  <div className="text-2xl font-bold text-slate-800 mb-1">{weather.hourly.temperature_2m[hIdx]}°</div>
                  <div className="text-xs text-slate-600 mb-3">{info.label}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white/40 rounded-lg p-2">
                      <div className="text-slate-400">Humidity</div>
                      <div className="font-semibold text-slate-700">{weather.hourly.relative_humidity_2m[hIdx]}%</div>
                    </div>
                    <div className="bg-white/40 rounded-lg p-2">
                      <div className="text-slate-400">Wind</div>
                      <div className="font-semibold text-slate-700">{weather.hourly.wind_speed_10m[hIdx]} km/h</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hourly Forecast */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{t(lang, "next24Hours")}</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {next24.map((hIdx) => {
              const info = getWeatherInfo(weather.hourly.weather_code[hIdx], lang);
              return (
                <div key={hIdx} className="flex-shrink-0 bg-white/50 backdrop-blur-lg rounded-2xl p-3 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)] text-center min-w-[72px]">
                  <div className="text-xs text-slate-400 font-medium">{formatTime(weather.hourly.time[hIdx], lang)}</div>
                  <div className="text-2xl my-1">{info.icon}</div>
                  <div className="text-sm font-semibold text-slate-700">{weather.hourly.temperature_2m[hIdx]}°</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{t(lang, "forecast16Days")}</h2>
          <div className="space-y-3">
            {weather.daily.time.map((day, i) => {
              const info = getWeatherInfo(weather.daily.weather_code[i], lang);
              const maxTemp = weather.daily.temperature_2m_max[i];
              const minTemp = weather.daily.temperature_2m_min[i];
              const allMax = Math.max(...weather.daily.temperature_2m_max);
              const allMin = Math.min(...weather.daily.temperature_2m_min);
              const range = allMax - allMin || 1;
              const barLeft = ((minTemp - allMin) / range) * 100;
              const barWidth = ((maxTemp - minTemp) / range) * 100;
              return (
                <div key={day} className="flex items-center gap-4 bg-white/50 backdrop-blur-lg rounded-2xl p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),4px_4px_12px_rgba(163,177,198,0.4)]">
                  <div className="w-24 text-sm font-medium text-slate-600 flex-shrink-0">{formatDay(day, lang)}</div>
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

        {/* Temperature Chart */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[2rem] p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),8px_8px_20px_rgba(163,177,198,0.5)]">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{t(lang, "temperature")}</h2>
          <svg viewBox="0 0 800 200" className="w-full" preserveAspectRatio="xMidYMid meet">
            {(() => {
              const temps = next24.map(i => weather.hourly.temperature_2m[i]);
              const minT = Math.min(...temps) - 1;
              const maxT = Math.max(...temps) + 1;
              const tRange = maxT - minT || 1;
              const w = 800;
              const h = 180;
              const padY = 10;
              const points = temps.map((temp, i) => {
                const x = (i / (temps.length - 1)) * w;
                const y = padY + h - ((temp - minT) / tRange) * (h - padY * 2);
                return { x, y };
              });
              const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
              const areaPath = linePath + ` L ${points[points.length - 1].x} ${h + padY} L ${points[0].x} ${h + padY} Z`;
              return (
                <g>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padY + frac * (h - padY * 2);
                    const tempVal = maxT - frac * tRange;
                    return (
                      <g key={frac}>
                        <line x1="0" y1={y} x2={w} y2={y} stroke="#cbd5e1" strokeOpacity="0.3" strokeDasharray="4 4" />
                        <text x="-2" y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{tempVal.toFixed(0)}°</text>
                      </g>
                    );
                  })}
                  <path d={areaPath} fill="url(#tempGrad)" />
                  <path d={linePath} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {points.filter((_, i) => i % 3 === 0).map((p, i) => (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r="3.5" fill="white" stroke="#38bdf8" strokeWidth="2" />
                      <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                        {temps[i * 3]}°
                      </text>
                    </g>
                  ))}
                  {next24.filter((_, i) => i % 6 === 0).map((hIdx, i) => {
                    const x = (i * 6 / (next24.length - 1)) * w;
                    return (
                      <text key={i} x={x} y={h + padY + 16} textAnchor="middle" fontSize="10" fill="#94a3b8">
                        {formatTime(weather.hourly.time[hIdx], lang)}
                      </text>
                    );
                  })}
                </g>
              );
            })()}
          </svg>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 pb-4">
          Powered by <a href="https://open-meteo.com/" className="underline hover:text-slate-600">Open-Meteo</a>
        </p>
      </div>
    </div>
  );
}