(() => {
  const panorama = document.querySelector('#panorama');
  const viewer = panorama.querySelector('.photo-scroll');
  const zoom = panorama.querySelector('.zoom');
  const label = panorama.querySelector('.view-label');
  document.querySelector('.expand-view').addEventListener('click', () => panorama.showModal());
  const landmarks = document.querySelector('.landmarks');
  const markers = [...landmarks.querySelectorAll('button')];
  for (const marker of markers) {
    marker.setAttribute('aria-label', 'Zoom in on ' + marker.textContent);
    const x = Number(marker.dataset.x);
    const y = Number(marker.dataset.y);
    marker.style.left = x * 100 + '%';
    marker.style.top = y * 100 + '%';
    marker.addEventListener('click', () => {
      panorama.showModal();
      setZoom(true, x, y);
      label.textContent = marker.textContent;
    });
  }
  // Keep the photo clear during the reveal and omit points outside the crop.
  const elevation = document.querySelector('.elevation');
  function positionMarkers() {
    const frame = elevation.getBoundingClientRect();
    const image = landmarks.parentElement.getBoundingClientRect();
    for (const marker of markers) {
      const x = image.left + image.width * Number(marker.dataset.x);
      const y = image.height * Number(marker.dataset.y);
      marker.hidden = x < frame.left + 28 || x > frame.right - 28 || y > frame.height * .76;
    }
    landmarks.inert = image.top > Math.min(0, innerHeight * .36 - image.height * .39) + 2;
  }
  window.addEventListener('scroll', positionMarkers, {passive:true});
  window.addEventListener('resize', positionMarkers);
  positionMarkers();
  function setZoom(enlarged, x = .5, y = .5) {
    label.textContent = '';
    viewer.classList.toggle('enlarged', enlarged);
    zoom.textContent = enlarged ? '−' : '+';
    zoom.setAttribute('aria-label', enlarged ? 'Zoom out' : 'Zoom in');
    viewer.scrollLeft = viewer.scrollWidth * x - viewer.clientWidth / 2;
    viewer.scrollTop = viewer.scrollHeight * y - viewer.clientHeight / 2;
  }
  zoom.addEventListener('click', () => setZoom(!viewer.classList.contains('enlarged')));
  viewer.querySelector('img').addEventListener('click', event => {
    const image = event.currentTarget;
    const scale = Math.min(image.width / image.naturalWidth, image.height / image.naturalHeight);
    setZoom(!viewer.classList.contains('enlarged'),
      .5 + (event.offsetX - image.width / 2) / (image.naturalWidth * scale),
      .5 + (event.offsetY - image.height / 2) / (image.naturalHeight * scale));
  });
  panorama.addEventListener('close', () => setZoom(false));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.min(1, Math.max(0, value));
  const bird = document.querySelector('#roller');
  const art = document.querySelector('.art svg');
  const ink = art.querySelector('#ink-flow');
  const branch = art.querySelector('use');
  const photo = document.querySelector('.aerial');
  const smooth = x => x * x * (3 - 2 * x);
  const strands = document.createElementNS(art.namespaceURI, 'g');
  strands.classList.add('strands');
  strands.setAttribute('aria-hidden', 'true');
  art.append(strands);

  // Each strand starts as a sampled contour of the actual artwork.
  const lines = [...bird.querySelectorAll('path')].map((path, i) => {
    const line = document.createElementNS(art.namespaceURI, 'polyline');
    strands.append(line);
    const length = path.getTotalLength();
    const count = Math.max(14, Math.ceil(length / 4));
    const points = Array.from({length: count + 1}, (_, n) => path.getPointAtLength(length * n / count));
    const phase = (i * .618034) % 1;
    return {path, line, points, phase, delay: phase * .23, arc: Math.sin(i * 2.4)};
  });

  function capturePose() {
    // Preserve the current wing positions when the feathers separate.
    const inverse = art.getScreenCTM().inverse();
    for (const item of lines) {
      const matrix = inverse.multiply(item.path.getScreenCTM());
      item.pose = item.points.map(point => point.matrixTransform(matrix));
      item.root = item.pose[Math.floor(item.pose.length / 2)];
    }
  }

  let lastProgress;
  function updateFlight() {
    const image = photo.getBoundingClientRect();
    const origin = art.getBoundingClientRect();
    const start = Math.min(innerHeight * .9, image.top - origin.top - origin.height / 2 + innerHeight * .43);
    const end = Math.min(0, innerHeight * .36 - image.height * .39);
    const t = reduce.matches ? 0 : clamp((start - image.top) / (start - end));
    if ((t === 0 || t === 1) && t === lastProgress) return;
    const moving = t > 0 && t < 1;
    art.classList.toggle('dissolving', t > 0);
    strands.style.display = moving ? '' : 'none';
    const frameOpacity = 1 - smooth(clamp(t / .24));
    branch.style.opacity = frameOpacity;
    art.parentElement.style.setProperty('--frame', frameOpacity);
    // Colour blooms from the point where the first strands enter the tower.
    const bloom = clamp((t - .56) / .44);
    photo.style.setProperty('--radius', (119 * bloom ** 1.45 - 1) + '%');
    if (moving && (!lastProgress || lastProgress === 1)) capturePose();
    lastProgress = t;
    if (!moving) return;

    const unit = origin.width / 400;
    const horizon = 215 + (image.top - origin.top) / unit;
    ink.setAttribute('y1', horizon);
    ink.setAttribute('y2', horizon + image.height * .16 / unit);
    const targetX = 452 + (image.left + image.width * .49 - origin.left) / unit;
    const targetY = 215 + (image.top + image.height * .39 - origin.top) / unit;
    for (const {line, pose, root, delay, phase, arc} of lines) {
      const p = clamp((t - delay) / .72);
      const unfold = smooth(clamp(p / .36));
      const head = clamp(p / .78);
      const tail = clamp((p - .28) / .72);
      const fade = 1 - smooth(clamp((p - .84) / .16));
      line.style.opacity = fade * (1 - unfold * (.28 + phase * .48));
      if (!fade) continue;
      const points = pose.map((point, n) => {
        const u = n / (pose.length - 1);
        const v = tail + (head - tail) * u;
        const sweep = Math.sin(Math.PI * v);
        const x = root.x + (targetX - root.x) * smooth(v)
          + sweep * (arc * 64 - 46 * Math.cos(v * Math.PI));
        const y = root.y + (targetY - root.y) * v + sweep * (phase - .5) * 86;
        return (point.x + (x - point.x) * unfold).toFixed(1) + ',' +
          (point.y + (y - point.y) * unfold).toFixed(1);
      });
      line.setAttribute('points', points.join(' '));
    }
  }

  const showcase = document.querySelector('.showcase');
  let frame = 0;
  function scheduleProject() {
    if (!frame) frame = requestAnimationFrame(updateProject);
  }

  function updateProject() {
    frame = 0;
    if (flightPending) updateFlight();
    flightPending = false;

    if (showcase && showcase.getBoundingClientRect().bottom > 0) {
      showcase.style.setProperty('--shift', (reduce.matches ? 0 : scrollY * .18) + 'px');
    }

  }
  let flightPending = true;
  function onViewportChange() {
    flightPending = true;
    scheduleProject();
  }
  window.addEventListener('scroll', onViewportChange, {passive:true});
  window.addEventListener('resize', onViewportChange);
  reduce.addEventListener('change', onViewportChange);
  updateProject();
})();

(() => {
  const section = document.querySelector('#legacy');
  const content = section.querySelector('.heritage-story');
  const dates = [...section.querySelectorAll('button')];
  const history = [
    [content.querySelector('h3').innerHTML,content.querySelector('p').textContent],
    ['Our first <em>plots of land</em>', 'In 2005 we acquired our first sites and began developing residential plots. It was our first step into real estate.'],
    ['A neighbourhood <em>takes shape</em>', 'By 2016, more than 1,000 families had found a home at Park Terraces in Zirakpur.'],
    ['A new address <em>for business</em>', 'Tricity Trade Tower opened in 2019, bringing twelve floors of commercial space to the Patiala highway in Zirakpur.'],
    ['Villa living <em>in Zirakpur</em>', 'In 2021 we launched Luxuria, a collection of 41 villas in Zirakpur. Each home spans two levels on a 150-square-yard plot.'],
    ['Room for <em>industry</em>', 'In 2024 we announced Industrial City in Lalru, bringing industrial plots, commercial spaces and homes together on more than 100 acres.']
  ];
  dates.forEach((button,index) => {
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      dates.forEach(date => date.setAttribute('aria-pressed',date === button));
      section.style.setProperty('--travel',index * 100 / (dates.length - 1) + '%');
      content.querySelector('h3').innerHTML = history[index][0];
      content.querySelector('p').textContent = history[index][1];
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
        content.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});
      }
    };
  });
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in');
      reveal.unobserve(target);
    }
  }, {rootMargin:'0px 0px -5% 0px'});
  const blocks = '.archive-intro, .archive figure, .heritage-copy, .collection, .space-preview, .design-copy, .inspiration-note, .elevation-caption, .invitation>div, .footer-top, .wordmark';
  document.querySelectorAll(blocks).forEach(el => {
    el.classList.add('enter');
    if (el.matches('.archive-right,.mineral,.visit')) el.style.setProperty('--delay','.12s');
    reveal.observe(el);
  });
  const archive = document.querySelector('.archive');
  const images = archive.querySelectorAll('img');
  let pending = false;
  function drift() {
    pending = false;
    const box = archive.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const t = (innerHeight - box.top) / (innerHeight + box.height);
    images.forEach((image,i) => image.style.setProperty('--drift',(-7.5 + (reduced.matches ? 0 : (t-.5)*(i ? 8 : 14)))+'%'));
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(drift);
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  drift();
})();
