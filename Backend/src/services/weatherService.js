const axios = require('axios');
const config = require('../config');
const WeatherHistory = require('../models/WeatherHistory');
const geminiProvider = require('../ai/provider/geminiProvider');
const AppError = require('../utils/AppError');

const getSeason = (month) => {
  if ([6, 7, 8, 9].includes(month)) return 'Kharif (Monsoon)';
  if ([10, 11].includes(month)) return 'Rabi (Early)';
  if ([12, 1, 2].includes(month)) return 'Rabi (Winter)';
  return 'Zaid (Summer)';
};

class WeatherService {
  async fetchWeather(lat, lon, city) {
    console.log(lat,lon,city,"check")
    const apiKey = config.weather.apiKey;
    if (!apiKey) {
      return this.mockWeather(lat, lon, city);
    }

    try {
      let url;
      if (lat && lon) {
        url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
      } else if (city) {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
      } else {
        throw new AppError('Location required', 400);
      }

      const { data } = await axios.get(url);
      const forecastUrl = lat && lon
        ? `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        : `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

      let forecast = [];
      try {
        const forecastRes = await axios.get(forecastUrl);
        console.log(forecastRes,"forecasteRes")
        forecast = (forecastRes.data.list || []).
        slice(0, 8).map((item) => ({
          dt: item.dt,
          temp: item.main.temp,
          feels_like: item.main.feels_like,
          humidity: item.main.humidity,
          description: item.weather[0]?.description,
          pop: item.pop,
          wind_speed: item.wind?.speed,
        }));
      } catch {
        // forecast optional
      }

      const current = {
        temp: data.main.temp,
        feels_like: data.main.feels_like,
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        description: data.weather[0]?.description,
        icon: data.weather[0]?.icon,
        wind_speed: data.wind?.speed,
        sunrise: data.sys.sunrise,
        sunset: data.sys.sunset,
        city: data.name,
        country: data.sys.country,
        lat: data.coord.lat,
        lon: data.coord.lon,
      };

      const month = new Date().getMonth() + 1;
      const season = getSeason(month);

      return { current, forecast, season, location: { lat: data.coord.lat, lon: data.coord.lon, city: data.name } };
    } catch (error) {
      if (error instanceof AppError) throw error;
      return this.mockWeather(lat, lon, city);
    }
  }

  mockWeather(lat, lon, city) {
    const month = new Date().getMonth() + 1;
    return {
      current: {
        temp: 28,
        feels_like: 31,
        humidity: 65,
        description: 'Partly cloudy',
        wind_speed: 3.5,
        city: city || 'Demo City',
        lat: lat || 20.5937,
        lon: lon || 78.9629,
      },
      forecast: [],
      season: getSeason(month),
      location: { lat, lon, city },
      mock: true,
    };
  }

  async getIntelligence(userId, weatherData) {
    console.log(weatherData,userId, "weatherDataIntell")
    const prompt = `Analyze weather for farming decisions: ${JSON.stringify(weatherData)}. Return JSON: { summary, alerts (array), irrigationAdvice, cropRisk, recommendations (array), reasoning, confidence, nextSteps (array) }`;
    console.log(prompt,"propmt waetherData")
    const result = await geminiProvider.generateJSON(prompt);
    console.log(result,"restult weather data")
    return result;
  }

  async saveHistory(userId, data) {
    return WeatherHistory.create({ userId, ...data });
  }
}

module.exports = new WeatherService();
