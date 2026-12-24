import { useState } from 'react'

export default function App() {
  const [city, setCity] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function search(ev) {
    ev.preventDefault()
    if (!city.trim()) return
    setLoading(true); setError(''); setData(null)
    try {
      const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city.trim())}`)
      if (!geo.ok) throw new Error('Could not reach the weather service. Try again.')
      const place = (await geo.json()).results?.[0]
      if (!place) throw new Error('City not found. Check the spelling.')
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`)
      if (!res.ok) throw new Error('Could not load the weather. Try again.')
      setData({ name: `${place.name}, ${place.country}`, ...(await res.json()).current })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="weather">
      <h1>Weather</h1>
      <form onSubmit={search}>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City name" aria-label="City name" />
        <button disabled={loading}>Search</button>
      </form>
      {loading && <p>Loading…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {data && (
        <section>
          <h2>{data.name}</h2>
          <p className="temp">{Math.round(data.temperature_2m)}°C</p>
          <p>Humidity {data.relative_humidity_2m}%</p>
          <p>Wind {data.wind_speed_10m} km/h</p>
          <small><a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a></small>
        </section>
      )}
    </main>
  )
}
