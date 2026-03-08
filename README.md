# Weather Song Finder

A simple web app that:
1. Takes a user's address.
2. Uses geocoding + weather APIs to fetch real-time weather.
3. Suggests a weather-matching song and opens it on Spotify search.

## APIs used
- Nominatim (OpenStreetMap) for address geocoding
- Open-Meteo for current weather

## Run locally
Open `index.html` directly in your browser.

For best compatibility (recommended), run a local static server from this folder:

```powershell
python -m http.server 5500
```

Then open: `http://localhost:5500`