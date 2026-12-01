(() => {
  const board = document.getElementById('office-locations');
  if (!board) return;

  const choices = Array.from(board.querySelectorAll('.office-choice'));
  const select = board.querySelector('#office-select');
  const openMap = board.querySelector('.office-open');
  const chart = board.querySelector('#office-cartography');
  const picker = board.querySelector('.office-mobile-chooser');
  const image = chart.querySelector('.office-plate');
  const unavailable = chart.querySelector('.office-unavailable');
  function setUnavailable(value) {
    unavailable.hidden = !value;
    chart.classList.toggle('is-unavailable', value);
  }
  image.addEventListener('error', () => setUnavailable(true));
  image.addEventListener('load', () => setUnavailable(false));
  const nameOf = choice => choice.querySelector('.office-city').textContent;
  for (const choice of choices) select.add(new Option(nameOf(choice), choice.dataset.office));

  function showOffice(chosen) {
    if (!chosen) return;
    for (const choice of choices) {
      const selected = choice === chosen;
      if (selected) choice.setAttribute('aria-current', 'location');
      else choice.removeAttribute('aria-current');
      choice.parentElement.toggleAttribute('data-selected', selected);
    }
    select.value = chosen.dataset.office;
    openMap.href = chosen.href;
    openMap.setAttribute('aria-label', '在地图中打开' + nameOf(chosen));
    chart.dataset.office = chosen.dataset.office;
    updateChart(chosen);
  }

  function updateChart(chosen) {
    const src = chosen.dataset.map;
    if (image.getAttribute('src') !== src) {
      setUnavailable(false);
      image.src = src;
    } else if (image.complete && !image.naturalWidth) {
      setUnavailable(true);
    }
    image.alt = nameOf(chosen) + '办公地点位置图';
  }
  for (const choice of choices) {
    choice.setAttribute('role', 'button');
    choice.setAttribute('aria-controls', chart.id);
    choice.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        showOffice(choice);
      }
    });
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      showOffice(choice);
    });
  }
  select.addEventListener('change', () => showOffice(choices[select.selectedIndex]));
  showOffice(choices[0]);
  board.dataset.ready = '';
  picker.hidden = false;
})();
