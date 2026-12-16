(() => {
  const hero = document.querySelector('.showcase');
  const views = [...hero.querySelectorAll('img')];
  let current = 0;
  const strip = hero.querySelector('.view-strip');
  const thumbs = views.map((img,i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Show ' + img.alt);
    button.setAttribute('aria-pressed', i === 0);
    button.textContent = '0' + (i + 1);
    button.append(document.createElement('i'));
    button.onclick = () => change(i - current);
    strip.append(button);
    return button;
  });
  const toggle = hero.querySelector('.view-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let clock, camera, visible = false;
  function sync() {
    const running = visible && !paused && !document.hidden && !document.querySelector('dialog[open]');
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    toggle.classList.toggle('stopped', paused);
    hero.querySelector('.view-name').setAttribute('aria-live',paused ? 'polite' : 'off');
    for (const animation of [clock,camera]) {
      if (!animation || animation.playState === 'finished') continue;
      if (running) animation.play();
      else animation.pause();
    }
  }
  function schedule(opening = false) {
    clock?.cancel();
    const duration = 7200;
    const progress = thumbs[current].querySelector('i');
    clock = progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
      {duration, delay:opening && !motion.matches ? 3100 : 0, fill:'both'});
    clock.onfinish = () => change(1);
    camera = null;
    if (!opening && !motion.matches) {
      camera = views[current].animate([{scale:1.055},{scale:1}],
        {duration:duration + 1800, easing:'cubic-bezier(.2,.45,.5,1)'});
    }
    sync();
  }
  toggle.onclick = () => { paused = !paused; sync(); };
  motion.addEventListener('change', () => {
    paused = motion.matches;
    if (paused) camera?.cancel();
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .4;
    sync();
  }, {threshold:[0,.4]}).observe(hero);
  const dialogs = new MutationObserver(sync);
  dialogs.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  schedule(true);
  function change(step) {
    if (!step) return;
    thumbs[current].setAttribute('aria-pressed',false);
    views.forEach((img,i) => img.classList.toggle('departing', i === current));
    views[current].ariaHidden = 'true';
    current = (current + step + views.length) % views.length;
    views[current].ariaHidden = 'false';
    thumbs[current].setAttribute('aria-pressed',true);
    views[current].getAnimations().filter(animation => animation instanceof Animation && !('transitionProperty' in animation)).forEach(animation => animation.cancel());
    schedule();
    hero.querySelector('.view-name').textContent = views[current].alt.replace(' at Mayfields','');
  }
  hero.querySelectorAll('.view-controls button:not(.view-toggle)').forEach((button,i) => button.onclick = () => change(i ? 1 : -1));
  hero.onkeydown = event => {
    if (event.key === 'ArrowLeft') change(-1);
    if (event.key === 'ArrowRight') change(1);
  };
  let start;
  hero.addEventListener('touchstart', e => start = e.touches[0], {passive:true});
  hero.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50,Math.abs(dy))) change(dx < 0 ? 1 : -1);
  });

  // Static catalogue from the five public Highland project listings.
  const catalogue = [
    ['Mayfields','Residential','Mohali','3 BHK|3+1 BHK|4 BHK|4+1 BHK|Villa','Ongoing','mayfields.html','Renders/Website Images/All 1920 X 1080/13.jpg'],
    ['Luxuria','Residential','Zirakpur','Villa','Ongoing','highland-luxuria','3a2bfcbf7c72f4be967fb71bcd59b1feae2f2a5a_040b2d410b.jpg'],
    ['Kingsfield','Residential|Commercial|Mixed-Use','Morinda','','Upcoming','highland-kingsfield','Rectangle_4436_d58f3e98ae.png'],
    ['Parkrise','Residential','Zirakpur','Apartment','Delivered','highland-parkrise','Rectangle_123_dfb0d14861.png'],
    ['Mewsgate','Residential|Commercial','Kharar','Apartment|Showroom','Delivered','mewsgate','176a5f0dc9edf0cf1ac9b8ab179b29e04ac64842_832ceaebdd.jpg'],
    ['Gedi Route','Commercial','Rajpura','','Ongoing','gedi-route','Frame_4_826651ca5d.png'],
    ['Industrial City','Industrial|Commercial|Mixed-Use','Lalru','Industrial plot','Ongoing','highland-industrial-city','Frame2_fe2ebef68f.png'],
    ['Tricity Trade Tower','Commercial','Zirakpur','','Delivered','tricity-trade-tower','Rectangle_123_1_1dea4f50d7.png'],
    ['Sylvana Hotel','Hospitality','Kasauli','Boutique hotel','Delivered','sylvana-hotel','f46e935fa5fbee738c5178596bc5ccbbf399c507_b2c740b359.jpg'],
    ['Orchid Hotel','Hospitality','Zirakpur','Hotel','Delivered','orchid-hotel','Rectangle_123_12_2cbfe156e5.png']
  ];
  const panels = [...document.querySelectorAll('.space-panels button')];
  const results = document.querySelector('#matches');
  const list = results.querySelector('.match-list');
  const preview = document.querySelector('.space-preview');
  const images = [...preview.querySelectorAll('img')];
  let selected, activePanel;
  function show(panel) {
    activePanel = panel;
    panels.forEach((item,i) => {
      item.classList.toggle('current',item === panel);
      images[i].classList.toggle('current',item === panel);
    });
    preview.querySelector('span').textContent = 'View ' + panel.dataset.type + ' projects ↗';
  }
  panels.forEach(panel => {
    const count = catalogue.filter(row => row[1].split('|').includes(panel.dataset.type)).length;
    panel.querySelector('sup').textContent = String(count).padStart(2,'0');
    panel.onpointerenter = e => { if(e.pointerType === 'mouse') show(panel); };
    panel.onfocus = () => show(panel);
  });
  preview.onclick = () => activePanel.click();
  show(panels[0]);
  function render(panel) {
    if (panel) { selected = panel; show(panel); }
    panels.forEach(item => item.setAttribute('aria-pressed',item === panel));
    const category = panel?.dataset.type;
    const matches = catalogue.filter(row => !category || row[1].split('|').includes(category));
    results.hidden = false;
    results.querySelector('h3').textContent = (category || 'All') + ' projects (' + matches.length + ')';
    list.replaceChildren();

    for (const [name,,city,,status,path,image] of matches) {
      const link = document.createElement('a');
      link.href = path === 'mayfields.html' ? path : 'https://www.highlandlifespaces.com/' + path;
      link.innerHTML = '<figure><img loading="lazy" alt=""></figure><small></small><strong></strong>';
      link.querySelector('small').textContent = city + ' · ' + status;
      link.querySelector('strong').textContent = name;
      const img = link.querySelector('img');
      img.onerror = () => img.parentElement.remove();
      img.src = ['mayfields.html','highland-luxuria','tricity-trade-tower'].includes(path) ? image : 'spaces/' + image;
      list.append(link);
    }
  }
  panels.forEach(panel => panel.onclick = () => {
    render(panel);
    results.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
  });
  document.querySelectorAll('.footer [data-category]').forEach(link => {
    link.addEventListener('click',event => {
      if(event.defaultPrevented || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      panels.find(item => item.dataset.type === link.dataset.category)?.click();
    });
  });
  results.querySelector('.clear').onclick = () => render(null);
  results.querySelector('.dismiss').onclick = () => {
    results.hidden = true;
    panels.forEach(panel => panel.setAttribute('aria-pressed',false));
    selected.focus();
  };
})();
