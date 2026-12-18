(() => {
  const hero = document.querySelector('.legacy-hero');
  if (!hero) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const RINGS = 30;


  // Thirty growth rings, one per year. They share one gentle wobble so they never cross.
  const svg = hero.querySelector('.rings');
  const steps = 180;
  for (let i = 0; i < RINGS; i++) {
    const radius = 46 + i * 15.1;
    let d = '';
    for (let n = 0; n < steps; n++) {
      const a = n / steps * Math.PI * 2;
      const r = radius * (1 + .03 * Math.sin(2 * a + .6) + .018 * Math.sin(3 * a + 2.1) + .009 * Math.sin(5 * a + 4.2))
        + 1.5 * Math.sin(4 * a + i * 1.7);
      d += (n ? 'L' : 'M') + (r * Math.sin(a)).toFixed(1) + ' ' + (-r * Math.cos(a)).toFixed(1);
    }
    const ring = document.createElementNS(svg.namespaceURI, 'path');
    ring.setAttribute('d', d + 'Z');
    ring.setAttribute('pathLength', '1');
    ring.style.setProperty('--i', i);
    if ((i + 1) % 10 === 0) ring.classList.add('decade');
    svg.append(ring);
    // Small gold points travel with the rotating contours.
    if ([4, 8, 13, 17, 21].includes(i)) {
      const point = ring.getPointAtLength(ring.getTotalLength() * ((i * .37) % 1));
      const dot = document.createElementNS(svg.namespaceURI, 'circle');
      dot.setAttribute('cx', point.x);
      dot.setAttribute('cy', point.y);
      dot.setAttribute('r', '1.9');
      svg.append(dot);
    }
  }

  // Critically damped motion keeps velocity continuous on direction changes.
  let targetX = 0, targetY = 0, x = 0, y = 0, vx = 0, vy = 0, frame = 0, last = 0;
  function drift(now) {
    const dt = Math.max(0, Math.min(64, now - last)) / 1000;
    last = now;
    const speed = 17;
    const decay = Math.exp(-speed * dt);
    const dx = x - targetX, dy = y - targetY;
    const ax = vx + speed * dx, ay = vy + speed * dy;
    x = targetX + (dx + ax * dt) * decay;
    y = targetY + (dy + ay * dt) * decay;
    vx = (vx - speed * ax * dt) * decay;
    vy = (vy - speed * ay * dt) * decay;
    const settled = Math.abs(dx) + Math.abs(dy) < .0006 && Math.abs(vx) + Math.abs(vy) < .01;
    if (settled) { x = targetX; y = targetY; vx = vy = 0; }
    hero.style.setProperty('--px', x.toFixed(4));
    hero.style.setProperty('--py', y.toFixed(4));
    frame = settled ? 0 : requestAnimationFrame(drift);
  }
  function aim(nx, ny) {
    targetX = nx;
    targetY = ny;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(drift);
    }
  }
  function recenter() { aim(0, 0); }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches) return;
    const box = hero.getBoundingClientRect();
    // More travel near the centre, with a gentle limit at the edges.
    aim(Math.sin(((event.clientX - box.left) / box.width - .5) * Math.PI),
        Math.sin(((event.clientY - box.top) / box.height - .5) * Math.PI));
  }, {passive:true});
  // Limit the pull to the controls, keeping the photo flight targets fixed.
  for (const controls of hero.querySelectorAll('.milestone-ring, .chapter-controls')) {
    controls.addEventListener('pointermove', event => {
      const button = event.target.closest('button:not(.mill-origin)');
      if (!button || event.pointerType !== 'mouse' || reduce.matches) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty('--pull-x', (event.clientX - box.left - box.width/2) * .13 + 'px');
      button.style.setProperty('--pull-y', (event.clientY - box.top - box.height/2) * .13 + 'px');
    });
    controls.addEventListener('pointerout', event => {
      const button = event.target.closest('button');
      if (!button || button.contains(event.relatedTarget)) return;
      button.style.removeProperty('--pull-x');
      button.style.removeProperty('--pull-y');
    });
  }
  hero.addEventListener('pointerleave', recenter);
  hero.addEventListener('pointercancel', recenter);
  window.addEventListener('blur', recenter);
  reduce.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = x = y = vx = vy = targetX = targetY = 0;
    hero.style.removeProperty('--px');
    hero.style.removeProperty('--py');
    onScroll();
  });
  let scrolling = false;
  function onScroll() {
    if (scrolling) return;
    scrolling = true;
    requestAnimationFrame(() => {
      scrolling = false;
      const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
      hero.style.setProperty('--sy', reduce.matches ? 0 : progress.toFixed(3));
    });
  }
  addEventListener('scroll', onScroll, {passive:true});

  // Dates distinguish launches from handovers and openings.
  const projects = [
    ['Sylvana Hotel','Hospitality','Kasauli','2011','Established','sylvana-hotel','hero-sylvana.jpg',
      'A nine-bedroom hillside retreat with mountain views, nearly 5,000 feet above sea level.'],
    ['Graphene','Commercial','Panchkula','2012','Delivered','','graphene.png',
      'Highland completed this dedicated office building in Panchkula’s IT Park in 2012.'],
    ['Tricity Trade Tower','Commercial','Zirakpur','2012','Delivered','tricity-trade-tower','hero-tricity-trade-tower.png',
      'The Patiala Road tower houses offices, automotive businesses and the 122-room Orchid Hotel.'],
    ['Highland Park Terraces','Residential','Zirakpur','2016','Occupied','','park.png',
      'More than 1,000 families call Park Terraces home in this 11-acre community.'],
    ['Highland Park Rise','Residential','Zirakpur','2018','Completed','highland-parkrise','park rise.png',
      'Highland completed these high-rise apartments on Highland Park Road in Zirakpur in 2018.'],
    ['Mewsgate','Mixed-use','Kharar','2022','Opened','mewsgate','hero-mewsgate.jpg',
      'An eight-acre neighbourhood with 365 homes and 200 commercial units on Kharar–Kurali Road.'],
    ['Luxuria','Residential','Zirakpur','2024','Ongoing','highland-luxuria','luxuria.jpg',
      'On High Ground Road, 41 villas each have a 150-square-yard plot.'],
    ['The Orchid Hotel','Hospitality','Zirakpur','2025','Opened','orchid-hotel','orchid-hotel.png',
      'Inside Tricity Trade Tower, the hotel offers 122 rooms and four places to dine.'],
    ['Mayfields','Residential','Mohali','2025','Ongoing','highland-mayfields','mayfields.jpeg',
      'The 15-acre plan includes around 478 homes and three clubhouses in Sector 118.']
  ];
  const card = hero.querySelector('.project-card');
  const center = hero.querySelector('.hero-text');
  const caption = hero.querySelector('.now');
  const compact = matchMedia('(max-width:860px), (max-aspect-ratio:1/1)');
  const number = i => String(i + 1).padStart(2,'0') + ' / ' + String(projects.length).padStart(2,'0');
  let active = -1, pinned = false, timeout, hoverTimer;
  function label(i) {
    const [title,type,city] = projects[i];
    caption.firstElementChild.textContent = projects[i][3] + '  ·  ' + number(i);
    caption.querySelector('strong').textContent = title;
    caption.lastElementChild.textContent = type + ' · ' + city;
  }
  function groupTotals() {
    caption.firstElementChild.textContent = 'Highland Group';
    caption.querySelector('strong').textContent = '10,000+ families';
    caption.lastElementChild.textContent = '12 delivered projects';
  }
  // Leave the button in place as a stable hover target. A temporary copy
  // travels between its image and the preview, following parallax on return.
  const previewImage = card.querySelector('img');
  const flights = new Map();
  function finishFlight(button) {
    const flight = flights.get(button);
    if (flight) {
      cancelAnimationFrame(flight.frame);
      flight.image.remove();
      flights.delete(button);
    }
    button.classList.toggle('in-preview', button.getAttribute('aria-expanded') === 'true');
  }
  function fly(button, inward) {
    if (compact.matches || reduce.matches) {
      finishFlight(button);
      return;
    }
    let flight = flights.get(button);
    if (!flight) {
      const image = button.querySelector('img').cloneNode();
      image.className = 'travelling-photo';
      image.setAttribute('aria-hidden','true');
      hero.append(image);
      flight = { image, progress: inward ? 0 : 1 };
      flights.set(button, flight);
    }
    cancelAnimationFrame(flight.frame);
    // End the one-time entrance if the user interacts during page load.
    button.getAnimations({subtree:true}).forEach(animation => {
      if (animation.animationName === 'print-land') animation.finish();
    });
    button.classList.add('in-preview');
    const {image, progress} = flight;
    const destination = previewImage.getBoundingClientRect();
    const bounds = hero.getBoundingClientRect();
    const endX = destination.left + destination.width/2 - bounds.left;
    const endY = destination.top + destination.height/2 - bounds.top;
    const style = getComputedStyle(button);
    const tilt = parseFloat(style.rotate) || 0;
    const border = parseFloat(style.borderLeftWidth);
    const arch = parseFloat(style.borderTopLeftRadius) > 0;
    const crop = getComputedStyle(button.querySelector('img')).objectPosition.split(' ').map(parseFloat);
    const duration = (inward ? 610 : 650) * (inward ? 1-progress : progress);
    const start = performance.now();
    image.style.zIndex = inward ? 10 : 9;
    function move(now) {
      const t = duration ? Math.min(1, Math.max(0, (now-start)/duration)) : 1;
      // Settle into the frame before blending back into the original stack.
      const u = inward ? t : Math.min(1, t / .86);
      const ease = u*u*u*(10 + u*(-15 + 6*u));
      const p = flight.progress = progress + ((inward ? 1 : 0) - progress)*ease;
      const mix = (a,b) => a + (b-a)*p;
      const blend = Math.max(0, (t - .80) / .20);
      if (!inward && blend > 0) button.classList.remove('in-preview');
      const source = button.getBoundingClientRect();
      const heroBox = hero.getBoundingClientRect();
      const x = mix(source.left + source.width/2 - heroBox.left, endX);
      const y = mix(source.top + source.height/2 - heroBox.top, endY);
      const width = mix(button.offsetWidth - border*2, destination.width);
      const height = mix(button.offsetHeight - border*2, destination.height);
      const radius = mix(arch ? button.offsetWidth/2 : 0, 5);
      Object.assign(image.style, {
        width: width + 'px', height: height + 'px',
        opacity: inward ? 1 : 1 - blend*blend*(3 - 2*blend),
        transform: 'translate3d(' + (x-width/2) + 'px,' + (y-height/2) + 'px,0) rotate(' + mix(tilt,0) + 'deg)',
        borderRadius: radius + 'px ' + radius + 'px ' + (5*p) + 'px ' + (5*p) + 'px',
        objectPosition: mix(crop[0],50) + '% ' + mix(crop[1],50) + '%',
        boxShadow: '0 0 0 ' + mix(border,0) + 'px #ead6ac, 0 14px 32px rgb(35 5 6 / ' + (.23*(1-p)) + ')'
      });
      if (t < 1) flight.frame = requestAnimationFrame(move);
      else finishFlight(button);
    }
    move(start);
    return duration;
  }
  function returnPhoto() {
    const button = prints[active];
    button.setAttribute('aria-expanded','false');
    fly(button,false);
  }
  function settlePhotos() {
    for (const button of flights.keys()) finishFlight(button);
  }
  window.addEventListener('resize', settlePhotos);
  reduce.addEventListener('change', settlePhotos);
  function close(restore = false) {
    clearTimeout(hoverTimer);
    clearTimeout(timeout);
    if (active < 0) return;
    const trigger = prints[active];
    returnPhoto();
    active = -1;
    pinned = false;
    if (restore) trigger.focus({preventScroll:true});
    const opacity = getComputedStyle(card).opacity;
    card.getAnimations().forEach(animation => animation.cancel());
    if (compact.matches || reduce.matches || Number(opacity) === 0) {
      card.hidden = true;
    } else {
      card.classList.add('departing');
      const fade = card.animate([{opacity}, {opacity:0}], {duration:175,easing:'ease-out',fill:'forwards'});
      fade.onfinish = () => {
        if (active < 0) card.hidden = true;
        card.classList.remove('departing');
        fade.cancel();
      };
    }
    center.inert = false;
    hero.classList.remove('is-browsing');
    hero.querySelector('.preview-year')?.classList.remove('preview-year');
    groupTotals();
  }
  function open(i, pin = false) {
    clearTimeout(hoverTimer);
    clearTimeout(timeout);
    if (pinned && !pin) return;
    pinned = pin;
    if (i !== active) {
      if (active >= 0) returnPhoto();
      active = i;
      prints[i].setAttribute('aria-expanded','true');
      label(i);
      hero.querySelectorAll('[data-chapter]').forEach(marker => {
        marker.classList.toggle('preview-year', marker.dataset.chapter === prints[i].dataset.year);
      });
      const [title,type,city,year,status,slug,img,summary] = projects[i];
      previewImage.src = prints[i].querySelector('img').src;
      card.querySelector('small').textContent = status === 'Ongoing' ? 'Ongoing since ' + year : status + ' · ' + year;
      card.querySelector('h2').textContent = title;
      card.querySelector('.location').textContent = type + ' · ' + city;
      card.querySelector('.summary').textContent = summary;
      const link = card.querySelector('a');
      link.hidden = !slug;
      link.href = 'https://www.highlandlifespaces.com/' + slug;
      hero.classList.add('is-browsing');
      center.inert = true;
      card.classList.remove('departing');
      card.hidden = false;
      card.getAnimations().forEach(animation => animation.cancel());
      const travel = fly(prints[i], true) || 0;
      if (!reduce.matches) card.animate(
        [{opacity:0}, {opacity:1}],
        {duration:260,delay:Math.max(0,travel-215),fill:'backwards',easing:'ease-out'}
      );
    }
    if (pin) {
      card.querySelector('button').focus({preventScroll:true});
      if (!compact.matches && card.getBoundingClientRect().top < 58)
        hero.scrollIntoView({block:'start'});
    }
  }
  function leave() {
    clearTimeout(hoverTimer);
    clearTimeout(timeout);
    if (!pinned) timeout = setTimeout(() => close(), 300);
  }
  // Follow the timeline from the mill down the left and back up the right.
  const desktopSlots = [3,4,2,8,9,7,5,6,1];
  const mobileSlots = [1,3,2,7,9,4,6,8,5];
  // Follow the project dates, leaving spaces for the four family portraits.
  const photoSteps = [1,2,3,4,6,8,9,11,12];
  if (document.querySelector('.arrival') && !reduce.matches) {
    hero.classList.add('revealing');
    function endIntro(event) {
      if (event.type === 'animationend' && !event.target.matches('.homeowners')) return;
      hero.classList.remove('revealing');
      hero.removeEventListener('animationend', endIntro);
      reduce.removeEventListener('change', endIntro);
    }
    hero.addEventListener('animationend', endIntro);
    reduce.addEventListener('change', endIntro);
  }
  const prints = projects.map(([title,type,city,year,status,slug,img],i) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.setAttribute('aria-controls','project-preview');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-label',[title,city,status,year].join(' '));
    button.dataset.year = year;
    button.style.setProperty('--step', photoSteps[i]);
    button.innerHTML = '<img alt="" src="collage/'+img+'"><span>'+ (year || status) +'</span>';
    button.querySelector('span').dataset.event = status === 'Ongoing' ? 'Ongoing since' : status;

    // A photo appearing under a stationary cursor should not open a preview.
    button.onpointerenter = e => {
      if (hero.classList.contains('revealing')) {
        button.onpointermove = startHover;
        return;
      }
      startHover(e);
    };
    function startHover(e) {
      button.onpointermove = null;
      if (e.pointerType !== 'mouse' || compact.matches || pinned) return;
      clearTimeout(hoverTimer);
      clearTimeout(timeout);
      hoverTimer = setTimeout(() => open(i), 100);
    }
    button.onpointerleave = leave;
    button.onfocus = () => {
      if (button.matches(':focus-visible') && !compact.matches && !restoring) open(i);
    };
    button.onblur = leave;
    button.onclick = () => open(i,true);
    return button;
  });
  let restoring = false;
  hero.addEventListener('milestone', () => close());
  function dismiss() {
    restoring = true;
    close(card.contains(document.activeElement));
    restoring = false;
  }
  card.onpointerenter = () => { clearTimeout(hoverTimer); clearTimeout(timeout); };
  card.onpointerleave = leave;
  card.onfocusin = () => { pinned = true; clearTimeout(timeout); };
  card.onfocusout = e => { if (!card.contains(e.relatedTarget)) close(); };
  card.querySelector('button').onclick = dismiss;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
  document.addEventListener('pointerdown', e => {
    if (!card.contains(e.target) && !e.target.closest('.print')) close();
  });
  function arrange() {
    close();
    settlePhotos();
    const slots = compact.matches ? mobileSlots : desktopSlots;
    prints.forEach((button,i) => {
      button.className = 'print p' + slots[i] + (button.classList.contains('year-match') ? ' year-match' : '');
      hero.querySelector(slots[i] <= 4 ? '.cluster-left' : '.cluster-right').append(button);
    });
  }
  compact.onchange = arrange;
  arrange();
  groupTotals();
})();

