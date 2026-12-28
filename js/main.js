'use strict';

/* ---------- Мобильное меню ---------- */

function initMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const label = toggle.querySelector('.menu-toggle__label');
  const background = document.querySelectorAll('main, .site-footer');
  const desktop = window.matchMedia('(min-width: 75rem)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Закрыть' : 'Меню';
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    // Пока меню открыто, страница под ним недоступна для клавиатуры
    background.forEach((element) => { element.inert = open; });
  }

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  // Любая ссылка шапки ведёт к секции, поэтому меню нужно закрыть
  document.querySelector('.site-header').addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  desktop.addEventListener('change', () => setOpen(false));
}

/* ---------- Появление блоков при прокрутке ---------- */

function initReveal() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Блоки выше экрана тоже показываем: их могли пропустить переходом по ссылке
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      entry.target.classList.add('is-revealed');
      entry.target.classList.remove('is-waiting');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-reveal]').forEach((element) => {
    // То, что уже видно при загрузке, не прячем
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.classList.add('is-waiting');
    observer.observe(element);
  });
}

/* ---------- Форма заявки ---------- */

// Каждая проверка возвращает текст ошибки или пустую строку
const validators = {
  name(field) {
    return field.value.trim().length >= 2 ? '' : 'Укажите имя, минимум две буквы.';
  },

  contact(field) {
    const value = field.value.trim();
    if (!value) return 'Укажите телефон или имя в мессенджере.';

    const looksLikePhone = /^[\d\s()+.-]+$/.test(value);
    if (looksLikePhone) {
      const digits = value.replace(/\D/g, '').length;
      return digits >= 10 && digits <= 15 ? '' : 'Проверьте номер: в нём должно быть от 10 до 15 цифр.';
    }
    return value.length >= 4 ? '' : 'Имя в мессенджере слишком короткое.';
  },

  'object-type'(field) {
    return field.value ? '' : 'Выберите тип объекта.';
  },

  area(field) {
    const value = field.value.trim().replace(',', '.');
    if (!value) return 'Укажите площадь, можно примерно.';
    const isNumber = /^\d+(\.\d+)?$/.test(value);
    return isNumber && Number(value) >= 1 && Number(value) <= 10000
      ? ''
      : 'Введите число от 1 до 10 000, например 86.';
  },

  consent(field) {
    return field.checked ? '' : 'Отметьте согласие, чтобы продолжить.';
  },
};

function initForm() {
  const form = document.querySelector('#request');
  const status = form.querySelector('.form__status');
  const comment = form.elements.comment;
  const fields = Object.keys(validators).map((name) => form.elements[name]);

  function validate(field) {
    const message = validators[field.name](field);
    document.getElementById(`${field.id}-error`).textContent = message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    return !message;
  }

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  form.querySelector('[type="submit"]').disabled = false;

  form.addEventListener('input', (event) => {
    setStatus('');
    // Ошибку убираем сразу, как только поле исправлено
    if (event.target.hasAttribute('aria-invalid')) validate(event.target);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = fields.filter((field) => !validate(field));

    if (invalid.length > 0) {
      setStatus('Проверьте отмеченные поля.', true);
      invalid[0].focus();
      return;
    }

    // Место для будущей отправки: здесь нужен запрос к серверу
    setStatus('Форма заполнена верно. Это демонстрационная версия: отправка ещё не подключена, данные никуда не переданы.');
  });

  // Ссылка из карточки услуги подставляет её название в комментарий,
  // но не трогает текст, который написал посетитель
  let suggestion = '';
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (comment.value.trim() && comment.value !== suggestion) return;
      suggestion = `Интересует услуга: ${link.dataset.service}.`;
      comment.value = suggestion;
      setStatus('');
    });
  });
}

/* ---------- Запуск ---------- */

initMenu();
initReveal();
initForm();
document.querySelector('[data-year]').textContent = new Date().getFullYear();
