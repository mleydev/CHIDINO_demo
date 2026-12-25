/* سکشن‌های لایه‌ای + هدر چسبان. بدون کتابخانه. */
(() => {
  const shell = document.querySelector('.page-shell');
  const layers = [...shell.querySelectorAll(':scope > section, :scope > footer')];
  const hero = layers[0];
  const header = hero.querySelector('.site-header');
  const menu = hero.querySelector('.mobile-menu');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.createElement('div');
  bar.className = 'stuck-bar';
  const home = document.createComment('header');
  header.before(home);

  let tops = [], heights = [], frame = 0;

  // موقعیت طبیعی هر لایه (موقعیت sticky در آن اثری ندارد)
  function measure() {
    let y = shell.getBoundingClientRect().top + scrollY;
    heights = layers.map(el => el.offsetHeight);
    tops = heights.map(h => { const t = y; y += h; return t; });
    layers.forEach((el, i) => {
      // سکشن بلند اول کامل دیده می‌شود، بعد می‌ایستد تا بعدی رویش بیاید
      el.style.top = `${Math.min(i ? 72 : 0, innerHeight - heights[i])}px`;
      el.style.zIndex = i + 1;
    });
    request();
  }

  function setStuck(on) {
    if (on === bar.isConnected) return;
    if (on) {
      hero.style.paddingTop = `${header.offsetHeight}px`;
      document.body.append(bar);
      bar.append(header);
      if (menu) bar.append(menu);
    } else {
      home.after(header);
      if (menu) header.after(menu);
      hero.style.paddingTop = '';
      bar.remove();
    }
  }

  function paint() {
    frame = 0;
    setStuck(scrollY > heights[0] * 0.6);
    layers.slice(0, -1).forEach((el, i) => {
      // چه مقدار از این لایه با لایه بعدی پوشیده شده
      const p = Math.min(1, Math.max(0, (innerHeight - (tops[i + 1] - scrollY)) / innerHeight));
      const on = p > 0 && p < 1 && !reduce.matches;
      el.style.transformOrigin = `50% ${heights[i] - innerHeight / 2}px`;
      el.style.transform = on ? `scale(${(1 - 0.05 * p).toFixed(4)})` : '';
      el.style.filter = on ? `brightness(${(1 - 0.18 * p).toFixed(3)})` : '';
    });
  }
  const request = () => { if (!frame) frame = requestAnimationFrame(paint); };

  // اسکرول نرم اختصاصی: اسکرول بومی در مسیرهای طولانی نیمه‌کاره می‌ماند
  let glide = 0;
  const stopGlide = () => cancelAnimationFrame(glide);
  function glideTo(end) {
    stopGlide();
    const from = scrollY, start = performance.now();
    const step = now => {
      const t = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 800));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scrollTo({ top: from + (end - from) * e, behavior: 'instant' });
      if (t < 1) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, stopGlide, { passive: true }));

  // لینک‌های داخلی باید به موقعیت طبیعی سکشن بروند، نه موقعیت sticky
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    const id = link?.getAttribute('href').slice(1);
    const i = layers.findIndex(el => el.id && el.id === id);
    if (i < 0) return;
    e.preventDefault();
    // هندلر فوتر (section08.js) از scrollIntoView استفاده می‌کند که با sticky کار نمی‌کند
    if (link.closest('.chidino-footer')) e.stopPropagation();
    history.pushState(null, '', `#${id}`);
    glideTo(tops[i] - (i ? 72 : 0));
  }, true);

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', measure, { passive: true });
  const ro = new ResizeObserver(measure);
  layers.forEach(el => ro.observe(el));
  measure();
})();
