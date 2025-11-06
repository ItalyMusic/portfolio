(function () {
  const root = document.documentElement;
  const body = document.body;
  body.classList.remove('no-js');

  const safeStorage = (() => {
    try {
      const storage = window.localStorage;
      const testKey = '__portfolio_theme__';
      storage.setItem(testKey, '1');
      storage.removeItem(testKey);
      return storage;
    } catch (error) {
      return null;
    }
  })();

  const modeToggle = document.querySelector('.mode-toggle');
  const storedTheme = safeStorage?.getItem('theme');
  if (modeToggle && storedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
    modeToggle.textContent = '☀️';
    modeToggle.setAttribute('aria-pressed', 'true');
  }

  modeToggle?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    if (next === 'dark') {
      root.removeAttribute('data-theme');
      modeToggle.textContent = '🌙';
      modeToggle.setAttribute('aria-pressed', 'false');
      safeStorage?.removeItem('theme');
    } else {
      root.setAttribute('data-theme', 'light');
      modeToggle.textContent = '☀️';
      modeToggle.setAttribute('aria-pressed', 'true');
      safeStorage?.setItem('theme', 'light');
    }
  });

  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const activateLink = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${id}`;
      link.dataset.active = matches ? 'true' : 'false';
    });
  };

  if (sections.length) {
    activateLink(sections[0].id);
  }

  const supportsIntersectionObserver = 'IntersectionObserver' in window;

  if (supportsIntersectionObserver && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activateLink(entry.target.id);
            entry.target.classList.add('is-visible');
          }
        });
      },
      {
        rootMargin: '-30% 0px -45% 0px',
        threshold: 0.2,
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  const skillSlides = document.querySelectorAll('.skill-slide');
  skillSlides.forEach((slide, index) => {
    slide.style.transitionDelay = `${index * 60}ms`;
  });

  const skillList = document.querySelector('.skill-slides');
  const prevBtn = document.querySelector('.carousel-control.prev');
  const nextBtn = document.querySelector('.carousel-control.next');
  let currentIndex = 0;

  const updateCarousel = () => {
    if (!skillList) return;
    const slides = Array.from(skillList.children);
    if (!slides.length) return;
    const clampedIndex = Math.max(0, Math.min(currentIndex, slides.length - 1));
    currentIndex = clampedIndex;
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gapValue = parseFloat(getComputedStyle(skillList).gap) || 0;
    const offset = currentIndex * (slideWidth + gapValue);
    skillList.style.transform = `translateX(-${offset}px)`;
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === slides.length - 1;
  };

  prevBtn?.addEventListener('click', () => {
    currentIndex -= 1;
    updateCarousel();
  });

  nextBtn?.addEventListener('click', () => {
    currentIndex += 1;
    updateCarousel();
  });

  updateCarousel();

  window.addEventListener('resize', () => {
    window.requestAnimationFrame(updateCarousel);
  });

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const shouldReduceMotion = Boolean(prefersReducedMotion?.matches);
  const revealElements = document.querySelectorAll('section, [data-glass], .timeline-list > li, .tool-card');

  if (supportsIntersectionObserver && !shouldReduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
            observerInstance.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    revealElements.forEach((el) => {
      el.classList.add('reveal-hidden');
      revealObserver.observe(el);
    });
  } else {
    revealElements.forEach((el) => {
      el.classList.remove('reveal-hidden');
      el.classList.add('reveal');
    });
  }

  const form = document.querySelector('.contact-form');
  const validators = {
    name: (value) => (value.trim().length > 1 ? '' : 'يرجى إدخال اسم صالح.'),
    email: (value) =>
      /[^\s@]+@[^\s@]+\.[^\s@]+/.test(value.trim()) ? '' : 'يرجى إدخال بريد إلكتروني صحيح.',
    message: (value) => (value.trim().length > 5 ? '' : 'يرجى كتابة رسالة أو استفسار واضح.'),
  };

  const successMessage = form?.querySelector('.form-success');

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    let hasError = false;

    Object.entries(validators).forEach(([name, validate]) => {
      const field = form.elements[name];
      const message = validate(field.value);
      const errorElement = field.parentElement.querySelector('.error');
      if (message) {
        hasError = true;
        errorElement.textContent = message;
        field.setAttribute('aria-invalid', 'true');
      } else {
        errorElement.textContent = '';
        field.removeAttribute('aria-invalid');
      }
    });

    if (!hasError) {
      form.reset();
      if (successMessage) {
        successMessage.hidden = false;
      }
    } else if (successMessage) {
      successMessage.hidden = true;
    }
  });

  form?.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    const name = target.getAttribute('name');
    if (!name || !validators[name]) return;
    const message = validators[name](target.value);
    const errorElement = target.parentElement?.querySelector('.error');
    if (message) {
      errorElement.textContent = message;
      target.setAttribute('aria-invalid', 'true');
    } else {
      errorElement.textContent = '';
      target.removeAttribute('aria-invalid');
    }
    if (successMessage) {
      successMessage.hidden = true;
    }
  });

  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
})();
