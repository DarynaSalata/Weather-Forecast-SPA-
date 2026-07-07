const API_KEY = '2791d5058bf34ac1ade202214262206';
const BASE_URL = 'http://api.weatherapi.com/v1/current.json';

const searchInput = document.getElementById('city-search');
const searchBtn = document.getElementById('search-btn');
const forecastGrid = document.getElementById('forecast-grid');
const lastUpdatedText = document.getElementById('last-updated');


async function fetchWeather(city) {
    try {
       const response = await fetch (`${BASE_URL}?key=${API_KEY}&q=${city}&aqi=no`);
       if(!response.ok){
        throw new Error(`City not found: ${response.status}`);
       } 
       const data = await response.json();
       return data;
    } catch (error){
        console.error('Error fetching weather data:', error);
        alert('Error fetching weather data. Please try again later.');
        return null;
    }
    }

function createWeatherCard(data){
    const cityName = data.location.name;
    const tempC = data.current.temp_c;
    const countryName = data.location.country;
    const lastUpdated = data.current.last_updated;
    const cityLatitude = data.location.lat;
    const cityLongitude = data.location.lon;
    const windDegree = data.current.wind_degree;
    const wind_kph = data.current.wind_kph;
    const wind_mph = data.current.wind_mph;
    const humidity = data.current.humidity;
    
    const iconUrl = `https:${data.current.condition.icon}`;
    const iconAlt = data.current.condition.text;

    const cardHTML = `
    <article class="weather-card">
    <button class="close-weather-btn" aria-label="Close-card">x</button>
    <h1 class="city-name">${cityName}</h1>
    <h2 class="country-name">${countryName}</h2>
    <div class="weather-icon-box">
        <img src="${iconUrl}" alt="${iconAlt}" title="${iconAlt}" />
    </div>
    <p class="weather-temp">${tempC}°C</p>
    <hr class="weather-card__separator"/>
    
    <div class="coordinates-container">
        <img class="coordinates-icon" src="./Images/area-map-marker-line.svg" alt="coordinates-icon" />
        <span class="city-latitude">${cityLatitude}</span>
        <span class="city-longitude">${cityLongitude}</span>
    </div>
    
    <div class="weather-details-container">
        <div class="wind-container">
            <span class="wind-arrow">↑</span>
            <span class="wind-speed"></span>
        </div>
        <div class="humidity-container">
            <img class="humidity-icon" src="./Images/humidity-icon.svg" alt="humidity-icon" />
            <span class="humidity-value">${humidity}%</span>
        </div>
    </div>
    </article>`;

forecastGrid.insertAdjacentHTML('beforeend', cardHTML);

const rotationAngle = windDegree + 180;
    
const lastCard = forecastGrid.lastElementChild;
const arrow = lastCard.querySelector('.wind-arrow');
const windSpeed = lastCard.querySelector('.wind-speed');

if (arrow) {
    arrow.style.display = 'inline-block';
    arrow.style.transform = `rotate(${rotationAngle}deg)`;
}

if (windSpeed) {
    windSpeed.textContent = ` ${wind_kph} km/h (${wind_mph} mph)`;
}

if (lastUpdatedText) {
    lastUpdatedText.textContent = `last-updated: ${lastUpdated}`;
}

initCloseButton();
}

searchBtn.addEventListener('click', async (event) => {
    event.preventDefault();
    const cityQuery = searchInput.value.trim();
    
    if (cityQuery === "") {
        alert("Please enter a city name");
        return;
    }

    const weatherData = await fetchWeather(cityQuery);
    
    if (weatherData) {
        createWeatherCard(weatherData);
        searchInput.value = "";
}
});

function initCloseButton() {
    const closeButtons = document.querySelectorAll('.close-weather-btn');
    closeButtons.forEach(btn => {
        btn.onclick = (e) => {
            e.target.closest('.weather-card').remove();
        };
    });
}