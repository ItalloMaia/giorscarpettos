/* ═══════════════════════════════════════════════
   GIOR SCARPETTO'S — HERO & INTRO JS
═══════════════════════════════════════════════ */

// ─── Product data for switcher ───
const HERO_PRODUCTS = [
  { line: 'CROWN', name: 'Crown Black',       price: '$49.90', img: 'crown_black_nobg.png' },
  { line: 'CROWN', name: 'Crown Blue',        price: '$49.90', img: 'crown_blue_nobg.png' },
  { line: 'HELIO', name: 'Helio Step 01',     price: '$39.90', img: 'helio_step01_nobg.png' },
  { line: 'HELIO', name: 'Helio Pre & Post',  price: '$39.90', img: 'helio_prepost_nobg.png' },
  { line: 'BLACK PEARL', name: 'Black Pearl Leave-In', price: '$34.90', img: 'black_pearl_leavein_nobg.png' },
];

let currentProduct = 0;
let autoSwitchInterval = null;

function switchProduct(index, animate = true) {
  if (index === currentProduct) return;

  const img      = document.getElementById('heroProdImg');
  const reflImg  = document.querySelector('.prod-reflection-img');
  const nameTag  = document.getElementById('prodNameTag');
  const dots     = document.querySelectorAll('.switcher-dot');

  // Fade out
  if (animate && img) {
    img.style.transition = 'opacity 0.35s, transform 0.35s';
    img.style.opacity = '0';
    img.style.transform = 'translateY(10px) scale(0.97)';
    if (nameTag) { nameTag.style.opacity = '0'; nameTag.style.transform = 'translateY(6px)'; }
  }

  setTimeout(() => {
    const p = HERO_PRODUCTS[index];
    const src = `/static/images/${p.img}`;

    if (img)     { img.src = src; img.alt = p.name; }
    if (reflImg) { reflImg.src = src; }

    if (nameTag) {
      nameTag.querySelector('.pnt-line').textContent  = p.line;
      nameTag.querySelector('.pnt-name').textContent  = p.name;
      nameTag.querySelector('.pnt-price').textContent = p.price;
    }

    // Fade in
    if (animate && img) {
      img.style.opacity = '1';
      img.style.transform = 'translateY(0) scale(1)';
      if (nameTag) { nameTag.style.opacity = '1'; nameTag.style.transform = 'translateY(0)'; }
    }

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    currentProduct = index;
  }, animate ? 360 : 0);
}

function startAutoSwitch() {
  autoSwitchInterval = setInterval(() => {
    const next = (currentProduct + 1) % HERO_PRODUCTS.length;
    switchProduct(next);
  }, 3800);
}

function stopAutoSwitch() {
  clearInterval(autoSwitchInterval);
}

// Pause auto-switch on manual click
document.querySelectorAll('.switcher-dot').forEach((dot, i) => {
  dot.addEventListener('click', () => {
    stopAutoSwitch();
    switchProduct(i);
    setTimeout(startAutoSwitch, 8000); // resume after 8s
  });
});

// ─── Cinematic Intro Overlay ───
function runIntro() {
  const overlay = document.getElementById('introOverlay');
  if (!overlay) return;

  // Trigger loaded state (animates logo + line + tagline)
  requestAnimationFrame(() => {
    overlay.classList.add('loaded');
  });

  // Hide after 2.4s
  setTimeout(() => {
    overlay.classList.add('hide');
    setTimeout(() => {
      overlay.style.display = 'none';
      startAutoSwitch();
    }, 900);
  }, 2400);
}

// ─── Parallax on hero background ───
function initParallax() {
  const bg = document.getElementById('heroModelBg');
  if (!bg) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    bg.style.transform = `translateY(${y * 0.35}px)`;
  }, { passive: true });
}

// ─── Mouse tilt on hero product ───
function initProductTilt() {
  const frame = document.querySelector('.hair-circle-frame');
  const prodImg = document.getElementById('heroProdImg');
  if (!frame || !prodImg) return;

  frame.addEventListener('mousemove', (e) => {
    const rect = frame.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    prodImg.style.transform = `
      translateY(-6px)
      rotateY(${dx * 12}deg)
      rotateX(${-dy * 8}deg)
      scale(1.04)
    `;
    prodImg.style.filter = `
      drop-shadow(${-dx * 20}px 30px 60px rgba(0,0,0,0.9))
      drop-shadow(0 0 40px rgba(201,168,76,${0.05 + Math.abs(dx) * 0.12}))
    `;
  });

  frame.addEventListener('mouseleave', () => {
    prodImg.style.transform = '';
    prodImg.style.filter = '';
  });
}

// ─── Particle system (floating gold dust) ───
function initParticles() {
  const hero = document.getElementById('heroCinema');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = `
    position:absolute; inset:0; z-index:3;
    pointer-events:none; opacity:0.5;
  `;
  hero.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : H + 10;
      this.size = Math.random() * 1.8 + 0.4;
      this.speedY = -(Math.random() * 0.5 + 0.15);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = 0;
      this.maxOpacity = Math.random() * 0.55 + 0.15;
      this.life = 0;
      this.maxLife = Math.random() * 300 + 200;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      const t = this.life / this.maxLife;
      this.opacity = t < 0.2
        ? (t / 0.2) * this.maxOpacity
        : t > 0.8
          ? ((1 - t) / 0.2) * this.maxOpacity
          : this.maxOpacity;
      if (this.life >= this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = `rgba(201,168,76,1)`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = 'rgba(201,168,76,0.8)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Create 55 particles
  for (let i = 0; i < 55; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
}

// ─── Boot ───
document.addEventListener('DOMContentLoaded', () => {
  runIntro();
  initParallax();
  initProductTilt();
  initParticles();
});
