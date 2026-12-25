(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.querySelector('.progress-fill');
  const currentLabels = document.querySelectorAll('.counter-current, .control-current');
  const dots = [...document.querySelectorAll('.pagination-dot')];
  const duration = 6200;
  let progressTween = null;
  let autoplayTimer = null;
  let interacting = false;

  if (window.lucide) lucide.createIcons();

  const imageSwiper = new Swiper('.image-swiper', {
    slidesPerView: 1,
    effect: 'fade',
    fadeEffect: { crossFade: true },
    speed: reduceMotion ? 0 : 1050,
    allowTouchMove: true,
    grabCursor: true,
    loop: true,
    keyboard: { enabled: true, onlyInViewport: true },
    on: {
      init() { animateProgress(); },
      slideChangeTransitionStart() { syncUI(this.realIndex); },
      slideChangeTransitionEnd() { animateActiveImage(); }
    }
  });

  const copySwiper = new Swiper('.copy-swiper', {
    slidesPerView: 1,
    effect: 'fade',
    fadeEffect: { crossFade: true },
    speed: reduceMotion ? 0 : 760,
    allowTouchMove: false,
    loop: true
  });

  function animateProgress() {
    if (progressTween) progressTween.kill();
    if (autoplayTimer) clearTimeout(autoplayTimer);
    if (progress) {
      gsap.set(progress, { scaleX: 0 });
      if (!reduceMotion) progressTween = gsap.to(progress, { scaleX: 1, duration: duration / 1000, ease: 'none' });
      else gsap.set(progress, { scaleX: 1 });
    }
    if (!interacting) autoplayTimer = setTimeout(() => imageSwiper.slideNext(), duration);
  }

  function syncUI(index) {
    const n = String(index + 1).padStart(2, '0');
    currentLabels.forEach(el => el.textContent = n);
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    copySwiper.slideToLoop(index);
    animateProgress();
  }

  function animateActiveImage() {
    if (reduceMotion || !window.gsap) return;
    const active = document.querySelector('.food-slide.swiper-slide-active img');
    if (!active) return;
    gsap.fromTo(active, { y: 12 }, { y: 0, duration: .9, ease: 'power3.out', overwrite: true });
    const copy = document.querySelector('.copy-slide.swiper-slide-active');
    if (copy) {
      gsap.fromTo(copy.querySelectorAll('.slide-index,h1,.hero-description,.hero-buttons'), 
        { y: 22, opacity: 0 }, 
        { y: 0, opacity: 1, duration: .72, stagger: .09, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }

  function manualNavigate(action) {
    interacting = true;
    if (autoplayTimer) clearTimeout(autoplayTimer);
    if (progressTween) progressTween.pause();
    action();
    setTimeout(() => { interacting = false; animateProgress(); }, 900);
  }
  document.querySelector('.next')?.addEventListener('click', () => manualNavigate(() => imageSwiper.slideNext()));
  document.querySelector('.prev')?.addEventListener('click', () => manualNavigate(() => imageSwiper.slidePrev()));
  dots.forEach(dot => dot.addEventListener('click', () => manualNavigate(() => imageSwiper.slideToLoop(Number(dot.dataset.slide)))));

  const stage = document.querySelector('.visual-stage');
  ['pointerdown', 'touchstart', 'keydown'].forEach(evt => stage?.addEventListener(evt, () => {
    interacting = true;
    if (autoplayTimer) clearTimeout(autoplayTimer);
    if (progressTween) progressTween.pause();
  }, { passive: true }));
  stage?.addEventListener('pointerup', () => {
    if (progressTween) progressTween.resume();
    interacting = false;
    animateProgress();
  }, { passive: true });

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.innerHTML = open ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
    if (window.lucide) lucide.createIcons();
  });
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (menuToggle) { menuToggle.innerHTML = '<i data-lucide="menu"></i>'; lucide.createIcons(); }
  }));

  // Keep the text and photography perfectly synchronized in either direction.
  imageSwiper.on('slideChange', function () {
    const idx = this.realIndex;
    if (copySwiper.realIndex !== idx) copySwiper.slideToLoop(idx);
  });
  animateActiveImage();
})();
