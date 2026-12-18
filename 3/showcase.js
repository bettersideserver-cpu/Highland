(() => {
  // Static catalogue from the five public Highland project listings.
  const catalogue = [
    ['Mayfields','Residential','Mohali','3 BHK|3+1 BHK|4 BHK|4+1 BHK|Villa','Ongoing','mayfields.html','assets/mayfields/courtyard.jpg'],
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
