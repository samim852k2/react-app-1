import { useState, useEffect } from "react";

function App() {
  const [city, setCity] = useState("");
  const [sugg, setSugg] = useState([]);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (city.length < 2) return setSugg([]);

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=5`)
      .then((r) => r.json())
      .then((d) => setSugg(d.results || []))
      .catch(() => setSugg([]));
  }, [city]);

  const getWeather = async (c) => {
    setData(null);
    setErr("");
    setSugg([]);

    try {
      const { latitude, longitude, name, country } = c;

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,windspeed_10m_max,sunrise,sunset&timezone=auto`;

      const res = await fetch(url);
      const w = await res.json();

      setData({ ...w, place: `${name}, ${country}` });
    } catch {
      setErr("Failed to fetch data");
    }
  };

  return (
    <div style={{ textAlign: "center", fontFamily: "Arial", marginTop: 30 }}>
      <h2>🌤️ Simple Weather App</h2>

      <input
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city"
        style={{ padding: 8, width: 200 }}
      />

      {sugg.length > 0 && (
        <ul
          style={{
            listStyle: "none",
            margin: "10px auto",
            padding: 0,
            width: 220,
            border: "1px solid #ccc",
          }}
        >
          {sugg.map((s) => (
            <li
              key={s.id}
              style={{ padding: 6, cursor: "pointer" }}
              onClick={() => getWeather(s)}
            >
              {s.name}, {s.country}
            </li>
          ))}
        </ul>
      )}

      {err && <p style={{ color: "red" }}>{err}</p>}

      {data && (
        <div style={{ marginTop: 20 }}>
          <h3>{data.place}</h3>

          <p>
            🌡️ {data.current_weather.temperature}°C | 💨{" "}
            {data.current_weather.windspeed} km/h
          </p>

          <p>
            🌅 {data.daily.sunrise[0].split("T")[1]} | 🌇{" "}
            {data.daily.sunset[0].split("T")[1]}
          </p>

          <h4>📅 7-Day Forecast</h4>

          <ul style={{ listStyle: "none", padding: 0 }}>
            {data.daily.time.map((d, i) => (
              <li key={d}>
                {d}: {data.daily.temperature_2m_min[i]}°C–
                {data.daily.temperature_2m_max[i]}°C | 💨{" "}
                {data.daily.windspeed_10m_max[i]} km/h | 🌅{" "}
                {data.daily.sunrise[i].split("T")[1]} | 🌇{" "}
                {data.daily.sunset[i].split("T")[1]}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
