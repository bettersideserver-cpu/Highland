'use strict';
const sections = $$('main > section');
function syncHeader() {
  header.classList.toggle('scrolled',window.scrollY > 40);
  const nearEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const activeSection = nearEnd ? 'contact' : sections.filter(s=>s.getBoundingClientRect().top < Math.min(innerHeight*.3, 210)).at(-1)?.id;
  const section = activeSection==='daily' ? 'gallery' : activeSection;
  $$('#navigation>a').forEach(item => {
    const active = item.hash === '#'+section;
    item.classList.toggle('active',active);
    if(active) item.setAttribute('aria-current','location');
    else item.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',syncHeader,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>850) setMenu(false);syncHeader();});
syncHeader();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = $('.hero');
function carousel(element,move) {
  element.querySelector('.next').onclick = ()=>move(1);
  element.querySelector('.prev').onclick = ()=>move(-1);
  element.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}
  });
  let start;
  element.addEventListener('touchstart',e=>{start=e.touches[0];},{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>1.5*Math.abs(dy)) move(dx<0 ? 1 : -1);
    start=null;
  },{passive:true});
}
const detail = $('#detail'), film = $('#film'), video = $('#film video');
$('#watch').onclick = ()=>{
  film.showModal();
  video.play().catch(()=>{video.controls=true;});
};
film.onclose = ()=>{video.pause();video.currentTime=0;};
function showProject(p) {
  $('#detail-image').src=path(p.detail||p.image);
  $('#detail-image').alt=p.name;
  $('#detail-type').textContent=p.category;
  $('#detail-title').textContent=p.name;
  $('#detail-place').textContent=p.location;
  $('#project-map').href=projectMap(p);
  $('#detail-description').textContent=p.description;
  $('#detail-facts').innerHTML=p.facts.map(([v,label])=>'<div><dt>'+v+'</dt><dd>'+label+'</dd></div>').join('');
  $('#specific').onclick=()=>{detail.close();showEnquiry(p.name);};
  $('#view-gallery').hidden=p!==projects[0];
  detail.showModal();
  detail.scrollTop=0;
}
$('#view-gallery').onclick=()=>detail.close();
$('#mayfields-details').onclick = () => showProject(projects[0]);
const visitDate=form.elements.visitDate;
$('#visit-mayfields').onclick = () => {
  $('#form-title').textContent='Request a visit';
  $('#preferred').hidden=false;
  visitDate.disabled=false;
  visitDate.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
  showEnquiry(projects[0].name);
};
const originalTitle=$('#form-title').innerHTML;
enquiry.addEventListener('close',()=>{
  $('#preferred').hidden=true;
  visitDate.disabled=true;
  $('#form-title').innerHTML=originalTitle;
});
const gallery = [
  ['mayfields','The courtyard','Mayfields courtyard and clubhouse'],
  ['terrace','Private terrace','The clubhouse seen from a private terrace at dusk'],
  ['pool','Rooftop pool','A pool overlooking palms and hills at sunset'],
  ['interior','Living and dining','An open living and dining room with full-height windows'],
  ['arrival','The arrival court','The landscaped entrance and covered drop-off'],
  ['pavilion','Garden pavilion','A quiet place to sit beside the clubhouse'],
  ['gardens','Landscaped walkways','Landscaped paths between the clubhouse and residences']
];
let frame=0;
const lightbox=$('#lightbox');
function showFrame(step) {
  const previous = frame;
  frame=(frame+step+gallery.length)%gallery.length;
  function paint(img,index){
    const [file,,alt]=gallery[index];
    img.src=path(file);img.alt=alt;
  }
  if(previous!==frame) {
    const main=$('.gallery-main');
    const old=main.querySelector('img:last-child');
    const incoming=new Image();
    paint(incoming,frame);
    main.replaceChildren(old,incoming);
    old.setAttribute('aria-hidden','true');
    incoming.decode().catch(()=>{}).then(()=>{
      if(incoming!==main.lastElementChild) return;
      if(reduceMotion.matches){old.remove();return;}
      const reveal=incoming.animate([
        {clipPath:'inset(0 100% 0 0)',transform:'scale(1.1)'},
        {clipPath:'inset(0 0 0 0)',transform:'scale(1)'}
      ],{duration:850,easing:'cubic-bezier(.76,0,.24,1)'});
      reveal.onfinish=()=>old.remove();
    });
  }
  $('#hotspots').hidden=frame!==0;
  $$('#gallery-choices button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===frame)));
  if(lightbox.open) paint($('#lightbox img'),frame);
  $('#gallery-caption').textContent=gallery[frame][1];
}
gallery.forEach(([image,title],i)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label','View '+title.toLowerCase());
  btn.innerHTML='<img loading="lazy" src="'+path(image)+'" alt="">';
  btn.onclick=()=>showFrame(i-frame);
  $('#gallery-choices').append(btn);
});
$$('[data-scene]').forEach(button=>button.onclick=()=>showFrame(Number(button.dataset.scene)-frame));
showFrame(0);
carousel($('#gallery'),showFrame);
carousel(lightbox,showFrame);
$('#expand').onclick=$('.gallery-main').onclick=()=>{lightbox.showModal();showFrame(0);};

const moments=$$('.daylight button');
function expandMoment(selected){
  for(const button of moments){
    const open=button===selected;
    button.setAttribute('aria-expanded',String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden=!open;
  }
}
for(const button of moments){
  button.onclick=()=>expandMoment(button.getAttribute('aria-expanded')==='true' ? null : button);
  button.addEventListener('keydown',event=>{
    if(event.key==='Escape')expandMoment(null);
  });
}
