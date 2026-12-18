(() => {
  // Corporate profile slides 5–11 and 17–22, Highland's published history,
  // and the Highland Group spread in the Mayfields brochure (printed p. 192).
  const chapters = [
    [2011,'A retreat in Kasauli','Sylvana welcomed guests to a nine-bedroom villa in the hills of Himachal Pradesh, nearly 5,000 feet above sea level.','hero-sylvana.jpg','Kasauli','9 bedrooms'],
    [2012,'Two new places to work','Highland delivered Graphene in Panchkula’s IT Park and Tricity Trade Tower on the Patiala–Zirakpur road.','graphene.png','Panchkula & Zirakpur','2 office buildings'],
    [2016,'Highland Park Terraces','More than 1,000 families made their homes here in Zirakpur’s 11-acre Highland Park community.','park.png','Highland Park Terraces','1,000+ families'],
    [2018,'Highland Park Rise','Highland completed the high-rise apartments at Park Rise, adding another collection of homes to the Zirakpur neighbourhood.','park rise.png','Zirakpur','Park Rise completed'],
    [2022,'Mewsgate opens','Mewsgate opened on the Kharar–Chandigarh highway, bringing together 365 homes and a shopping arcade.','hero-mewsgate.jpg','Mewsgate','200 commercial units'],
    [2024,'A neighbourhood of villas','Handover is underway at Luxuria in Zirakpur. Each of the 41 villas has its own 150-square-yard plot.','luxuria.jpg','Luxuria','41 villas'],
    [2025,'Guests arrive at The Orchid','The Orchid opened in Zirakpur in April. Work began on Mayfields in Mohali, where around 478 homes are planned.','orchid-hotel.png','Zirakpur & Mohali','122 hotel rooms'],
  ];
  const section = document.querySelector('#legacy');
  const track = section.querySelector('.milestone-ring');
  const photo = section.querySelector('.year-photo');
  const prev = section.querySelector('.previous');
  const next = section.querySelector('.next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const intro = section.querySelector('.legacy-intro');
  const story = section.querySelector('.chapter-text');
  const overview = section.querySelector('.overview');
  let active = -1;
  function reset() {
    active = -1;
    section.querySelectorAll('.print').forEach(print => print.classList.remove('year-match'));
    intro.hidden = false;
    story.hidden = true;
    overview.textContent = 'Project years';
    overview.setAttribute('aria-label','Explore the years');
    mill.setAttribute('aria-pressed','false');
    dates.forEach(button => button.setAttribute('aria-pressed','false'));
    next.disabled = prev.disabled = false;
    track.scrollLeft = 0;
  }
  const dates = chapters.map(([year,title],i) => {
    const button = document.createElement('button');
    button.textContent = year;
    button.dataset.chapter = year;
    // The mill has its own origin story.
    const angle = -[66, 103, 140, 180, 216, 253, 294][i] * Math.PI / 180;
    button.style.left = (50 + Math.sin(angle)*50) + '%';
    button.style.top = (50 - Math.cos(angle)*50) + '%';
    button.setAttribute('aria-label',year + ' · ' + title);
    button.onclick = () => select(i);
    track.append(button);
    return button;
  });
  const mill = document.createElement('button');
  mill.className = 'mill-origin';
  mill.innerHTML = '<img src="collage/paper-mill.jpg" alt="">1993 · Paper mill';
  mill.style.left = '50%';
  mill.style.top = '0';
  track.prepend(mill);
  mill.onclick = () => {
    if (mill.getAttribute('aria-pressed') === 'true') return reset();
    section.dispatchEvent(new Event('milestone'));
    reset();
    intro.hidden = true;
    story.hidden = false;
    mill.setAttribute('aria-pressed','true');
    overview.textContent = 'Overview';
    overview.setAttribute('aria-label','Return to the collage overview');
    const year = section.querySelector('time');
    year.hidden = false;
    year.dateTime = year.textContent = '1993';
    section.querySelector('.chapter-text h2').textContent = 'The first paper mill';
    section.querySelector('.chapter-copy').textContent = 'Highland began with A.P. Paper Mills, making writing and printing paper, newsprint and kraft paper.';
    section.querySelector('.chapter-fact').textContent = 'Our beginnings';
    photo.src = 'collage/paper-mill.jpg';
    prev.disabled = true;
  };
  function select(i) {
    if (!chapters[i]) return;
    section.dispatchEvent(new Event('milestone'));
    mill.setAttribute('aria-pressed','false');
    section.querySelector('time').hidden = false;
    active = i;
    intro.hidden = true;
    story.hidden = false;
    overview.textContent = 'Overview';
    overview.setAttribute('aria-label','Return to the collage overview');
    const [year,title,body,file,place,fact] = chapters[i];
    section.querySelectorAll('.print').forEach(print => {
      print.classList.toggle('year-match', print.dataset.year === String(year));
    });
    dates.forEach((button,n) => button.setAttribute('aria-pressed', String(n === i)));
    if (track.scrollWidth > track.clientWidth)
      track.scrollLeft = dates[i].offsetLeft - (track.clientWidth - dates[i].offsetWidth)/2;
    section.querySelector('time').textContent = year;
    section.querySelector('.chapter-text h2').textContent = title;
    section.querySelector('.chapter-copy').textContent = body;
    section.querySelector('time').dateTime = String(year);
    section.querySelector('.chapter-fact').textContent = fact;
    photo.src = 'collage/' + file;
    prev.disabled = i === 0;
    next.disabled = i === chapters.length - 1;
    if (!reduced.matches) {
      photo.animate([{opacity:.4,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:650});
      section.querySelector('.chapter-text').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:400});
    }
  }
  prev.onclick = () => select(active < 0 ? chapters.length-1 : active-1);
  next.onclick = () => select(active+1);
  track.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const i = e.key === 'Home' ? 0 : e.key === 'End' ? dates.length-1 :
      dates.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1);
    if (dates[i]) { select(i); dates[i].focus({preventScroll:true}); }
  };
  overview.onclick = () => intro.hidden ? reset() : select(0);
  reset();
})();