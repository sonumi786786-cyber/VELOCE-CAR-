/* ═══════════════════════════════════════════════
   VELOCE — script.js
   Global interactions: cursor, nav, reveal,
   stats counter, hero bg particles, filters
   ═══════════════════════════════════════════════ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initNavScroll();
  initScrollReveal();
  initStatsCounter();
  initHeroParticles();
  initFilters();
  init3DScenes();
  initLoginBg();
});

// ─── CUSTOM CURSOR ───
function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  if (!cursor || !follower) return;

  let mx = 0, my = 0, fx = 0, fy = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth follower
  function followCursor() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(followCursor);
  }
  followCursor();

  // Hover effect on interactive elements
  document.querySelectorAll('a, button, .car-card, .showroom-card, .history-card, .dot, .color-dot, .color-option, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform   = 'translate(-50%,-50%) scale(2.5)';
      follower.style.transform = 'translate(-50%,-50%) scale(1.5)';
      follower.style.borderColor = 'rgba(232,0,13,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform   = 'translate(-50%,-50%) scale(1)';
      follower.style.transform = 'translate(-50%,-50%) scale(1)';
      follower.style.borderColor = 'rgba(232,0,13,0.5)';
    });
  });
}

// ─── NAVBAR SCROLL ───
function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.padding = window.scrollY > 60 ? '0.7rem 3rem' : '1.2rem 3rem';
  }, { passive: true });
}

// ─── SCROLL REVEAL ───
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  els.forEach(el => obs.observe(el));
}

// ─── STATS COUNTER ───
function initStatsCounter() {
  const nums = document.querySelectorAll('.stat__num');
  if (!nums.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseInt(el.dataset.target);
      let current  = 0;
      const step   = Math.ceil(target / 60);
      const timer  = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(timer);
      }, 25);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  nums.forEach(n => obs.observe(n));
}

// ─── HERO PARTICLE BG (canvas) ───
function initHeroParticles() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx   = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  const DOTS = 60;
  const dots = Array.from({ length: DOTS }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.5 + 0.3,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    a: Math.random() * 0.5 + 0.1,
  }));

  function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, W, H);

    // Lines between close dots
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(232,0,13,${0.08 * (1 - d / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
      // Draw dot
      ctx.beginPath();
      ctx.arc(dots[i].x, dots[i].y, dots[i].r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232,0,13,${dots[i].a})`;
      ctx.fill();

      // Move
      dots[i].x += dots[i].vx;
      dots[i].y += dots[i].vy;
      if (dots[i].x < 0 || dots[i].x > W) dots[i].vx *= -1;
      if (dots[i].y < 0 || dots[i].y > H) dots[i].vy *= -1;
    }
  }
  draw();
}

// ─── LOGIN PAGE BG ───
function initLoginBg() {
  const canvas = document.getElementById('loginBgCanvas');
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; });

  let t = 0;
  function draw() {
    requestAnimationFrame(draw);
    t += 0.005;
    ctx.clearRect(0, 0, W, H);
    // Radial glow
    const grd = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, W * 0.7);
    grd.addColorStop(0, `rgba(232,0,13,${0.04 + Math.sin(t) * 0.02})`);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
    // Moving lines
    for (let i = 0; i < 6; i++) {
      const x = (W * 0.5) + Math.cos(t + i * 1.05) * W * 0.35;
      const y = (H * 0.5) + Math.sin(t * 0.7 + i * 1.05) * H * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232,0,13,${0.3 + Math.sin(t + i) * 0.2})`;
      ctx.fill();
    }
  }
  draw();
}

// ─── SHOWROOM FILTERS ───
function initFilters() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.showroom-card');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const brand = card.dataset.brand;
        const show  = filter === 'all' || brand === filter;
        card.style.transition = 'opacity 0.3s, transform 0.3s';
        card.style.opacity    = show ? '1' : '0.15';
        card.style.transform  = show ? 'scale(1)' : 'scale(0.97)';
        card.style.pointerEvents = show ? 'auto' : 'none';
      });
    });
  });
}

// ─── INIT THREE.JS SCENES ───
function init3DScenes() {
  if (!window.VeloceThree) return;

  // Hero page 3D car
  VeloceThree.initHero3DCar();

  // Mini cards (home featured)
  VeloceThree.initMiniCarCanvases();

  // Showroom cards
  VeloceThree.initShowroomCanvases();
}