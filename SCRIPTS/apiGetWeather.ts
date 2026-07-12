interface WeatherCondition {
    text: string;
    icon: string;
}

interface CurrentWeather {
    temp_c: number;
    last_updated: string;
    wind_degree: number;
    wind_kph: number;
    wind_mph: number;
    humidity: number;
    condition: WeatherCondition;
}

interface LocationData {
    name: string;
    country: string;
    lat: number;
    lon: number;
}

interface WeatherData {
    location: LocationData;
    current: CurrentWeather;
}

interface SearchSuggestion {
    id: number;
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    url: string;
}

const API_KEY: string = '2791d5058bf34ac1ade202214262206';
const BASE_URL = "https://api.weatherapi.com/v1/current.json";

const searchForm = document.getElementById('search-form') as HTMLFormElement | null;
const searchInput = document.getElementById('city-search') as HTMLInputElement | null;
const forecastGrid = document.getElementById('forecast-grid') as HTMLElement | null;
const lastUpdatedText = document.getElementById('last-updated') as HTMLElement | null;
const savedCitiesList = document.getElementById('saved-cities-list') as HTMLUListElement | null;

const confirmModal = document.getElementById('confirm-modal') as HTMLElement | null;
const modalCityName = document.getElementById('modal-city-name') as HTMLElement | null;
const modalCancelBtn = document.getElementById('modal-cancel') as HTMLButtonElement | null;
const modalConfirmBtn = document.getElementById('modal-confirm') as HTMLButtonElement | null;

let cardToDelete: HTMLElement | null = null;

async function fetchWeather(city: string): Promise<WeatherData | null> {
    try {
        const response: Response = await fetch(`${BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`);
        if (!response.ok) {
            console.warn(`City not found or invalid query: ${city} (Status: ${response.status})`);
            return null;
        }
        const data: WeatherData = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching weather data:', error);
        return null;
    }
}

async function fetchCitySuggestions(query: string): Promise<SearchSuggestion[]>{
    if (query.length < 3 ) return [];

        try{
            const response: Response = await fetch(`https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${query}`);
            if (!response.ok) return [];

            const data: SearchSuggestion[] = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching city suggestions:', error);
            return[];
         }
}

function addCityToSidebar(data: WeatherData): void {
    if (!savedCitiesList) return;

    const cityName: string = data.location.name;
    const countryName: string = data.location.country;
    const tempC: number = Math.round(data.current.temp_c);

    const currentActiveItems: NodeListOf<HTMLElement> = savedCitiesList.querySelectorAll('.list-item-active');
    currentActiveItems.forEach((item: HTMLElement): void => {
        item.className = 'list-item';
        const img = item.querySelector('.city-details img') as HTMLImageElement | null;
        if (img) {
            img.src = 'Images/Ge-icon-transparent.svg';
        }
    });

    const cityHTML: string = `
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

function createWeatherCard(data: WeatherData): void {
    if (!forecastGrid) return;

    const cityName: string = data.location.name;
    const tempC: number = data.current.temp_c;
    const countryName: string = data.location.country;
    const now = new Date();
    const localTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const lastUpdated: string = data.current.last_updated;
    const cityLatitude: number = data.location.lat;
    const cityLongitude: number = data.location.lon;
    const windDegree: number = data.current.wind_degree;
    const wind_kph: number = data.current.wind_kph;
    const wind_mph: number = data.current.wind_mph;
    const humidity: number = data.current.humidity;
    
    const iconUrl: string = `https:${data.current.condition.icon}`;
    const iconAlt: string = data.current.condition.text;

    const cardHTML: string = `
    <article class="weather-card" data-city="${cityName.toLowerCase()}" data-updated-time="${localTimeStr}">
        <button type="button" class="close-weather-btn" aria-label="Close-card">x</button>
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

    const rotationAngle: number = windDegree + 180;
    const lastCard = forecastGrid.firstElementChild as HTMLElement | null;
    
    if (lastCard) {
        const arrow = lastCard.querySelector('.wind-arrow') as HTMLElement | null;
        const windSpeed = lastCard.querySelector('.wind-speed') as HTMLElement | null;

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
    searchForm.addEventListener('submit', async (event: SubmitEvent): Promise<void> => {
        event.preventDefault();
        event.stopPropagation();

        const cityQuery: string = searchInput.value.trim();
       
        if (cityQuery === "") {
            alert("Please enter a city name");
            return;
        }

        const submitBtn = searchForm.querySelector('button[type="submit"]') as HTMLButtonElement | null;
        if (submitBtn) submitBtn.disabled = true;

        const weatherData: WeatherData | null = await fetchWeather(cityQuery);

        if (weatherData) {
            createWeatherCard(weatherData);
            addCityToSidebar(weatherData);
            searchInput.value = "";
        }

        if (submitBtn) submitBtn.disabled = false;
    });
}

function initCloseButton(): void {
    const closeButtons: NodeListOf<HTMLButtonElement> = document.querySelectorAll('.close-weather-btn');
    closeButtons.forEach((btn: HTMLButtonElement): void => {
        btn.onclick = (e: MouseEvent): void => {

            const target = e.target as HTMLElement;
            const currentCard = target.closest('.weather-card') as HTMLElement | null;
            if (!currentCard) return;

            const cityNameEl = currentCard.querySelector('.city-name');
            const cityName: string = cityNameEl ? cityNameEl.textContent || "" : "";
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
    modalCancelBtn.onclick = (): void => {
        closeModal();
    };
}

if (modalConfirmBtn) {
    modalConfirmBtn.onclick = (event: MouseEvent): void => {

        event.preventDefault();
        event.stopPropagation();

        if (cardToDelete && savedCitiesList && forecastGrid) {
            const cityAttr: string | null = cardToDelete.getAttribute('data-city');
            
            if (cityAttr) {
                const sidebarItem = savedCitiesList.querySelector(`[data-city="${cityAttr}"]`) as HTMLElement | null;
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

function closeModal(): void {
    if (confirmModal) {
        confirmModal.classList.remove('active');
    }
    cardToDelete = null;
}

function updateGlobalTime(): void {
    if (!lastUpdatedText || !forecastGrid) return;
    const remainingCards = forecastGrid.querySelectorAll('.weather-card');

    if (remainingCards.length > 0) {
        const activeCard = remainingCards[0] as HTMLElement;
        const activeCardTime = activeCard.getAttribute('data-updated-time');
        
        if (activeCardTime) {
            lastUpdatedText.textContent = `last-updated: ${activeCardTime}`;
        }
    } else {
        lastUpdatedText.textContent = 'last-updated: Never';
    }
}

const suggestionsBox = document.createElement('ul');
suggestionsBox.className = 'suggestions-box';
suggestionsBox.style.display = 'none';

if (searchInput) {
    searchInput.insertAdjacentElement('afterend', suggestionsBox);
}

if (searchInput) {
    searchInput.addEventListener('input', async (): Promise<void> => {
        const query: string = searchInput.value.trim();
        
        if (query.length < 3) {
            suggestionsBox.innerHTML = '';
            suggestionsBox.style.display = 'none';
            return;
        }

        const suggestions: SearchSuggestion[] = await fetchCitySuggestions(query);

        if (suggestions.length === 0) {
            suggestionsBox.innerHTML = '<li class="suggestion-item no-results">No cities found</li>';
            suggestionsBox.style.display = 'block';
            return;
        }

        suggestionsBox.innerHTML = suggestions.map((city: SearchSuggestion) => `
    <li class="suggestion-item" data-city-name="${city.name}, ${city.country}">
        <span class="suggest-city">${city.name}</span>, 
        <span class="suggest-country">${city.country}</span>
    </li>`).join('');

        suggestionsBox.style.display = 'block';
    });
}

suggestionsBox.addEventListener('click', async (e: MouseEvent): Promise<void> => {
    const target = e.target as HTMLElement;
    const item = target.closest('.suggestion-item') as HTMLElement | null;
    
    if (item && !item.classList.contains('no-results') && searchInput) {
        const cityName = item.getAttribute('data-city-name');
        
        if (cityName) {
            searchInput.value = cityName;
            suggestionsBox.innerHTML = '';
            suggestionsBox.style.display = 'none';
            if (searchForm) {
                searchForm.requestSubmit();
            }
        }
    }
});

document.addEventListener('click', (e: MouseEvent): void => {
    const target = e.target as HTMLElement;
    if (searchInput && !searchInput.contains(target) && !suggestionsBox.contains(target)) {
        suggestionsBox.style.display = 'none';
    }
});

