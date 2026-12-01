(() => {
  const exhibit = document.querySelector('.exhibit-hero');
  if (!exhibit) return;
  const legend = exhibit.querySelector('.exhibit-legend');
  const picker = [...legend.querySelectorAll('[data-object]')];
  const tools = legend.querySelector('.exhibit-protein-tools');
  const particle = exhibit.querySelector('#param-stage');
  const poster = particle.querySelector('#param-poster');
  const turn = new Image();
  turn.alt = '';
  turn.draggable = false;
  const protein = exhibit.querySelector('#specimen-stage');
  const proteinPoster = new Image(1600, 1200);
  proteinPoster.alt = '人泛素三维结构，PDB 1UBQ，A 链';
  proteinPoster.draggable = false;
  const frameCount = 32;
  let index = 0;
  let drag = null;
  let proteinScript = null;
  let ready = false;
  legend.hidden = false;

  function showFrame(next) {
    const normalized = (next % frameCount + frameCount) % frameCount;
    if (normalized === index) return;
    index = normalized;
    if (index === 0) {
      turn.hidden = true;
      poster.hidden = false;
      return;
    }
    const img = new Image();
    img.src = 'assets/turn/' + String(index).padStart(2, '0') + '.webp';
    img.decode().then(() => {
      if (index !== normalized) return;
      turn.src = img.src;
      if (!turn.isConnected) particle.append(turn);
      turn.hidden = false;
      poster.hidden = true;
    }).catch(() => {
      if (index !== normalized) return;
      index = 0;
      turn.hidden = true;
      poster.hidden = false;
    });
  }
  particle.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    drag = {id:event.pointerId, origin:event.clientX, index};
    particle.setPointerCapture(event.pointerId);
  });
  particle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const step = Math.max(8, particle.clientWidth / frameCount);
    showFrame(drag.index + Math.round((event.clientX - drag.origin) / step));
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type => {
    particle.addEventListener(type, () => { drag = null; });
  });
  particle.addEventListener('keydown', event => {
    const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showFrame(next);
  });
  function loadProtein() {
    if (proteinScript) return;
    proteinPoster.src = 'assets/specimen-poster.webp';
    if (!proteinPoster.isConnected) protein.prepend(proteinPoster);
    proteinScript = document.createElement('script');
    proteinScript.src = 'assets/specimen.js';
    proteinScript.onload = () => {
      ready = true;
      tools.hidden = protein.hidden;
    };
    proteinScript.onerror = () => { proteinScript = null; };
    document.head.append(proteinScript);
  }
  picker.forEach(button => button.addEventListener('click', () => {
    const selectProtein = button.dataset.object === 'protein';
    picker.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    particle.hidden = selectProtein;
    protein.hidden = !selectProtein;
    tools.hidden = !(selectProtein && ready);
    if (selectProtein) loadProtein();
  }));
})();
