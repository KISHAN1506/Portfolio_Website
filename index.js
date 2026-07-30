/* ═══════════════════════════════════════════════════════════
   KISHAN AGARWAL — Core Engine
   Full Portfolio with all sections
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
  initParticleSystem();
  initCursorTrail();
  initCardTilt();
  initScrollAnimations();
  initNavScrollEffect();
  initNavClickHandlers();
  initTypingEffect();
  initLiveClock();
  initCommandPalette();
  initMatrixRain();
  initMobileNav();
  initMagneticButtons();
  initScrollProgress();
  initGlowBorders();
  initCountUp();
  initSkillStagger();
  initBackToTop();
  initContactForm();
}

/* ═══════════════════════════════════════════════════════════
   2. PARTICLE SYSTEM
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
    return { node: '166, 124, 82', line: '166, 124, 82' };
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
    const c = '166, 124, 82';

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
   4. CARD TILT EFFECT (3D Perspective)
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
   5. SCROLL ANIMATIONS
   ═══════════════════════════════════════════════════════════ */
function initScrollAnimations() {
  const sections = document.querySelectorAll('.card, .section-wrapper');

  sections.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i * 0.05) + 's';
  });

  // Observe for scroll-triggered reveals
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '80px' });

  // Small delay to let browser paint the reveal class first
  setTimeout(() => {
    sections.forEach(el => observer.observe(el));
  }, 50);

  // FALLBACK: if IntersectionObserver hasn't triggered after 2s, force show everything
  setTimeout(() => {
    sections.forEach(el => el.classList.add('visible'));
  }, 2000);

  // Update nav section links & label on scroll
  const labelEl = document.getElementById('nav-section-label');
  const navLinks = document.querySelectorAll('.top-nav-link');
  const sectionElements = document.querySelectorAll('[data-section-label]');
  if (sectionElements.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (labelEl) labelEl.textContent = entry.target.dataset.sectionLabel;
          const sectionId = entry.target.id;
          navLinks.forEach(link => {
            if (link.getAttribute('data-nav-section') === sectionId) {
              link.classList.add('active');
              if (!link.querySelector('.link-indicator')) {
                const ind = document.createElement('span');
                ind.className = 'link-indicator';
                link.insertBefore(ind, link.firstChild);
              }
            } else {
              link.classList.remove('active');
              const ind = link.querySelector('.link-indicator');
              if (ind) ind.remove();
            }
          });
        }
      });
    }, { threshold: 0.3 });
    sectionElements.forEach(el => sectionObserver.observe(el));
  }
}

function initNavScrollEffect() {
  const topNav = document.getElementById('top-nav');
  if (!topNav) return;
  const onScroll = () => {
    if (window.scrollY > 20) {
      topNav.classList.add('scrolled');
    } else {
      topNav.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initNavClickHandlers() {
  const links = document.querySelectorAll('.top-nav-link, .nav-brand, .mobile-nav-brand');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
          if (history.pushState) {
            history.pushState(null, null, '#' + targetId);
          }
        }
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   6. TYPING EFFECT
   ═══════════════════════════════════════════════════════════ */
function initTypingEffect() {
  const roleEl = document.getElementById('hero-role');
  if (!roleEl) return;
  const phrases = [
    'FULL STACK DEVELOPER',
    'MACHINE LEARNING ENTHUSIAST',
    'COMPETITIVE PROGRAMMER',
    'AI BUILDER'
  ];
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
   7. LIVE CLOCK (IST & Local Time)
   ═══════════════════════════════════════════════════════════ */
function initLiveClock() {
  const navClock = document.getElementById('nav-clock');
  const localTime = document.getElementById('hero-local-time');
  const istTime = document.getElementById('hero-ist-time') || document.getElementById('hero-utc-time');

  function update() {
    const now = new Date();
    const istString = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const fmtLocal = (d) => {
      const hours = d.getHours();
      const mins = d.getMinutes();
      const secs = d.getSeconds();
      return [hours, mins, secs].map(n => String(n).padStart(2, '0')).join(':');
    };
    if (navClock) navClock.textContent = istString + ' IST';
    if (localTime) localTime.textContent = 'LOCAL: ' + fmtLocal(now);
    if (istTime) istTime.textContent = 'IST: ' + istString;
  }
  update();
  setInterval(update, 1000);
}

/* ═══════════════════════════════════════════════════════════
   8. COMMAND PALETTE (Ctrl+K / Cmd+K)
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
    } else if (action === 'link') {
      window.open(item.dataset.url, '_blank');
    } else if (action === 'matrix') {
      toggleMatrix();
    } else if (action === 'resume') {
      window.open('https://drive.google.com/file/d/1oMLDU-IND8wNVXu1FHixdqTGRqMQGctW/view?usp=sharing', '_blank');
    }
  }

  allItems.forEach(item => item.addEventListener('click', () => { executeItem(item); close(); }));

  // Trigger buttons
  document.getElementById('cmd-trigger')?.addEventListener('click', open);
  document.getElementById('mobile-cmd-trigger')?.addEventListener('click', open);
}

/* ═══════════════════════════════════════════════════════════
   9. MATRIX RAIN EASTER EGG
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
      ctx.fillStyle = '#a67c52';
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
   10. MOBILE NAV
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
   11. MAGNETIC BUTTONS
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
   12. SCROLL PROGRESS BAR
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
   13. ANIMATED GLOW BORDERS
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
   14. COUNT-UP ANIMATION
   ═══════════════════════════════════════════════════════════ */
function initCountUp() {
  const values = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        if (isNaN(target)) return;
        let current = 0;
        const duration = 1500;
        const steps = 50;
        const stepTime = duration / steps;
        const stepValue = target / steps;
        const interval = setInterval(() => {
          current += stepValue;
          if (current >= target) {
            current = target;
            clearInterval(interval);
          }
          el.textContent = Math.round(current);
        }, stepTime);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  values.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════════════════
   15. SKILL CARD STAGGER ANIMATION
   ═══════════════════════════════════════════════════════════ */
function initSkillStagger() {
  const cards = document.querySelectorAll('.skill-stagger');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        cards.forEach((card, i) => {
          setTimeout(() => {
            card.classList.add('visible');
          }, i * 100);
        });
        cards.forEach(c => observer.unobserve(c));
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => observer.observe(card));
}

/* ═══════════════════════════════════════════════════════════
   16. BACK TO TOP BUTTON
   ═══════════════════════════════════════════════════════════ */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ═══════════════════════════════════════════════════════════
   17. CONTACT FORM HANDLER
   ═══════════════════════════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successEl = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const submitBtn = document.getElementById('form-submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span style="animation: pulse-dot 1s infinite;">TRANSMITTING...</span>';
    submitBtn.disabled = true;

    const name = document.getElementById('form-name')?.value;
    const email = document.getElementById('form-email')?.value;
    const subject = document.getElementById('form-subject')?.value;
    const message = document.getElementById('form-message')?.value;

    const payload = JSON.stringify({ name, email, subject, message });

    let response;
    try {
      // 1. Try relative endpoint (when page is served from Node server)
      try {
        response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });
      } catch (e1) {
        // 2. Fallback to full localhost:5001 URL (when opened via file:// or Live Server on another port)
        response = await fetch('http://localhost:5001/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });
      }

      const data = await response.json();

      if (response.ok && data.success) {
        successEl.classList.add('show');
        form.reset();
        setTimeout(() => {
          successEl.classList.remove('show');
        }, 5000);
      } else {
        alert(data.error || 'Failed to store query in database.');
      }
    } catch (err) {
      console.error('Database submission error:', err);
      alert('Unable to connect to the backend database server. Please ensure the server is running ("npm start" on port 5001) or open http://localhost:5001.');
    } finally {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  });
}

function initMatrixRain() {}
