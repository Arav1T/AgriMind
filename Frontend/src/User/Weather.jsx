import React, { useState, useEffect } from 'react';
import api from '../services/api';

const WEATHER_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [location, setLocation] = useState('');
  const [userLocation, setUserLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async (params) => {
    console.log(params,"params")
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/weather', { params });
      console.log(res.data.data,"response")
      const { current, location } = res.data.data;
      console.log(current, location,"location")
      setWeatherData({
        name: current.city,
        sys: { country: current.country },
        weather: [{ description: current.description, icon: current.icon || '01d' }],
        main: { temp: current.temp, humidity: current.humidity, pressure: current.pressure },
        wind: { speed: current.wind_speed },
      });
      if (current.city) {
        setUserLocation(current.city);
        setLocation(current.city);
      }
    } catch {
      if (WEATHER_KEY && params.lat) {
        console.log(WEATHER_KEY, params.lat,"Weather")
        try {
          const axios = (await import('axios')).default;
          const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?lat=${params.lat}&lon=${params.lon}&appid=${WEATHER_KEY}&units=metric`
          );
          setWeatherData(response.data);
          setUserLocation(response.data.name);
          setLocation(response.data.name);
        } catch {
          setError('Unable to fetch weather data.');
        }
      } else {
        setError('Unable to fetch weather data.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log(navigator,"navigator")
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchWeather({ lat: position.coords.latitude, lon: position.coords.longitude }),
        () => setError('Unable to fetch your location. Please search manually.')
      );
    }
  }, []);

  const handleSearch = () => {
    if (!location.trim()) return;
    fetchWeather({ city: location });
  };

  return (
    <div className="rounded-xl">
      <div className="mb-4 text-center">
        <p className="text-sm text-muted-foreground">
          {userLocation ? `Current Location: ${userLocation}` : 'Detecting your location...'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-center items-center mb-4 gap-2">
        <input
          type="text"
          value={location}
          onChange={(e) => { setLocation(e.target.value); setError(null); }}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Enter location"
          className="w-full sm:w-64 p-2 rounded-lg border border-border bg-background text-sm"
        />
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="w-full sm:w-auto bg-primary text-primary-foreground p-2 px-6 rounded-lg text-sm disabled:opacity-70"
        >
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-lg text-sm">{error}</div>}

      {isLoading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
        </div>
      )}

      {weatherData && !isLoading && (
        <div className="rounded-xl border border-border bg-card p-4 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
            <h3 className="text-lg font-bold">{weatherData.name}, {weatherData.sys?.country}</h3>
            <div className="flex items-center gap-2">
              <img src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`} alt="" className="w-12 h-12" />
              <span className="text-sm capitalize">{weatherData.weather[0].description}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Temperature', value: `${weatherData.main.temp}°C` },
              { label: 'Humidity', value: `${weatherData.main.humidity}%` },
              { label: 'Wind', value: `${weatherData.wind.speed} m/s` },
              { label: 'Pressure', value: `${weatherData.main.pressure} hPa` },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 bg-secondary rounded-lg">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
