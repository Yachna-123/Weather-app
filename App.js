import { useState } from "react";

const API_KEY = "b0bc123c5f5b955319eb660363f5f29d";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const weatherIcons = {
  Clear: "☀️", Clouds: "☁️", Rain: "🌧️", Drizzle: "🌦️",
  Thunderstorm: "⛈️", Snow: "❄️", Mist: "🌫️", Haze: "🌫️", default: "🌡️",
};

const getIcon = (main) => weatherIcons[main] || weatherIcons.default;

const getBg = (main) => {
  const map = {
    Clear: ["#f97316", "#fbbf24"],
    Clouds: ["#64748b", "#94a3b8"],
    Rain: ["#1e40af", "#3b82f6"],
    Drizzle: ["#0369a1", "#38bdf8"],
    Thunderstorm: ["#1e1b4b", "#4338ca"],
    Snow: ["#bfdbfe", "#e0f2fe"],
    Mist: ["#475569", "#94a3b8"],
    Haze: ["#78716c", "#a8a29e"],
  };
  return map[main] || ["#134e4a", "#0d9488"];
};

export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bg, setBg] = useState(["#134e4a", "#0d9488"]);
  const [unit, setUnit] = useState("metric");

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);
    try {
      const res = await fetch(
        `${BASE_URL}/weather?q=${cityName}&appid=${API_KEY}&units=${unit}`
      );
      if (!res.ok) throw new Error("City not found. Please check the name.");
      const data = await res.json();
      setWeather(data);
      setBg(getBg(data.weather[0].main));
      const forecastRes = await fetch(
        `${BASE_URL}/forecast?q=${cityName}&appid=${API_KEY}&units=${unit}&cnt=40`
      );
      const forecastData = await forecastRes.json();
      const daily = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      ).slice(0, 5);
      setForecast(daily);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather(city);
  };

  const toggleUnit = () => {
    const newUnit = unit === "metric" ? "imperial" : "metric";
    setUnit(newUnit);
    if (weather) fetchWeather(weather.name);
  };

  const formatDate = (dt) => {
    return new Date(dt * 1000).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric",
    });
  };

  const formatForecastDay = (dtTxt) => {
    return new Date(dtTxt).toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(135deg, ${bg[0]}, ${bg[1]})`,
      transition: "background 1s ease",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      padding: "40px 16px",
      fontFamily: "'Segoe UI', sans-serif",
      color: "#fff",
    }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, letterSpacing: "-1px", margin: 0 }}>
          🌤️ WeatherNow
        </h1>
        <p style={{ opacity: 0.75, marginTop: "6px", fontSize: "0.95rem" }}>
          Real-time weather & 5-day forecast
        </p>
      </div>

      <form onSubmit={handleSearch} style={{
        display: "flex", gap: "10px", width: "100%", maxWidth: "480px", marginBottom: "24px",
      }}>
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{
            flex: 1, padding: "14px 18px", borderRadius: "50px",
            border: "none", outline: "none", fontSize: "1rem",
            background: "rgba(255,255,255,0.2)", color: "#fff",
            backdropFilter: "blur(10px)", boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          }}
        />
        <button type="submit" style={{
          padding: "14px 22px", borderRadius: "50px", border: "none",
          background: "rgba(255,255,255,0.9)", color: "#333",
          fontWeight: 700, fontSize: "1rem", cursor: "pointer",
        }}>
          Search
        </button>
      </form>

      <button onClick={toggleUnit} style={{
        marginBottom: "28px", padding: "8px 20px", borderRadius: "30px",
        border: "2px solid rgba(255,255,255,0.5)", background: "transparent",
        color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem",
      }}>
        Switch to {unit === "metric" ? "°F" : "°C"}
      </button>

      {loading && <div style={{ fontSize: "2rem" }}>⏳ Loading...</div>}

      {error && (
        <div style={{
          background: "rgba(255,0,0,0.2)", padding: "12px 24px",
          borderRadius: "12px", fontSize: "0.95rem", marginBottom: "20px",
        }}>
          ⚠️ {error}
        </div>
      )}

      {weather && (
        <div style={{
          background: "rgba(255,255,255,0.15)", backdropFilter: "blur(16px)",
          borderRadius: "24px", padding: "32px", maxWidth: "420px", width: "100%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)", marginBottom: "24px",
          border: "1px solid rgba(255,255,255,0.25)", textAlign: "center",
        }}>
          <p style={{ margin: 0, opacity: 0.8, fontSize: "0.9rem" }}>
            {formatDate(weather.dt)}
          </p>
          <h2 style={{ fontSize: "1.8rem", margin: "6px 0 0", fontWeight: 800 }}>
            {weather.name}, {weather.sys.country}
          </h2>
          <div style={{ fontSize: "5rem", margin: "16px 0 8px" }}>
            {getIcon(weather.weather[0].main)}
          </div>
          <p style={{ fontSize: "4rem", fontWeight: 800, margin: 0, lineHeight: 1 }}>
            {Math.round(weather.main.temp)}°{unit === "metric" ? "C" : "F"}
          </p>
          <p style={{ opacity: 0.85, textTransform: "capitalize", fontSize: "1.1rem", marginTop: "8px" }}>
            {weather.weather[0].description}
          </p>
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
            gap: "12px", marginTop: "24px",
          }}>
            {[
              { label: "Humidity", value: `${weather.main.humidity}%` },
              { label: "Wind", value: `${Math.round(weather.wind.speed)} ${unit === "metric" ? "m/s" : "mph"}` },
              { label: "Feels Like", value: `${Math.round(weather.main.feels_like)}°` },
            ].map((stat) => (
              <div key={stat.label} style={{
                background: "rgba(255,255,255,0.1)", borderRadius: "12px", padding: "12px 8px",
              }}>
                <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>{stat.value}</p>
                <p style={{ margin: "4px 0 0", opacity: 0.7, fontSize: "0.75rem" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div style={{ maxWidth: "420px", width: "100%" }}>
          <h3 style={{ textAlign: "center", marginBottom: "14px", fontWeight: 700 }}>
            5-Day Forecast
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {forecast.map((day, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)",
                borderRadius: "16px", padding: "14px 20px",
                border: "1px solid rgba(255,255,255,0.2)",
              }}>
                <span style={{ fontWeight: 600, width: "50px" }}>
                  {formatForecastDay(day.dt_txt)}
                </span>
                <span style={{ fontSize: "1.5rem" }}>{getIcon(day.weather[0].main)}</span>
                <span style={{ opacity: 0.8, fontSize: "0.85rem", flex: 1, textAlign: "center" }}>
                  {day.weather[0].description}
                </span>
                <span style={{ fontWeight: 700 }}>
                  {Math.round(day.main.temp_max)}° / {Math.round(day.main.temp_min)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!weather && !loading && !error && (
        <div style={{ opacity: 0.6, textAlign: "center", marginTop: "40px" }}>
          <div style={{ fontSize: "4rem" }}>🌍</div>
          <p>Search for a city to get started</p>
        </div>
      )}

      <style>{`
        input::placeholder { color: rgba(255,255,255,0.6); }
      `}</style>
    </div>
  );
}