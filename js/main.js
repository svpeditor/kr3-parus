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

// Избранное (хранение в localStorage, сердечки на карточках, счётчик в шапке и список в ЛК)
const FAV_STORAGE_KEY = 'parus_favs';

function readFavs() {
    try {
        const raw = localStorage.getItem(FAV_STORAGE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch (e) {
        return [];
    }
}

function writeFavs(list) {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(list));
}

function extractCardInfo(btn) {
    const card = btn.closest('.product-card');
    if (!card) return null;
    const key = btn.getAttribute('data-fav-key');
    const titleEl = card.querySelector('.product-card__title');
    const catEl = card.querySelector('.product-card__category');
    const priceEl = card.querySelector('.product-card__price');
    const linkEl = card.querySelector('.product-card__link') || card.querySelector('a.button');
    const imgEl = card.querySelector('.product-card__image');
    return {
        key: key,
        title: titleEl ? titleEl.textContent.trim() : 'Курс',
        category: catEl ? catEl.textContent.trim() : '',
        price: priceEl ? priceEl.textContent.trim() : '',
        href: linkEl ? linkEl.getAttribute('href') : 'courses.html',
        image: imgEl ? imgEl.getAttribute('src') : ''
    };
}

function syncFavUI() {
    const favs = readFavs();
    const keys = new Set(favs.map(function (item) { return item.key; }));

    document.querySelectorAll('[data-fav-btn]').forEach(function (btn) {
        const active = keys.has(btn.getAttribute('data-fav-key'));
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');
        btn.setAttribute('title', active ? 'Убрать из избранного' : 'Добавить в избранное');
        const path = btn.querySelector('path');
        if (path) {
            path.setAttribute('fill', active ? 'currentColor' : 'none');
        }
    });

    document.querySelectorAll('[data-fav-count]').forEach(function (badge) {
        badge.textContent = String(favs.length);
        badge.hidden = favs.length === 0;
    });

    renderFavoritesPage(favs);
    applyCatalogFavFilter(keys);
}

function renderFavoritesPage(favs) {
    const container = document.getElementById('favorites-list');
    if (!container) return;
    container.textContent = '';
    if (!favs.length) {
        const empty = document.createElement('p');
        empty.className = 'favorites-empty';
        empty.textContent = 'В избранном пока пусто. Нажмите на сердечко на любой карточке курса или яхты, чтобы сохранить её сюда.';
        container.appendChild(empty);
        return;
    }
    favs.forEach(function (item) {
        const card = document.createElement('article');
        card.className = 'product-card';

        if (item.image) {
            const pic = document.createElement('div');
            pic.className = 'product-card__picture';
            const img = document.createElement('img');
            img.className = 'product-card__image';
            img.src = item.image;
            img.alt = item.title;
            img.width = 800;
            img.height = 600;
            pic.appendChild(img);
            card.appendChild(pic);
        }

        const body = document.createElement('div');
        body.className = 'product-card__body';

        if (item.category) {
            const cat = document.createElement('p');
            cat.className = 'product-card__category';
            cat.textContent = item.category;
            body.appendChild(cat);
        }

        const h3 = document.createElement('h3');
        h3.className = 'product-card__title';
        const link = document.createElement('a');
        link.className = 'product-card__link';
        link.href = item.href || 'courses.html';
        link.textContent = item.title;
        h3.appendChild(link);
        body.appendChild(h3);

        if (item.price) {
            const price = document.createElement('p');
            price.className = 'product-card__price';
            price.textContent = item.price;
            body.appendChild(price);
        }

        const actions = document.createElement('div');
        actions.className = 'product-card__actions';

        const openBtn = document.createElement('a');
        openBtn.className = 'button button--primary button--small';
        openBtn.href = item.href || 'courses.html';
        openBtn.textContent = 'Открыть';
        actions.appendChild(openBtn);

        const removeBtn = document.createElement('button');
        removeBtn.className = 'button button--secondary button--small';
        removeBtn.type = 'button';
        removeBtn.setAttribute('data-fav-remove', item.key);
        removeBtn.textContent = 'Убрать';
        actions.appendChild(removeBtn);

        body.appendChild(actions);
        card.appendChild(body);
        container.appendChild(card);
    });
}

function applyCatalogFavFilter(keys) {
    const favCheckbox = document.getElementById('filter-favorites');
    const list = document.getElementById('courses-list');
    if (!favCheckbox || !list) return;
    const onlyFavs = favCheckbox.checked;
    let visibleCount = 0;
    list.querySelectorAll('.product-card').forEach(function (card) {
        const btn = card.querySelector('[data-fav-btn]');
        const isFav = btn && keys.has(btn.getAttribute('data-fav-key'));
        const show = !onlyFavs || isFav;
        card.hidden = !show;
        if (show) visibleCount += 1;
    });
    const countEl = document.getElementById('catalog-count');
    if (countEl) {
        countEl.textContent = 'Найдено курсов: ' + visibleCount;
    }
}

document.addEventListener('click', function (event) {
    const favBtn = event.target.closest('[data-fav-btn]');
    if (favBtn) {
        event.preventDefault();
        const key = favBtn.getAttribute('data-fav-key');
        let favs = readFavs();
        const exists = favs.some(function (item) { return item.key === key; });
        if (exists) {
            favs = favs.filter(function (item) { return item.key !== key; });
        } else {
            const info = extractCardInfo(favBtn);
            if (info) favs.push(info);
        }
        writeFavs(favs);
        syncFavUI();
        return;
    }

    const removeBtn = event.target.closest('[data-fav-remove]');
    if (removeBtn) {
        const key = removeBtn.getAttribute('data-fav-remove');
        const favs = readFavs().filter(function (item) { return item.key !== key; });
        writeFavs(favs);
        syncFavUI();
    }
});

const favCheckbox = document.getElementById('filter-favorites');
if (favCheckbox) {
    favCheckbox.addEventListener('change', function () {
        syncFavUI();
    });
}

syncFavUI();
