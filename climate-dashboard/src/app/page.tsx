"use client";

import { useEffect, useState, useRef } from "react";
import { Card } from "@/components";

/* ---------- Icons ---------- */
const ThermometerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
  </svg>
);

const DropletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

const WindIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
  </svg>
);

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);

const CloudRainIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
    <path d="M16 14v6" />
    <path d="M8 14v6" />
    <path d="M12 16v6" />
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const Loader = () => (
  <svg className="animate-spin h-10 w-10 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

/* ---------- Types ---------- */
interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    uv_index_max?: number;
    precipitation: number;
    weather_code: number;
  };
  daily: {
    uv_index_max: number[];
  };
}

interface Location {
  name: string;
  lat: number;
  lon: number;
  country?: string;
  admin1?: string;
}

export default function HomePage() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search State
  const [location, setLocation] = useState<Location>({
    name: "New York",
    lat: 40.7128,
    lon: -74.0060,
    country: "USA",
    admin1: "New York"
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/weather?lat=${location.lat}&lon=${location.lon}`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch weather data");
        return res.json();
      })
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(e => {
        setError(e.message);
        setLoading(false);
      });
  }, [location]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const results = await res.json();
      if (Array.isArray(results)) {
        const locations = results.map((r: any) => ({
          name: r.name,
          lat: r.latitude,
          lon: r.longitude,
          country: r.country,
          admin1: r.admin1
        }));
        setSearchResults(locations);
        setShowResults(true);
      }
    } catch (e) {
      console.error("Search failed", e);
    }
  };

  const selectLocation = (loc: Location) => {
    setLocation(loc);
    setShowResults(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const getWeatherDescription = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 55) return "Drizzle";
    if (code >= 61 && code <= 65) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 95) return "Thunderstorm";
    return "Unknown";
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-red-400 bg-red-900/20 p-6 rounded-lg border border-red-500/50">
          <p className="text-lg font-semibold">Unable to load dashboard</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
      </div>
    );
  }

  const { current, daily } = data;
  const weatherDesc = getWeatherDescription(current.weather_code);

  return (
    <main className="min-h-screen p-6 md:p-12 relative">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header with Search */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 pb-2">
              Climate Dashboard
            </h1>
            <p className="text-slate-400 text-lg flex items-center gap-2">
              Real-time monitoring • <span className="text-white font-medium">{location.name}, {location.admin1 || location.country}</span>
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="relative z-50 w-full md:w-80" ref={searchRef}>
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full glass px-4 py-3 pl-10 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
                />
                <button type="submit" className="absolute left-3 top-3.5 text-slate-400 hover:text-white transition-colors">
                  <SearchIcon />
                </button>
              </form>

              {/* Search Results Dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden shadow-2xl border border-white/10 max-h-80 overflow-y-auto">
                  {searchResults.map((result, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectLocation(result)}
                      className="w-full text-left px-4 py-3 hover:bg-white/10 text-sm transition-colors border-b border-white/5 last:border-0"
                    >
                      <span className="text-white font-medium block">{result.name}</span>
                      <span className="text-xs text-slate-400">{result.admin1}, {result.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden md:block glass px-6 py-3 rounded-full text-sm font-medium text-blue-200 whitespace-nowrap">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card
            icon={<ThermometerIcon />}
            label="Temperature"
            value={`${current.temperature_2m}°C`}
            subValue={weatherDesc}
            color="text-yellow-400"
          />
          <Card
            icon={<DropletIcon />}
            label="Humidity"
            value={`${current.relative_humidity_2m}%`}
            subValue="Relative Humidity"
            color="text-blue-400"
          />
          <Card
            icon={<WindIcon />}
            label="Wind Speed"
            value={`${current.wind_speed_10m} km/h`}
            subValue="Moderate Breeze"
            color="text-teal-400"
          />
          <Card
            icon={<SunIcon />}
            label="UV Index"
            value={daily.uv_index_max[0] ?? current.uv_index_max ?? 0}
            subValue="Daily Max"
            color="text-orange-400"
          />
        </div>

        {/* Rain / Precipitation Detail */}
        <div className="glass rounded-3xl p-8 mt-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Precipitation</h2>
              <p className="text-slate-400">Current rainfall measurements</p>
            </div>
            <div className="p-3 bg-indigo-500/20 rounded-full text-indigo-400">
              <CloudRainIcon />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-sm text-slate-400 uppercase tracking-wide">Volume</p>
              <p className="text-4xl font-bold text-white mt-2">
                {current.precipitation} <span className="text-xl text-slate-500 font-normal">mm</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400 uppercase tracking-wide">Condition</p>
              <p className="text-4xl font-bold text-white mt-2">
                {current.precipitation > 0 ? "Wet" : "Dry"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
