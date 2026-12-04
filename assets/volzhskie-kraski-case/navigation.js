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
