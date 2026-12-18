
import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌡️";
}

function getWeatherDescription(code) {
  if (code === 0) return "Clear";
  if ([1, 2].includes(code)) return "Partly cloudy";
  if (code === 3) return "Cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code))
    return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather";
}

function formatForecastDay(dateString, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";

  const date = new Date(`${dateString}T12:00:00`);

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
  });
}

function App() {
  const [district, setDistrict] = useState("Shimla");
  const [language, setLanguage] = useState("English");
  const [group, setGroup] = useState("elderly");

  const [districts, setDistricts] = useState([]);
  const [weather, setWeather] = useState(null);
  const [risk, setRisk] = useState(null);
  const [advisory, setAdvisory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "Weather Forecast", icon: "☁" },
    { name: "Risk Intelligence", icon: "⚠" },
    { name: "Alerts", icon: "🔔" },
    { name: "Advisory Centre", icon: "◎" },
  ];

  // LOAD DISTRICTS
  useEffect(() => {
    let active = true;

    async function loadDistricts() {
      try {
        const response = await fetch(`${API_URL}/districts`);

        if (!response.ok) {
          throw new Error("Unable to load districts");
        }

        const data = await response.json();

        if (active) {
          setDistricts(data.districts || []);

          if (
            data.districts?.length &&
            !data.districts.includes(district)
          ) {
            setDistrict(data.districts[0]);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    }

    loadDistricts();

    return () => {
      active = false;
    };
  }, []);

  // LOAD WEATHER, RISK AND ADVISORY
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const languageCode =
          language === "Hindi" ? "hi" : "en";

        const [riskResponse, advisoryResponse] =
          await Promise.all([
            fetch(
              `${API_URL}/risk/${encodeURIComponent(district)}`
            ),
            fetch(
              `${API_URL}/advisory/${encodeURIComponent(
                district
              )}?language=${languageCode}&group=${encodeURIComponent(
                group
              )}`
            ),
          ]);

        if (!riskResponse.ok) {
          throw new Error(
            "Unable to fetch weather information"
          );
        }

        if (!advisoryResponse.ok) {
          throw new Error("Unable to generate advisory");
        }

        const riskData = await riskResponse.json();
        const advisoryData = await advisoryResponse.json();

        if (!active) return;

        setWeather(riskData.weather);
        setRisk(riskData.assessment);
        setAdvisory(advisoryData.recommendation);

      } catch (err) {
        if (active) {
          setError(err.message);
          setWeather(null);
          setRisk(null);
          setAdvisory(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [district, language, group]);

  // FORMAT ADVISORY
  const advisoryText = () => {
    if (!advisory) {
      return "Your personalised advisory will appear here.";
    }

    if (typeof advisory === "string") {
      return advisory;
    }

    return [
      advisory.advisory ||
        advisory.text ||
        advisory.recommendation ||
        advisory.message,
      advisory.group_tip,
    ]
      .filter(Boolean)
      .join(" ");
  };

  // RISK INFORMATION
  const riskScore = Number(risk?.risk_score ?? 0);
  const riskLevel = risk?.risk_level ?? "Loading";

  // FORECAST DATA
  const forecast = Array.isArray(weather?.forecast)
    ? weather.forecast
    : [];

  // WEATHER CONDITION
  const getWeatherLabel = () => {
    if (!weather) {
      return "Weather information unavailable";
    }

    if (weather.temperature <= 5) {
      return "❄ Cold Weather";
    }

    if (weather.temperature <= 10) {
      return "🌥 Chilly Weather";
    }

    return "☀ Moderate Weather";
  };

  // VISIBILITY CONVERSION: METRES TO KILOMETRES
  const visibility =
    weather?.visibility != null
      ? (weather.visibility / 1000).toFixed(1)
      : "--";

  return (
    <div className="app-container">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <span>❄</span> WarmAlert
        </div>

        <p className="menu-heading">MENU</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <strong>Weather Intelligence</strong>
          <p>Protecting communities</p>
          <small>WarmAlert © 2026</small>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* HEADER */}

        <header className="top-header">

          <div>
            <h1>{activePage}</h1>

            <p>
              Cold Wave Intelligence &amp; Early Warning System
            </p>
          </div>

          <select
            className="district-select"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            aria-label="Select district"
          >
            {districts.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

        </header>

        {/* WELCOME BANNER */}

        <section className="welcome-banner">

          <div>
            <span className="eyebrow">
              LIVE WEATHER MONITORING
            </span>

            <h2>Good day! Stay warm. ☀️</h2>

            <p>
              Here is your weather intelligence overview for{" "}
              {district}.
            </p>
          </div>

          <div className="banner-controls">

            <label htmlFor="language">Language</label>

            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>

          </div>

        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="error-box">
            ⚠️ {error}. Please check whether your backend is running.
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="loading-box">
            Loading live weather intelligence...
          </div>
        )}

        {/* WEATHER METRICS */}

        <section className="weather-metrics">

          {/* TEMPERATURE */}

          <div className="metric-card temperature-card">

            <p>Current Temperature</p>

            <h2>
              {weather ? `${weather.temperature}° C` : "--"}
            </h2>

            <h3>{getWeatherLabel()}</h3>

            <p>
              Feels like {weather?.feels_like ?? "--"}°C
            </p>

            <span>📍 {district}, India</span>

          </div>

          {/* HUMIDITY */}

          <div className="metric-card">

            <p>Humidity</p>

            <h2>{weather?.humidity ?? "--"}%</h2>

            <span>Relative humidity</span>

            <div className="metric-icon">💧</div>

          </div>

          {/* WIND SPEED */}

          <div className="metric-card">

            <p>Wind Speed</p>

            <h2>{weather?.wind_speed ?? "--"} m/s</h2>

            <span>Current wind conditions</span>

            <div className="metric-icon">🌬️</div>

          </div>

          {/* VISIBILITY */}

          <div className="metric-card">

            <p>Visibility</p>

            <h2>{visibility} km</h2>

            <span>Visibility conditions</span>

            <div className="metric-icon">🌤️</div>

          </div>

        </section>

        {/* WEATHER OVERVIEW */}

        <section className="overview-section">

          <div className="section-heading">
            <h2>Weather Overview</h2>
            <p>Monitor changing weather conditions</p>
          </div>

          <div className="overview-grid">

            {/* SEVEN DAY FORECAST */}

            <div className="panel forecast-panel">

              <div className="panel-heading">

                <h3>7-Day Forecast</h3>

                <span className="live-tag">
                  LIVE FORECAST
                </span>

              </div>

              {forecast.length > 0 ? (

                <div className="forecast-list">

                  {forecast.map((day, index) => (

                    <div
                      className="forecast-row"
                      key={day.date}
                    >

                      <div className="forecast-day">

                        <strong>
                          {formatForecastDay(day.date, index)}
                        </strong>

                        <span>{day.date}</span>

                      </div>

                      <div className="forecast-condition">

                        <span className="forecast-row-icon">
                          {getWeatherIcon(day.weather_code)}
                        </span>

                        <span>
                          {getWeatherDescription(day.weather_code)}
                        </span>

                      </div>

                      <div className="forecast-temperatures">

                        <strong>
                          {day.temperature_max != null
                            ? `${Math.round(day.temperature_max)}°`
                            : "--"}
                        </strong>

                        <span>
                          {day.temperature_min != null
                            ? `${Math.round(day.temperature_min)}°`
                            : "--"}
                        </span>

                      </div>

                      <div className="forecast-rain">
                        💧 {day.precipitation_probability ?? 0}%
                      </div>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="forecast-empty">

                  <span className="forecast-icon">
                    🌤️
                  </span>

                  <h4>
                    {loading
                      ? "Loading forecast..."
                      : "Forecast unavailable"}
                  </h4>

                  <p>
                    {loading
                      ? "Please wait while we retrieve the seven-day forecast."
                      : "The forecast could not be loaded. Check the backend weather service and try again."}
                  </p>

                </div>

              )}

            </div>

            {/* RISK ASSESSMENT */}

            <div className="panel risk-panel">

              <h3>Cold Wave Risk Assessment</h3>

              <div
                className="risk-gauge"
                style={{
                  "--risk-progress": `${
                    Math.min(Math.max(riskScore, 0), 10) * 36
                  }deg`,
                }}
              >

                <div className="gauge-inner">

                  <span>{riskLevel.toUpperCase()}</span>

                  <strong>
                    {risk?.risk_score ?? "--"}/10
                  </strong>

                </div>

              </div>

              <p className="risk-caption">
                Current risk level for {district}
              </p>

              <div
                className={`risk-status ${riskLevel.toLowerCase()}`}
              >
                {riskLevel} Risk
              </div>

              <div className="risk-reasons">

                <h4>Risk Factors</h4>

                {risk?.reasons?.length > 0 ? (
                  risk.reasons.map((reason, index) => (
                    <p key={index}>• {reason}</p>
                  ))
                ) : (
                  <p>
                    {loading
                      ? "Assessing weather conditions..."
                      : "No specific risk factors reported."}
                  </p>
                )}

              </div>

            </div>

          </div>

        </section>

        {/* SMART WEATHER ADVISORY */}

        <section className="advisory-section">

          <div className="section-heading">
            <h2>Smart Weather Advisory</h2>
            <p>Personalised safety recommendations</p>
          </div>

          <div className="panel advisory-panel">

            <div className="advisory-header">

              <div>
                <span className="advisory-icon">⚠️</span>
                <h3>Personalised Weather Advisory</h3>
              </div>

              <span className="live-tag">
                AI ADVISORY
              </span>

            </div>

            {/* VULNERABLE GROUP */}

            <div className="group-selector">

              <label htmlFor="group">
                Vulnerable Group
              </label>

              <select
                id="group"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
              >
                <option value="elderly">Elderly</option>
                <option value="farmer">Farmers</option>
                <option value="outdoor_worker">
                  Outdoor Workers
                </option>
                <option value="child">Children</option>
              </select>

            </div>

            {/* ADVISORY TEXT */}

            <p className="advisory-text">
              {loading
                ? "Generating your advisory..."
                : advisoryText()}
            </p>

            <div className="advisory-footer">

              <span>📍 {district}, India</span>

              <span>🌐 {language}</span>

            </div>

          </div>

        </section>

        {/* FOOTER */}

        <footer className="main-footer">

          <div>
            <strong>WarmAlert</strong>
            <span> | Himalayan Weather Intelligence</span>
          </div>

          <p>Built for safer communities ❄️</p>

        </footer>

      </main>

    </div>
  );
}

export default App;
