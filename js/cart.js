// Корзина (КР №4, ПЗ №17): хранение в localStorage, счётчик в шапке,
// панель корзины на нативном <dialog>.
// Кнопка и диалог создаются скриптом на всех страницах — разметка не
// дублируется в шести HTML-файлах; без JS корзины просто нет.

const CART_KEY = 'compendium_cart';

// Склонение: cartPluralize(3, ['сборник', 'сборника', 'сборников'])
const cartPluralize = (count, forms) => {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 >= 2 && mod10 <= 4) return forms[1];
  return forms[2];
};

// Чтение корзины: битый JSON или чужой формат не роняют страницу
const loadCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => entry && typeof entry.id === 'number' && entry.qty > 0);
  } catch (error) {
    console.warn('Корзина: не удалось прочитать localStorage:', error);
    return [];
  }
};

let cartItems = loadCart();

const saveCart = () => {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
};

const findCartProduct = (id) => products.find((item) => item.id === id);

const isInCart = (id) => cartItems.some((entry) => entry.id === id);

// Число сборников в корзине (с учётом количества)
const cartCount = () => cartItems.reduce((sum, entry) => sum + entry.qty, 0);

// Итоговая сумма с учётом скидок
const cartTotal = () => cartItems.reduce((sum, entry) => {
  const item = findCartProduct(entry.id);
  return item ? sum + calculateFinalPrice(item.price, item.discountPercent) * entry.qty : sum;
}, 0);

const addToCart = (id) => {
  const item = findCartProduct(id);
  if (!item || !item.isAvailable) return;
  const entry = cartItems.find((line) => line.id === id);
  if (entry) {
    entry.qty += 1;
  } else {
    cartItems.push({ id, qty: 1 });
  }
  saveCart();
  updateCartUI();
};

const removeFromCart = (id) => {
  cartItems = cartItems.filter((entry) => entry.id !== id);
  saveCart();
  updateCartUI();
};

// --- Кнопка корзины в шапке ---
const cartButton = document.createElement('button');
cartButton.type = 'button';
cartButton.className = 'cart-button';
cartButton.id = 'cart-button';

const SVG_NS = 'http://www.w3.org/2000/svg';
const cartIcon = document.createElementNS(SVG_NS, 'svg');
cartIcon.setAttribute('viewBox', '0 0 24 24');
cartIcon.setAttribute('width', '20');
cartIcon.setAttribute('height', '20');
cartIcon.setAttribute('fill', 'none');
cartIcon.setAttribute('stroke', 'currentColor');
cartIcon.setAttribute('stroke-width', '2');
cartIcon.setAttribute('stroke-linecap', 'round');
cartIcon.setAttribute('stroke-linejoin', 'round');
cartIcon.setAttribute('aria-hidden', 'true');
cartIcon.classList.add('cart-button__icon');
[[9, 21], [20, 21]].forEach(([cx, cy]) => {
  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', cx);
  circle.setAttribute('cy', cy);
  circle.setAttribute('r', '1');
  cartIcon.append(circle);
});
const cartIconPath = document.createElementNS(SVG_NS, 'path');
cartIconPath.setAttribute('d', 'M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6');
cartIcon.append(cartIconPath);

const cartCountEl = document.createElement('span');
cartCountEl.className = 'cart-button__count';
cartButton.append(cartIcon, cartCountEl);

const headerInner = document.querySelector('.site-header__inner');
if (headerInner) headerInner.append(cartButton);

// --- Диалог корзины ---
const cartDialogEl = document.createElement('dialog');
cartDialogEl.className = 'order-dialog cart-dialog';
cartDialogEl.id = 'cart-dialog';
cartDialogEl.setAttribute('aria-labelledby', 'cart-dialog-title');

const cartDialogTitle = document.createElement('h2');
cartDialogTitle.className = 'order-dialog__title';
cartDialogTitle.id = 'cart-dialog-title';
cartDialogTitle.textContent = 'Корзина';

const cartEmptyEl = document.createElement('p');
cartEmptyEl.className = 'cart-dialog__empty';
cartEmptyEl.textContent = 'Корзина пуста.';

const cartListEl = document.createElement('ul');
cartListEl.className = 'cart-dialog__list';

const cartTotalEl = document.createElement('p');
cartTotalEl.className = 'cart-dialog__total';

const cartActionsEl = document.createElement('div');
cartActionsEl.className = 'cart-dialog__actions';
const cartCloseButton = document.createElement('button');
cartCloseButton.type = 'button';
cartCloseButton.className = 'button button--secondary';
cartCloseButton.id = 'close-cart-dialog';
cartCloseButton.setAttribute('aria-label', 'Закрыть корзину');
cartCloseButton.textContent = 'Закрыть';
const cartCheckoutLink = document.createElement('a');
cartCheckoutLink.className = 'button button--primary';
cartCheckoutLink.href = 'order.html';
cartCheckoutLink.textContent = 'Оформить заявку';
cartActionsEl.append(cartCloseButton, cartCheckoutLink);

cartDialogEl.append(cartDialogTitle, cartEmptyEl, cartListEl, cartTotalEl, cartActionsEl);
document.body.append(cartDialogEl);

// Список позиций в диалоге: только createElement + textContent
const renderCartList = () => {
  cartListEl.replaceChildren();
  const isEmpty = cartItems.length === 0;
  cartEmptyEl.hidden = !isEmpty;
  cartListEl.hidden = isEmpty;
  cartTotalEl.hidden = isEmpty;
  cartCheckoutLink.hidden = isEmpty;

  cartItems.forEach((entry) => {
    const item = findCartProduct(entry.id);
    if (!item) return;
    const unitPrice = calculateFinalPrice(item.price, item.discountPercent);

    const li = document.createElement('li');
    li.className = 'cart-dialog__item';

    const info = document.createElement('div');
    info.className = 'cart-dialog__item-info';
    const name = document.createElement('span');
    name.className = 'cart-dialog__item-title';
    name.textContent = item.title;
    const meta = document.createElement('span');
    meta.className = 'cart-dialog__item-meta';
    meta.textContent = entry.qty + ' × ' + formatPrice(unitPrice);
    info.append(name, meta);

    const side = document.createElement('div');
    side.className = 'cart-dialog__item-side';
    const sum = document.createElement('span');
    sum.className = 'cart-dialog__item-sum';
    sum.textContent = formatPrice(unitPrice * entry.qty);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'button button--secondary button--small cart-dialog__remove';
    remove.dataset.removeId = item.id;
    remove.textContent = 'Удалить';
    side.append(sum, remove);

    li.append(info, side);
    cartListEl.append(li);
  });

  if (!isEmpty) cartTotalEl.textContent = 'Итого: ' + formatPrice(cartTotal());
};

// Тексты кнопок «В корзину»/«В корзине» на карточках (вызывается и из catalog.js)
const updateCartButtons = () => {
  document.querySelectorAll('[data-cart-id]').forEach((button) => {
    const inCart = isInCart(Number(button.dataset.cartId));
    button.textContent = inCart ? 'В корзине' : 'В корзину';
    button.classList.toggle('button--in-cart', inCart);
  });
};

const updateCartUI = () => {
  const count = cartCount();
  cartCountEl.textContent = String(count);
  cartCountEl.hidden = count === 0;
  cartButton.setAttribute('aria-label', 'В корзине ' + count + ' '
    + cartPluralize(count, ['сборник', 'сборника', 'сборников']));
  updateCartButtons();
};

// Добавление по клику на «В корзину» (делегирование — работает
// и для карточек, отрисованных скриптом в каталоге)
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cart-id]');
  if (!button) return;
  addToCart(Number(button.dataset.cartId));
});

cartButton.addEventListener('click', () => {
  renderCartList();
  cartDialogEl.showModal();
});

cartCloseButton.addEventListener('click', () => cartDialogEl.close());

// Закрытие по клику на затемнённый фон
cartDialogEl.addEventListener('click', (event) => {
  if (event.target === cartDialogEl) cartDialogEl.close();
});

// Удаление позиции внутри диалога
cartListEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-id]');
  if (!button) return;
  removeFromCart(Number(button.dataset.removeId));
  renderCartList();
});

updateCartUI();
