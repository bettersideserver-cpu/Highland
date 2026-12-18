(() => {
  // Static catalogue from the five public Highland project listings.
  const catalogue = [
    ['Mayfields','Residential','Mohali','3 BHK|3+1 BHK|4 BHK|4+1 BHK|Villa','Ongoing','mayfields.html','collage/mayfields.jpeg'],
    ['Luxuria','Residential','Zirakpur','Villa','Ongoing','highland-luxuria','collage/luxuria.jpg'],
    ['Graphene','Commercial','Panchkula','Office','Delivered','#legacy','collage/graphene.png'],
    ['Parkrise','Residential','Zirakpur','Apartment','Delivered','highland-parkrise','collage/hero-parkrise.png'],
    ['Mewsgate','Residential|Commercial|Mixed-Use','Kharar','Apartment|Showroom','Delivered','mewsgate','collage/hero-mewsgate.jpg'],
    ['Gedi Route','Commercial','Rajpura','','Ongoing','gedi-route','collage/hero-gedi-route.png'],
    ['Highland Warehousing','Industrial','Punjab','Warehouse','Developed','who-we-are','collage/warehousing.jpeg'],
    ['Tricity Trade Tower','Commercial','Zirakpur','','Delivered','tricity-trade-tower','collage/hero-tricity-trade-tower.png'],
    ['Sylvana Hotel','Hospitality','Kasauli','Boutique hotel','Delivered','sylvana-hotel','collage/hero-sylvana.jpg'],
    ['Orchid Hotel','Hospitality','Zirakpur','Hotel','Delivered','orchid-hotel','collage/orchid.png']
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
      link.href = path === 'mayfields.html' || path === '#legacy' ? path : 'https://www.highlandlifespaces.com/' + path;
      if (path === '#legacy') link.onclick = () => document.querySelector('[data-chapter="2012"]').click();
      link.innerHTML = '<figure><img loading="lazy" alt=""></figure><small></small><strong></strong>';
      link.querySelector('small').textContent = city + ' · ' + status;
      link.querySelector('strong').textContent = name;
      const img = link.querySelector('img');
      img.onerror = () => img.parentElement.remove();
      img.src = image;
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
