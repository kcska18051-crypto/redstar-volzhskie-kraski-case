const toggle = document.querySelector('.burger');
const menu = document.querySelector('.mobile-menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
}

if (toggle && menu) {
  menu.id = 'redstar-mobile-menu';
  toggle.setAttribute('aria-controls', menu.id);
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
}

const lightbox = document.querySelector('.vk-lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('img');
  for (const link of document.querySelectorAll('.vk-zoom')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      lightbox.showModal();
    });
  }
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      const bounds = lightbox.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
    }
  });
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const carousel = document.querySelector('[data-carousel]');

if (carousel) {
  const slides = [...carousel.querySelectorAll('[data-slide]')];
  const controls = carousel.querySelector('.vk-art__controls');
  const count = carousel.querySelector('[data-count]');
  const status = carousel.querySelector('[data-carousel-status]');
  const rotation = carousel.querySelector('[data-rotation]');
  let index = 0;
  let rotating = !motionPreference.matches;
  let visible = !('IntersectionObserver' in window);
  let hovered = false;
  let focused = false;
  let timer;

  function updateControl() {
    rotation.textContent = rotating ? 'Пауза' : 'Автопрокрутка';
    rotation.setAttribute('aria-label', rotating ? 'Приостановить автопрокрутку' : 'Включить автопрокрутку');
  }

  function schedule() {
    window.clearTimeout(timer);
    if (rotating && visible && !hovered && !focused && !document.hidden) {
      timer = window.setTimeout(() => show(index + 1), 6500);
    }
  }

  function show(next, announce = false) {
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    index = (next + slides.length) % slides.length;
    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
    count.textContent = (index + 1) + ' / ' + slides.length;
    if (announce) status.textContent = 'Кадр ' + (index + 1) + ' из ' + slides.length + '. ' + slides[index].querySelector('figcaption').textContent;
    schedule();
  }

  function move(step) {
    rotating = false;
    updateControl();
    show(index + step, true);
  }

  carousel.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-next]').addEventListener('click', () => move(1));
  rotation.addEventListener('click', () => {
    rotating = !rotating;
    updateControl();
    schedule();
  });
  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hovered = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', () => {
    hovered = false;
    schedule();
  });
  carousel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener('focusout', (event) => {
    focused = carousel.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) {
      rotating = false;
      updateControl();
      schedule();
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .35 });
    observer.observe(carousel);
  }
  controls.hidden = false;
  updateControl();
  schedule();
}

if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motionPreference.matches) continue;
      entry.target.animate(
        [{ opacity: .72, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }],
        { duration: 530, easing: 'ease-out' }
      );
    }
  }, { threshold: .18 });
  document.querySelectorAll('[data-photo-reveal]').forEach((photo) => observer.observe(photo));
}
