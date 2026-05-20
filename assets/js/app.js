const root = document.documentElement;
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
const themeToggle = document.getElementById('themeToggle');

// Сохраняем выбранную тему, чтобы при следующем открытии сайт выглядел привычно.
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  root.setAttribute('data-theme', savedTheme);
}

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// Мобильное меню открывается по бургеру и закрывается после выбора пункта.
burger.addEventListener('click', () => nav.classList.toggle('active'));
document.querySelectorAll('.nav a').forEach((link) => {
  link.addEventListener('click', () => nav.classList.remove('active'));
});

// Плавно показываем блоки, когда пользователь доскроллил до них.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

let countersStarted = false;

// Запускает анимацию чисел в блоке статистики только один раз.
function startCounters() {
  if (countersStarted) return;
  countersStarted = true;

  document.querySelectorAll('[data-counter]').forEach((item) => {
    const target = Number(item.dataset.counter);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));

    const timer = setInterval(() => {
      current += step;

      if (current >= target) {
        item.textContent = target + '+';
        clearInterval(timer);
        return;
      }

      item.textContent = current + '+';
    }, 25);
  });
}

const stats = document.querySelector('.stats');
if (stats && 'IntersectionObserver' in window) {
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      startCounters();
      statsObserver.disconnect();
    }
  }, { threshold: 0.3 });

  statsObserver.observe(stats);
} else {
  startCounters();
}

const phone = document.getElementById('phone');
const form = document.getElementById('form');
const nameInput = document.getElementById('name');
const messageInput = document.getElementById('message');
const statusText = document.getElementById('status');
const nameError = document.getElementById('nameError');
const phoneError = document.getElementById('phoneError');

// В поле телефона разрешаем вводить только цифры и служебные клавиши навигации.
phone.addEventListener('keydown', (event) => {
  const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
  if (allowed.includes(event.key)) return;
  if (!/\d/.test(event.key)) event.preventDefault();
});

// Приводим телефон к российскому формату: +7 (___) ___-__-__.
phone.addEventListener('input', (event) => {
  let digits = event.target.value.replace(/\D/g, '');

  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (!digits.startsWith('7')) digits = '7' + digits;

  digits = digits.slice(0, 11);

  let result = '+7';
  if (digits.length > 1) result += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) result += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) result += '-' + digits.slice(7, 9);
  if (digits.length >= 9) result += '-' + digits.slice(9, 11);

  event.target.value = result;
});

// Проверяет имя: минимум 2 символа, буквы, пробелы и дефис.
function validateName(value) {
  const clean = value.trim().replace(/\s+/g, ' ');
  const pattern = /^[А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\s-]{1,58}[А-Яа-яЁёA-Za-z]$/;

  if (!clean) return 'Введите имя';
  if (clean.length < 2) return 'Имя должно быть не короче 2 символов';
  if (!pattern.test(clean)) return 'Имя может содержать только буквы, пробелы и дефис';

  return '';
}

// Проверяет, что пользователь указал полный российский номер.
function validatePhone(value) {
  const digits = value.replace(/\D/g, '');

  if (!digits) return 'Введите телефон';
  if (digits.length !== 11) return 'Введите полный российский номер';
  if (!digits.startsWith('7')) return 'Допускаются только российские номера';

  return '';
}

// Собираем заявку и открываем Telegram с подготовленным текстом обращения.
// Как в портфолио-примере, здесь нет backend: пользователь сам подтверждает отправку.
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = nameInput.value.trim().replace(/\s+/g, ' ');
  const phoneValue = phone.value.trim();
  const message = messageInput.value.trim();
  const currentNameError = validateName(name);
  const currentPhoneError = validatePhone(phoneValue);

  nameError.textContent = currentNameError;
  phoneError.textContent = currentPhoneError;

  if (currentNameError || currentPhoneError) {
    statusText.textContent = 'Проверьте правильность заполнения полей';
    return;
  }

  const text = [
    'Новая заявка с сайта юриста',
    '',
    `Имя: ${name}`,
    `Телефон: ${phoneValue}`,
    `Сообщение: ${message || '—'}`,
  ].join('\n');

  const url = `https://t.me/shra1d?text=${encodeURIComponent(text)}`;
  statusText.textContent = 'Заявка подготовлена. Подтвердите отправку в Telegram.';
  window.open(url, '_blank', 'noopener,noreferrer');
});

const cookie = document.getElementById('cookie');
const cookieAccept = document.getElementById('cookieAccept');

// Cookie-плашка нужна только для технического согласия и не появляется повторно.
if (!localStorage.getItem('cookieAccepted')) {
  cookie.classList.add('active');
}

cookieAccept.addEventListener('click', () => {
  localStorage.setItem('cookieAccepted', '1');
  cookie.classList.remove('active');
});

// Открытие и закрытие модальных окон с юридическими текстами.
document.querySelectorAll('[data-modal-open]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector(`[data-modal="${button.dataset.modalOpen}"]`).classList.add('active');
  });
});

document.querySelectorAll('[data-modal-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('.modal').classList.remove('active'));
});

document.querySelectorAll('.modal').forEach((modal) => {
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.classList.remove('active');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll('.modal.active').forEach((modal) => modal.classList.remove('active'));
});
