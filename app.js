const form = document.getElementById('weather-form');
const addressInput = document.getElementById('address');
const submitBtn = document.getElementById('submit-btn');
const resultEl = document.getElementById('result');
const errorEl = document.getElementById('error');
const locationNameEl = document.getElementById('location-name');
const weatherSummaryEl = document.getElementById('weather-summary');
const weatherExtraEl = document.getElementById('weather-extra');
const songTitleEl = document.getElementById('song-title');
const spotifyLinkEl = document.getElementById('spotify-link');

const WEATHER_CODES = {
  clear: [0],
  partlyCloudy: [1, 2],
  cloudy: [3],
  fog: [45, 48],
  drizzle: [51, 53, 55],
  rain: [56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
  snow: [71, 73, 75, 77, 85, 86],
  thunder: [95, 96, 99]
};

const SONGS_BY_MOOD = {
  sunny: [
    { track: 'Here Comes the Sun', artist: 'The Beatles' },
    { track: 'Walking on Sunshine', artist: 'Katrina & The Waves' },
    { track: 'Sunroof', artist: 'Nicky Youre, dazy' }
  ],
  cloudy: [
    { track: 'Golden Hour', artist: 'JVKE' },
    { track: 'Holocene', artist: 'Bon Iver' },
    { track: 'Dreams', artist: 'Fleetwood Mac' }
  ],
  rainy: [
    { track: 'Set Fire to the Rain', artist: 'Adele' },
    { track: 'Riders on the Storm', artist: 'The Doors' },
    { track: 'Umbrella', artist: 'Rihanna' }
  ],
  snowy: [
    { track: 'Sweater Weather', artist: 'The Neighbourhood' },
    { track: 'White Winter Hymnal', artist: 'Fleet Foxes' },
    { track: 'Snow (Hey Oh)', artist: 'Red Hot Chili Peppers' }
  ],
  stormy: [
    { track: 'Thunder', artist: 'Imagine Dragons' },
    { track: 'Lightning Crashes', artist: 'Live' },
    { track: 'Electric Feel', artist: 'MGMT' }
  ],
  misty: [
    { track: 'Lovely', artist: 'Billie Eilish, Khalid' },
    { track: 'Ocean Eyes', artist: 'Billie Eilish' },
    { track: 'The Night We Met', artist: 'Lord Huron' }
  ]
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const address = addressInput.value.trim();
  if (!address) {
    showError('Please enter an address.');
    return;
  }

  setLoading(true);
  clearError();
  resultEl.classList.add('hidden');

  try {
    const location = await geocodeAddress(address);
    const weather = await fetchWeather(location.lat, location.lon);
    const mood = mapWeatherToMood(weather.weather_code);
    const song = pickSongByMood(mood);

    renderResult(location, weather, mood, song);
  } catch (err) {
    showError(err.message || 'Something went wrong while fetching weather data.');
  } finally {
    setLoading(false);
  }
});

async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error('Could not find that address. Please try a more specific location.');
  }

  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error('Address not found. Try including city/state/country.');
  }

  const first = data[0];
  return {
    name: first.display_name,
    lat: Number(first.lat),
    lon: Number(first.lon)
  };
}

async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Weather API failed. Please try again in a moment.');
  }

  const data = await response.json();
  if (!data.current) {
    throw new Error('No weather data returned for this location.');
  }

  return data.current;
}

function mapWeatherToMood(code) {
  if (WEATHER_CODES.clear.includes(code)) return 'sunny';
  if (WEATHER_CODES.partlyCloudy.includes(code) || WEATHER_CODES.cloudy.includes(code)) return 'cloudy';
  if (WEATHER_CODES.fog.includes(code)) return 'misty';
  if (WEATHER_CODES.drizzle.includes(code) || WEATHER_CODES.rain.includes(code)) return 'rainy';
  if (WEATHER_CODES.snow.includes(code)) return 'snowy';
  if (WEATHER_CODES.thunder.includes(code)) return 'stormy';
  return 'cloudy';
}

function pickSongByMood(mood) {
  const list = SONGS_BY_MOOD[mood] || SONGS_BY_MOOD.cloudy;
  return list[Math.floor(Math.random() * list.length)];
}

function renderResult(location, weather, mood, song) {
  const desc = describeWeatherCode(weather.weather_code);
  const dayPart = weather.is_day === 1 ? 'daytime' : 'nighttime';

  locationNameEl.textContent = location.name;
  weatherSummaryEl.textContent = `Current weather: ${desc} (${dayPart}).`;
  weatherExtraEl.textContent = `Temperature: ${weather.temperature_2m}°C, feels like ${weather.apparent_temperature}°C, wind ${weather.wind_speed_10m} km/h.`;

  songTitleEl.textContent = `${song.track} - ${song.artist} (${capitalize(mood)} vibe)`;
  const query = encodeURIComponent(`${song.track} ${song.artist}`);
  spotifyLinkEl.href = `https://open.spotify.com/search/${query}`;

  resultEl.classList.remove('hidden');
}

function describeWeatherCode(code) {
  const labels = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };

  return labels[code] || 'Unknown weather condition';
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? 'Loading...' : 'Get Weather + Song';
}

function showError(message) {
  errorEl.textContent = message;
}

function clearError() {
  errorEl.textContent = '';
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}