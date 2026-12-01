(() => {
  const dialog = document.querySelector('#science-plate');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('img');
  const frame = dialog.querySelector('.plate-viewport');
  const title = dialog.querySelector('h2');
  const origin = dialog.querySelector('[data-plate-source]');
  const scale = dialog.querySelector('[data-scale]');
  let opener;

  function fullSize(on) {
    frame.classList.toggle('is-full', on);
    scale.setAttribute('aria-pressed', String(on));
    frame.scrollTo(0, 0);
  }

  document.querySelectorAll('[data-plate-link]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      title.textContent = link.dataset.title;
      image.src = link.href;
      image.alt = link.dataset.alt;
      const source = link.dataset.origin;
      origin.hidden = !source;
      if (source) origin.href = source;
      else origin.removeAttribute('href');
      fullSize(false);
      dialog.showModal();
    });
  });

  scale.addEventListener('click', () => fullSize(scale.getAttribute('aria-pressed') !== 'true'));
  dialog.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll: true}));
})();

(() => {
  const gallery = document.querySelector('.lw-fields');
  if (!gallery) return;
  const figure = gallery.querySelector('.lw-field-plate');
  const cover = figure.querySelector('[data-plate-link]');
  const image = cover.querySelector('img');
  const caption = figure.querySelector('[data-field-caption]');
  const source = figure.querySelector('[data-field-source]');
  const choices = [...gallery.querySelectorAll('details[data-photo]')];
  const compact = window.matchMedia('(max-width:700px)');
  let current = choices.find(choice => choice.open) || choices[0];

  function position() {
    if (compact.matches) current.append(figure);
    else gallery.prepend(figure);
  }
  function show(choice) {
    current = choice;
    const {photo, alt, title, origin} = choice.dataset;
    cover.href = photo;
    cover.dataset.title = title;
    cover.dataset.alt = alt;
    cover.dataset.origin = origin || '';
    cover.setAttribute('aria-label', '查看大图，' + title);
    image.alt = alt;
    if (image.getAttribute('src') !== photo) image.src = photo;
    caption.textContent = title;
    source.hidden = !origin;
    if (origin) source.href = origin;
    else source.removeAttribute('href');
    position();
  }
  choices.forEach(choice => choice.addEventListener('toggle', () => {
    if (choice.open) show(choice);
  }));
  compact.addEventListener('change', position);
  show(current);
})();
