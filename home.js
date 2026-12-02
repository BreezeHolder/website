(() => {
  const tabBar = document.querySelector('.cap-nav');
  const tabs = [...tabBar.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.hash));
  tabBar.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => { event.preventDefault(); selectTab(i); });
    tab.addEventListener('keydown', event => {
      const n = tabs.length;
      const next = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[event.key];
      if (next === undefined) return;
      event.preventDefault(); selectTab(next); tabs[next].focus();
    });
  });
  function selectTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i===index)); tab.tabIndex = i===index ? 0 : -1;
      panels[i].hidden = i!==index;
    });
  }
  const dataButton = document.getElementById('scientific-data');
  const dataDialog = document.getElementById(dataButton.dataset.open);
  const infraIndex = panels.findIndex(panel => panel.id === 'cap-infra');

  function selectFromHash() {
    if (location.hash === '#scientific-data') {
      selectTab(infraIndex);
      if (!dataDialog.open) {
        dataButton.focus({preventScroll: true});
        dataButton.scrollIntoView({block: 'center', behavior: 'instant'});
        dataDialog.showModal();
      }
      return;
    }
    if (dataDialog.open) dataDialog.close();
    const matched = tabs.findIndex(tab => tab.hash === window.location.hash);
    if (matched !== -1) selectTab(matched);
  }
  dataDialog.addEventListener('close', () => {
    if (location.hash === '#scientific-data') history.replaceState(history.state, '', '#cap-infra');
  });
  selectTab(0); selectFromHash();
  window.addEventListener('hashchange',selectFromHash);

  document.querySelectorAll('[data-open]').forEach(button => {
    const dialog = document.getElementById(button.dataset.open);
    if (!dialog) return;
    button.addEventListener('click', () => dialog.showModal());
  });
  document.querySelectorAll('.hp-dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box=dialog.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => dialog.querySelector('video')?.pause());
  });

  const track = document.getElementById('news-track');
  const buttons = [...document.querySelectorAll('[data-news-move]')];
  function updateNews() {
    buttons[0].disabled=track.scrollLeft<2;
    buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const distance = track.firstElementChild.getBoundingClientRect().width*Number(button.dataset.newsMove);
    track.scrollBy({left:distance,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  track.addEventListener('scroll',updateNews,{passive:true});
  new ResizeObserver(updateNews).observe(track);
  updateNews();
})();

