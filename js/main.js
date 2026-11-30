// Логика мобильной навигации (бургер-меню), модального окна быстрой заявки
// и доступной валидации форм.
// Сообщения об ошибках выводятся в элементы с role="alert", связанные с полями
// через aria-describedby; состояние поля отмечается aria-invalid.

// --- КР №4 (ПЗ №15): функции расчёта на данных из js/data.js ---
// Арифметические операторы, сравнение и логика.

// Форматирование цены в вид «1 490 ₽»
const formatPrice = (price) => `${price.toLocaleString('ru-RU')} ₽`;

// Размер скидки в рублях
const calculateDiscount = (price, discountPercent) => Math.round(price * discountPercent / 100);

// Итоговая цена с учётом скидки
const calculateFinalPrice = (price, discountPercent) => price - calculateDiscount(price, discountPercent);

// Статус товара: наличие и скидка
const getProductStatus = (item) => {
  if (!item.isAvailable) return 'Нет в наличии';
  if (item.discountPercent > 0) return 'Скидка ' + item.discountPercent + '%';
  return 'В наличии';
};

// Сводка по товару: объект с вычисленными полями
const createProductSummary = (item) => ({
  title: item.title,
  category: item.category,
  finalPrice: calculateFinalPrice(item.price, item.discountPercent),
  rating: item.rating,
  isTopRated: item.rating >= 4.5,
  status: getProductStatus(item),
  sourcesCount: item.sources.length
});

// Учебный вывод в консоль браузера
console.log('Объект сборника:', product);
console.table(product);
console.log('Цена:', formatPrice(product.price));
console.log('Скидка:', formatPrice(calculateDiscount(product.price, product.discountPercent)));
console.log('Итоговая цена:', formatPrice(calculateFinalPrice(product.price, product.discountPercent)));
console.log('Статус:', getProductStatus(product));
console.log('Сводка:', createProductSummary(product));
console.table(createProductSummary(product));

// Учебный блок на странице: вывод ТОЛЬКО через textContent.
// textContent вставляет данные как текст — разметка из данных не выполнится,
// в отличие от innerHTML, через который возможна XSS-инъекция.
const jsMessage = document.querySelector('.js-message');
if (jsMessage) {
  const summary = createProductSummary(product);
  jsMessage.textContent = 'Сейчас в витрине: «' + summary.title + '» — '
    + formatPrice(summary.finalPrice) + ' (' + getProductStatus(product).toLowerCase()
    + ', источников: ' + summary.sourcesCount + ')';
}

// --- Переключатель тёмной/светлой темы (КР №4) ---
// Тема применяется инлайн-скриптом в <head> до отрисовки (data-theme на <html>),
// здесь — кнопка в шапке и сохранение выбора в localStorage.
const THEME_KEY = 'compendium_theme';
const THEME_SVG_NS = 'http://www.w3.org/2000/svg';
const themeHeader = document.querySelector('.site-header__inner');

if (themeHeader) {
  const buildThemeIcon = (shapes) => {
    const svg = document.createElementNS(THEME_SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('theme-toggle__icon');
    shapes.forEach(([tag, attrs]) => {
      const shape = document.createElementNS(THEME_SVG_NS, tag);
      Object.entries(attrs).forEach(([name, value]) => shape.setAttribute(name, value));
      svg.append(shape);
    });
    return svg;
  };

  const sunIcon = buildThemeIcon([
    ['circle', { cx: 12, cy: 12, r: 4 }],
    ['path', { d: 'M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }]
  ]);
  const moonIcon = buildThemeIcon([
    ['path', { d: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' }]
  ]);

  const themeToggle = document.createElement('button');
  themeToggle.type = 'button';
  themeToggle.className = 'theme-toggle';
  themeToggle.setAttribute('aria-label', 'Переключить тему');
  themeToggle.append(sunIcon, moonIcon);
  themeHeader.append(themeToggle);

  // aria-pressed="true" — тёмная тема активна;
  // иконка показывает, к какой теме произойдёт переход
  const applyTheme = (theme) => {
    const isDark = theme !== 'light';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    sunIcon.hidden = !isDark;
    moonIcon.hidden = isDark;
  };

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      console.warn('Тема: не удалось сохранить выбор:', error);
    }
    applyTheme(next);
  });

  applyTheme(document.documentElement.dataset.theme);
}

// --- Бургер-меню (без JS меню остаётся открытым) ---
const siteHeader = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');

if (siteHeader && navToggle && siteNav) {
  siteHeader.classList.add('site-header--js');

  const setMenu = (open) => {
    siteNav.classList.toggle('site-nav--open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };

  navToggle.addEventListener('click', () => {
    setMenu(!siteNav.classList.contains('site-nav--open'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
}

const successMessage = document.getElementById('success-message');

// Показать/скрыть ошибку поля
const setFieldError = (field, hasError) => {
  const error = field.id ? document.getElementById(field.id + '-error') : null;
  if (hasError) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
  if (error) error.hidden = !hasError;
};

// Проверить форму: подсветить ошибки и вернуть фокус на первое невалидное поле
const validateForm = (form) => {
  let firstInvalid = null;
  Array.from(form.elements).forEach((field) => {
    if (!field.willValidate) return;
    const invalid = !field.checkValidity();
    setFieldError(field, invalid);
    if (invalid && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
};

// Убирать ошибку по мере исправления поля
const watchFields = (form) => {
  Array.from(form.elements).forEach((field) => {
    if (!field.willValidate) return;
    const eventName = (field.tagName === 'SELECT' || field.type === 'checkbox') ? 'change' : 'input';
    field.addEventListener(eventName, () => setFieldError(field, !field.checkValidity()));
  });
};

const showSuccess = (form) => {
  form.reset();
  if (!successMessage) return;
  successMessage.hidden = false;
  setTimeout(() => { successMessage.hidden = true; }, 5000);
};

const orderDialog = document.getElementById('order-dialog');

if (orderDialog) {
  const orderForm = document.getElementById('order-form');
  const selectedInput = document.getElementById('selected-product');
  const selectedLabel = document.getElementById('selected-product-label');

  // Делегирование: сработает и для кнопок, отрисованных скриптом (каталог)
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-product]');
    if (!button) return;
    selectedInput.value = button.dataset.product;
    selectedLabel.textContent = 'Выбран сборник: ' + button.dataset.product;
    selectedLabel.hidden = false;
    orderDialog.showModal();
  });

  document.getElementById('close-order-dialog').addEventListener('click', () => orderDialog.close());

  // Закрытие по клику на затемнённый фон
  orderDialog.addEventListener('click', (event) => {
    if (event.target === orderDialog) orderDialog.close();
  });

  orderDialog.addEventListener('close', () => {
    Array.from(orderForm.elements).forEach((field) => setFieldError(field, false));
    orderForm.reset();
    selectedLabel.hidden = true;
  });

  watchFields(orderForm);

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm(orderForm)) return;
    orderDialog.close();
    showSuccess(orderForm);
  });
}

// Страничные формы (order.html, contacts.html)
document.querySelectorAll('form.order-form--page').forEach((form) => {
  watchFields(form);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm(form)) return;
    showSuccess(form);
  });
});
