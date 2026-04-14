# 🌤️ Meteo

A modern weather application with a clean, Google-inspired claymorphism UI. Built with React, Vite, and Tailwind CSS.

![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-cyan)

## Features

- **Current Weather** — Real-time temperature, humidity, wind speed, and daily high/low
- **24-Hour Forecast** — Horizontally scrollable hourly forecast with weather icons
- **7-Day Forecast** — Weekly outlook with gradient temperature range bars
- **WMO Weather Codes** — Human-readable weather descriptions with emoji icons
- **Claymorphism UI** — Soft, frosted-glass cards with inner highlights and outer shadows
- **Responsive** — Works on mobile and desktop

## Tech Stack

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com) (via CDN)
- [React Router 7](https://reactrouter.com)
- [Open-Meteo API](https://open-meteo.com) — Free, no-key weather data

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## API

Weather data is fetched from the [Open-Meteo API](https://open-meteo.com):

```
https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto
```

Default location: **Berlin, Germany** (52.52°N, 13.42°E)

## Project Structure

```
src/
  main.jsx          # App entry point with Router
  App.jsx           # Route definitions
  index.css         # Global styles
  pages/
    Home.jsx        # Main weather dashboard
```

## License

MIT
