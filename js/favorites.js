// Избранное (КР №4, ПЗ №17): хранение в localStorage, кнопки-сердечки
// на карточках, счётчик в шапке. Переиспользует массив products и
// механику корзины (cartPluralize из js/cart.js).
// Сердечки и счётчик создаются скриптом на всех страницах.

const FAVORITES_KEY = 'compendium_favorites';

// Чтение избранного: битый JSON или чужой формат не роняют страницу
const loadFavorites = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === 'number');
  } catch (error) {
    console.warn('Избранное: не удалось прочитать localStorage:', error);
    return [];
  }
};

let favoriteIds = loadFavorites();

const saveFavorites = () => {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
};

const isFavorite = (id) => favoriteIds.includes(id);

const toggleFavorite = (id) => {
  if (isFavorite(id)) {
    favoriteIds = favoriteIds.filter((favoriteId) => favoriteId !== id);
  } else {
    favoriteIds.push(id);
  }
  saveFavorites();
  updateFavoritesUI();
  // Событие для каталога: при активном фильтре «Только избранное»
  // список нужно перерисовать
  document.dispatchEvent(new CustomEvent('favoriteschange'));
};

// --- Кнопка-сердечко на карточке сборника ---
const buildFavoriteButton = (id) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'favorite-button';
  button.dataset.favoriteId = id;

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('width', '18');
  icon.setAttribute('height', '18');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '2');
  icon.setAttribute('stroke-linecap', 'round');
  icon.setAttribute('stroke-linejoin', 'round');
  icon.setAttribute('aria-hidden', 'true');
  icon.classList.add('favorite-button__icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z');
  icon.append(path);
  button.append(icon);
  return button;
};

// Сердечки на всех карточках (и статических, и отрисованных каталогом):
// карточку находим по кнопке «В корзину» с data-cart-id
const syncFavoriteButtons = () => {
  document.querySelectorAll('.product-card [data-cart-id]').forEach((cartButtonEl) => {
    const id = Number(cartButtonEl.dataset.cartId);
    const card = cartButtonEl.closest('.product-card');
    if (!card) return;
    let heart = card.querySelector('[data-favorite-id]');
    if (!heart) {
      heart = buildFavoriteButton(id);
      card.append(heart);
    }
    const active = isFavorite(id);
    heart.setAttribute('aria-pressed', String(active));
    heart.setAttribute('aria-label', active ? 'Удалить из избранного' : 'Добавить в избранное');
  });
};

// --- Счётчик избранного в шапке (рядом с корзиной) ---
const favoritesButton = document.createElement('button');
favoritesButton.type = 'button';
favoritesButton.className = 'cart-button favorites-button';
favoritesButton.id = 'favorites-button';

const favoritesIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
favoritesIcon.setAttribute('viewBox', '0 0 24 24');
favoritesIcon.setAttribute('width', '20');
favoritesIcon.setAttribute('height', '20');
favoritesIcon.setAttribute('fill', 'none');
favoritesIcon.setAttribute('stroke', 'currentColor');
favoritesIcon.setAttribute('stroke-width', '2');
favoritesIcon.setAttribute('stroke-linecap', 'round');
favoritesIcon.setAttribute('stroke-linejoin', 'round');
favoritesIcon.setAttribute('aria-hidden', 'true');
favoritesIcon.classList.add('favorites-button__icon');
const favoritesIconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
favoritesIconPath.setAttribute('d', 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z');
favoritesIcon.append(favoritesIconPath);

const favoritesCountEl = document.createElement('span');
favoritesCountEl.className = 'cart-button__count';
favoritesButton.append(favoritesIcon, favoritesCountEl);

const favoritesHeader = document.querySelector('.site-header__inner');
if (favoritesHeader) favoritesHeader.append(favoritesButton);

const updateFavoritesUI = () => {
  const count = favoriteIds.length;
  favoritesCountEl.textContent = String(count);
  favoritesCountEl.hidden = count === 0;
  favoritesButton.setAttribute('aria-label', 'В избранном ' + count + ' '
    + cartPluralize(count, ['сборник', 'сборника', 'сборников']));
  syncFavoriteButtons();
};

// Клик по сердечку на карточке (делегирование — работает
// и для карточек, отрисованных скриптом в каталоге)
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-favorite-id]');
  if (!button) return;
  toggleFavorite(Number(button.dataset.favoriteId));
});

// Клик по счётчику: на странице каталога — включить фильтр «Только избранное»,
// на остальных — перейти в каталог с этим фильтром
favoritesButton.addEventListener('click', () => {
  if (document.getElementById('catalog-filters')) {
    document.dispatchEvent(new CustomEvent('show-favorites'));
  } else {
    window.location.href = 'catalog.html?favorites=1';
  }
});

updateFavoritesUI();
