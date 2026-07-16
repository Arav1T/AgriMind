const weatherService = require('../services/weatherService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.getWeather = asyncHandler(async (req, res) => {
  const { lat, lon, city } = req.query;
  console.log(lat,lon,city,"waetherdataget")
  const data = await weatherService.fetchWeather(
    lat ? parseFloat(lat) : null,
    lon ? parseFloat(lon) : null,
    city
  );
  return ApiResponse.success(res, 'Weather fetched', data);
});

exports.getIntelligence = asyncHandler(async (req, res) => {
  console.log("waetherintelligence",req.user)
  const { lat, lon, city } = req.query;
  console.log(lat,lon, city,"weatheintell")
  const weather = await weatherService.fetchWeather(
    lat ? parseFloat(lat) : null,
    lon ? parseFloat(lon) : null,
    city
  );
  const insights = await weatherService.getIntelligence(req.user?.id, weather);
  if (req.user?.id) {
    await weatherService.saveHistory(req.user.id, { location: weather.location, current: weather.current, forecast: weather.forecast, aiInsights: insights });
  }
  return ApiResponse.success(res, 'Weather intelligence generated', { weather, insights });
});
