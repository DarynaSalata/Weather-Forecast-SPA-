document.addEventListener('DOMContentLoaded', (): void => {
    const burgerBtn = document.getElementById('burger-toggle') as HTMLButtonElement | null;
    const sidebar = document.querySelector('.sidebar') as HTMLElement | null;

    if (burgerBtn && sidebar) {
        burgerBtn.addEventListener('click', (e: MouseEvent): void => {
            e.stopPropagation();
            burgerBtn.classList.toggle('button-burger--active');
            sidebar.classList.toggle('sidebar--open');
        });
        
        document.addEventListener('click', (e: MouseEvent): void => {
            const target = e.target as HTMLElement;
            
            if (sidebar.classList.contains('sidebar--open') && !sidebar.contains(target) && !burgerBtn.contains(target)) {
                sidebar.classList.remove('sidebar--open');
                burgerBtn.classList.remove('button-burger--active');
            }
        });
    }
});