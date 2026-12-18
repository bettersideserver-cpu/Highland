(() => {
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const screen = document.createElement('div');
  screen.className = 'arrival';
  screen.setAttribute('role', 'status');
  screen.setAttribute('aria-label', 'Loading Highland');
  screen.innerHTML = `<div class="arrival-mark">
    <img src="collage/Highland%20_logo%20(2).png" width="1488" height="222" alt="">
    <svg class="arrival-window" viewBox="0 0 1488 222" aria-hidden="true">
      <mask id="arrival-cutout" style="mask-type:alpha">
        <image href="collage/Highland%20_logo%20(2).png" width="1488" height="222"/>
      </mask>
      <g mask="url(#arrival-cutout)">
        <g class="arrival-scene" preserveAspectRatio="xMidYMid slice">
          <image href="collage/hero-sylvana.jpg" x="-100" width="580" height="222" preserveAspectRatio="xMidYMid slice"/>
          <image href="collage/hero-tricity-trade-tower.png" x="479" width="518" height="222" preserveAspectRatio="xMidYMid slice"/>
          <image href="collage/hero-mewsgate.jpg" x="996" width="592" height="222" preserveAspectRatio="xMidYMid slice"/>
        </g>
      </g>
    </svg>
    <span aria-hidden="true">Lifespaces</span>
  </div>`;
  document.body.prepend(screen);
  // Keep the first frame still until the wordmark and all masked photos are ready.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let fallback;
  function remove() {
    clearTimeout(fallback);
    screen.remove();
    window.removeEventListener('pagehide', remove);
    motion.removeEventListener('change', remove);
  }
  screen.addEventListener('animationend', event => {
    if (event.target === screen && event.animationName === 'arrival-out') remove();
  });
  window.addEventListener('pagehide', remove);
  motion.addEventListener('change', remove);

  function start(logoOnly) {
    if (!screen.isConnected || screen.classList.contains('ready')) return;
    clearTimeout(fallback);
    if (logoOnly) screen.classList.add('logo-only');
    screen.classList.add('ready');
    fallback = setTimeout(remove, 4000);
  }
  // A slow or missing project image should never pop in halfway through the reveal.
  fallback = setTimeout(() => start(true), 800);
  const layers = [...screen.querySelectorAll('img, image')];
  Promise.all(layers.map(layer => layer.decode()))
    .then(() => requestAnimationFrame(() => start(false)))
    .catch(() => start(true));
})();
