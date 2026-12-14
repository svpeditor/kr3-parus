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

// Тёмная тема и версия для слабовидящих
const themeButton = document.querySelector('[data-theme-toggle]');
const a11yButton = document.querySelector('[data-a11y-toggle]');

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    if (themeButton) {
        themeButton.setAttribute('aria-pressed', theme === 'dark');
    }
}

function applyA11y(enabled) {
    if (enabled) {
        document.documentElement.setAttribute('data-a11y', 'true');
    } else {
        document.documentElement.removeAttribute('data-a11y');
    }
    if (a11yButton) {
        a11yButton.setAttribute('aria-pressed', enabled);
    }
}

applyTheme(localStorage.getItem('parus_theme') || 'light');
applyA11y(localStorage.getItem('parus_a11y') === 'true');

if (themeButton) {
    themeButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem('parus_theme', next);
        applyTheme(next);
    });
}

if (a11yButton) {
    a11yButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-a11y') !== 'true';
        localStorage.setItem('parus_a11y', next ? 'true' : 'false');
        applyA11y(next);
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

// Промо-баннер сверху
const promoBanner = document.querySelector('[data-promo-banner]');
const promoClose = document.querySelector('[data-promo-close]');
if (promoBanner) {
    if (localStorage.getItem('parus_promo_closed') === '1') {
        promoBanner.hidden = true;
    }
    if (promoClose) {
        promoClose.addEventListener('click', function () {
            promoBanner.hidden = true;
            localStorage.setItem('parus_promo_closed', '1');
        });
    }
}

// Плавная анимация счётчиков метрик от 0 до целевого значения
const statCounters = document.querySelectorAll('[data-count-target]');
if (statCounters.length) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function formatStatNumber(num) {
        return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    function animateCounter(el) {
        if (el.dataset.counted === '1') return;
        el.dataset.counted = '1';
        const target = parseInt(el.dataset.countTarget, 10) || 0;
        const suffix = el.dataset.countSuffix || '';
        if (prefersReduced) {
            el.textContent = formatStatNumber(target) + suffix;
            return;
        }
        const duration = 1200;
        const start = performance.now();
        function step(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            el.textContent = formatStatNumber(current) + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = formatStatNumber(target) + suffix;
            }
        }
        requestAnimationFrame(step);
    }

    if (!prefersReduced && 'IntersectionObserver' in window) {
        statCounters.forEach(function (el) {
            el.textContent = '0' + (el.dataset.countSuffix || '');
        });
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        statCounters.forEach(function (el) {
            observer.observe(el);
        });
    }
}
