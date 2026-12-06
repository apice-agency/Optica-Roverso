const WHATSAPP_NUMBER = "+5492657642125";

// FOTOS DE MUESTRA (solo para marcas con "muestra: true" en su archivo de stock)
const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=600&q=80"
];

// MARCAS: salen solas de los archivos de la carpeta /stock
// (el orden es el de los <script> en el index.html)
const BRANDS = Object.keys(window.STOCK || {});

// ARMAR LISTA DE PRODUCTOS A PARTIR DEL STOCK DE CADA MARCA
const products = [];

BRANDS.forEach(brand => {
  const stock = window.STOCK[brand];
  const slug = brand.toLowerCase().replace(/[^a-z0-9]/g, "");   // "Tom Ford" -> "tomford"

  for (let n = 1; n <= stock.cantidad; n++) {
    const archivo = String(n).padStart(stock.digitos || 1, "0");
    

    products.push({
      id: `${slug}-${n}`,
      brand: brand,
      image: stock.muestra
        ? SAMPLE_IMAGES[(n - 1) % SAMPLE_IMAGES.length]
        : `${stock.carpeta}/${archivo}.${stock.extension || "webp"}`,
      featured: (stock.destacados || []).includes(n)
    });
  }
});

// EVENTO DE CARGA INICIAL
document.addEventListener('DOMContentLoaded', () => {
  renderDropdownMenu();
  renderFilterButtons();
  renderCarousel();
  renderProducts('TODAS');
});

const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > window.innerHeight - 150);
}, { passive: true });

// MANEJO DE SECCIONES (INICIO / CATÁLOGO)
function showSection(sectionId) {
  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.remove('active');
  });
  document.getElementById(sectionId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// MENÚ RESPONSIVE HAMBURGUESA
const menuButton = document.getElementById('mobile-toggle');

function setMobileMenu(open) {
  document.getElementById('nav-links').classList.toggle('mobile-active', open);
  document.documentElement.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.getElementById('toggle-icon').className = open ? 'ri-close-line' : 'ri-menu-line';
}

function toggleMobileMenu() {
  setMobileMenu(menuButton.getAttribute('aria-expanded') !== 'true');
}

function closeMobileMenu() {
  setMobileMenu(false);
}

window.matchMedia('(max-width: 850px)').addEventListener('change', closeMobileMenu);

function toggleMobileDropdown(e) {
  if (window.innerWidth <= 850) {
    e.preventDefault();
    const dropdown = document.getElementById('brands-dropdown');
    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
  }
}

// DESPLEGABLE NAVBAR
function renderDropdownMenu() {
  const dropdown = document.getElementById('brands-dropdown');
  let html = `<a href="#" onclick="filterByBrand('TODAS'); closeMobileMenu();">TODAS LAS MARCAS</a>`;
  
  BRANDS.forEach(brand => {
    html += `<a href="#" onclick="filterByBrand('${brand}'); closeMobileMenu();">${brand.toUpperCase()}</a>`;
  });
  
  dropdown.innerHTML = html;
}

// FILTROS CATÁLOGO
function renderFilterButtons() {
  const container = document.getElementById('filter-buttons');
  let html = `<button class="filter-btn active" onclick="filterByBrand('TODAS', this)">TODAS</button>`;
  
  BRANDS.forEach(brand => {
    html += `<button class="filter-btn" onclick="filterByBrand('${brand}', this)">${brand.toUpperCase()}</button>`;
  });

  container.innerHTML = html;
}

function filterByBrand(brand, btnElement = null) {
  showSection('catalog');

  const title = document.getElementById('catalog-heading');
  title.innerText = brand === 'TODAS' ? 'CATÁLOGO COMPLETO' : `COLECCIÓN ${brand.toUpperCase()}`;

  if (btnElement) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
  }

  renderProducts(brand);
}

// RENDERIZAR PRODUCTOS Y CARRUSEL
function renderProducts(brandFilter) {
  const grid = document.getElementById('products-grid');
  const filtered = brandFilter === 'TODAS' 
    ? products 
    : products.filter(p => p.brand === brandFilter);

  grid.innerHTML = filtered.map(product => `
    <div class="product-card" onclick="openModal('${product.id}')">
      <img class="product-img" src="${product.image}" loading="lazy">
      <div class="product-brand">${product.brand}</div>
    </div>
  `).join('');
}

function renderCarousel() {
  const carouselTrack = document.getElementById('featured-carousel');
  const featured = products.filter(p => p.featured);

  carouselTrack.innerHTML = featured.map(product => `
    <div class="carousel-card" onclick="openModal('${product.id}')">
      <img class="product-img" src="${product.image}"  loading="lazy">
      <div class="product-brand">${product.brand}</div>
    </div>
  `).join('');
}

function scrollCarousel(direction) {
  const track = document.getElementById('featured-carousel');
  const scrollAmount = 280;
  track.scrollBy({
    left: direction * scrollAmount,
    behavior: 'smooth'
  });
}

// MODAL DE DETALLE
function openModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  document.getElementById('modal-img').src = product.image;
  document.getElementById('modal-brand').innerText = product.brand;

  const wsBtn = document.getElementById('modal-ws-btn');
  const message = `Hola Óptica Roverso, quisiera información y consultar el valor de un modelo (${product.brand}).`;
  wsBtn.onclick = () => openWhatsApp(message);

  const modal = document.getElementById('product-modal');
  modal.classList.add('active');
}
//CERRAR MODAL CON ANIMACION DE SALIDA
function closeModal() {
  const modal = document.getElementById('product-modal');
  modal.classList.remove('active');
}
//CERRAR MODAL AL HACER CLICK FUERA DE LA TARJETA
document.addEventListener('click', (e) => {
    const modal = document.getElementById('product-modal');
    if (e.target === modal){
        closeModal();
    }
});

// Banner carrusel
const slides = document.querySelectorAll('.hero-slide');
const dots = document.querySelectorAll('.hero-dots span');

const next = document.querySelector('.hero-arrow.next');
const prev = document.querySelector('.hero-arrow.prev');

let currentSlide = 0;
let interval;

function showSlide(index) {
    const from = index < currentSlide ? '-100%' : '100%';
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].style.setProperty('--banner-from', from);
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function prevSlide() {
    showSlide(currentSlide - 1);
}

function startCarousel() {
    clearInterval(interval);
    interval = setInterval(nextSlide, 3000);
}

const hero = document.querySelector('.hero-banner');
const mobileHero = window.matchMedia('(max-width: 768px)');
let swipeStart = null;

hero.addEventListener('touchstart', (event) => {
    if (!mobileHero.matches) return;
    if (event.touches.length !== 1) {
        cancelSwipe();
        return;
    }
    swipeStart = event.touches[0];
    clearInterval(interval);
}, { passive: true });

function cancelSwipe() {
    if (!swipeStart) return;
    swipeStart = null;
    startCarousel();
}

hero.addEventListener('touchcancel', cancelSwipe);
hero.addEventListener('touchend', (event) => {
    if (!swipeStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - swipeStart.clientX;
    const dy = end.clientY - swipeStart.clientY;

    if (mobileHero.matches && Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) nextSlide();
        else prevSlide();
    }
    cancelSwipe();
}, { passive: true });

next.addEventListener('click', () => {
    nextSlide();
    startCarousel();
});

prev.addEventListener('click', () => {
    prevSlide();
    startCarousel();
});

dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        showSlide(index);
        startCarousel();
    });
});

startCarousel();


// ENLACE DIRECTO A WHATSAPP
function openWhatsApp(message) {
  const encodedMsg = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
  window.open(url, '_blank');
}