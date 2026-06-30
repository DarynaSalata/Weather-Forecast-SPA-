// const searchButton = document.querySelector('search-section__search-button');
const searchButton = document.getElementById('search-btn');
const LastUpdated = document.getElementById('last-updated');
searchButton.addEventListener('click', () => {
    const now = new Date();
    LastUpdated.textContent = `Last Updated: ${now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    })}`;
});

