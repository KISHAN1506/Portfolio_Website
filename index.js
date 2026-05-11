/* ═══════════════════════════════════════════════════════════
   AI ENGINEER COMMAND CENTER — Core Engine
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initBootSequence();
});

/* ═══════════════════════════════════════════════════════════
   1. BOOT SEQUENCE
   ═══════════════════════════════════════════════════════════ */
function initBootSequence() {
  const loader = document.getElementById('boot-loader');
  const bar = document.getElementById('boot-progress-bar');
  const statusEl = document.getElementById('boot-status');
  const lines = document.querySelectorAll('.boot-line');

  // Skip if already booted this session
  if (sessionStorage.getItem('booted')) {
    loader.classList.add('done');
    startApp();
    return;
  }

  let progress = 0;
  const barInterval = setInterval(() => {
    progress += Math.random() * 8 + 2;
    if (progress > 100) progress = 100;
    bar.style.width = progress + '%';
    if (progress >= 100) clearInterval(barInterval);
  }, 120);

  // Reveal boot lines
  lines.forEach(line => {
    const delay = parseInt(line.dataset.delay) || 0;
    setTimeout(() => line.classList.add('visible'), delay);
  });

  const statuses = ['CALIBRATING...', 'LOADING MODULES...', 'SYNCING...', 'ONLINE'];
  statuses.forEach((s, i) => {
    setTimeout(() => { statusEl.textContent = s; }, i * 700);
  });

  setTimeout(() => {
    sessionStorage.setItem('booted', 'true');
    loader.classList.add('done');
    startApp();
  }, 3200);
}

function startApp() {
  initThemeToggle();
  initParticleSystem();
  initCursorTrail();
  initRadarChart();
  initCardTilt();
  initScrollAnimations();
  initTypingEffect();
  initLiveClock();
  initLiveMetrics();
  initCommandPalette();
  initMatrixRain();
  initMobileNav();
  initMagneticButtons();
  initScrollProgress();
  initGlowBorders();
  initCountUp();

  // Main content is visible by default now via CSS
}

/* ═══════════════════════════════════════════════════════════
   2. PARTICLE SYSTEM (Neural Network Background)
   ═══════════════════════════════════════════════════════════ */
function initParticleSystem() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [], mouse = { x: -1000, y: -1000 };
  const isMobile = window.innerWidth < 768;
  const PARTICLE_COUNT = isMobile ? 30 : 70;
  const CONNECTION_DIST = isMobile ? 100 : 150;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

  class Particle {
    constructor() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 1.5 + 0.5;
      this.opacity = Math.random() * 0.3 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > w) this.vx *= -1;
      if (this.y < 0 || this.y > h) this.vy *= -1;

      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120 * 0.03;
        this.vx += dx / dist * force;
        this.vy += dy / dist * force;
      }

      // Damping
      this.vx *= 0.999;
      this.vy *= 0.999;
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function getColor() {
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? { node: '8, 145, 178', line: '8, 145, 178' }
      : { node: '0, 229, 255', line: '0, 229, 255' };
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const colors = getColor();

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${colors.line}, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    particles.forEach(p => {
      p.update();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${colors.node}, ${p.opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

/* ═══════════════════════════════════════════════════════════
   3. CURSOR TRAIL
   ═══════════════════════════════════════════════════════════ */
function initCursorTrail() {
  if (window.innerWidth < 768) return;
  const canvas = document.getElementById('cursor-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const trails = [];

  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', e => {
    trails.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trails.length > 30) trails.shift();
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const c = isLight ? '8, 145, 178' : '0, 229, 255';

    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].life -= 0.04;
      if (trails[i].life <= 0) { trails.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(trails[i].x, trails[i].y, trails[i].life * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c}, ${trails[i].life * 0.2})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ═══════════════════════════════════════════════════════════
   4. RADAR CHART (Theme-aware)
   ═══════════════════════════════════════════════════════════ */
function initRadarChart() {
  const c = document.getElementById('radarChart');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const displayWidth = c.offsetWidth || 280;
  const displayHeight = c.offsetHeight || 220;
  c.width = displayWidth * dpr;
  c.height = displayHeight * dpr;
  ctx.scale(dpr, dpr);

  const labels = ['C++', 'JAVA', 'PYTHON', 'JS', 'REACT', 'NODE'];
  const data = [0.7, 0.8, 0.85, 0.9, 0.8, 0.75];
  const sides = labels.length;
  const centerX = displayWidth / 2;
  const centerY = displayHeight / 2 - 5;
  const radius = Math.min(centerX, centerY) - 30;

  function getPoint(cx, cy, r, angle) {
    return { x: cx + r * Math.cos(angle - Math.PI / 2), y: cy + r * Math.sin(angle - Math.PI / 2) };
  }

  function getColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      grid: isLight ? 'rgba(8,145,178,0.1)' : 'rgba(0,229,255,0.06)',
      gridStrong: isLight ? 'rgba(8,145,178,0.2)' : 'rgba(0,229,255,0.12)',
      axis: isLight ? 'rgba(8,145,178,0.08)' : 'rgba(0,229,255,0.05)',
      fill: isLight ? 'rgba(8,145,178,0.12)' : 'rgba(0,229,255,0.1)',
      stroke: isLight ? 'rgba(8,145,178,0.7)' : 'rgba(0,229,255,0.5)',
      dot: isLight ? '#0891b2' : '#00e5ff',
      dotBg: isLight ? '#ffffff' : '#0a0f18',
      label: isLight ? '#6b7280' : '#4a5a6e',
    };
  }

  function draw(progress) {
    ctx.clearRect(0, 0, displayWidth, displayHeight);
    const colors = getColors();
    const angleStep = (2 * Math.PI) / sides;

    // Grid
    for (let l = 1; l <= 4; l++) {
      const lr = (radius / 4) * l;
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const pt = getPoint(centerX, centerY, lr, i * angleStep);
        i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.strokeStyle = l === 4 ? colors.gridStrong : colors.grid;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Axes
    for (let i = 0; i < sides; i++) {
      const pt = getPoint(centerX, centerY, radius, i * angleStep);
      ctx.beginPath(); ctx.moveTo(centerX, centerY); ctx.lineTo(pt.x, pt.y);
      ctx.strokeStyle = colors.axis; ctx.lineWidth = 0.5; ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const idx = i % sides;
      const pt = getPoint(centerX, centerY, radius * data[idx] * progress, idx * angleStep);
      i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
    ctx.fillStyle = colors.fill;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dots
    for (let i = 0; i < sides; i++) {
      const pt = getPoint(centerX, centerY, radius * data[i] * progress, i * angleStep);
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = colors.dot; ctx.fill();
      ctx.strokeStyle = colors.dotBg; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // Labels
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = colors.label;
    for (let i = 0; i < sides; i++) {
      const pt = getPoint(centerX, centerY, radius + 16, i * angleStep);
      ctx.fillText(labels[i], pt.x, pt.y);
    }
  }

  // Animate in
  let startTime = null;
  function animate(ts) {
    if (!startTime) startTime = ts;
    const prog = Math.min((ts - startTime) / 1000, 1);
    const eased = 1 - Math.pow(1 - prog, 3);
    draw(eased);
    if (prog < 1) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

/* ═══════════════════════════════════════════════════════════
   5. CARD TILT EFFECT (3D Perspective)
   ═══════════════════════════════════════════════════════════ */
function initCardTilt() {
  if (window.innerWidth < 768) return;
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const tiltX = (y - 0.5) * 6;
      const tiltY = (x - 0.5) * -6;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.01,1.01,1.01)`;

      // Mouse-reactive shine
      const shine = card.querySelector('.card-shine');
      if (shine) {
        shine.style.setProperty('--mouse-x', x * 100 + '%');
        shine.style.setProperty('--mouse-y', y * 100 + '%');
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   6. SCROLL ANIMATIONS
   ═══════════════════════════════════════════════════════════ */
function initScrollAnimations() {
  const sections = document.querySelectorAll('.card, .section-block, .certs-row');

  sections.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i * 0.08) + 's';
  });

  // Observe for scroll-triggered reveals
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '100px' });

  // Small delay to let browser paint the reveal class first
  setTimeout(() => {
    sections.forEach(el => observer.observe(el));
  }, 50);

  // FALLBACK: if IntersectionObserver hasn't triggered after 1.5s, force show everything
  setTimeout(() => {
    sections.forEach(el => el.classList.add('visible'));
  }, 1500);

  // Update nav section label on scroll
  const labelEl = document.getElementById('nav-section-label');
  const sectionElements = document.querySelectorAll('[data-section-label]');
  if (labelEl && sectionElements.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          labelEl.textContent = entry.target.dataset.sectionLabel;
        }
      });
    }, { threshold: 0.3 });
    sectionElements.forEach(el => sectionObserver.observe(el));
  }
}

/* ═══════════════════════════════════════════════════════════
   7. TYPING EFFECT
   ═══════════════════════════════════════════════════════════ */
function initTypingEffect() {
  const roleEl = document.getElementById('hero-role');
  if (!roleEl) return;
  const phrases = ['SOFTWARE ENGINEER', 'PROBLEM SOLVER', 'FULL-STACK BUILDER', 'AI ENTHUSIAST'];
  let phraseIdx = 0, charIdx = 0, isDeleting = false;

  function type() {
    const current = phrases[phraseIdx];
    if (isDeleting) {
      roleEl.textContent = current.substring(0, charIdx--);
      if (charIdx < 0) { isDeleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; setTimeout(type, 400); return; }
    } else {
      roleEl.textContent = current.substring(0, ++charIdx);
      if (charIdx === current.length) { setTimeout(() => { isDeleting = true; type(); }, 2000); return; }
    }
    setTimeout(type, isDeleting ? 40 : 70);
  }
  setTimeout(type, 800);
}

/* ═══════════════════════════════════════════════════════════
   8. LIVE CLOCK
   ═══════════════════════════════════════════════════════════ */
function initLiveClock() {
  const navClock = document.getElementById('nav-clock');
  const localTime = document.getElementById('hero-local-time');
  const utcTime = document.getElementById('hero-utc-time');

  function update() {
    const now = new Date();
    const fmt = (d, utc) => {
      const hours = utc ? d.getUTCHours() : d.getHours();
      const mins = utc ? d.getUTCMinutes() : d.getMinutes();
      const secs = utc ? d.getUTCSeconds() : d.getSeconds();
      return [hours, mins, secs].map(n => String(n).padStart(2, '0')).join(':');
    };
    if (navClock) navClock.textContent = fmt(now, true) + ' UTC';
    if (localTime) localTime.textContent = 'LOCAL: ' + fmt(now, false);
    if (utcTime) utcTime.textContent = 'UTC: ' + fmt(now, true);
  }
  update();
  setInterval(update, 1000);
}

/* ═══════════════════════════════════════════════════════════
   9. LIVE SYSTEM METRICS
   ═══════════════════════════════════════════════════════════ */
function initLiveMetrics() {
  const cpuBar = document.getElementById('cpu-bar');
  const cpuVal = document.getElementById('cpu-val');
  const memBar = document.getElementById('mem-bar');
  const memVal = document.getElementById('mem-val');
  const gpuBar = document.getElementById('gpu-bar');
  const gpuVal = document.getElementById('gpu-val');
  const logEl = document.getElementById('inference-log');

  function fluctuate(current, min, max) {
    let next = current + (Math.random() - 0.5) * 8;
    return Math.max(min, Math.min(max, Math.round(next)));
  }

  let cpu = 42, mem = 67, gpu = 85;

  function updateBars() {
    cpu = fluctuate(cpu, 20, 60);
    mem = fluctuate(mem, 50, 80);
    gpu = fluctuate(gpu, 70, 98);
    if (cpuBar) { cpuBar.style.width = cpu + '%'; cpuVal.textContent = cpu + '%'; }
    if (memBar) { memBar.style.width = mem + '%'; memVal.textContent = mem + '%'; }
    if (gpuBar) { gpuBar.style.width = gpu + '%'; gpuVal.textContent = gpu + '%'; }
  }

  const logMessages = [
    'inference.forward() → {t}ms',
    'model.checkpoint() saved',
    'batch_norm.sync ✓',
    'gradient.backward() complete',
    'loss: 0.00{t} | acc: 99.{t}%',
    'optimizer.step() lr=3e-5',
    'data.prefetch() 512 batches',
    'attn_weights.compute() → {t}ms',
    'embedding.lookup() dim=768',
    'scheduler.warmup() step {t}',
  ];

  function addLog() {
    if (!logEl) return;
    const now = new Date();
    const ts = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
    const msg = logMessages[Math.floor(Math.random() * logMessages.length)].replace(/\{t\}/g, () => Math.floor(Math.random() * 200 + 20));
    const line = document.createElement('div');
    line.className = 'log-line';
    line.textContent = `[${ts}] ${msg}`;
    logEl.appendChild(line);
    if (logEl.children.length > 15) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
  }

  setInterval(updateBars, 2000);
  setInterval(addLog, 3000);
}

/* ═══════════════════════════════════════════════════════════
   10. COMMAND PALETTE (Ctrl+K / Cmd+K)
   ═══════════════════════════════════════════════════════════ */
function initCommandPalette() {
  const overlay = document.getElementById('cmd-overlay');
  const input = document.getElementById('cmd-input');
  const results = document.getElementById('cmd-results');
  if (!overlay || !input) return;

  const allItems = [...results.querySelectorAll('.cmd-item')];
  let activeIdx = 0;

  function open() {
    overlay.classList.add('open');
    input.value = '';
    filterItems('');
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    overlay.classList.remove('open');
    input.blur();
  }
  function isOpen() { return overlay.classList.contains('open'); }

  // Keyboard shortcut
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); isOpen() ? close() : open(); }
    if (e.key === 'Escape' && isOpen()) close();

    if (isOpen()) {
      const visible = allItems.filter(i => i.style.display !== 'none');
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = Math.min(activeIdx + 1, visible.length - 1); highlightItem(visible); }
      if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = Math.max(activeIdx - 1, 0); highlightItem(visible); }
      if (e.key === 'Enter' && visible[activeIdx]) { e.preventDefault(); executeItem(visible[activeIdx]); close(); }
    }
  });

  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  // Filter
  input.addEventListener('input', () => filterItems(input.value));

  function filterItems(query) {
    const q = query.toLowerCase();
    activeIdx = 0;
    allItems.forEach(item => {
      const text = item.textContent.toLowerCase();
      item.style.display = text.includes(q) ? '' : 'none';
    });
    // Also hide group labels if all their items hidden
    results.querySelectorAll('.cmd-group-label').forEach(label => {
      let next = label.nextElementSibling;
      let anyVisible = false;
      while (next && !next.classList.contains('cmd-group-label')) {
        if (next.style.display !== 'none') anyVisible = true;
        next = next.nextElementSibling;
      }
      label.style.display = anyVisible ? '' : 'none';
    });
    highlightItem(allItems.filter(i => i.style.display !== 'none'));
  }

  function highlightItem(visible) {
    allItems.forEach(i => i.classList.remove('active'));
    if (visible[activeIdx]) { visible[activeIdx].classList.add('active'); visible[activeIdx].scrollIntoView({ block: 'nearest' }); }
  }

  function executeItem(item) {
    const action = item.dataset.action;
    if (action === 'section') {
      const target = document.getElementById(item.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'theme') {
      toggleTheme();
    } else if (action === 'link') {
      window.open(item.dataset.url, '_blank');
    } else if (action === 'matrix') {
      toggleMatrix();
    } else if (action === 'resume') {
      // placeholder
      alert('Resume download coming soon!');
    }
  }

  allItems.forEach(item => item.addEventListener('click', () => { executeItem(item); close(); }));

  // Trigger buttons
  document.getElementById('cmd-trigger')?.addEventListener('click', open);
  document.getElementById('mobile-cmd-trigger')?.addEventListener('click', open);
}

/* ═══════════════════════════════════════════════════════════
   11. MATRIX RAIN EASTER EGG
   ═══════════════════════════════════════════════════════════ */
let matrixActive = false;
let matrixAnimId = null;

function toggleMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  matrixActive = !matrixActive;

  if (matrixActive) {
    canvas.classList.add('active');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cols = Math.floor(canvas.width / 14);
    const drops = Array(cols).fill(1);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()キシャンアガルワル';

    function drawMatrix() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#00e5ff';
      ctx.font = '12px monospace';

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(char, i * 14, drops[i] * 14);
        if (drops[i] * 14 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      matrixAnimId = requestAnimationFrame(drawMatrix);
    }
    drawMatrix();
  } else {
    canvas.classList.remove('active');
    if (matrixAnimId) cancelAnimationFrame(matrixAnimId);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* ═══════════════════════════════════════════════════════════
   12. THEME TOGGLE
   ═══════════════════════════════════════════════════════════ */
let currentTheme = 'dark';

function initThemeToggle() {
  const saved = localStorage.getItem('portfolio-theme');
  if (saved) {
    currentTheme = saved;
    document.documentElement.setAttribute('data-theme', saved);
  }

  document.getElementById('desktop-theme-toggle')?.addEventListener('click', toggleTheme);
  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  localStorage.setItem('portfolio-theme', currentTheme);
  initRadarChart(); // Re-render with new colors
}

/* ═══════════════════════════════════════════════════════════
   13. MOBILE NAV
   ═══════════════════════════════════════════════════════════ */
function initMobileNav() {
  const btns = document.querySelectorAll('.mobile-bottom-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.section);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   14. MAGNETIC BUTTONS
   ═══════════════════════════════════════════════════════════ */
function initMagneticButtons() {
  if (window.innerWidth < 768) return;
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   15. SCROLL PROGRESS BAR
   ═══════════════════════════════════════════════════════════ */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = progress + '%';
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════
   16. ANIMATED GLOW BORDERS (Conic Gradient Rotation)
   ═══════════════════════════════════════════════════════════ */
function initGlowBorders() {
  let angle = 0;
  function update() {
    angle = (angle + 0.5) % 360;
    document.querySelectorAll('.card-glow-border').forEach(el => {
      el.style.setProperty('--glow-angle', angle + 'deg');
    });
    requestAnimationFrame(update);
  }
  update();
}

/* ═══════════════════════════════════════════════════════════
   17. COUNT-UP ANIMATION
   ═══════════════════════════════════════════════════════════ */
function initCountUp() {
  const values = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = Math.ceil(target / 40);
        const interval = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(interval); }
          el.textContent = current;
        }, 30);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  values.forEach(el => observer.observe(el));
}
