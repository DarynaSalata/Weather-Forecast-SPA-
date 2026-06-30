const modal = document.getElementById('confirm-modal');
const modalCityName = document.getElementById('modal-city-name');
const cancelBtn = document.getElementById('modal-cancel');
const confirmBtn = document.getElementById('modal-confirm');

// card that we want to delete
let cardToDelete = null; 

//  open on click
document.querySelector('.forecast-grid').addEventListener('click', (event) => {
    if (event.target.classList.contains('close-weather-btn')) {
        cardToDelete = event.target.closest('.weather-card');
        const cityName = cardToDelete.querySelector('.city-name').textContent.trim();
        
//  insert city name into modal
        modalCityName.textContent = cityName;
        modal.classList.add('active');
    }
});

//  Close if "Cancel"
cancelBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    cardToDelete = null;
});

// Close if delete
confirmBtn.addEventListener('click', () => {
    if (cardToDelete) {
        modal.classList.remove('active');
        cardToDelete.remove();
        cardToDelete = null;
    }
});