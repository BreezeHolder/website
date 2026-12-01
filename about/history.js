(() => {
  const section = document.querySelector('.dh-history');
  if (!section) return;

  const stage = section.querySelector('.dh-terrain');
  const rail = section.querySelector('.dh-years');
  if (!stage || !rail) return;

  const tabs = Array.from(rail.querySelectorAll('.dh-pin'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || panels.some(panel => !panel)) return;

  const motion = section.querySelector('.dh-motion');
  const motionLabel = motion?.querySelector('span');
  const archive = section.querySelector('.dh-archive');
  const records = Array.from(section.querySelectorAll('.dh-record'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 13000;
  let current = 0;
  let inView = false;
  let wantsPlayback = !reducedMotion.matches;
  let timer;

  function canPlay() {
    return Boolean(motion && tabs.length > 1 && wantsPlayback && inView && !document.hidden && !archive?.open);
  }

  function syncPlayback() {
    window.clearTimeout(timer);
    const running = canPlay();
    stage.dataset.running = String(running);
    if (motionLabel) {
      motionLabel.textContent = wantsPlayback ? '暂停播放' : '播放历程';
      motion.disabled = Boolean(archive?.open);
      motion.title = motion.disabled ? '收起阶段档案后可播放' : motionLabel.textContent;
      motion.dataset.playing = String(wantsPlayback);
    }
    if (running) {
      timer = window.setTimeout(() => {
        if (canPlay()) show((current + 1) % tabs.length);
        syncPlayback();
      }, interval);
    }
  }

  function pause() {
    wantsPlayback = false;
    syncPlayback();
  }

  function show(index) {
    current = index;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }

  function openCurrentRecord() {
    const year = panels[current].id.replace('dh-era-', '');
    const target = records.find(record => record.dataset.year === year);
    if (target) records.forEach(record => { record.open = record === target; });
  }

  function selectManually(index, updateHash = true) {
    pause();
    show(index);
    if (archive?.open) openCurrentRecord();
    if (updateHash && location.hash !== tabs[index].hash) {
      history.replaceState(history.state, '', tabs[index].hash);
    }
  }

  function hashIndex() {
    return tabs.findIndex(tab => tab.hash === location.hash || '#' + tab.id === location.hash);
  }

  section.setAttribute('data-tabs', '');
  rail.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectManually(index);
    });
    tab.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const destinations = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        ' ': index
      };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      const next = destinations[event.key];
      selectManually(next);
      tabs[next].focus({ preventScroll: true });
    });
  });

  section.addEventListener('focusin', event => {
    if (event.target.closest('.dh-years, .dh-period, .dh-archive')) pause();
  });
  archive?.addEventListener('toggle', () => {
    if (archive.open) {
      pause();
      openCurrentRecord();
    } else {
      syncPlayback();
    }
  });
  records.forEach(record => {
    record.addEventListener('toggle', () => {
      if (!archive?.open || !record.open) return;
      const index = panels.findIndex(panel => panel.id === 'dh-era-' + record.dataset.year);
      if (index >= 0 && index !== current) selectManually(index);
    });
  });

  const initial = hashIndex();
  if (initial >= 0 || archive?.open) wantsPlayback = false;
  show(initial >= 0 ? initial : 0);
  if (archive?.open) openCurrentRecord();
  window.addEventListener('hashchange', () => {
    const index = hashIndex();
    if (index >= 0) selectManually(index, false);
  });

  if (motion && motionLabel) {
    motion.hidden = false;
    motion.addEventListener('click', () => {
      wantsPlayback = !wantsPlayback;
      syncPlayback();
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      syncPlayback();
    }, { threshold: [0, 0.15] });
    observer.observe(stage);
  } else {
    function checkViewport() {
      const bounds = stage.getBoundingClientRect();
      const visible = Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0);
      const next = bounds.height > 0 && visible >= bounds.height * 0.15;
      if (inView !== next) {
        inView = next;
        syncPlayback();
      }
    }
    window.addEventListener('scroll', checkViewport, { passive: true });
    window.addEventListener('resize', checkViewport);
    checkViewport();
  }
  reducedMotion.addEventListener('change', event => {
    if (event.matches) pause();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  syncPlayback();
})();
