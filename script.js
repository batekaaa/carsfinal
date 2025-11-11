// Глобальные данные для каталога (13 машин)
const carData = [
    { id: "chiron", name: "Bugatti Chiron", engine: "Quad-turbo W16", acceleration: "2.4s", power: "1500 hp", price: 2500000, category: "hypercar", img: "chiron.jpg" },
    { id: "plaid", name: "Tesla Model S Plaid", engine: "Tri-Motor AWD", acceleration: "2.1s", power: "1020 hp", price: 130000, category: "electric", img: "plaid.jpg" },
    { id: "aventador", name: "Lamborghini Aventador", engine: "V12", acceleration: "2.9s", power: "770 hp", price: 400000, category: "supercar", img: "aventador.jpg" },
    { id: "cullinan", name: "Rolls-Royce Cullinan", engine: "Twin-turbo V12", acceleration: "4.8s", power: "563 hp", price: 350000, category: "suv", img: "cullinan.jpg" },
    { id: "porsche", name: "Porsche 911 GT3", engine: "Flat-6", acceleration: "3.5s", power: "502 hp", price: 170000, category: "sports", img: "911.jpg" },
    { id: "g-wagon", name: "Mercedes G-Wagon (AMG)", engine: "V8", acceleration: "4.5s", power: "577 hp", price: 160000, category: "suv", img: "gelik.jpg" },
    { id: "gtr", name: "Nissan GT-R", engine: "Twin-turbo V6", acceleration: "2.8s", power: "565 hp", price: 110000, category: "sports", img: "gtr.jpg" },
    { id: "laferrari", name: "Ferrari LaFerrari", engine: "Hybrid V12", acceleration: "2.5s", power: "950 hp", price: 1400000, category: "hypercar", img: "laferrari.jpg" },
    { id: "m3", name: "BMW M3 Competition", engine: "Twin-turbo I6", acceleration: "3.9s", power: "503 hp", price: 75000, category: "sports", img: "m3.jpg" },
    { id: "mustang", name: "Ford Mustang GT", engine: "V8", acceleration: "4.0s", power: "480 hp", price: 30000, category: "sports", img: "mustang.jpg" },
    { id: "r8", name: "Audi R8", engine: "V10", acceleration: "3.2s", power: "610 hp", price: 150000, category: "supercar", img: "r8.jpg" },
    { id: "rs7", name: "Audi RS7", engine: "Twin-turbo V8", acceleration: "3.6s", power: "600 hp", price: 120000, category: "sports", img: "rs7.jpg" },
    { id: "supra", name: "Toyota Supra", engine: "3.0L Turbo I6", acceleration: "4.1s", power: "382 hp", price: 45000, category: "sports", img: "supra.jpg" },
];

let comparisonList = [];
let favoritesList = [];
let carRatings = {}; // Структура для хранения рейтингов

// Звуковые эффекты (нужны файлы sounds/click.mp3, sounds/vroom.mp3, sounds/metallic-click.mp3)
const clickSound = new Audio('sounds/click.mp3'); 
const vroomSound = new Audio('sounds/vroom.mp3'); 
const metallicClickSound = new Audio('sounds/metallic-click.mp3'); 

console.log("✅ Luxury Motors JavaScript initialized.");


// ====================================
// 0. DYNAMIC CATALOG GENERATION (CORE)
// ====================================

function generateCatalog() {
    const grid = document.getElementById('car-catalog-grid');
    if (!grid) return; // Выход, если мы не на index.html

    grid.innerHTML = ''; // Очистка "Загрузка каталога..."

    carData.forEach(car => {
        const priceFormatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(car.price);
        
        // --- HTML-шаблон для карточки ---
        const cardHTML = `
            <article class="car-card card" data-car-name="${car.name}" data-category="${car.category}" data-car-id="${car.id}">
                <figure class="card-img-top">
                    <img data-src="cars/${car.img}" src="https://placehold.co/600x200/333/fff?text=Loading" alt="${car.name}" loading="lazy" class="lazyload-img" style="min-height: 200px;" onerror="this.onerror=null; this.src='https://placehold.co/600x200/333/fff?text=Image+Missing'">
                    <figcaption class="sr-only">${car.name} — ${car.engine} двигатель.</figcaption>
                </figure>
                <div class="card-body">
                    <h5 class="card-title">${car.name}</h5>
                    <p class="card-text price">${priceFormatted}</p>
                    <p class="card-text details">
                        <span>🐎 ${car.power}</span> | 
                        <span>⏱️ ${car.acceleration}</span> |
                        <span>⚙️ ${car.engine}</span>
                    </p>
                    <!-- Placeholder for AI-generated description -->
                    <p class="card-text car-desc" data-car-id="${car.id}">Description: <em>Loading...</em></p>
                    
                    <div class="card-actions">
                        <button class="btn btn-outline-accent favorite-btn" data-car-id="${car.id}" aria-label="Add ${car.name} to favorites">
                            <span class="favorite-icon">🤍</span> Favorite
                        </button>
                        
                        <button class="btn btn-secondary compare-car-btn" data-car-name="${car.name}" aria-label="Add ${car.name} to comparison list">
                            Compare
                        </button>
                    </div>

                    <div class="rating-container" role="group" aria-label="Rating for ${car.name}">
                        <div class="rating">
                            <span class="star" data-car="${car.id}" data-value="1">★</span>
                            <span class="star" data-car="${car.id}" data-value="2">★</span>
                            <span class="star" data-car="${car.id}" data-value="3">★</span>
                            <span class="star" data-car="${car.id}" data-value="4">★</span>
                            <span class="star" data-car="${car.id}" data-value="5">★</span>
                        </div>
                        <p class="rateMsg">Click a star to rate</p>
                    </div>
                </div>
            </article>
        `;
        grid.insertAdjacentHTML('beforeend', cardHTML);
    });

    // После генерации всего DOM:
    initializeListeners();
}
э45


// ====================================
// 9. AI DESCRIPTION FETCHING + CACHING
// ====================================

// Cache key in localStorage
const DESC_CACHE_KEY = 'car_descriptions_v1';

function loadDescriptionsCache() {
    try {
        const raw = localStorage.getItem(DESC_CACHE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        console.warn('Could not parse descriptions cache', e);
        return {};
    }
}

function saveDescriptionsCache(cache) {
    try {
        localStorage.setItem(DESC_CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
        console.warn('Failed to save descriptions cache', e);
    }
}

// Generate description via server proxy. If server is not configured, server will return a sensible placeholder.
async function fetchDescriptionFromServer(modelPayload) {
    try {
        const res = await fetch('/api/generate-description', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(modelPayload)
        });

        if (!res.ok) {
            const txt = await res.text();
            throw new Error(`Server error ${res.status}: ${txt}`);
        }

        const data = await res.json();
        return data.description || null;
    } catch (err) {
        console.error('Error fetching description from server:', err);
        return null;
    }
}

async function fetchDescriptionForCar(car) {
    const cache = loadDescriptionsCache();
    if (cache[car.id]) return cache[car.id];

    // Build a compact payload for the server proxy
    const payload = {
        model: car.name,
        year: car.year || null,
        specs: { power: car.power, acceleration: car.acceleration, torque: car.torque, class: car.class }
    };

    const description = await fetchDescriptionFromServer(payload);
    const finalDesc = description || `A remarkable ${car.name} (${car.year || ''}) — ${car.power} HP, ${car.acceleration} to 100 km/h.`;

    // Save to cache
    cache[car.id] = finalDesc;
    saveDescriptionsCache(cache);

    return finalDesc;
}

// Fetch descriptions for all cars currently in carData and update DOM.
async function fetchCarDescriptions() {
    if (!Array.isArray(carData)) return;
    // Run sequentially to avoid overloading the proxy (and to be predictable); for many cars you could parallelize with rate limits.
    for (const car of carData) {
        try {
            const desc = await fetchDescriptionForCar(car);
            const el = document.querySelector(`.car-desc[data-car-id="${car.id}"]`);
            if (el) {
                el.textContent = desc;
            }
        } catch (e) {
            console.warn('Failed to obtain description for', car.name, e);
        }
    }
}


// ====================================
// 1. LAZY LOADING (Task 5: Intersection Observer)
// ====================================

function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img.lazyload-img');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded'); // Для CSS-анимации
                    observer.unobserve(img);
                }
            });
        }, { rootMargin: '0px 0px 200px 0px' }); // Начинать загрузку за 200px до экрана

        lazyImages.forEach(img => observer.observe(img));
    } else {
        // Fallback: Загрузить все сразу, если IntersectionObserver не поддерживается
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.classList.add('loaded');
        });
    }
}


// ====================================
// 2. CONTACT FORM VALIDATION (FIXED)
// ====================================

function initFormValidation() {
    // 🔑 ИСПРАВЛЕНИЕ: Используем правильный ID "contactForm"
    const form = document.getElementById("contactForm");
    
    if (form) {
        // 🔑 ИСПРАВЛЕНИЕ: Используем правильный контейнер для фидбека
        const feedbackEl = document.getElementById("form-feedback");
        
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const message = document.getElementById("message").value.trim(); // Поле 'message'

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

            let errorMsg = "";

            if (!name || !email || !message) { 
                errorMsg = "❌ Все поля обязательны: Имя, Email и Сообщение.";
            } else if (!emailRegex.test(email)) {
                errorMsg = "❌ Введите корректный Email (primer@domain.kz).";
            }

            if (errorMsg) {
                feedbackEl.textContent = errorMsg;
                feedbackEl.style.color = 'var(--accent-color)'; 
                metallicClickSound.play(); 
            } else {
                feedbackEl.textContent = "✅ Сообщение успешно отправлено! Мы ответим в течение 24 часов.";
                feedbackEl.style.color = '#38a169'; // Цвет успеха
                clickSound.play(); 
                form.reset();
            }

            feedbackEl.style.opacity = 1;
            setTimeout(() => (feedbackEl.style.opacity = 0), 4000);
        });
    }
}


// ====================================
// 3. DARK MODE TOGGLE (Task 6: Local Storage)
// ====================================

function initThemeToggle() {
    const themeBtn = document.getElementById("toggleTheme");
    if (themeBtn) {
        const storedTheme = localStorage.getItem('theme');
        if (storedTheme === 'dark') {
            document.body.classList.add('dark');
        }

        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark");
            metallicClickSound.play();
            
            if (document.body.classList.contains('dark')) {
                localStorage.setItem('theme', 'dark');
            } else {
                localStorage.setItem('theme', 'light');
            }
        });
    }
}


// ====================================
// 4. FAVORITES LOGIC (Local Storage)
// ====================================

function loadFavorites() {
    const storedFavorites = localStorage.getItem('favorites');
    favoritesList = storedFavorites ? JSON.parse(storedFavorites) : []; 
}

function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(favoritesList));
}

function updateFavoriteIcons() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        const carId = btn.getAttribute('data-car-id');
        const iconSpan = btn.querySelector('.favorite-icon');
        
        if (favoritesList.includes(carId)) {
            iconSpan.textContent = '❤️';
            btn.classList.add('active-favorite');
            btn.setAttribute('aria-label', `Remove ${carId} from favorites`);
        } else {
            iconSpan.textContent = '🤍';
            btn.classList.remove('active-favorite');
            btn.setAttribute('aria-label', `Add ${carId} to favorites`);
        }
    });
}

function handleFavoriteClick(event) {
    const btn = event.currentTarget;
    const carId = btn.getAttribute('data-car-id');
    const index = favoritesList.indexOf(carId);

    if (index === -1) {
        favoritesList.push(carId);
        // alert(`${carId.toUpperCase()} added to Favorites!`);
        clickSound.play();
    } else {
        favoritesList.splice(index, 1);
        // alert(`${carId.toUpperCase()} removed from Favorites.`);
        metallicClickSound.play();
    }

    // Visual pulse + sparkle on the icon for feedback
    try {
        const icon = btn.querySelector('.favorite-icon');
        if (icon) {
            // add temporary classes
            icon.classList.add('sparkle');
            btn.classList.add('favorite-pulse');
            // remove after animation
            setTimeout(() => {
                icon.classList.remove('sparkle');
                btn.classList.remove('favorite-pulse');
            }, 700);
        }
    } catch (e) { /* no-op */ }

    saveFavorites();
    updateFavoriteIcons();
}


// ====================================
// 5. RATING SYSTEM (Local Storage)
// ====================================

function loadRatings() {
    const storedRatings = localStorage.getItem('carRatings');
    carRatings = storedRatings ? JSON.parse(storedRatings) : {};
    Object.keys(carRatings).forEach(carId => {
        applyRatingToDOM(carId, carRatings[carId]);
    });
}

function saveRatings() {
    localStorage.setItem('carRatings', JSON.stringify(carRatings));
}

function applyRatingToDOM(carId, ratingValue) {
    const carStars = document.querySelectorAll(`.star[data-car="${carId}"]`);
    const ratingContainer = document.querySelector(`.car-card[data-car-id="${carId}"] .card-body`);
    const rateMsg = ratingContainer ? ratingContainer.querySelector('.rateMsg') : null;

    carStars.forEach(star => {
        const starValue = parseInt(star.getAttribute('data-value'));
        if (starValue <= ratingValue) {
            star.classList.add('rated');
        } else {
            star.classList.remove('rated');
        }
    });
    
    if (rateMsg) {
        if (ratingValue > 0) {
            rateMsg.textContent = `You rated this ${ratingValue}/5!`;
        } else {
            rateMsg.textContent = 'Click a star to rate';
        }
    }
}

function handleStarClick(event) {
    clickSound.play();
    const clickedStar = event.currentTarget;
    const carId = clickedStar.getAttribute('data-car');
    const ratingValue = parseInt(clickedStar.getAttribute('data-value'));
    
    carRatings[carId] = ratingValue;
    saveRatings();
    applyRatingToDOM(carId, ratingValue);
}


// ====================================
// 6. FILTER & SEARCH LOGIC
// ====================================

function handleFilterAndSearch(event) {
    let searchText = document.getElementById('liveSearchInput')?.value.toLowerCase().trim() || '';
    const carCards = document.querySelectorAll('.car-card');
    
    // Определяем активную категорию из кнопок фильтров, если они есть
    const activeFilterBtn = document.querySelector('.filters-panel button.active[data-action="filter"]');
    const minPrice = parseInt(document.getElementById('price-min')?.value) || 0;
    const maxPrice = parseInt(document.getElementById('price-max')?.value) || Infinity;


    carCards.forEach(card => {
        const cardName = card.getAttribute('data-car-name').toLowerCase();
        const cardCategory = card.getAttribute('data-category');
        const cardData = carData.find(c => c.id === card.getAttribute('data-car-id'));
        const cardParent = card.closest('.car-card'); // Сама карточка, так как она уже article

        if (!cardParent) return;

        const carPrice = cardData ? cardData.price : 0;
        
        // 1. Проверка поиска
        const passesSearch = cardName.includes(searchText);

        // 2. Проверка цены
        const passesPrice = carPrice >= minPrice && carPrice <= maxPrice;

        if (passesSearch && passesPrice) {
            cardParent.style.display = 'block';
            cardParent.classList.remove('animated-card');
            setTimeout(() => cardParent.classList.add('animated-card'), 10);
        } else {
            cardParent.style.display = 'none';
        }
    });
}

function initFilterAndSearch() {
    const searchInput = document.getElementById('liveSearchInput');
    const applyFilterBtn = document.getElementById('apply-filter');

    if (searchInput) {
        searchInput.addEventListener('input', handleFilterAndSearch);
    }
    if (applyFilterBtn) {
        applyFilterBtn.addEventListener('click', () => {
             clickSound.play();
             handleFilterAndSearch();
        });
    }
}


// ====================================
// 7. LISTENERS INITIALIZATION
// ====================================

function initializeListeners() {
    // 1. Favorites Listeners (применяется к динамически созданным кнопкам)
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', handleFavoriteClick);
    });

    // 2. Rating Listeners (применяется к динамически созданным звездам)
    document.querySelectorAll('.rating .star').forEach(star => {
        star.addEventListener('click', handleStarClick);
    });

    // 3. Keyboard Shortcuts (Task 13)
    document.addEventListener('keydown', function(event) {
        // T (Theme) - Переключение темы
        if (event.key === 't' || event.key === 'T') {
            document.getElementById("toggleTheme")?.click();
        }
        // ESC - Закрытие модальных окон (для ARIA)
        if (event.key === 'Escape') {
            document.getElementById("popupForm")?.style.display === 'flex' ? document.getElementById("popupForm").style.display = 'none' : null;
            // Здесь может быть дополнительная логика для закрытия Bootstrap-модалок
        }
    });

    // Обновление иконок и рейтингов после генерации
    updateFavoriteIcons();
    loadRatings();

    // --- Creative UI animations setup ---
    // Staggered entrance + pointer tilt/parallax
    const cards = Array.from(document.querySelectorAll('.car-card'));
    cards.forEach((card, idx) => {
        // set stagger variable used by CSS
        card.style.setProperty('--enter-delay', `${idx * 70}ms`);

        // reveal with stagger (also respects CSS transition-delay)
        setTimeout(() => card.classList.add('show'), idx * 70 + 30);

        // pointer-driven tilt/parallax
        card.setAttribute('data-tilt', 'true');
        const img = card.querySelector('img');

        let rect = null;
        function updateRect() { rect = card.getBoundingClientRect(); }
        updateRect();
        window.addEventListener('resize', updateRect);

        card.addEventListener('pointermove', (ev) => {
            if (!rect) updateRect();
            const px = (ev.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const py = (ev.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            const rx = (-py * 6).toFixed(2);
            const ry = (px * 8).toFixed(2);
            const tz = Math.min(20, Math.max(6, Math.abs(px + py) * 24));
            // Compose a transform that keeps entry translateY(0)
            card.style.transform = `perspective(900px) translateZ(0) rotateX(${rx}deg) rotateY(${ry}deg)`;
            if (img) img.style.transform = `translateZ(${tz}px) scale(1.03)`;
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
            if (img) img.style.transform = '';
        });
    });
}


// ====================================
// 8. INITIAL STARTUP
// ====================================

document.addEventListener('DOMContentLoaded', async () => {
    generateCatalog(); // 🔑 Сначала генерируем каталог
    initThemeToggle(); // Включаем Dark Mode
    initLazyLoading(); // Включаем Lazy Load для всех изображений
    initFormValidation(); // Настраиваем форму контактов
    initFilterAndSearch(); // Настраиваем поиск и фильтры

    // После рендера карточек — загрузим AI-описания (через прокси). Не блокируем UI критичным ожиданием.
    try {
        await fetchCarDescriptions();
    } catch (err) {
        console.warn('fetchCarDescriptions failed', err);
    }

    // ... ваш остальной код, например:
    // document.getElementById('changeGreetingBtn')?.addEventListener('click', function() { vroomSound.play(); });
});