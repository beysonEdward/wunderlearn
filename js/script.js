(function () {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('navDrawer');
  const navLinks = drawer ? drawer.querySelectorAll('a.nav-link, .btn') : [];

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (burger) burger.addEventListener('click', () => {
    const isOpen = drawer && drawer.classList.contains('is-open');
    setDrawer(!isOpen);
  });

  document.addEventListener('click', (e) => {
    if (!drawer || !burger) return;
    const isOpen = drawer.classList.contains('is-open');
    if (!isOpen) return;
    const clickedInside = drawer.contains(e.target) || burger.contains(e.target);
    if (!clickedInside) setDrawer(false);
  });

  if (drawer) {
    navLinks.forEach((a) => a.addEventListener('click', () => setDrawer(false)));
  }

  // Smooth scrolling for in-page anchors
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Navbar style on scroll
  const navbar = document.querySelector('.navbar');
  const updateNavbar = () => {
    if (!navbar) return;
    const scrolled = window.scrollY > 24;
    navbar.classList.toggle('is-scrolled', scrolled);
  };
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach((el) => io.observe(el));

  // Typing animation
  const typingEl = document.querySelector('.typing');
  const phrases = [
    'A structured path from A1 to C1.',
    'Flexible learning that fits your life.',
    'Exam-ready German with confidence.',
    'Build fluency with real practice.'
  ];

  if (typingEl) {
    let phraseIndex = 0;
    let charIndex = 0;
    let typing = true;
    let speed = 42;
    const typeOnce = () => {
      const phrase = phrases[phraseIndex];
      if (typing) {
        charIndex++;
        typingEl.textContent = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          typing = false;
          speed = 30;
          setTimeout(typeOnce, 900);
          return;
        }
      } else {
        charIndex--;
        typingEl.textContent = phrase.slice(0, Math.max(0, charIndex));
        if (charIndex <= 0) {
          typing = true;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          speed = 42;
        }
      }
      setTimeout(typeOnce, speed);
    };
    typeOnce();
  }

  // Counters
  const counters = document.querySelectorAll('.count');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.dataset.animated === 'true') return;
      el.dataset.animated = 'true';

      const target = Number(el.getAttribute('data-target') || '0');
      const duration = 1200;
      const start = 0;
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = Math.round(start + (target - start) * eased);
        el.textContent = String(value);
        if (t < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  }, { threshold: 0.25 });

  counters.forEach((c) => counterIO.observe(c));

  // Testimonial slider
  const slider = document.getElementById('testimonialSlider');
  const slidesWrap = slider ? slider.querySelector('.slides') : null;
  const slides = slidesWrap ? Array.from(slidesWrap.querySelectorAll('.testimonial')) : [];
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('dots');

  let idx = 0;
  let timer = null;

  function setActive(newIdx) {
    if (!slides.length) return;
    idx = (newIdx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    const dotBtns = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.dot-btn')) : [];
    dotBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
  }

  function buildDots() {
    if (!dotsWrap || !slides.length) return;
    dotsWrap.innerHTML = '';
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.className = 'dot-btn' + (i === idx ? ' active' : '');
      b.type = 'button';
      b.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      b.addEventListener('click', () => {
        setActive(i);
        resetAuto();
      });
      dotsWrap.appendChild(b);
    });
  }

  function next() { setActive(idx + 1); }
  function prev() { setActive(idx - 1); }

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetAuto(); });

  function resetAuto() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => next(), 5200);
  }

  if (slides.length) {
    setActive(0);
    buildDots();
    resetAuto();
  }

  // Demo forms (prevent page reload)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const old = btn ? btn.textContent : '';
      if (btn) btn.textContent = 'Sending...';
      setTimeout(() => {
        if (btn) btn.textContent = 'Message sent ✓';
        setTimeout(() => {
          if (btn) btn.textContent = old;
        }, 1600);
        contactForm.reset();
      }, 900);
    });
  }

  // Newsletter demo
  document.querySelectorAll('.newsletter-form').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      f.querySelector('button') && (f.querySelector('button').textContent = 'Subscribed ✓');
      setTimeout(() => {
        const b = f.querySelector('button');
        if (b) b.textContent = 'Subscribe';
      }, 1400);
      f.reset();
    });
  });

  // Prevent admission form navigation reload if admission.js is not loaded
})();



