(() => {
  const hero = document.querySelector('.township');
  if (!hero) return;
  const film = hero.querySelector('.township-film');
  const plots = [...hero.querySelectorAll('.township-plot')]; // Open ground and pencil drafts.
  const ground = hero.querySelector('.township-plot:not(.plot-draft)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let left = false;

  // The film and the build only run while the hero is on screen in a visible tab.
  function sync() {
    const run = inView && !document.hidden && !reduce.matches;
    hero.classList.toggle('is-resting', !run);
    if (!run) film.pause();
    else if (film.paused) film.play().catch(() => {}); // Autoplay can be refused; the poster stays.
  }

  // Back to the tower on open ground, then draw and raise the other buildings again.
  // A full replay also brings the title in again; otherwise only the buildings restart.
  function replay(full) {
    const hold = full ? 'is-reset' : 'is-rebuild';
    hero.classList.add(hold);
    void hero.offsetWidth;
    hero.classList.add('is-again');
    if (full) {
      hero.style.setProperty('--start', '.45s');
      hero.style.removeProperty('--go');
    } else {
      hero.style.setProperty('--go', '.7s');
    }
    hero.classList.remove(hold);
  }

  // How far the line art has got, from 0 (open ground) to 1 (all five drawn).
  function built() {
    const rise = ground && ground.getAnimations && ground.getAnimations().find((a) => a.animationName === 'township-rise');
    return rise && rise.effect ? rise.effect.getComputedTiming().progress || 0 : 1;
  }

  // Hold the film back until every plot has loaded, so the ground is empty when it appears.
  const waiting = plots.filter((plot) => !plot.complete);
  if (waiting.length) {
    let count = waiting.length;
    const ready = () => {
      if (--count === 0) hero.classList.remove('is-loading');
    };
    hero.classList.add('is-loading');
    waiting.forEach((plot) => {
      plot.addEventListener('load', ready, { once: true });
      plot.addEventListener('error', ready, { once: true });
    });
  }

  // The build plays once on load. If the page was open but nobody was at it (no focus, no
  // pointer, as in an embedded preview or a window left in the background), it plays once
  // more the first time someone turns up, so the build is not missed.
  const signs = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel'];
  function arrived() {
    signs.forEach((sign) => removeEventListener(sign, arrived));
    removeEventListener('focus', arrived);
    if (inView && !document.hidden && !reduce.matches && built() > 0.3) replay(false);
  }
  if (!document.hasFocus()) {
    signs.forEach((sign) => addEventListener(sign, arrived, { passive: true }));
    addEventListener('focus', arrived);
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) left = true;
    else if (left) {
      left = false;
      if (!reduce.matches) replay(true);
    }
    sync();
  }).observe(hero);

  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  sync();
})();
