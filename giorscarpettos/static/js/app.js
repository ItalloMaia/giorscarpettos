/* ══════════════════════════════════════════════════════
   GIOR SCARPETTO'S — MAIN APP JS
══════════════════════════════════════════════════════ */

/* ── Sync mobile cart badge ── */
function syncMobCart() {
  const mob = document.getElementById('mobCartCount');
  if (mob) mob.textContent = (document.getElementById('cartCount') || {}).textContent || '0';
}

/* ── Custom Cursor ── */
const cur     = document.getElementById('cur');
const curRing = document.getElementById('curRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cur.style.left = mx + 'px';
  cur.style.top  = my + 'px';
});
(function ringLoop() {
  rx += (mx - rx) * 0.11;
  ry += (my - ry) * 0.11;
  curRing.style.left = rx + 'px';
  curRing.style.top  = ry + 'px';
  requestAnimationFrame(ringLoop);
})();
document.querySelectorAll('a,button,.pcard').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cur.style.transform = 'translate(-50%,-50%) scale(2.5)';
    curRing.style.transform = 'translate(-50%,-50%) scale(1.6)';
    curRing.style.borderColor = 'rgba(201,168,76,.8)';
  });
  el.addEventListener('mouseleave', () => {
    cur.style.transform = 'translate(-50%,-50%) scale(1)';
    curRing.style.transform = 'translate(-50%,-50%) scale(1)';
    curRing.style.borderColor = 'rgba(201,168,76,.45)';
  });
});

/* ── Navbar scroll ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 55);
}, { passive: true });

/* ── Scroll Reveal ── */
const revealEls = document.querySelectorAll('.reveal');
const ro = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
revealEls.forEach(el => ro.observe(el));

/* ── Toast ── */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── Cart ── */
let cartOpen = false;

function toggleCart() {
  cartOpen = !cartOpen;
  document.getElementById('cartDrawer').classList.toggle('open', cartOpen);
  document.getElementById('cartOverlay').classList.toggle('open', cartOpen);
  document.body.style.overflow = cartOpen ? 'hidden' : '';
  if (cartOpen) loadCart();
}

async function loadCart() {
  try {
    const res = await fetch('/api/cart');
    const data = await res.json();
    const body  = document.getElementById('cartBody');
    const foot  = document.getElementById('cartFoot');
    const badge = document.getElementById('cartCount');
    const total = document.getElementById('cartTotal');
    badge.textContent = data.count;
    syncMobCart();
    if (!data.items.length) {
      body.innerHTML = `<div class="cart-empty"><p>Your selection is empty</p><a href="/products" class="btn-gold" onclick="toggleCart()">Explore Collection</a></div>`;
      foot.style.display = 'none';
      return;
    }
    foot.style.display = 'block';
    total.textContent = '$' + data.total.toFixed(2);
    body.innerHTML = data.items.map(item => `
      <div class="cart-item">
        <img src="/static/images/${item.image}" alt="${item.name}"/>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-line">${item.line} ✦ Qty: ${item.quantity}</div>
          <div class="cart-item-price">$${item.subtotal.toFixed(2)}</div>
        </div>
        <button class="cart-item-rm" onclick="removeFromCart(${item.id})">✕</button>
      </div>`).join('');
  } catch(e) { console.error(e); }
}

async function addToCart(productId) {
  try {
    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    const data = await res.json();
    document.getElementById('cartCount').textContent = data.cart_count;
    showToast('Added to your selection ✦');
  } catch(e) { console.error(e); }
}

async function removeFromCart(productId) {
  try {
    await fetch('/api/cart/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId })
    });
    loadCart();
  } catch(e) { console.error(e); }
}

/* ── Newsletter ── */
const nlForm = document.querySelector('.nl-form');
if (nlForm) nlForm.addEventListener('submit', e => {
  e.preventDefault();
  showToast("Welcome to Gior Scarpetto's family! ✦");
  e.target.reset();
});

/* ══════════════════════════════════════════════════════
   INTRO OVERLAY
══════════════════════════════════════════════════════ */
function runIntro() {
  const el = document.getElementById('intro');
  if (!el) return;
  requestAnimationFrame(() => el.classList.add('go'));
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => { el.style.display = 'none'; startHeroAuto(); }, 950);
  }, 2500);
}

/* ══════════════════════════════════════════════════════
   HERO PRODUCT SWITCHER
══════════════════════════════════════════════════════ */
const PRODUCTS = [
  { line:'CROWN',       name:'Crown Black',         price:'$49.90', img:'crown_black_nobg.png' },
  { line:'CROWN',       name:'Crown Blue',           price:'$49.90', img:'crown_blue_nobg.png' },
  { line:'HELIO',       name:'Helio Step 01',        price:'$39.90', img:'helio_step01_nobg.png' },
  { line:'HELIO',       name:'Helio Pre & Post',     price:'$39.90', img:'helio_prepost_nobg.png' },
  { line:'BLACK PEARL', name:'Black Pearl Leave-In', price:'$34.90', img:'black_pearl_leavein_nobg.png' },
];

let curProd = 0, autoTimer = null;

function switchProd(idx, manual = false) {
  if (idx === curProd) return;
  const img   = document.getElementById('hProdImg');
  const refl  = document.getElementById('hProdRefl');
  const tag   = document.getElementById('hNameTag');
  const dots  = document.querySelectorAll('.hero-dot');
  if (!img) return;

  img.style.opacity = '0'; img.style.transform = 'translateY(10px) scale(.97)';
  if (tag) { tag.style.opacity = '0'; tag.style.transform = 'translateY(6px)'; }

  setTimeout(() => {
    const p = PRODUCTS[idx];
    img.src = `/static/images/${p.img}`;
    if (refl) refl.src = `/static/images/${p.img}`;
    if (tag) {
      tag.querySelector('.hero-nametag-line').textContent  = p.line;
      tag.querySelector('.hero-nametag-name').textContent  = p.name;
      tag.querySelector('.hero-nametag-price').textContent = p.price;
      tag.style.opacity = '1'; tag.style.transform = 'none';
    }
    img.style.opacity = '1'; img.style.transform = 'none';
    dots.forEach((d,i) => d.classList.toggle('on', i === idx));
    curProd = idx;
  }, 340);

  if (manual) { clearInterval(autoTimer); setTimeout(startHeroAuto, 7000); }
}

function startHeroAuto() {
  clearInterval(autoTimer);
  autoTimer = setInterval(() => switchProd((curProd + 1) % PRODUCTS.length), 3800);
}

/* Hero product 3D tilt on mouse */
function initTilt() {
  const ring = document.querySelector('.hero-ring');
  const img  = document.getElementById('hProdImg');
  if (!ring || !img) return;
  ring.addEventListener('mousemove', e => {
    const r  = ring.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width/2)  / (r.width/2);
    const dy = (e.clientY - r.top  - r.height/2) / (r.height/2);
    img.style.transform = `translateY(-6px) rotateY(${dx*12}deg) rotateX(${-dy*8}deg) scale(1.04)`;
    img.style.filter    = `drop-shadow(${-dx*18}px 28px 55px rgba(0,0,0,.95)) drop-shadow(0 0 30px rgba(201,168,76,${.04+Math.abs(dx)*.1}))`;
  });
  ring.addEventListener('mouseleave', () => { img.style.transform = ''; img.style.filter = ''; });
}

/* ══════════════════════════════════════════════════════
   GOLD PARTICLE SYSTEM
══════════════════════════════════════════════════════ */
function initParticles() {
  const hero = document.getElementById('heroCinema');
  if (!hero) return;
  const canvas = document.getElementById('particleCanvas') || (() => {
    const c = document.createElement('canvas');
    c.id = 'particleCanvas';
    c.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4;';
    hero.appendChild(c); return c;
  })();
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  const resize = () => { W = canvas.width = hero.offsetWidth; H = canvas.height = hero.offsetHeight; };
  resize();
  window.addEventListener('resize', resize, { passive:true });

  class P {
    constructor(init) {
      this.x = Math.random() * (W || 1200);
      this.y = init ? Math.random() * (H || 720) : (H || 720) + 5;
      this.r = Math.random() * 1.6 + 0.3;
      this.vy = -(Math.random() * 0.45 + 0.12);
      this.vx = (Math.random() - 0.5) * 0.28;
      this.life = 0;
      this.max  = Math.random() * 320 + 180;
      this.alpha = 0;
      this.peak  = Math.random() * 0.5 + 0.12;
    }
    step() {
      this.x += this.vx; this.y += this.vy; this.life++;
      const t = this.life / this.max;
      this.alpha = t < .2 ? (t/.2)*this.peak : t > .78 ? ((1-t)/.22)*this.peak : this.peak;
      if (this.life >= this.max || this.y < -8) Object.assign(this, new P(false));
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.shadowBlur  = 7;
      ctx.shadowColor = 'rgba(201,168,76,.85)';
      ctx.fillStyle   = '#c9a84c';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 60; i++) particles.push(new P(true));

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.step(); p.draw(); });
    requestAnimationFrame(loop);
  })();
}

/* ── Parallax hero bg on scroll ── */
function initParallax() {
  const imgs = document.querySelectorAll('.hero-model img');
  window.addEventListener('scroll', () => {
    const y = window.scrollY * 0.22;
    imgs.forEach(img => { img.style.transform = `translateY(${y}px)`; });
  }, { passive:true });
}

/* ── Boot ── */
document.addEventListener('DOMContentLoaded', () => {
  runIntro();
  initTilt();
  initParticles();
  initParallax();

  // dot click handlers
  document.querySelectorAll('.hero-dot').forEach((dot, i) => {
    dot.addEventListener('click', () => switchProd(i, true));
  });
});

/* ══════════════════════════════════════════════════════
   MOBILE MENU
══════════════════════════════════════════════════════ */
function toggleMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const burger = document.getElementById('hamburger');
  const isOpen = drawer.classList.toggle('open');
  burger.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function closeMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const burger = document.getElementById('hamburger');
  drawer.classList.remove('open');
  burger.classList.remove('open');
  document.body.style.overflow = '';
}

// Sync mob cart count badge


// Close mobile menu on resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 1100) closeMobileMenu();
}, { passive: true });
