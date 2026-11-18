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
