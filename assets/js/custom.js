/* Munshi — custom interactions */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Scroll Reveal ──────────────────────────────────────── */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* ── Typing effect on homepage title ────────────────────── */
  const isHome = window.location.pathname === '/' || window.location.pathname === '/about/' || window.location.pathname === '/about.html';
  if (isHome) {
    const title = document.querySelector('.page__title');
    if (title) {
      // strip the "> " prefix added by CSS ::before, work on the text node
      const raw = title.childNodes[title.childNodes.length - 1];
      if (raw && raw.nodeType === Node.TEXT_NODE) {
        const full = raw.textContent.trim();
        raw.textContent = '';
        title.style.borderRight = '2px solid #f97316';
        let i = 0;
        const type = () => {
          if (i <= full.length) { raw.textContent = full.slice(0, i++); setTimeout(type, 55); }
          else { setTimeout(() => title.style.borderRight = 'none', 600); }
        };
        setTimeout(type, 300);
      }
    }
  }

  /* ── Stagger archive/pub cards ──────────────────────────── */
  document.querySelectorAll('.archive__item, .pub-card').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 0.07}s`;
    observer.observe(el);
  });

  /* ── Stagger timeline items ─────────────────────────────── */
  document.querySelectorAll('.timeline-item').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 0.08}s`;
    observer.observe(el);
  });

});

/* ────────────────────────────────────────────────────────────
   Hero animated background: subtle crypto / network graph
   Nodes drift, edges fade in by proximity. Low opacity so
   content stays readable. Disabled on reduced motion.
   ──────────────────────────────────────────────────────────── */
(function heroBg() {
  const canvas = document.querySelector('.hero-bg-canvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let nodes = [];
  let W = 0, H = 0;
  let rafId = null;

  function sizeAndSeed() {
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    W = Math.max(rect.width, 1);
    H = Math.max(rect.height, 1);

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    const target = Math.min(16, Math.max(8, Math.floor((W * H) / 22000)));
    nodes = [];
    for (let i = 0; i < target; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    // edges
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 150) {
          const op = (1 - d / 150) * 0.32;
          ctx.strokeStyle = 'rgba(249,115,22,' + op.toFixed(3) + ')';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // nodes
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;

      ctx.fillStyle = 'rgba(249,115,22,0.55)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    sizeAndSeed();
    cancelAnimationFrame(rafId);
    tick();
  }

  // pause when offscreen to save battery
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { if (!rafId) tick(); }
      else { cancelAnimationFrame(rafId); rafId = null; }
    });
  }, { threshold: 0.02 }) : null;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { start(); if (io) io.observe(canvas); });
  } else {
    start();
    if (io) io.observe(canvas);
  }

  let resizeT = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(start, 150);
  });
})();
