/* ==========================================================================
   Karthik.dev — interactions & ambient effects (vanilla JS, no dependencies)
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = () => motionQuery.matches;
  const finePointer = () => pointerQuery.matches;
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } }
  };

  /* ------------------------------------------------------------------ Toast */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  /* ------------------------------------------------------------------- Year */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ============================================================= NAVIGATION */
  const nav = $('#navbar');
  const navToggle = $('#nav-toggle');
  const navMenu = $('#primary-nav');
  const navLinks = $$('.nav__link');
  const sections = $$('main section[id]');

  const setMenu = (open) => {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  };
  const isMenuOpen = () => !!(nav && nav.classList.contains('is-open'));

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = !isMenuOpen();
      setMenu(open);
      if (open) {
        /* Wait a frame so the menu's visibility transition has started before focusing. */
        window.setTimeout(() => {
          if (!isMenuOpen()) return;
          const firstLink = navMenu && navMenu.querySelector('.nav__link');
          if (firstLink) firstLink.focus({ preventScroll: true });
        }, 70);
      }
    });
    if (navMenu) {
      navMenu.addEventListener('click', (e) => {
        const link = e.target instanceof Element ? e.target.closest('a') : null;
        if (link && isMenuOpen()) setMenu(false);
      });
    }
    /* Close the dropdown when tapping/clicking anywhere outside the header */
    document.addEventListener('pointerdown', (e) => {
      if (!isMenuOpen()) return;
      if (e.target instanceof Node && nav.contains(e.target)) return;
      setMenu(false);
    });
  }

  /* Scroll spy + progress bar + back-to-top */
  const progressEl = $('#scroll-progress');
  const toTop = $('#to-top');
  let scrollQueued = false;

  function updateSpy() {
    if (!sections.length) return;
    const probe = window.scrollY + Math.max(window.innerHeight * 0.36, 140);
    let currentId = sections[0].id;
    for (const section of sections) {
      if (section.offsetTop <= probe) currentId = section.id;
    }
    const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
    if (atBottom) currentId = sections[sections.length - 1].id;
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(() => {
      scrollQueued = false;
      const y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle('is-scrolled', y > 24);
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressEl) progressEl.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      if (toTop) toTop.classList.toggle('is-visible', y > 640);
      updateSpy();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' });
      const brand = $('.logo');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ====================================================== SETTINGS POPOVER */
  const settingsBtn = $('#settings-btn');
  const settingsPanel = $('#settings-panel');
  const swatches = $$('.swatch');
  const fxToggle = $('#toggle-fx');
  const cursorToggle = $('#toggle-cursor');

  const setSettings = (open) => {
    if (!settingsPanel || !settingsBtn) return;
    settingsPanel.hidden = !open;
    settingsBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      const active = $('.swatch.is-active', settingsPanel);
      if (active) active.focus({ preventScroll: true });
    }
  };
  const isSettingsOpen = () => !!(settingsPanel && !settingsPanel.hidden);

  if (settingsBtn && settingsPanel) {
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isMenuOpen()) setMenu(false);
      setSettings(!isSettingsOpen());
    });
    document.addEventListener('pointerdown', (e) => {
      if (!isSettingsOpen()) return;
      const target = e.target;
      if (target instanceof Node && !settingsPanel.contains(target) && !settingsBtn.contains(target)) setSettings(false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (isSettingsOpen()) {
      setSettings(false);
      if (settingsBtn) settingsBtn.focus({ preventScroll: true });
    }
    if (isMenuOpen()) {
      setMenu(false);
      if (navToggle) navToggle.focus({ preventScroll: true });
    }
  });

  /* Accent swatches (roving tabindex radio group) */
  function selectSwatch(swatch, moveFocus) {
    swatches.forEach((s) => {
      const on = s === swatch;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-checked', String(on));
      s.tabIndex = on ? 0 : -1;
      if (on && moveFocus) s.focus({ preventScroll: true });
    });
    const accent = swatch.dataset.accent;
    if (accent) {
      doc.setAttribute('data-accent', accent);
      store.set('portfolio-accent', accent);
    }
  }
  const savedAccent = doc.getAttribute('data-accent');
  const initialSwatch = swatches.find((s) => s.dataset.accent === savedAccent) || swatches[0];
  if (initialSwatch) selectSwatch(initialSwatch, false);

  swatches.forEach((swatch, index) => {
    swatch.addEventListener('click', () => selectSwatch(swatch, false));
    swatch.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % swatches.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + swatches.length) % swatches.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = swatches.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectSwatch(swatches[next], true);
    });
  });

  /* ========================================================== AMBIENT CANVAS */
  const canvas = $('#bg-canvas');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const particles = { list: [], w: 0, h: 0, raf: 0, running: false };

  function accentRgb() {
    const raw = getComputedStyle(doc).getPropertyValue('--accent-rgb').trim();
    const parts = raw.split(',').map((n) => parseFloat(n));
    return parts.length === 3 && parts.every((n) => !Number.isNaN(n)) ? parts : [53, 198, 174];
  }

  function seedParticles() {
    const count = Math.round(Math.min(58, Math.max(20, (particles.w * particles.h) / 28000)));
    particles.list = Array.from({ length: count }, () => ({
      x: Math.random() * particles.w,
      y: Math.random() * particles.h,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24 - 0.035,
      r: Math.random() * 1.5 + 0.6,
      a: Math.random() * 0.34 + 0.14,
      tw: Math.random() * Math.PI * 2
    }));
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    particles.w = window.innerWidth;
    particles.h = window.innerHeight;
    canvas.width = Math.round(particles.w * dpr);
    canvas.height = Math.round(particles.h * dpr);
    canvas.style.width = particles.w + 'px';
    canvas.style.height = particles.h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  }

  function drawParticles(move) {
    if (!ctx) return;
    const w = particles.w;
    const h = particles.h;
    const list = particles.list;
    const rgb = accentRgb();
    const base = rgb.join(',');
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (move) {
        p.x += p.vx;
        p.y += p.vy;
        p.tw += 0.014;
        if (p.x < -24) p.x = w + 24;
        if (p.x > w + 24) p.x = -24;
        if (p.y < -24) p.y = h + 24;
        if (p.y > h + 24) p.y = -24;
      }
    }

    /* faint constellation links */
    const linkDist = 112;
    const linkDistSq = linkDist * linkDist;
    ctx.lineWidth = 1;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < linkDistSq) {
          const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.1;
          ctx.strokeStyle = 'rgba(' + base + ',' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const alpha = p.a * (0.72 + 0.28 * Math.sin(p.tw));
      ctx.fillStyle = 'rgba(' + base + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tickParticles() {
    if (!particles.running) return;
    drawParticles(true);
    particles.raf = window.requestAnimationFrame(tickParticles);
  }
  function startParticles() {
    if (!canvas || !ctx) return;
    if (reduce() || doc.classList.contains('fx-off') || document.hidden) {
      particles.running = false;
      window.cancelAnimationFrame(particles.raf);
      ctx.clearRect(0, 0, particles.w, particles.h);
      return;
    }
    if (particles.running) return;
    particles.running = true;
    particles.raf = window.requestAnimationFrame(tickParticles);
  }
  function stopParticles() {
    particles.running = false;
    window.cancelAnimationFrame(particles.raf);
  }

  /* ================================================ POINTER-DRIVEN EFFECTS */
  const bgGlow = $('#bg-glow');
  const hero = $('.hero');
  const heroVisual = $('#hero-visual');
  const cursorEl = $('#cursor');
  const cursorDot = cursorEl ? $('.cursor__dot', cursorEl) : null;
  const cursorRing = cursorEl ? $('.cursor__ring', cursorEl) : null;

  if (cursorEl) cursorEl.classList.add('is-hidden');

  const pointer = {
    x: window.innerWidth / 2, y: window.innerHeight * 0.3,
    gx: window.innerWidth / 2, gy: window.innerHeight * 0.3,
    rx: window.innerWidth / 2, ry: window.innerHeight * 0.3,
    seen: false
  };

  function applyCursor() {
    const enabled = finePointer() && !reduce() && !doc.classList.contains('cursor-off');
    doc.classList.toggle('has-cursor', enabled);
    if (!enabled && cursorEl) cursorEl.classList.add('is-hidden');
    syncToggles();
  }

  function syncToggles() {
    if (fxToggle) {
      const fxOn = !doc.classList.contains('fx-off') && !reduce();
      fxToggle.setAttribute('aria-checked', String(fxOn));
    }
    if (cursorToggle) {
      const allowed = finePointer() && !reduce();
      cursorToggle.disabled = !allowed;
      cursorToggle.setAttribute('aria-checked', String(allowed && !doc.classList.contains('cursor-off')));
    }
  }

  if (fxToggle) {
    fxToggle.addEventListener('click', () => {
      const disable = !doc.classList.contains('fx-off');
      doc.classList.toggle('fx-off', disable);
      store.set('portfolio-fx', disable ? 'off' : 'on');
      syncToggles();
      if (disable) stopParticles();
      else { resizeCanvas(); startParticles(); }
    });
  }
  if (cursorToggle) {
    cursorToggle.addEventListener('click', () => {
      const disable = !doc.classList.contains('cursor-off');
      doc.classList.toggle('cursor-off', disable);
      store.set('portfolio-cursor', disable ? 'off' : 'on');
      applyCursor();
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
    if (cursorEl) cursorEl.classList.remove('is-hidden');

    if (hero && heroVisual) {
      const hr = hero.getBoundingClientRect();
      const inside = e.clientX >= hr.left - 60 && e.clientX <= hr.right + 60 && e.clientY >= hr.top - 60 && e.clientY <= hr.bottom + 60;
      if (inside) {
        const vr = heroVisual.getBoundingClientRect();
        const cx = vr.left + vr.width / 2;
        const cy = vr.top + vr.height / 2;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (vr.width * 0.85)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (vr.height * 0.85)));
        heroVisual.style.setProperty('--px', nx.toFixed(3));
        heroVisual.style.setProperty('--py', ny.toFixed(3));
      } else {
        heroVisual.style.setProperty('--px', '0');
        heroVisual.style.setProperty('--py', '0');
      }
    }
  }, { passive: true });

  if (hero && heroVisual) {
    hero.addEventListener('pointerleave', () => {
      heroVisual.style.setProperty('--px', '0');
      heroVisual.style.setProperty('--py', '0');
    });
  }

  if (cursorEl) {
    document.addEventListener('pointerover', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const textField = target.closest('input, textarea');
      const interactive = !textField && target.closest('a, button, [role="button"], [role="tab"], [role="radio"], [role="switch"], .swatch, .filter, [data-tilt], .latest-card, .social, label');
      cursorEl.classList.toggle('is-text', !!textField);
      cursorEl.classList.toggle('is-hover', !!interactive);
    });
    document.addEventListener('pointerdown', () => cursorEl.classList.add('is-down'));
    document.addEventListener('pointerup', () => cursorEl.classList.remove('is-down'));
    doc.addEventListener('mouseleave', () => cursorEl.classList.add('is-hidden'));
  }

  /* Single rAF loop: ambient glow lerp, grid parallax, cursor trail */
  function fxLoop() {
    const fxOn = !doc.classList.contains('fx-off') && !reduce();
    if (fxOn && pointer.seen) {
      pointer.gx += (pointer.x - pointer.gx) * 0.07;
      pointer.gy += (pointer.y - pointer.gy) * 0.07;
      if (bgGlow) {
        bgGlow.style.setProperty('--gx', pointer.gx.toFixed(1) + 'px');
        bgGlow.style.setProperty('--gy', pointer.gy.toFixed(1) + 'px');
      }
      const nx = pointer.x / window.innerWidth - 0.5;
      const ny = pointer.y / window.innerHeight - 0.5;
      doc.style.setProperty('--bgx', (-nx * 20).toFixed(1) + 'px');
      doc.style.setProperty('--bgy', (-ny * 16).toFixed(1) + 'px');
    }
    if (cursorEl && cursorDot && cursorRing && doc.classList.contains('has-cursor') && pointer.seen) {
      pointer.rx += (pointer.x - pointer.rx) * 0.18;
      pointer.ry += (pointer.y - pointer.ry) * 0.18;
      cursorDot.style.transform = 'translate3d(' + pointer.x + 'px,' + pointer.y + 'px,0)';
      cursorRing.style.transform = 'translate3d(' + pointer.rx.toFixed(2) + 'px,' + pointer.ry.toFixed(2) + 'px,0)';
    }
    window.requestAnimationFrame(fxLoop);
  }

  /* ================================================== MAGNETIC CTA BUTTONS */
  if (finePointer() && !reduce()) {
    $$('[data-magnetic]').forEach((el) => {
      let raf = 0;
      let tx = 0;
      let ty = 0;
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        tx = Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width / 2)) * 0.28));
        ty = Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * 0.36));
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          el.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
        });
      });
      const release = () => { el.style.transform = ''; };
      el.addEventListener('pointerleave', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('blur', release);
    });
  }

  /* ======================================================== 3D TILT CARDS */
  if (finePointer() && !reduce()) {
    $$('[data-tilt]').forEach((card) => {
      const inner = $('.project-card__inner', card);
      if (!inner) return;
      let raf = 0;
      let rx = 0;
      let ry = 0;
      let mx = 50;
      let my = 50;
      const apply = () => {
        raf = 0;
        inner.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        inner.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        inner.style.setProperty('--mx', mx.toFixed(1) + '%');
        inner.style.setProperty('--my', my.toFixed(1) + '%');
      };
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        mx = px * 100;
        my = py * 100;
        ry = (px - 0.5) * 9;
        rx = (0.5 - py) * 9;
        card.classList.add('is-tilting');
        if (!raf) raf = window.requestAnimationFrame(apply);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        inner.style.setProperty('--rx', '0deg');
        inner.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ========================================================= SCROLL REVEALS */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce()) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ==================================================== ANIMATED HERO STATS */
  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduce() && counters.length) {
    const runCount = (el) => {
      const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || '';
      /* The element may already have been reset to "0+", so rebuild the final label. */
      const finalText = (Number.isInteger(target) ? String(target) : String(target)) + suffix;
      const label = el.closest('.stat-card') ? $('.stat-card__label', el.closest('.stat-card')) : null;
      const numWrap = el.closest('.stat-card__num');
      if (numWrap) numWrap.setAttribute('aria-label', finalText + (label ? ' ' + label.textContent.trim() : ''));
      el.setAttribute('aria-hidden', 'true');
      const start = performance.now();
      const duration = 1700;
      const frame = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) window.requestAnimationFrame(frame);
        else el.textContent = finalText;
      };
      window.requestAnimationFrame(frame);
    };
    counters.forEach((el) => { el.textContent = '0' + (el.dataset.suffix || ''); });
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        runCount(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countObserver.observe(el));
  }

  /* ================================================ INTERACTIVE SKILL TABS */
  const skillPanel = $('#skill-panel');
  if (skillPanel) {
    const tabs = $$('[data-skill-tab]', skillPanel);
    const panes = {
      backend: $('#pane-backend'),
      frontend: $('#pane-frontend'),
      cloud: $('#pane-cloud')
    };
    const order = ['backend', 'frontend', 'cloud'];
    let current = 'backend';
    let userInteracted = false;
    let inView = false;
    let hovered = false;
    let focused = false;

    const selectSkill = (key, moveFocus) => {
      if (!panes[key]) return;
      current = key;
      tabs.forEach((tab) => {
        const on = tab.dataset.skillTab === key;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && moveFocus) tab.focus({ preventScroll: true });
      });
      Object.keys(panes).forEach((k) => {
        const pane = panes[k];
        const on = k === key;
        if (on) {
          pane.hidden = false;
          pane.classList.remove('is-active');
          void pane.offsetWidth; /* restart the bar transition */
          pane.classList.add('is-active');
        } else {
          pane.hidden = true;
          pane.classList.remove('is-active');
        }
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        userInteracted = true;
        selectSkill(tab.dataset.skillTab, false);
      });
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        userInteracted = true;
        selectSkill(tabs[next].dataset.skillTab, true);
      });
    });

    skillPanel.addEventListener('pointerenter', () => { hovered = true; });
    skillPanel.addEventListener('pointerleave', () => { hovered = false; });
    skillPanel.addEventListener('focusin', () => { focused = true; });
    skillPanel.addEventListener('focusout', () => { focused = false; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => { inView = entry.isIntersecting; });
      }, { threshold: 0.35 }).observe(skillPanel);
    } else {
      inView = true;
    }

    /* Gentle auto-cycle until the visitor takes over */
    window.setInterval(() => {
      if (userInteracted || reduce() || !inView || hovered || focused || document.hidden) return;
      const idx = order.indexOf(current);
      const next = order[(idx + 1) % order.length];
      tabs.forEach((tab) => {
        const on = tab.dataset.skillTab === next;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      Object.keys(panes).forEach((k) => {
        const pane = panes[k];
        const on = k === next;
        if (on) {
          pane.hidden = false;
          pane.classList.remove('is-active');
          void pane.offsetWidth;
          pane.classList.add('is-active');
        } else {
          pane.hidden = true;
          pane.classList.remove('is-active');
        }
      });
      current = next;
    }, 4800);
  }

  /* ======================================================== PROJECT FILTERS */
  const filterBtns = $$('.filter');
  const projectCards = $$('.project-card');
  const filterStatus = $('#filter-status');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-pressed') === 'true') return;
        const filter = btn.dataset.filter || 'all';
        filterBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        let shown = 0;
        projectCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.cat === filter;
          card.classList.remove('is-entering');
          if (match) {
            card.hidden = false;
            card.classList.remove('is-hidden');
            card.classList.add('is-visible');
            card.style.setProperty('--delay', (shown * 0.07).toFixed(2) + 's');
            void card.offsetWidth;
            card.classList.add('is-entering');
            shown++;
          } else {
            card.classList.add('is-hidden');
            card.hidden = true;
          }
        });
        if (filterStatus) {
          const label = (btn.firstChild && btn.firstChild.textContent ? btn.firstChild.textContent : '').trim();
          filterStatus.textContent = 'Showing ' + shown + (shown === 1 ? ' project' : ' projects') + (filter === 'all' ? '' : ' in ' + label);
        }
      });
    });
    projectCards.forEach((card) => {
      card.addEventListener('animationend', (e) => {
        if (e.animationName === 'cardIn') card.classList.remove('is-entering');
      });
    });
  }

  /* ============================================================ COPY EMAIL */
  const copyBtn = $('#copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy || '';
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch (e) { copied = false; }
      if (!copied) {
        try {
          const helper = document.createElement('textarea');
          helper.value = text;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.top = '-100px';
          helper.style.opacity = '0';
          document.body.appendChild(helper);
          helper.select();
          copied = document.execCommand('copy');
          helper.remove();
        } catch (e) { copied = false; }
      }
      toast(copied ? 'Email copied to clipboard!' : 'Could not copy automatically — email is ' + text);
      copyBtn.setAttribute('aria-label', copied ? 'Email address copied' : 'Copy email address to clipboard');
      window.setTimeout(() => copyBtn.setAttribute('aria-label', 'Copy email address to clipboard'), 2600);
    });
  }

  /* ============================================================ CONTACT FORM */
  const form = $('#contact-form');
  if (form) {
    const statusEl = $('#form-status');
    const fields = [
      { el: $('#cf-name'), err: $('#cf-name-err'), validate: (v) => v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).' },
      { el: $('#cf-email'), err: $('#cf-email-err'), validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.' },
      { el: $('#cf-subject'), err: $('#cf-subject-err'), validate: (v) => v.trim().length >= 3 ? '' : 'Please add a short subject.' },
      { el: $('#cf-message'), err: $('#cf-message-err'), validate: (v) => v.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.' }
    ].filter((f) => f.el && f.err);

    const showError = (field, message) => {
      field.err.textContent = message;
      const wrap = field.el.closest('.field');
      if (wrap) wrap.classList.toggle('has-error', !!message);
      if (message) field.el.setAttribute('aria-invalid', 'true');
      else field.el.removeAttribute('aria-invalid');
    };

    fields.forEach((field) => {
      field.el.addEventListener('blur', () => {
        const wrap = field.el.closest('.field');
        if (field.el.value.trim() !== '' || (wrap && wrap.classList.contains('has-error'))) {
          showError(field, field.validate(field.el.value));
        }
      });
      field.el.addEventListener('input', () => {
        const wrap = field.el.closest('.field');
        if (wrap && wrap.classList.contains('has-error')) showError(field, field.validate(field.el.value));
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      fields.forEach((field) => {
        const message = field.validate(field.el.value);
        showError(field, message);
        if (message && !firstInvalid) firstInvalid = field.el;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        if (statusEl) {
          statusEl.textContent = 'Please fix the highlighted fields and try again.';
          statusEl.className = 'form-status is-error';
        }
        return;
      }
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const subject = String(data.get('subject') || '').trim();
      const message = String(data.get('message') || '').trim();
      const mailto = 'mailto:mitikirikarthik@gmail.com?subject=' + encodeURIComponent('[Portfolio] ' + subject) +
        '&body=' + encodeURIComponent(message + '\n\n— ' + name + '\n' + email);
      if (statusEl) {
        statusEl.textContent = 'Thanks, ' + name + '! Your email app should now open with the message ready to send. If it does not, write to mitikirikarthik@gmail.com.';
        statusEl.className = 'form-status is-success';
      }
      toast('Opening your email app…');
      window.location.href = mailto;
    });
  }

  /* ================================================== LIFECYCLE / RESIZING */
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && isMenuOpen()) setMenu(false);
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeCanvas();
      if (!particles.running) drawParticles(false);
      if (reduce() || doc.classList.contains('fx-off')) { if (ctx) ctx.clearRect(0, 0, particles.w, particles.h); }
    }, 160);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopParticles();
    else startParticles();
  });

  const onPreferenceChange = () => {
    applyCursor();
    syncToggles();
    if (reduce() || doc.classList.contains('fx-off')) stopParticles();
    else startParticles();
  };
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onPreferenceChange);
    pointerQuery.addEventListener('change', onPreferenceChange);
  }

  /* --------------------------------------------------------------- Boot up */
  resizeCanvas();
  applyCursor();
  onScroll();
  if (bgGlow) {
    bgGlow.style.setProperty('--gx', pointer.gx.toFixed(1) + 'px');
    bgGlow.style.setProperty('--gy', pointer.gy.toFixed(1) + 'px');
  }
  startParticles();
  window.requestAnimationFrame(fxLoop);
})();
