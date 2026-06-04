// ===== CAROUSEL =====
const track = document.getElementById('carouselTrack');
const dots = document.querySelectorAll('.dot');
let current = 0;
let autoplayTimer;
const TOTAL = 4;

function goTo(index) {
  current = (index + TOTAL) % TOTAL;
  track.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}

document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));
document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));

dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.index)));

function startAutoplay() {
  autoplayTimer = setInterval(() => goTo(current + 1), 5000);
}
function stopAutoplay() {
  clearInterval(autoplayTimer);
}

const carousel = document.querySelector('.carousel');
carousel.addEventListener('mouseenter', stopAutoplay);
carousel.addEventListener('mouseleave', startAutoplay);

// touch swipe
let touchStartX = 0;
carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
carousel.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
});

startAutoplay();

// ===== HEADER SCROLL =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ===== MOBILE MENU =====
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
menuToggle.addEventListener('click', () => {
  nav.classList.toggle('open');
  menuToggle.innerHTML = nav.classList.contains('open')
    ? '<i class="fas fa-times"></i>'
    : '<i class="fas fa-bars"></i>';
});

nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
}));

// ===== CART =====
let cartItems = [];

function addCart(name, price) {
  const existing = cartItems.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cartItems.push({ name, price, qty: 1 });
  }
  renderCart();
  openCart();
  showToast(name + ' adicionado ao carrinho!');
}

function removeFromCart(name) {
  cartItems = cartItems.filter(i => i.name !== name);
  renderCart();
}

function changeQty(name, delta) {
  const item = cartItems.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(name);
  else renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const empty = document.getElementById('cartEmpty');
  const footer = document.getElementById('cartFooter');
  const badge = document.getElementById('cartCount');
  const totalEl = document.getElementById('cartTotal');

  const totalQty = cartItems.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  badge.textContent = totalQty;

  if (cartItems.length === 0) {
    container.innerHTML = '';
    container.appendChild(empty);
    empty.style.display = 'flex';
    footer.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  footer.style.display = 'block';
  totalEl.textContent = 'R$ ' + totalPrice.toFixed(2).replace('.', ',');

  const html = cartItems.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty('${item.name}', -1)">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
        <button class="remove-item" onclick="removeFromCart('${item.name}')"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `).join('');

  container.innerHTML = html;
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);

// checkout via WhatsApp
document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cartItems.length === 0) return;
  const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const lines = cartItems.map(i => `• ${i.name} x${i.qty} = R$${(i.price * i.qty).toFixed(2)}`).join('%0A');
  const msg = `Olá! Gostaria de fazer um pedido:%0A%0A${lines}%0A%0A*Total: R$${total.toFixed(2)}*%0A%0APor favor, me ajude a finalizar a compra.`;
  window.open(`https://wa.me/5534998829396?text=${msg}`, '_blank');
});

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fas fa-check-circle"></i> ${msg}`;
  clearTimeout(toastTimer);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== INIT =====
renderCart();
