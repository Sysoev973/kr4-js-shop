// Живой каталог (КР №4, ПЗ №16–17): карточки рендерятся из массива products,
// поиск по названию и источникам, фильтрация по тематике и избранному,
// сортировка. Используются методы массивов (filter, sort, some, includes,
// map) и безопасный рендер через createElement/textContent (без innerHTML).

const productsGrid = document.getElementById('products-grid');

if (productsGrid) {
  const filtersForm = document.getElementById('catalog-filters');
  const searchInput = document.getElementById('catalog-search');
  const sortSelect = document.getElementById('catalog-sort');
  const favoritesCheckbox = document.getElementById('filter-favorites');
  const resetButton = document.getElementById('filters-reset');
  const countElement = document.getElementById('catalog-count');
  const emptyElement = document.getElementById('catalog-empty');

  const IMAGE_SIZES = '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw';

  // Подпись раздела в карточке по slug из данных
  const CATEGORY_LABELS = {
    'engineering/ai-engineering': 'Engineering → AI Engineering',
    'engineering/web-development': 'Engineering → Web Development',
    'engineering/system-design': 'Engineering → System Design',
    'engineering/ml-engineering': 'Engineering → ML Engineering',
    'engineering/security': 'Engineering → Security',
    'engineering/iot': 'Engineering → IoT',
    'data/data-science': 'Data → Data Science'
  };

  // Бейдж → CSS-модификаторы бейджа и карточки
  const BADGE_CLASS = { 'Хит': 'badge--hit', 'Новинка': 'badge--new', 'Скидка': 'badge--sale' };
  const BADGE_CARD_CLASS = { 'Хит': 'product-card--featured', 'Скидка': 'product-card--discount' };

  // Состояние фильтров — один объект
  const filterState = { query: '', categories: [], sort: '', onlyFavorites: false };

  // Склонение: pluralize(3, ['сборник', 'сборника', 'сборников'])
  const pluralize = (count, forms) => {
    const mod100 = count % 100;
    const mod10 = count % 10;
    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  };

  const SORTERS = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'rating-desc': (a, b) => b.rating - a.rating,
    'title-asc': (a, b) => a.title.localeCompare(b.title, 'ru')
  };

  // Фильтрация (filter, some, includes, toLowerCase) + сортировка копии массива
  const applyFilters = (items, state) => {
    const query = state.query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchesQuery = query === ''
        || item.title.toLowerCase().includes(query)
        || item.sources.some((source) => source.toLowerCase().includes(query));
      const subcategory = item.category.split('/').pop();
      const matchesCategory = state.categories.length === 0
        || state.categories.includes(subcategory);
      const matchesFavorites = !state.onlyFavorites
        || (typeof isFavorite === 'function' && isFavorite(item.id));
      return matchesQuery && matchesCategory && matchesFavorites;
    });
    const sorter = SORTERS[state.sort];
    return sorter ? [...filtered].sort(sorter) : filtered;
  };

  // Карточка сборника: только createElement + textContent/атрибуты
  const createCard = (item) => {
    const card = document.createElement('article');
    card.className = item.badge && BADGE_CARD_CLASS[item.badge]
      ? 'product-card ' + BADGE_CARD_CLASS[item.badge]
      : 'product-card';

    if (item.badge) {
      const badge = document.createElement('span');
      badge.className = 'badge ' + BADGE_CLASS[item.badge] + ' product-card__badge';
      badge.textContent = item.badge;
      card.append(badge);
    }

    const picture = document.createElement('picture');
    picture.className = 'product-card__picture';
    ['avif', 'webp'].forEach((format) => {
      const source = document.createElement('source');
      source.type = 'image/' + format;
      source.srcset = 'images/' + item.image + '-400.' + format + ' 400w, '
        + 'images/' + item.image + '-800.' + format + ' 800w';
      source.sizes = IMAGE_SIZES;
      picture.append(source);
    });
    const img = document.createElement('img');
    img.className = 'product-card__image';
    img.src = 'images/' + item.image + '-400.jpg';
    img.srcset = 'images/' + item.image + '-400.jpg 400w, images/' + item.image + '-800.jpg 800w';
    img.sizes = IMAGE_SIZES;
    img.alt = 'Обложка сборника «' + item.title + '»';
    img.width = 400;
    img.height = 260;
    img.loading = 'lazy';
    picture.append(img);
    card.append(picture);

    const category = document.createElement('p');
    category.className = 'product-card__category';
    const categoryLink = document.createElement('a');
    categoryLink.className = 'product-card__category-link';
    categoryLink.href = 'category.html';
    categoryLink.textContent = CATEGORY_LABELS[item.category] || item.category;
    category.append(categoryLink);
    card.append(category);

    const title = document.createElement('h3');
    title.className = 'product-card__title';
    title.textContent = item.title;
    card.append(title);

    const description = document.createElement('p');
    description.className = 'product-card__description';
    description.textContent = item.description;
    card.append(description);

    const sourcesList = document.createElement('ul');
    sourcesList.className = 'product-card__sources';
    item.sources.forEach((source) => {
      const li = document.createElement('li');
      li.textContent = source;
      sourcesList.append(li);
    });
    card.append(sourcesList);

    const price = document.createElement('p');
    price.className = 'product-card__price';
    price.textContent = formatPrice(item.price);
    card.append(price);

    const actions = document.createElement('div');
    actions.className = 'product-card__actions';
    const moreLink = document.createElement('a');
    moreLink.className = 'button button--secondary';
    moreLink.href = 'product.html';
    moreLink.textContent = 'Подробнее';
    const cartButtonEl = document.createElement('button');
    cartButtonEl.className = 'button button--primary product-card__button';
    cartButtonEl.type = 'button';
    cartButtonEl.dataset.cartId = item.id;
    cartButtonEl.textContent = 'В корзину';
    actions.append(moreLink, cartButtonEl);
    card.append(actions);

    return card;
  };

  // Перерисовка сетки + счётчик + состояние «ничего не найдено»
  const renderProducts = (list) => {
    productsGrid.replaceChildren();
    list.forEach((item) => productsGrid.append(createCard(item)));
    countElement.textContent = 'Найдено: ' + list.length + ' '
      + pluralize(list.length, ['сборник', 'сборника', 'сборников']);
    emptyElement.hidden = list.length > 0;
    // Восстановить состояния кнопок на свежих карточках (js/cart.js, js/favorites.js)
    if (typeof updateCartButtons === 'function') updateCartButtons();
    if (typeof syncFavoriteButtons === 'function') syncFavoriteButtons();
  };

  const update = () => renderProducts(applyFilters(products, filterState));

  searchInput.addEventListener('input', () => {
    filterState.query = searchInput.value;
    update();
  });

  filtersForm.querySelectorAll('input[name="category"]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      filterState.categories = Array.from(
        filtersForm.querySelectorAll('input[name="category"]:checked')
      ).map((input) => input.value);
      update();
    });
  });

  sortSelect.addEventListener('change', () => {
    filterState.sort = sortSelect.value;
    update();
  });

  favoritesCheckbox.addEventListener('change', () => {
    filterState.onlyFavorites = favoritesCheckbox.checked;
    update();
  });

  // Счётчик избранного в шапке просит показать избранное (js/favorites.js)
  document.addEventListener('show-favorites', () => {
    favoritesCheckbox.checked = true;
    filterState.onlyFavorites = true;
    update();
  });

  // Снятие сердечка при активном фильтре «Только избранное»
  // должно убрать карточку из списка
  document.addEventListener('favoriteschange', () => {
    if (filterState.onlyFavorites) update();
  });

  resetButton.addEventListener('click', () => {
    filtersForm.reset();
    filterState.query = '';
    filterState.categories = [];
    filterState.sort = '';
    filterState.onlyFavorites = false;
    update();
    searchInput.focus();
  });

  // Переход со страницы без фильтров: catalog.html?favorites=1
  if (new URLSearchParams(window.location.search).get('favorites') === '1') {
    favoritesCheckbox.checked = true;
    filterState.onlyFavorites = true;
  }

  update();
}
