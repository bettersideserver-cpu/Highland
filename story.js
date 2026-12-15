(() => {
  const directory = document.querySelector('#directory');
  document.querySelector('.menu-toggle').addEventListener('click', () => directory.showModal());
  directory.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) directory.close();
  });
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
  const project = document.querySelector('.residences');
  const gallery = project.querySelector('.gallery');
  const slides = [...gallery.querySelectorAll('.facade img')];
  const nextView = gallery.querySelector('.preview-next img');
  let active = 0;
  function changeView(step) {
    slides.forEach((img, index) => img.classList.toggle('previous', index === active));
    active = (active + step + slides.length) % slides.length;
    slides.forEach((img, index) => img.setAttribute('aria-hidden', index !== active));
    gallery.querySelector('.gallery-index').textContent = [active + 1, slides.length]
      .map(n => String(n).padStart(2, '0')).join(' / ');
    gallery.querySelector('.gallery-name').textContent = slides[active].alt;
    gallery.style.setProperty('--slide', active);
    nextView.src = slides[(active + 1) % slides.length].src;
    scheduleProject();
  }
  gallery.querySelector('.preview-next').addEventListener('click', () => changeView(1));
  gallery.querySelectorAll('figcaption button').forEach((button, index) => {
    button.addEventListener('click', () => changeView(index ? 1 : -1));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') changeView(-1);
    if (event.key === 'ArrowRight') changeView(1);
  });
  let swipeStart;
  gallery.addEventListener('touchstart', event => { swipeStart = event.touches[0]; }, {passive:true});
  gallery.addEventListener('touchend', event => {
    if (!swipeStart || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - swipeStart.clientX;
    const dy = event.changedTouches[0].clientY - swipeStart.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy))) changeView(dx < 0 ? 1 : -1);
    swipeStart = null;
  });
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
  const legacy = document.querySelector('.legacy');
  const navbar = document.querySelector('.navbar');
  const stage = legacy.querySelector('.legacy-stage');
  const chapters = [...stage.querySelectorAll('.chapters button')];
  const views = [...stage.querySelectorAll('.legacy-art')];
  const caption = stage.querySelector('.legacy-caption');
  const nextChapter = stage.querySelector('.legacy-next');
  const captions = [
    'Building homes for generations.',
    'Creating space for businesses to grow.',
    'Our next chapter begins at Mayfields.'
  ];
  gallery.style.setProperty('--tower', 'url("' + views[2].src + '")');
  let current = 0;
  function selectChapter(index) {
    if (current === index) return;
    views[current].classList.remove('active');
    chapters[current].setAttribute('aria-pressed','false');
    current = index;
    views[index].classList.add('active');
    chapters[index].setAttribute('aria-pressed','true');
    stage.dataset.chapter = index;
    caption.textContent = captions[index];
    nextChapter.firstChild.textContent = index === 2 ? 'Explore Mayfields ' : 'Scroll to explore ';
    if (!reduce.matches) caption.animate([
      {opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}
    ],{duration:710,easing:'ease-out'});
  }
  // The gallery changes size during the handoff. Target the stationary wrapper.
  let handoffFrame = 0;
  function stopHandoff() {
    cancelAnimationFrame(handoffFrame);
    handoffFrame = 0;
  }
  for (const event of ['wheel','touchstart','pointerdown','keydown','resize']) {
    window.addEventListener(event, stopHandoff, {passive:true});
  }
  function visitChapter(index) {
    stopHandoff();
    if (index === chapters.length) {
      const from = scrollY;
      const distance = project.parentElement.getBoundingClientRect().top - navbar.offsetHeight;
      const start = performance.now();
      function advance(now) {
        const fraction = reduce.matches ? 1 : clamp((now - start) / 1200);
        window.scrollTo({top:from + distance * smooth(fraction),behavior:'instant'});
        handoffFrame = fraction < 1 ? requestAnimationFrame(advance) : 0;
      }
      handoffFrame = requestAnimationFrame(advance);
      return;
    }
    const travel = legacy.offsetHeight - stage.offsetHeight;
    if (reduce.matches || travel <= 0) return selectChapter(index);
    const start = legacy.getBoundingClientRect().top + scrollY;
    window.scrollTo({top:start + travel * [0,.47,.87][index],behavior:'smooth'});
  }
  chapters.forEach((button,i) => button.onclick = () => visitChapter(i));
  nextChapter.onclick = () => visitChapter(current + 1);
  // Follow native scrolling with a short, frame-rate independent ease.
  // Only the gallery is eased. Page position, anchors and the bird stay native.
  let frame = 0;
  let previousTime = 0;
  let progress;
  function scheduleProject() {
    if (!frame) frame = requestAnimationFrame(updateProject);
  }
  function updateLegacy(projectTop, now) {
    const height = stage.offsetHeight;
    const travel = legacy.offsetHeight - height;
    if (reduce.matches || travel <= 0) {
      project.classList.remove('joining');
      progress = undefined;
      return;
    }
    const position = clamp(-legacy.getBoundingClientRect().top / travel);
    selectChapter(Math.min(2, Math.floor(position * 3)));
    const header = navbar.offsetHeight;
    const target = projectTop <= header + 1 ? 1 : clamp((height - projectTop) / (height - header));
    const dt = Math.min(34, Math.max(1, now - previousTime));
    previousTime = now;
    if (progress === undefined || projectTop < -height * .2 || projectTop > height * 1.25) {
      progress = target;
    }
    progress += (target - progress) * (1 - Math.exp(-dt / 105));
    if (Math.abs(target - progress) < .001) progress = target;
    else scheduleProject();

    const joining = progress > 0 && progress < 1;
    project.classList.toggle('joining', joining);
    stage.style.setProperty('--chapter-input',progress < .22 ? 'auto' : 'none');
    if (!joining) return;

    // Use the gallery's own image throughout. Compensate for actual page
    // movement so a wheel tick never shifts the top edge of the picture.
    const t = smooth(clamp((progress - .08) / .92));
    const remaining = 1 - t;
    const top = gallery.offsetTop;
    const left = gallery.offsetLeft;
    const endHeight = gallery.offsetHeight;
    const style = project.style;
    style.setProperty('--fly-top', -projectTop - top * remaining + Math.min(header,projectTop) + 'px');
    style.setProperty('--fly-left', -left * remaining + 'px');
    style.setProperty('--fly-height', (height - header) * remaining + endHeight * t + 'px');
    style.setProperty('--shade', remaining);
    style.setProperty('--tower-alpha', 1 - smooth(clamp((t - .32) / .65)));
    style.setProperty('--gallery-input', t > .95 ? 'auto' : 'none');
    style.setProperty('--copy-in', smooth(clamp((t - .32) / .60)));
    style.setProperty('--details', smooth(clamp((t - .64) / .36)));
    legacy.style.setProperty('--legend', 1 - smooth(clamp(progress / .35)));
    legacy.style.setProperty('--pin', (height - projectTop) + 'px');
  }
  let lastExit;
  function updateProject(now = performance.now()) {
    frame = 0;
    if (flightPending) updateFlight();
    flightPending = false;
    const projectRect = project.getBoundingClientRect();
    updateLegacy(projectRect.top, now);
    const exit = reduce.matches ? 0 : clamp((navbar.offsetHeight - projectRect.top) / projectRect.height);
    if (exit !== lastExit) {
      project.style.setProperty('--drift', (exit * 1.5) + '%');
      lastExit = exit;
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
