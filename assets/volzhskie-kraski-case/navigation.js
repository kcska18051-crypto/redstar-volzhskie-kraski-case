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
  const status = carousel.querySelector('[data-carousel-status]');
  let index = 0;

  function move(step) {
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    index = (index + step + slides.length) % slides.length;
    const slide = slides[index];
    slide.classList.add('is-active');
    slide.removeAttribute('aria-hidden');
    status.textContent = 'Кадр ' + (index + 1) + ' из ' + slides.length + '. ' + slide.querySelector('figcaption').textContent;
  }

  carousel.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-next]').addEventListener('click', () => move(1));
  controls.hidden = false;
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
