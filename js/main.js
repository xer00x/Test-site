// Мобильное бургер-меню: открытие/закрытие, Esc, клик вне панели, клик по ссылке
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('main-nav');

  if (!header || !burger || !nav) return;

  function setMenu(open) {
    header.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  burger.addEventListener('click', function () {
    setMenu(!header.classList.contains('nav-open'));
  });

  // Закрытие по Esc с возвратом фокуса на кнопку
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) {
      setMenu(false);
      burger.focus();
    }
  });

  // Клик вне шапки закрывает меню
  document.addEventListener('click', function (e) {
    if (header.classList.contains('nav-open') && !header.contains(e.target)) {
      setMenu(false);
    }
  });

  // Клик по пункту меню закрывает панель (полезно при переходе по якорям)
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  // Сброс состояния при выходе из мобильной ширины
  window.addEventListener('resize', function () {
    if (window.innerWidth > 720) setMenu(false);
  });
})();

// Scrollspy: подсветка активного раздела в навигации
(function () {
  'use strict';

  var nav = document.getElementById('main-nav');
  if (!nav || !('IntersectionObserver' in window)) return;

  var items = [];
  Array.prototype.forEach.call(nav.querySelectorAll('a[href^="#"]'), function (link) {
    var id = link.getAttribute('href').slice(1);
    var section = id ? document.getElementById(id) : null;
    if (section) items.push({ link: link, section: section });
  });
  if (!items.length) return;

  function activate(current) {
    items.forEach(function (item) {
      var isActive = item.section === current;
      item.link.classList.toggle('is-active', isActive);
      if (isActive) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }

  // Активным считается раздел, пересекающий центральную полосу экрана
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      items.forEach(function (item) {
        if (item.section === entry.target) activate(item.section);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  items.forEach(function (item) { spy.observe(item.section); });
})();

// Плавное появление блоков при скролле
(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var groups = [
    ['.about-visual', '.about-copy'],
    ['.menu-grid .dish-card'],
    ['.offer-grid .offer-card'],
    ['.benefit-grid .benefit-card'],
    ['.contact-info', '.booking-form']
  ];

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;

      var el = entry.target;
      var delay = parseFloat(el.style.transitionDelay) || 0;
      var timer;

      function cleanup() {
        clearTimeout(timer);
        el.removeEventListener('transitionend', onEnd);
        el.classList.remove('reveal', 'is-visible');
        el.style.transitionDelay = '';
      }

      function onEnd(event) {
        if (event.target === el && event.propertyName === 'opacity') cleanup();
      }

      el.classList.add('is-visible');
      el.addEventListener('transitionend', onEnd);
      // Страховка на случай, если transitionend не сработал
      timer = setTimeout(cleanup, delay * 1000 + 800);
      observer.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  groups.forEach(function (selectors) {
    selectors.forEach(function (selector) {
      Array.prototype.forEach.call(document.querySelectorAll(selector), function (el, index) {
        el.classList.add('reveal');
        el.style.transitionDelay = Math.min(index, 6) * 70 + 'ms';
        observer.observe(el);
      });
    });
  });
})();

// Кнопка «Наверх»
(function () {
  'use strict';

  var toTop = document.querySelector('.to-top');
  if (!toTop) return;

  function toggle() {
    toTop.classList.toggle('is-visible', window.scrollY > 600);
  }

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  toTop.addEventListener('click', function () {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });

    // Возвращаем фокус в начало страницы для клавиатурных пользователей
    var brand = document.querySelector('.site-header .brand');
    if (brand) brand.focus({ preventScroll: true });
  });
})();
