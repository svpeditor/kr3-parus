// Модальное окно быстрой заявки
const modal = document.querySelector('.modal');
const openButtons = document.querySelectorAll('[data-open-modal]');
const closeButtons = document.querySelectorAll('[data-close-modal]');

openButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        modal.showModal();
    });
});

closeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        modal.close();
    });
});

// Клик по затемнению вокруг окна тоже закрывает его
if (modal) {
    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            modal.close();
        }
    });
}

// Меню на телефоне: кнопка "Меню" открывает и закрывает список пунктов.
// aria-expanded сообщает программам чтения с экрана, открыто ли меню.
const menuButton = document.querySelector('.site-header__toggle');
const siteNav = document.querySelector('.site-nav');

function setMenu(isOpen) {
    siteNav.classList.toggle('site-nav--open', isOpen);
    menuButton.setAttribute('aria-expanded', isOpen);
}

menuButton.addEventListener('click', function () {
    setMenu(!siteNav.classList.contains('site-nav--open'));
});

// Escape закрывает меню, фокус возвращается на кнопку
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && siteNav.classList.contains('site-nav--open')) {
        setMenu(false);
        menuButton.focus();
    }
});

// После выбора пункта меню закрывается (нужно для ссылок на разделы той же страницы)
siteNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
        setMenu(false);
    });
});

// Фильтры каталога на телефоне
const filtersBlock = document.querySelector('.catalog-filters');
const filtersButton = document.querySelector('.catalog-filters__toggle');

if (filtersButton) {
    filtersButton.addEventListener('click', function () {
        const isOpen = filtersBlock.classList.toggle('catalog-filters--open');
        filtersButton.setAttribute('aria-expanded', isOpen);
    });
}

// Тёмная тема и размер шрифта
const themeButton = document.querySelector('[data-theme-toggle]');
const fontButton = document.querySelector('[data-font-toggle]');

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    if (themeButton) {
        themeButton.setAttribute('aria-pressed', theme === 'dark');
        themeButton.textContent = theme === 'dark' ? 'Светлая' : 'Тёмная';
    }
}

function applyFont(font) {
    if (font === 'large') {
        document.documentElement.setAttribute('data-font', 'large');
    } else {
        document.documentElement.removeAttribute('data-font');
    }
    if (fontButton) {
        fontButton.setAttribute('aria-pressed', font === 'large');
    }
}

applyTheme(localStorage.getItem('parus_theme') || 'light');
applyFont(localStorage.getItem('parus_font') || 'normal');

if (themeButton) {
    themeButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem('parus_theme', next);
        applyTheme(next);
    });
}

if (fontButton) {
    fontButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-font') === 'large' ? 'normal' : 'large';
        localStorage.setItem('parus_font', next);
        applyFont(next);
    });
}

// Индикатор прокрутки и кнопка "Наверх"
const scrollBar = document.querySelector('.scroll-progress');
const topButton = document.querySelector('.back-to-top');

window.addEventListener('scroll', function () {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar && docHeight > 0) {
        scrollBar.style.width = Math.min(100, Math.round((scrollTop / docHeight) * 100)) + '%';
    }
    if (topButton) {
        topButton.classList.toggle('back-to-top--visible', scrollTop > 300);
    }
});

if (topButton) {
    topButton.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
