document.addEventListener('DOMContentLoaded', (): void => {
    const themeToggleBtn = document.getElementById('theme-toggle')as HTMLButtonElement | null;
    const body: HTMLElement = document.body;

    const savedTheme: string | null = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', (event: MouseEvent): void => {
        event.preventDefault();

        body.classList.toggle('dark-mode');

       if (body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
}
});