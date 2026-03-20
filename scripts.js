/* ============================================================
   SOPHINKARTE — scripts.js
   ============================================================ */

(function () {
  'use strict';

  /* ── CUSTOM CURSOR ──────────────────────────────────────── */
  const cursorEl = document.getElementById('cursor');

  if (cursorEl && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateCursor() {
      // Snap the dot precisely to the pointer
      currentX = mouseX;
      currentY = mouseY;
      cursorEl.style.left = currentX + 'px';
      cursorEl.style.top  = currentY + 'px';
      rafId = requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand on interactive elements
    const interactiveSelectors = 'a, button, .portfolio-item, input, textarea, label, [tabindex]';

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        cursorEl.classList.add('cursor--large');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        cursorEl.classList.remove('cursor--large');
      }
    });

    document.addEventListener('mousedown', () => { cursorEl.style.transform = 'translate(-50%,-50%) scale(0.7)'; });
    document.addEventListener('mouseup',   () => { cursorEl.style.transform = ''; });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => { cursorEl.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursorEl.style.opacity = '1'; });
  }

  /* ── NAVBAR ─────────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');

  function updateNavbar() {
    if (window.scrollY > 60) {
      navbar.classList.add('navbar--scrolled');
      navbar.classList.remove('navbar--transparent');
    } else {
      navbar.classList.remove('navbar--scrolled');
      navbar.classList.add('navbar--transparent');
    }
  }

  navbar.classList.add('navbar--transparent');
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  /* ── MOBILE MENU ────────────────────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ── SCROLL ANIMATIONS ──────────────────────────────────── */
  const fadeEls = document.querySelectorAll('.fade-in');

  const fadeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  fadeEls.forEach((el) => fadeObserver.observe(el));

  /* ── PORTFOLIO STAGGER ANIMATION ────────────────────────── */
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  // Assign column-based stagger delays
  portfolioItems.forEach((item, i) => {
    const col = i % 3;
    item.style.transitionDelay = col * 0.08 + 's';
  });

  const portfolioObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Remove delay after entrance so hover isn't affected
          entry.target.addEventListener(
            'transitionend',
            () => { entry.target.style.transitionDelay = '0s'; },
            { once: true }
          );
          portfolioObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
  );

  portfolioItems.forEach((item) => portfolioObserver.observe(item));

  /* ── LIGHTBOX ───────────────────────────────────────────── */
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg    = document.getElementById('lightboxImg');
  const lightboxCap    = document.getElementById('lightboxCaption');
  const lightboxClose  = document.getElementById('lightboxClose');
  const lightboxPrev   = document.getElementById('lightboxPrev');
  const lightboxNext   = document.getElementById('lightboxNext');

  let currentIdx = 0;

  // Build data array from DOM
  const portfolioData = Array.from(portfolioItems).map((item) => ({
    src:     item.querySelector('img').src,
    caption: item.querySelector('.portfolio-overlay-text').textContent.trim(),
    alt:     item.querySelector('img').alt,
  }));

  function setImage(index) {
    lightboxImg.classList.add('is-fading');
    setTimeout(() => {
      lightboxImg.src = portfolioData[index].src;
      lightboxImg.alt = portfolioData[index].alt;
      lightboxCap.textContent = portfolioData[index].caption;
      lightboxImg.classList.remove('is-fading');
    }, 180);
  }

  function openLightbox(index) {
    currentIdx = index;
    lightboxImg.src = portfolioData[index].src;
    lightboxImg.alt = portfolioData[index].alt;
    lightboxCap.textContent = portfolioData[index].caption;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => { lightboxImg.src = ''; }, 300);
  }

  function showPrev() {
    currentIdx = (currentIdx - 1 + portfolioData.length) % portfolioData.length;
    setImage(currentIdx);
  }

  function showNext() {
    currentIdx = (currentIdx + 1) % portfolioData.length;
    setImage(currentIdx);
  }

  // Click to open
  portfolioItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', showPrev);
  lightboxNext.addEventListener('click', showNext);

  // Click outside image
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  // Touch swipe on lightbox
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? showNext() : showPrev();
  }, { passive: true });

  /* ── VIDEO LAZY LOADING ─────────────────────────────────── */
  const videoWraps = document.querySelectorAll('.proceso-video-wrap');

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const video = entry.target.querySelector('video');
        if (!video) return;

        const sources = video.querySelectorAll('source[data-src]');
        sources.forEach((source) => {
          source.src = source.dataset.src;
          delete source.dataset.src;
        });

        video.load();
        video.play().catch(() => {
          // Autoplay blocked (e.g. browser policy) — video stays paused
        });

        videoObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  videoWraps.forEach((wrap) => videoObserver.observe(wrap));

  /* ── SMOOTH SCROLL OFFSET FOR FIXED NAVBAR ──────────────── */
  // Handled via CSS scroll-margin-top on sections,
  // but also fix anchor clicks in older browsers just in case
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();
