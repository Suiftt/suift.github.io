const weatherFxEl = document.getElementById("weather-fx");
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const suggestionsListEl = document.getElementById("suggestions-list");
const geoBtn = document.getElementById("geo-btn");

const currentTempEl = document.getElementById("current-temp");
const feelsLikeEl = document.getElementById("feels-like");
const weatherDescEl = document.getElementById("weather-desc");
const advisoryTextEl = document.getElementById("advisory-text");

const humidityValEl = document.getElementById("humidity-val");
const windValEl = document.getElementById("wind-val");
const precipValEl = document.getElementById("precip-val");
const hourlyGridEl = document.getElementById("hourly-grid");

const defaultLocation = {
  name: "New Washington, Aklan, Western Visayas",
  lat: 11.6443,
  lon: 122.4336,
};

let activeCoords = {
  lat: defaultLocation.lat,
  lon: defaultLocation.lon,
};

let debounceTimer = null;

const icons = {
  clear: `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  `,
  partlyCloudy: `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="M20 12h2" />
      <path d="m19.07 4.93-1.41 1.41" />
      <path d="M15.947 12.65a4 4 0 0 0-5.925-4.128" />
      <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" />
    </svg>
  `,
  cloudy: `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  `,
  rain: `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9" />
      <path d="M12 13v8" />
      <path d="M8 15v6" />
      <path d="M16 15v6" />
    </svg>
  `,
  storm: `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      <path d="m13 12-3 5h4l-3 5" />
    </svg>
  `,
};

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function getWeatherInfo(code) {
  if (code === 0) {
    return { label: "Clear Sky", icon: icons.clear };
  }
  if (code === 1 || code === 2) {
    return { label: "Partly Cloudy", icon: icons.partlyCloudy };
  }
  if (code === 3 || code === 45 || code === 48) {
    return { label: "Overcast", icon: icons.cloudy };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: "Rain Showers", icon: icons.rain };
  }
  if (code >= 95) {
    return { label: "Thunderstorm", icon: icons.storm };
  }
  return { label: "Cloudy", icon: icons.cloudy };
}

function getCommuteAdvisory(precipChance, windSpeed, feelsLike, code) {
  if (code >= 95) {
    return "Thunderstorm alert — delay travel if possible and avoid open routes.";
  }
  if (precipChance >= 50 || (code >= 51 && code <= 82)) {
    return "Pack an umbrella — rain is likely during commute hours.";
  }
  if (windSpeed >= 30) {
    return "Strong winds expected — allow extra travel time for breezy rides.";
  }
  if (feelsLike >= 34) {
    return "High heat index — stay hydrated and wear light, breathable layers.";
  }
  return "Smooth transit conditions — clear and comfortable travel ahead.";
}

function formatHourLabel(isoString) {
  const date = new Date(isoString);
  const hours = date.getHours();

  if (hours === 0) return "12MN";
  if (hours === 12) return "12NN";
  if (hours > 12) return `${hours - 12}PM`;
  return `${hours}AM`;
}

function renderHourlyForecast(hourly) {
  hourlyGridEl.innerHTML = "";

  for (let i = 0; i < 8; i++) {
    const temp = Math.round(hourly.temperature_2m[i]);
    const code = hourly.weather_code[i];
    const timeLabel = formatHourLabel(hourly.time[i]);
    const { icon } = getWeatherInfo(code);

    const card = document.createElement("div");
    card.className = "hour-item";
    card.innerHTML = `
      <span class="hour-temp">${temp}°</span>
      ${icon}
      <span class="hour-time">${timeLabel}</span>
    `;

    hourlyGridEl.appendChild(card);
  }
}

function renderWeatherEffects(code, temp) {
  if (!weatherFxEl) return;

  weatherFxEl.innerHTML = "";
  weatherFxEl.className = "weather-fx";

  if (code >= 95) {
    weatherFxEl.classList.add("is-storm");

    const flash = document.createElement("div");
    flash.className = "fx-lightning";
    weatherFxEl.appendChild(flash);

    for (let i = 0; i < 65; i++) {
      const drop = document.createElement("span");
      drop.className = "fx-raindrop";
      drop.style.left = `${Math.random() * 110}%`;
      drop.style.animationDuration = `${0.45 + Math.random() * 0.35}s`;
      drop.style.animationDelay = `${Math.random() * 1.5}s`;
      weatherFxEl.appendChild(drop);
    }
    return;
  }

  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    for (let i = 0; i < 45; i++) {
      const drop = document.createElement("span");
      drop.className = "fx-raindrop";
      drop.style.left = `${Math.random() * 110}%`;
      drop.style.animationDuration = `${0.65 + Math.random() * 0.45}s`;
      drop.style.animationDelay = `${Math.random() * 2}s`;
      weatherFxEl.appendChild(drop);
    }
    return;
  }

  if (code === 3 || code === 45 || code === 48) {
    for (let i = 0; i < 5; i++) {
      const fog = document.createElement("div");
      fog.className = "fx-fog";
      fog.style.top = `${10 + i * 18}%`;
      fog.style.animationDuration = `${16 + i * 4}s`;
      fog.style.animationDelay = `${-i * 3}s`;
      weatherFxEl.appendChild(fog);
    }
    return;
  }

  if (code === 0 || code === 1 || code === 2) {
    if (temp >= 32) {
      const rays = document.createElement("div");
      rays.className = "fx-sun-rays";
      weatherFxEl.appendChild(rays);
    } else {
      for (let i = 0; i < 14; i++) {
        const leaf = document.createElement("div");
        leaf.className = "fx-leaf";
        leaf.style.left = `${Math.random() * 95}%`;
        leaf.style.animationDuration = `${7 + Math.random() * 6}s`;
        leaf.style.animationDelay = `${Math.random() * 5}s`;
        leaf.innerHTML = `
          <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z"/>
          </svg>
        `;
        weatherFxEl.appendChild(leaf);
      }
    }
  }
}

function formatPlaceDisplay(place) {
  const cleanName = place.name.replace(/\s+Town$/i, "").trim();
  const province = place.admin2;
  const region = place.admin1;

  if (province && region && province !== region) {
    return `${cleanName}, ${province}, ${region}`;
  }
  if (province) {
    return `${cleanName}, ${province}`;
  }
  if (region && cleanName !== region) {
    return `${cleanName}, ${region}`;
  }
  if (place.country) {
    return `${cleanName}, ${place.country}`;
  }
  return cleanName;
}

function closeSuggestions() {
  suggestionsListEl.classList.remove("is-open");
  suggestionsListEl.innerHTML = "";
}

function renderSuggestions(places) {
  suggestionsListEl.innerHTML = "";

  if (!places || places.length === 0) {
    closeSuggestions();
    return;
  }

  places.forEach((place) => {
    const label = formatPlaceDisplay(place);
    const dist = Math.round(
      getDistanceKm(activeCoords.lat, activeCoords.lon, place.latitude, place.longitude)
    );
    const distLabel = dist === 0 ? "Here" : `${dist} km away`;

    const li = document.createElement("li");
    li.className = "suggestion-item";
    li.setAttribute("role", "option");
    li.innerHTML = `
      <span class="suggestion-name">${label}</span>
      <span class="suggestion-dist">${distLabel}</span>
    `;

    li.addEventListener("mousedown", (e) => {
      e.preventDefault();
      closeSuggestions();
      cityInput.value = label;
      cityInput.blur();
      fetchWeather(place.latitude, place.longitude, label);
    });

    suggestionsListEl.appendChild(li);
  });

  suggestionsListEl.classList.add("is-open");
}

async function queryGeocoding(name) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=20&language=en&format=json`;
  const response = await fetch(geoUrl);
  const data = await response.json();
  return data.results || [];
}

function sortByProximity(results) {
  const seen = new Set();
  return results
    .filter((item) => {
      const key = `${item.name.replace(/\s+Town$/i, "")}-${item.admin2 || item.admin1 || item.country}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => {
      const distA = getDistanceKm(activeCoords.lat, activeCoords.lon, a.latitude, a.longitude);
      const distB = getDistanceKm(activeCoords.lat, activeCoords.lon, b.latitude, b.longitude);
      return distA - distB;
    });
}

async function getMatchingPlaces(rawQuery) {
  const cleaned = rawQuery.trim();
  if (!cleaned) return [];

  let results = [];

  if (cleaned.includes(",")) {
    const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
    const townQuery = parts[0];
    const qualifier = parts.slice(1).join(" ").toLowerCase();
    const rawResults = await queryGeocoding(townQuery);

    results = rawResults.filter((item) => {
      const haystack = [item.admin2, item.admin1, item.country, item.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(qualifier);
    });
  } else {
    const fullResults = await queryGeocoding(cleaned);
    results = fullResults;

    const words = cleaned.split(/\s+/);
    if (words.length >= 2) {
      const townQuery = words[0];
      const qualifier = words.slice(1).join(" ").toLowerCase();
      const splitResults = await queryGeocoding(townQuery);

      const filteredSplit = splitResults.filter((item) => {
        const haystack = [item.admin2, item.admin1, item.country, item.name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(qualifier);
      });

      if (filteredSplit.length > 0) {
        results = [...filteredSplit, ...results];
      }
    }
  }

  return sortByProximity(results);
}

async function fetchNearbyPlaces(lat, lon) {
  const deltas = [
    [0, 0],
    [0.08, -0.08],
    [-0.08, 0.08],
    [0.08, 0.08],
    [-0.08, -0.08],
  ];

  const seen = new Set();
  const nearby = [];

  for (const [dLat, dLon] of deltas) {
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat + dLat}&longitude=${lon + dLon}&localityLanguage=en`
      );
      const data = await res.json();
      const admin = data.localityInfo?.administrative || [];

      const municipality = (
        admin.find((item) => item.adminLevel === 6)?.name ||
        data.city ||
        data.locality ||
        ""
      )
        .replace(/\s+Town$/i, "")
        .trim();

      const province = admin.find((item) => item.adminLevel === 4)?.name || "";
      const region = data.principalSubdivision || "";

      if (municipality && !seen.has(municipality)) {
        seen.add(municipality);
        nearby.push({
          name: municipality,
          admin2: province,
          admin1: region,
          country: data.countryName || "",
          latitude: lat + dLat,
          longitude: lon + dLon,
        });
      }
    } catch {}
  }

  return nearby.sort(
    (a, b) =>
      getDistanceKm(lat, lon, a.latitude, a.longitude) -
      getDistanceKm(lat, lon, b.latitude, b.longitude)
  );
}

async function fetchWeather(lat, lon, displayName) {
  activeCoords = { lat, lon };
  weatherDescEl.textContent = "Updating...";

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&forecast_hours=8&timezone=auto`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather request failed");
    }

    const data = await response.json();
    const current = data.current;
    const hourly = data.hourly;

    const temp = Math.round(current.temperature_2m);
    const feelsLike = Math.round(current.apparent_temperature);
    const humidity = Math.round(current.relative_humidity_2m);
    const wind = Math.round(current.wind_speed_10m);
    const peakPrecip = Math.max(...hourly.precipitation_probability.slice(0, 8));

    const { label } = getWeatherInfo(current.weather_code);

    if (displayName) {
      cityInput.value = displayName;
    }

    currentTempEl.textContent = `${temp}°C`;
    feelsLikeEl.textContent = `Feels like ${feelsLike}°C`;
    weatherDescEl.textContent = label;

    humidityValEl.textContent = `${humidity}%`;
    windValEl.textContent = `${wind} km/h`;
    precipValEl.textContent = `${peakPrecip}%`;

    advisoryTextEl.textContent = getCommuteAdvisory(
      peakPrecip,
      wind,
      feelsLike,
      current.weather_code
    );

    renderHourlyForecast(hourly);
    renderWeatherEffects(current.weather_code, temp);
  } catch (error) {
    weatherDescEl.textContent = "Unable to load weather";
    advisoryTextEl.textContent = "Check your internet connection and try refreshing.";
  }
}

async function searchCity(rawQuery) {
  const cleaned = rawQuery.trim();
  if (!cleaned) return;

  closeSuggestions();
  weatherDescEl.textContent = "Searching...";

  try {
    const matches = await getMatchingPlaces(cleaned);

    if (matches.length === 0) {
      weatherDescEl.textContent = "City not found";
      advisoryTextEl.textContent = `Could not find "${cleaned}". Try another town or city.`;
      return;
    }

    const nearestMatch = matches[0];
    const formattedName = formatPlaceDisplay(nearestMatch);
    await fetchWeather(nearestMatch.latitude, nearestMatch.longitude, formattedName);
  } catch (error) {
    weatherDescEl.textContent = "Search failed";
    advisoryTextEl.textContent = "Unable to reach location service right now.";
  }
}

async function getPlaceName(lat, lon) {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    const data = await response.json();
    const admin = data.localityInfo?.administrative || [];

    const municipality = (
      admin.find((item) => item.adminLevel === 6)?.name ||
      data.city ||
      data.locality ||
      ""
    )
      .replace(/\s+Town$/i, "")
      .trim();

    const province = admin.find((item) => item.adminLevel === 4)?.name || "";
    const region = data.principalSubdivision || "";

    if (municipality && province && region && province !== region) {
      return `${municipality}, ${province}, ${region}`;
    }
    if (municipality && province) {
      return `${municipality}, ${province}`;
    }
    if (municipality && region && municipality !== region) {
      return `${municipality}, ${region}`;
    }
    return municipality || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }
}

cityInput.addEventListener("focus", async () => {
  cityInput.select();
  const nearby = await fetchNearbyPlaces(activeCoords.lat, activeCoords.lon);
  renderSuggestions(nearby.slice(0, 5));
});

cityInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  const query = cityInput.value.trim();

  if (query.length < 2) {
    closeSuggestions();
    return;
  }

  debounceTimer = setTimeout(async () => {
    try {
      const matches = await getMatchingPlaces(query);
      renderSuggestions(matches.slice(0, 6));
    } catch {
      closeSuggestions();
    }
  }, 250);
});

cityInput.addEventListener("blur", () => {
  setTimeout(closeSuggestions, 150);
});

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  searchCity(cityInput.value);
  cityInput.blur();
});

geoBtn.addEventListener("click", () => {
  const previousCity = cityInput.value;
  closeSuggestions();
  cityInput.value = "Detecting location...";
  weatherDescEl.textContent = "Locating...";

  if (!navigator.geolocation) {
    cityInput.value = previousCity;
    weatherDescEl.textContent = "Not supported";
    advisoryTextEl.textContent = "Your browser does not support GPS location.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      const placeName = await getPlaceName(latitude, longitude);
      cityInput.value = placeName;
      await fetchWeather(latitude, longitude, placeName);
    },
    (error) => {
      cityInput.value = previousCity;
      weatherDescEl.textContent = "Location unavailable";

      if (error.code === error.PERMISSION_DENIED) {
        advisoryTextEl.textContent =
          "Allow location permission in your browser address bar, then try again.";
      } else {
        advisoryTextEl.textContent =
          "Turn on 'Let desktop apps access your location' in Windows Settings, or search your town above.";
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0,
    }
  );
});

fetchWeather(defaultLocation.lat, defaultLocation.lon, defaultLocation.name);