/* =============================================
   LUMIÈRE STUDIO — main.js
   ============================================= */

(function () {
  'use strict';

  /* ── Preloader ──────────────────────────────── */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hidden'), 600);
  });

  /* ── Custom Cursor ──────────────────────────── */
  const cursor   = document.getElementById('cursor');
  const cursorFl = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0, flX = 0, flY = 0;

  if (cursor && cursorFl) {
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });
    (function animateCursor() {
      flX += (mouseX - flX) * 0.12;
      flY += (mouseY - flY) * 0.12;
      cursorFl.style.left = flX + 'px';
      cursorFl.style.top  = flY + 'px';
      requestAnimationFrame(animateCursor);
    })();
    document.addEventListener('mousedown', () => {
      cursor.style.transform   = 'translate(-50%,-50%) scale(0.7)';
      cursorFl.style.transform = 'translate(-50%,-50%) scale(0.85)';
    });
    document.addEventListener('mouseup', () => {
      cursor.style.transform   = '';
      cursorFl.style.transform = '';
    });
  }

  /* ── Sticky Navbar ──────────────────────────── */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* ── Hamburger Mobile Menu ──────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMobile = document.getElementById('nav-mobile');
  hamburger && hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMobile.classList.toggle('open');
    document.body.style.overflow = navMobile.classList.contains('open') ? 'hidden' : '';
  });
  navMobile && navMobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMobile.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ── Hero Parallax ──────────────────────────── */
  const heroBg = document.querySelector('.hero-bg');
  window.addEventListener('scroll', () => {
    if (heroBg) heroBg.style.transform = `translateY(${window.scrollY * 0.35}px)`;
  }, { passive: true });

  /* ── Scroll-Reveal (Intersection Observer) ──── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          revealObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ── Portfolio Filtering ────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      portfolioItems.forEach(item => {
        const match = cat === 'all' || item.dataset.category === cat;
        item.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
        if (match) {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          item.classList.remove('hidden-item');
          requestAnimationFrame(() => {
            item.style.opacity = '1';
            item.style.transform = '';
          });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          setTimeout(() => item.classList.add('hidden-item'), 350);
        }
      });
    });
  });

  /* ── Lightbox ───────────────────────────────── */
  const lightbox   = document.getElementById('lightbox');
  const lbImg      = document.getElementById('lb-img');
  const lbCaption  = document.getElementById('lb-caption');
  const lbClose    = document.getElementById('lb-close');
  const lbPrev     = document.getElementById('lb-prev');
  const lbNext     = document.getElementById('lb-next');
  let lbItems = [], lbIndex = 0;

  function openLightbox(index) {
    lbIndex = index;
    const item = lbItems[lbIndex];
    lbImg.src = item.dataset.full || item.querySelector('img').src;
    lbCaption.textContent = item.dataset.category || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function lbNavigate(dir) {
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    lbImg.style.opacity = '0';
    setTimeout(() => {
      const item = lbItems[lbIndex];
      lbImg.src = item.dataset.full || item.querySelector('img').src;
      lbCaption.textContent = item.dataset.category || '';
      lbImg.style.opacity = '1';
    }, 200);
  }

  lbItems = Array.from(portfolioItems);
  portfolioItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });
  lbClose && lbClose.addEventListener('click', closeLightbox);
  lbPrev  && lbPrev.addEventListener('click', () => lbNavigate(-1));
  lbNext  && lbNext.addEventListener('click', () => lbNavigate(1));
  lightbox && lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  lbNavigate(-1);
    if (e.key === 'ArrowRight') lbNavigate(1);
  });

  /* ── Animated Counters ──────────────────────── */
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  let countersStarted = false;

  function easeOutQuad(t) { return t * (2 - t); }

  function animateCounters() {
    statNumbers.forEach(el => {
      const target  = parseInt(el.dataset.target, 10);
      const suffix  = el.dataset.suffix || '';
      const prefix  = el.dataset.prefix || '';
      const duration = 1800;
      let start = null;
      function step(ts) {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const value = Math.round(easeOutQuad(progress) * target);
        el.textContent = prefix + value.toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  const statsSection = document.querySelector('.stats-grid');
  if (statsSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        animateCounters();
      }
    }, { threshold: 0.3 }).observe(statsSection);
  }

  /* ── Testimonials Carousel ──────────────────── */
  const track  = document.querySelector('.testimonial-track');
  const dots   = document.querySelectorAll('.dot');
  const btnPrev = document.getElementById('testi-prev');
  const btnNext = document.getElementById('testi-next');
  const totalSlides = track ? track.children.length : 0;
  let currentSlide = 0, autoTimer;

  function goToSlide(n) {
    currentSlide = (n + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }
  function startAuto() {
    autoTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
  }
  function resetAuto() { clearInterval(autoTimer); startAuto(); }

  if (track) {
    btnPrev && btnPrev.addEventListener('click', () => { goToSlide(currentSlide - 1); resetAuto(); });
    btnNext && btnNext.addEventListener('click', () => { goToSlide(currentSlide + 1); resetAuto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { goToSlide(i); resetAuto(); }));
    goToSlide(0);
    startAuto();
  }

  /* ── Contact Form Validation ────────────────── */
  const form  = document.getElementById('contact-form');
  const toast = document.getElementById('toast');

  function showError(group, msg) {
    group.classList.add('error');
    group.querySelector('.field-error').textContent = msg;
  }
  function clearError(group) { group.classList.remove('error'); }

  form && form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'f-name',    label: 'Name',    min: 2  },
      { id: 'f-email',   label: 'Email',   email: true },
      { id: 'f-event',   label: 'Event',   select: true },
      { id: 'f-message', label: 'Message', min: 10 },
    ];
    fields.forEach(({ id, label, min, email, select }) => {
      const el    = document.getElementById(id);
      const group = el.closest('.form-group');
      clearError(group);
      const val = el.value.trim();
      if (!val) { showError(group, `${label} is required.`); valid = false; }
      else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showError(group, 'Please enter a valid email address.'); valid = false;
      } else if (min && val.length < min) {
        showError(group, `${label} must be at least ${min} characters.`); valid = false;
      } else if (select && val === '') {
        showError(group, `Please select an ${label.toLowerCase()} type.`); valid = false;
      }
    });

    if (valid) {
      form.reset();
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 4000);
    }
  });

  /* Input: clear error on type */
  form && form.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', () => clearError(el.closest('.form-group')));
  });

  /* ── Back to Top ────────────────────────────── */
  document.getElementById('back-to-top') &&
    document.getElementById('back-to-top').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

})();
