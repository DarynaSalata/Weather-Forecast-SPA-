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
    const lastUpdated = data.current.last_updated;

    const iconUrl = `https:${data.current.condition.icon}`;
    const iconAlt = data.current.condition.text;

    const cardHTML = `
    <article class="weather-card">
            <button class="close-weather-btn" aria-label="Close-card">x</button>
            <h3 class="city-name">${cityName}</h3>
            <div class="weather-icon-box">
                <img src="${iconUrl}" alt="${iconAlt}" title="${iconAlt}" />
            </div>
            <p class="weather-temp">${tempC}°C</p>
        </article>`;
    forecastGrid.insertAdjacentHTML('beforeend', cardHTML);

    lastUpdatedText.textContent = `last-updated: ${lastUpdated}`;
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