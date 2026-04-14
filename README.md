# 🌤️ Meteo

A modern, beautiful weather application with a clean, Google-inspired claymorphism UI. Built with React, Vite, and Tailwind CSS.

![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-cyan)

## Features

### Core Features
- **🔍 City Search** — Search weather for any city worldwide with autocomplete
- **📍 Geolocation** — Auto-detect user location and display local weather
- **🌡️ Current Conditions** — Real-time temperature, humidity, wind speed, and weather description
- **⏱️ Hourly Forecast** — 24-hour detailed weather with temperature, humidity, and wind
- **📊 3-Hour Detail** — Detailed breakdown of the next 3 hours
- **📈 16-Day Forecast** — Extended forecast with min/max temperatures and trend bars
- **📉 Temperature Chart** — SVG line chart visualizing 24-hour temperature trends

### UI/UX
- **Claymorphism Design** — Soft, frosted-glass cards with inner highlights and outer shadows  
- **Responsive Layout** — Mobile-first design that scales beautifully to desktop
- **Multi-language** — English (🇬🇧) and French (🇫🇷) support
- **WMO Weather Codes** — Human-readable weather descriptions with emoji icons
- **Smooth Transitions** — Modern UI with glassmorphism and gradients

## Tech Stack

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com) (via CDN)
- [React Router 7](https://reactrouter.com)
- **APIs:**
  - [Open-Meteo](https://open-meteo.com) — Free weather data (no API key needed)
  - [Nominatim (OSM)](https://nominatim.org) — Reverse geocoding for location names
  - [Geocoding API (Open-Meteo)](https://open-meteo.com/en/docs/geocoding-api) — City search

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Features Breakdown

### 1. Search & Location
- Type a city name to search with instant autocomplete
- Click on a result to load weather for that city
- Use the 📍 button to auto-detect your current location
- Reverse geocoding shows city, region, and country

### 2. Current Conditions
- Large temperature display with weather icon
- Current humidity and wind speed
- Today's high/low temperatures
- Localized weather condition descriptions

### 3. Short-term Forecast (Next 3 Hours)
- Dedicated cards for each of the next 3 hours
- Temperature, weather condition, humidity, and wind
- Great for immediate planning

### 4. 24-Hour Forecast
- Horizontally scrollable hourly breakdown
- Compact card design with time, icon, and temperature
- See the full day's weather at a glance

### 5. Extended Forecast (16 Days)
- Daily forecast with min/max temperatures
- Gradient temperature range bars for visual trend
- Weather icons for each day

### 6. Temperature Visualization
- SVG line chart with area fill
- Last 24 hours of temperature data
- Grid lines and labeled axes
- Data points every 3 hours

## Project Structure

```
src/
  main.jsx          # React + Router entry point
  App.jsx           # Route definitions
  index.css         # Global styles + scrollbar rules
  pages/
    Home.jsx        # Main weather dashboard (all features)
```

## Multi-language Support

The app automatically loads in English or French. Switch languages using the selector in the top-right corner. All labels, descriptions, weather conditions, and dates are translated.

## Free, No Key Required

All data comes from free APIs:
- **Open-Meteo** — No authentication needed
- **Nominatim** — Free reverse geocoding
- No limits on requests for personal projects

## License

MIT
