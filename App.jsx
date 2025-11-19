import { useEffect, useState } from "react";

export default function App() {
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set your city & API key here
  const CITY = "Bangalore";
  const API_KEY = "9350dc7d529391321ffc26fd086ededc"; // Replace with your OpenWeatherMap API key
  const USE_DEMO_DATA = false; // Set to false when you have a valid API key

  // Demo data for testing without API key
  const demoData = {
    current: {
      name: "Mumbai",
      main: { temp: 28.5, humidity: 75 },
      wind: { speed: 4.2 },
      weather: [{ description: "partly cloudy", main: "Clouds" }]
    },
    forecast: [
      { dt_txt: "2025-11-19 15:00:00", main: { temp: 29.0 }, weather: [{ main: "Clouds" }] },
      { dt_txt: "2025-11-19 18:00:00", main: { temp: 27.5 }, weather: [{ main: "Clear" }] },
      { dt_txt: "2025-11-19 21:00:00", main: { temp: 26.0 }, weather: [{ main: "Clear" }] }
    ]
  };

  useEffect(() => {
    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);

        // Use demo data if enabled
        if (USE_DEMO_DATA) {
          await new Promise(resolve => setTimeout(resolve, 500)); // Simulate loading
          setCurrent(demoData.current);
          setForecast(demoData.forecast);
          setLoading(false);
          return;
        }

        // Current weather
        const currRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`
        );
        
        if (!currRes.ok) {
          throw new Error(`Weather API Error: ${currRes.status} - ${currRes.statusText}`);
        }
        
        const currData = await currRes.json();
        setCurrent(currData);

        // 3-hour interval forecast (next 3 data points = next 9 hours)
        const foreRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${CITY}&appid=${API_KEY}&units=metric`
        );
        
        if (!foreRes.ok) {
          throw new Error(`Forecast API Error: ${foreRes.status} - ${foreRes.statusText}`);
        }
        
        const foreData = await foreRes.json();
        setForecast(foreData.list?.slice(0, 3) || []); // next 3 x 3hr slots
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, []);

  if (loading) return <div style={styles.loading}>Loading Weather...</div>;
  
  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorCard}>
          <h2 style={{ color: "#dc3545", marginBottom: 20 }}>⚠️ Error Loading Weather Data</h2>
          <p style={{ marginBottom: 15, fontSize: "1.1rem" }}>{error}</p>
          <div style={styles.instructions}>
            <h3 style={{ marginBottom: 15 }}>🔑 Setup Instructions:</h3>
            <ol style={{ textAlign: "left", lineHeight: 1.8 }}>
              <li>Visit <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer" style={{ color: "#667eea" }}>OpenWeatherMap API</a></li>
              <li>Sign up for a free account</li>
              <li>Generate an API key from your dashboard</li>
              <li>Open <code style={styles.code}>App.jsx</code> and replace <code style={styles.code}>YOUR_API_KEY_HERE</code> with your actual API key</li>
              <li>Save the file and refresh the page</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }
  
  if (!current) return <div style={styles.loading}>No weather data available</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        Weather Dashboard — {current.name}
        {USE_DEMO_DATA && <span style={styles.demoBadge}> 🎭 DEMO MODE</span>}
      </h1>

      {/* Current Weather Card */}
      <div style={styles.card}>
        <h2 style={{ marginBottom: 20, color: "#667eea" }}>Current Weather</h2>
        <p style={styles.weatherInfo}>🌡 Temperature: {current.main.temp}°C</p>
        <p style={styles.weatherInfo}>💧 Humidity: {current.main.humidity}%</p>
        <p style={styles.weatherInfo}>🌬 Wind: {current.wind.speed} m/s</p>
        <p style={styles.weatherInfo}>☁ Condition: {current.weather[0].description}</p>
      </div>

      {/* Forecast */}
      <h2 style={styles.sectionTitle}>Next 9 Hours (3-hour intervals)</h2>
      <div style={styles.forecastRow}>
        {forecast.map((f, i) => (
          <div key={i} style={styles.forecastCard}>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: 10 }}>
              {f.dt_txt.split(" ")[1].slice(0, 5)}
            </p>
            <p style={{ margin: "8px 0", fontSize: "1rem" }}>🌡 {f.main.temp}°C</p>
            <p style={{ margin: "8px 0", fontSize: "0.95rem" }}>☁ {f.weather[0].main}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Inline styles to keep file simple
const styles = {
  container: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    maxWidth: 700,
    margin: "30px auto",
    textAlign: "center",
    padding: "20px",
  },
  title: {
    marginBottom: 25,
    fontSize: "2.5rem",
    fontWeight: "bold",
    color: "#fff",
    textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
  },
  demoBadge: {
    fontSize: "1rem",
    background: "#ffc107",
    color: "#000",
    padding: "5px 15px",
    borderRadius: 20,
    marginLeft: 15,
    fontWeight: "600",
  },
  card: {
    padding: 30,
    borderRadius: 16,
    background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    marginBottom: 20,
  },
  forecastRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "15px",
    marginTop: 15,
    flexWrap: "wrap",
  },
  forecastCard: {
    flex: "1",
    minWidth: "150px",
    padding: 20,
    background: "linear-gradient(135deg, #fff 0%, #f5f5f5 100%)",
    borderRadius: 12,
    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
    transition: "transform 0.2s",
  },
  loading: {
    fontSize: 28,
    textAlign: "center",
    marginTop: 100,
    color: "#fff",
    fontWeight: "600",
  },
  errorCard: {
    padding: 40,
    borderRadius: 16,
    background: "#fff",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    marginTop: 50,
  },
  instructions: {
    marginTop: 25,
    padding: 20,
    background: "#f8f9fa",
    borderRadius: 10,
    textAlign: "left",
  },
  code: {
    background: "#e9ecef",
    padding: "3px 8px",
    borderRadius: 4,
    fontFamily: "monospace",
    fontSize: "0.95rem",
  },
  sectionTitle: {
    marginTop: 30,
    marginBottom: 15,
    fontSize: "1.8rem",
    color: "#fff",
    textShadow: "1px 1px 2px rgba(0,0,0,0.2)",
  },
  weatherInfo: {
    fontSize: "1.1rem",
    margin: "12px 0",
    color: "#333",
    fontWeight: "500",
  },
};
