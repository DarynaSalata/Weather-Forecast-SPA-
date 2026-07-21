document.addEventListener('DOMContentLoaded', (): void => {
    const themeToggleBtn = document.getElementById('theme-toggle') as HTMLButtonElement | null;
    const root: HTMLElement = document.documentElement; 

    const savedTheme: string | null = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        root.classList.add('dark-mode');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', (): void => {
            root.classList.toggle('dark-mode');

            if (root.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
            } else {
                localStorage.setItem('theme', 'light');
            }
        });
    }
});