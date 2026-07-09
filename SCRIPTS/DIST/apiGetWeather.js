"use strict";
const API_KEY = '2791d5058bf34ac1ade202214262206';
const BASE_URL = "https://api.weatherapi.com/v1/current.json";
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('city-search');
const forecastGrid = document.getElementById('forecast-grid');
const lastUpdatedText = document.getElementById('last-updated');
const savedCitiesList = document.getElementById('saved-cities-list');
const confirmModal = document.getElementById('confirm-modal');
const modalCityName = document.getElementById('modal-city-name');
const modalCancelBtn = document.getElementById('modal-cancel');
const modalConfirmBtn = document.getElementById('modal-confirm');
let cardToDelete = null;
async function fetchWeather(city) {
    try {
        const response = await fetch(`${BASE_URL}?key=${API_KEY}&q=${city}&aqi=no`);
        if (!response.ok) {
            console.warn(`City not found or invalid query: ${city} (Status: ${response.status})`);
            return null;
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        console.error('Error fetching weather data:', error);
        return null;
    }
}
function addCityToSidebar(data) {
    if (!savedCitiesList)
        return;
    const cityName = data.location.name;
    const countryName = data.location.country;
    const tempC = Math.round(data.current.temp_c);
    const currentActiveItems = savedCitiesList.querySelectorAll('.list-item-active');
    currentActiveItems.forEach((item) => {
        item.className = 'list-item';
        const img = item.querySelector('.city-details img');
        if (img) {
            img.src = 'Images/Ge-icon-transparent.svg';
        }
    });
    const cityHTML = `
    <li class="list-item-active" data-city="${cityName.toLowerCase()}">
        <div class="city-details">
            <span class="geo-icon__blue">
                <img src="Images/Geo-icon-blue.svg" alt="Geo-icon-blue">
            </span>
            <span class="city-name">
                ${cityName}<span class="country-name-sidebar">, ${countryName}</span>
            </span>
        </div>
        <span class="weather-temperature">${tempC}°C</span>
    </li>`;
    savedCitiesList.insertAdjacentHTML('afterbegin', cityHTML);
}
function createWeatherCard(data) {
    if (!forecastGrid)
        return;
    const cityName = data.location.name;
    const tempC = data.current.temp_c;
    const countryName = data.location.country;
    const now = new Date();
    const localTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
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
    <article class="weather-card" data-city="${cityName.toLowerCase()}" data-updated-time="${localTimeStr}">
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
    forecastGrid.insertAdjacentHTML('afterbegin', cardHTML);
    const rotationAngle = windDegree + 180;
    const lastCard = forecastGrid.lastElementChild;
    if (lastCard) {
        const arrow = lastCard.querySelector('.wind-arrow');
        const windSpeed = lastCard.querySelector('.wind-speed');
        if (arrow) {
            arrow.style.display = 'inline-block';
            arrow.style.transform = `rotate(${rotationAngle}deg)`;
        }
        if (windSpeed) {
            windSpeed.textContent = ` ${wind_kph} km/h (${wind_mph} mph)`;
        }
    }
    if (lastUpdatedText) {
        lastUpdatedText.textContent = `last-updated: ${localTimeStr}`;
    }
    initCloseButton();
}
if (searchForm && searchInput) {
    searchForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const cityQuery = searchInput.value.trim();
        if (cityQuery === "") {
            alert("Please enter a city name");
            return;
        }
        const submitBtn = searchForm.querySelector('button[type="submit"]');
        if (submitBtn)
            submitBtn.disabled = true;
        const weatherData = await fetchWeather(cityQuery);
        if (weatherData) {
            createWeatherCard(weatherData);
            addCityToSidebar(weatherData);
            searchInput.value = "";
        }
        if (submitBtn)
            submitBtn.disabled = false;
    });
}
function initCloseButton() {
    const closeButtons = document.querySelectorAll('.close-weather-btn');
    closeButtons.forEach((btn) => {
        btn.onclick = (e) => {
            const target = e.target;
            const currentCard = target.closest('.weather-card');
            if (!currentCard)
                return;
            const cityNameEl = currentCard.querySelector('.city-name');
            const cityName = cityNameEl ? cityNameEl.textContent || "" : "";
            cardToDelete = currentCard;
            if (modalCityName) {
                modalCityName.textContent = cityName;
            }
            if (confirmModal) {
                confirmModal.classList.add('active');
            }
        };
    });
}
if (modalCancelBtn) {
    modalCancelBtn.onclick = () => {
        closeModal();
    };
}
if (modalConfirmBtn) {
    modalConfirmBtn.onclick = () => {
        if (cardToDelete && savedCitiesList && forecastGrid) {
            const cityAttr = cardToDelete.getAttribute('data-city');
            if (cityAttr) {
                const sidebarItem = savedCitiesList.querySelector(`[data-city="${cityAttr}"]`);
                if (sidebarItem) {
                    sidebarItem.remove();
                }
            }
            cardToDelete.remove();
            cardToDelete = null;
            updateGlobalTime();
        }
        closeModal();
    };
}
function closeModal() {
    if (confirmModal) {
        confirmModal.classList.remove('active');
    }
    cardToDelete = null;
}
function updateGlobalTime() {
    if (!lastUpdatedText || !forecastGrid)
        return;
    const remainingCards = forecastGrid.querySelectorAll('.weather-card');
    if (remainingCards.length > 0) {
        const activeCard = remainingCards[0];
        const activeCardTime = activeCard.getAttribute('data-updated-time');
        if (activeCardTime) {
            lastUpdatedText.textContent = `last-updated: ${activeCardTime}`;
        }
    }
    else {
        lastUpdatedText.textContent = 'last-updated: Never';
    }
}
