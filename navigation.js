(() => {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.site-nav');
  const toggle = header.querySelector('.site-menu-toggle');
  const desktop = matchMedia('(min-width: 961px)');
  const links = [...menu.querySelectorAll('a')];
  const currentPage = menu.querySelector('[aria-current="page"]');

  function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
  }

  function markCurrentLocation() {
    let selected;
    if (location.hash) {
      selected = links.find(link => link.pathname === location.pathname && link.hash === location.hash);
    }
    links.forEach(link => link.removeAttribute('aria-current'));
    if (selected && selected !== currentPage) selected.setAttribute('aria-current', 'location');
    else if (currentPage) currentPage.setAttribute('aria-current', 'page');
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!isOpen())));
  menu.addEventListener('click', closeMenu);
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      closeMenu();
      toggle.focus();
    }
  });
  desktop.addEventListener('change', closeMenu);
  window.addEventListener('pageshow', () => {
    closeMenu();
    markCurrentLocation();
  });
  window.addEventListener('hashchange', markCurrentLocation);
  markCurrentLocation();
})();
