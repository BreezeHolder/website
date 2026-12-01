(() => {
  const form = document.querySelector('.archive-controls');
  const list = document.querySelector('.archive-listing');
  const heading = list.querySelector('h2');
  const groups = [...list.querySelectorAll('.archive-group')];
  const bottom = list.querySelector('.archive-bottom');
  const feedback = bottom.querySelector('.archive-feedback');
  const pager = bottom.querySelector('.archive-pager');
  const reset = bottom.querySelector('.archive-reset');
  const [previous, next] = pager.querySelectorAll('button');
  const pageSize = 12;
  const { year, kind, q } = form.elements;
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const entries = groups.flatMap(group => [...group.querySelectorAll('.archive-row')].map(row => ({
    element: row, year: group.dataset.year, kind: row.dataset.kind,
    terms: normalize(row.textContent)
  })));
  let current = 1;

  function render() {
    const query = normalize(q.value.trim());
    const matching = entries.filter(entry => (!year.value || entry.year === year.value)
      && (!kind.value || entry.kind === kind.value) && entry.terms.includes(query));
    const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
    current = Math.min(Math.max(1, current), totalPages);
    const start = (current - 1) * pageSize;
    const visible = new Set(matching.slice(start, start + pageSize));
    for (const item of entries) item.element.hidden = !visible.has(item);
    for (const group of groups) group.hidden = !group.querySelector('.archive-row:not([hidden])');
    pager.hidden = totalPages === 1;
    previous.disabled = current === 1;
    next.disabled = current === totalPages;
    pager.querySelector('.archive-pages').textContent = `${current} / ${totalPages}`;
    feedback.textContent = matching.length ? `共 ${matching.length} 条 · 显示第 ${start + 1}–${start + visible.size} 条` : '没有找到匹配的内容';
    reset.hidden = !year.value && !kind.value && !q.value;
    const url = new URL(location.href);
    const state = { year: year.value, kind: kind.value, q: q.value.trim(), page: current > 1 ? String(current) : '' };
    for (const [key, value] of Object.entries(state)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(null, '', url);
  }

  function filter() { current = 1; render(); }
  const params = new URLSearchParams(location.search);
  for (const select of [year, kind]) {
    const requested = params.get(select.name);
    if ([...select.options].some(option => option.value === requested)) select.value = requested;
  }
  q.value = params.get('q') || '';
  const requestedPage = Number(params.get('page'));
  if (Number.isSafeInteger(requestedPage) && requestedPage > 0) current = requestedPage;
  form.addEventListener('submit', event => { event.preventDefault(); filter(); });
  for (const select of [year, kind]) select.addEventListener('change', filter);
  q.addEventListener('input', filter);
  reset.addEventListener('click', () => { form.reset(); filter(); q.focus(); });
  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      current += Number(button.dataset.step);
      render();
      heading.focus({ preventScroll: true });
      list.scrollIntoView({ block: 'start' });
    });
  }
  render();
  form.hidden = false;
  bottom.hidden = false;
})();
