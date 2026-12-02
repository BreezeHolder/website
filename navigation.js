(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const nav = header.querySelector('.site-nav');
  const menuButton = header.querySelector('.site-menu-toggle');
  const triggers = [...nav.querySelectorAll('.nav-trigger')];
  const panels = new Map(triggers.map(button => [
    button, document.getElementById(button.getAttribute('aria-controls'))
  ]));
  const destinations = [...nav.querySelectorAll('a[href]')];
  const currentPage = nav.querySelector('[aria-current="page"]');
  const desktop = matchMedia('(min-width: 961px)');
  let expanded = null;
  let preview = false;
  let hoverTimer;

  function cancelHover() {
    clearTimeout(hoverTimer);
  }

  function showPanel(next = null, hover = false) {
    cancelHover();
    if (expanded) {
      expanded.setAttribute('aria-expanded', 'false');
      panels.get(expanded).hidden = true;
    }
    expanded = next;
    preview = hover;
    if (expanded) {
      expanded.setAttribute('aria-expanded', 'true');
      panels.get(expanded).hidden = false;
    }
  }

  function closeNavigation() {
    showPanel();
    menuButton.setAttribute('aria-expanded', 'false');
  }

  function markLocation() {
    const currentSection = location.hash && destinations.find(link =>
      link !== currentPage && link.origin === location.origin &&
      link.pathname === location.pathname && link.hash === location.hash
    );
    for (const link of destinations) {
      if (link === currentSection) link.setAttribute('aria-current', 'location');
      else if (link === currentPage && !currentSection) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  menuButton.hidden = false;
  menuButton.addEventListener('click', () => {
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    showPanel();
    menuButton.setAttribute('aria-expanded', String(!wasOpen));
  });

  triggers.forEach(button => {
    button.addEventListener('click', () => {
      showPanel(expanded === button && !preview ? null : button);
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      showPanel(button);
      const first = panels.get(button).querySelector('a[href], button:not([disabled])');
      if (first) first.focus();
    });
    button.addEventListener('pointerenter', event => {
      if (!desktop.matches || event.pointerType !== 'mouse' || expanded === button) return;
      if (expanded && panels.get(expanded).contains(document.activeElement)) return;
      cancelHover();
      hoverTimer = setTimeout(() => showPanel(button, true), 130);
    });
    button.addEventListener('pointerleave', cancelHover);
  });

  header.addEventListener('pointerleave', () => {
    cancelHover();
    if (preview) showPanel();
  });
  nav.addEventListener('pointerover', event => {
    if (preview && event.target.closest('.nav-direct')) showPanel();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    // Keep a visible focus point when the destination opens in another tab.
    if (link.target === '_blank' && expanded) {
      (desktop.matches ? expanded : menuButton).focus({preventScroll: true});
    }
    closeNavigation();
  });
  header.addEventListener('focusout', event => {
    if (!event.relatedTarget) return;
    if (!header.contains(event.relatedTarget)) closeNavigation();
    else if (expanded && !expanded.closest('.nav-item').contains(event.relatedTarget)) showPanel();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeNavigation();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (expanded) {
      const button = expanded;
      showPanel();
      button.focus();
    } else if (menuButton.getAttribute('aria-expanded') === 'true') {
      closeNavigation();
      menuButton.focus();
    } else return;
    event.preventDefault();
  });

  desktop.addEventListener('change', closeNavigation);
  window.addEventListener('pageshow', event => {
    if (event.persisted) closeNavigation();
  });
  window.addEventListener('hashchange', () => {
    closeNavigation();
    markLocation();
  });
  markLocation();
})();
