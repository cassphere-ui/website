/** Mobile navigation remains available as normal document links without JavaScript. */
export function initializeNavigation() {
  const button = document.querySelector('.mobile-menu');
  const menu = document.querySelector('.menu-panel');
  if (!button || !menu) return;
  document.documentElement.classList.add('navigation-ready');

  function setOpen(open) {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    button.textContent = open ? '×' : '☰';
    menu.inert = !open;
  }
  button.setAttribute('aria-controls', 'mobileNavigation');
  menu.id = 'mobileNavigation';
  setOpen(false);
  button.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  menu.querySelectorAll('a, button').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      button.focus();
    }
  });
}
