document.querySelector('#newsletter').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const body = 'Please subscribe ' + form.querySelector('input').value + ' to the Highland newsletter.';
  form.querySelector('output').textContent = 'Send the request in your email app or contact marketing@highlandlifespaces.com.';
  location.href = 'mailto:marketing@highlandlifespaces.com?subject=Newsletter%20request&body=' + encodeURIComponent(body);
});
 
// Sample portfolio previews keep the original category destinations.
const office = 'Rectangle_123_1_1dea4f50d7.png';
const villas = '3a2bfcbf7c72f4be967fb71bcd59b1feae2f2a5a_040b2d410b.jpg';
const previews = {
  Residential: ['Mayfields', 'Sector 118, Mohali', 'Renders/Website Images/All 1920 X 1080/7.jpg'],
  Commercial: ['The Exchange', 'Sample project', office],
  Industrial: ['Works Park', 'Sample project', office],
  Hospitality: ['The Courtyard', 'Sample project', villas],
  'Who We Are': ['Our story', '30+ years of building', villas]
};

if(document.querySelector('#projects')) Object.assign(previews,{
  Commercial:['Tricity Trade Tower','Zirakpur',office],
  Industrial:['Industrial City','Lalru','spaces/Industrial.png'],
  Hospitality:['Orchid Hotel','Zirakpur','spaces/Rectangle_123_12_2cbfe156e5.png'],
  'Mixed-Use':['Kingsfield','Morinda','spaces/Mixed-Use.png']
});
const footerLinks = document.querySelector('.footer .links');
let activePreview;
function showPreview(link) {
  activePreview?.classList.remove('preview-open');
  activePreview = link;
  link?.classList.add('preview-open');
}

footerLinks.querySelectorAll('a').forEach(link => {
  const category = link.textContent.trim();
  if (!previews[category]) return;
  const [title, caption, src] = previews[category];
  const card = document.createElement('span');
  card.className = 'portfolio-preview';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = `<span class="portfolio-frame">
    <img loading="lazy" src="${src}" alt="">
    <span class="portfolio-caption"><small>${caption}</small>${title}</span>
    <span class="portfolio-arrow">↗</span>
  </span>`;
  link.append(card);
  link.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') showPreview(link);
  });
  link.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && activePreview === link) showPreview(null);
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) showPreview(link);
  });
  link.addEventListener('blur', () => {
    if (activePreview === link) showPreview(null);
  });
  link.addEventListener('click', e => {
    if (e.detail && (e.pointerType === 'touch' || matchMedia('(hover:none)').matches) && activePreview !== link) {
      e.preventDefault();
      showPreview(link);
    }
  });
});
document.addEventListener('pointerdown', e => {
  if (activePreview && !activePreview.contains(e.target)) showPreview(null);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') showPreview(null);
});
