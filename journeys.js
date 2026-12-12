'use strict';

const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const pageCover=$('.folio-cover img');
const historyRows=$$('.history .people div');
const timelinePhoto=$('.history-cover img');
const timelineYear=$('.history-cover figcaption');
const milestonePhotos=[null,null,'park','park','trade','luxuria','sector-5','industrial', 'journal19'];
let milestoneIndex=-1;
function updateHistory(){
  const reference=innerHeight*.48;
  let index=0;
  historyRows.forEach((row,i)=>{if(row.getBoundingClientRect().top<=reference) index=i;});
  if(index===milestoneIndex) return;
  milestoneIndex=index;
  historyRows.forEach((row,i)=>row.classList.toggle('current',index===i));
  timelineYear.textContent=historyRows[index].querySelector('dt').textContent;
  const photo=milestonePhotos[index];
  timelinePhoto.hidden=!photo;
  if(photo)timelinePhoto.src=path(photo);
  if(!motionPreference.matches){
    timelineYear.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:450});
    if(photo)timelinePhoto.animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:700,easing:'ease-out'});
  }
}
let pending=false;
function drawPage(){
  pending=false;
  const length=document.documentElement.scrollHeight-innerHeight;
  header.classList.toggle('scrolled',scrollY>45);
  header.style.setProperty('--read',length>0?Math.min(1,Math.max(0,scrollY/length)):0);
  if(pageCover) pageCover.style.setProperty('--depth',(motionPreference.matches?0:Math.min(pageCover.clientHeight*.06,scrollY*.09))+'px');
  if(historyRows.length)updateHistory();
}
function queuePage(){
  if(!pending){pending=true;requestAnimationFrame(drawPage);}
}
window.addEventListener('scroll',queuePage,{passive:true});
window.addEventListener('resize',queuePage);
motionPreference.addEventListener('change',queuePage);
new ResizeObserver(queuePage).observe(document.body);
drawPage();

const revealItems=$$('main .estate,.folio-intro,.folio-story:not(.history),.tour-link,.numbers,.stories a,.history .people>div,.folio-next');
const revealObserver=new IntersectionObserver(entries=>{
  let stagger=0;
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    revealObserver.unobserve(target);
    if(motionPreference.matches||target.matches(':focus-within'))continue;
    target.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
      {duration:740,delay:Math.min(stagger++,3)*65,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  }
});
revealItems.forEach(item=>revealObserver.observe(item));

const zoomPhoto=$('.full-photo');
if(zoomPhoto){
  $('.enlarge').onclick=()=>{
    const photo=zoomPhoto.querySelector('img');
    photo.src=pageCover.src;
    zoomPhoto.showModal();
    if(!motionPreference.matches)photo.animate([{transform:'scale(.94)'},{transform:'none'}],{duration:500,easing:'ease-out'});
  };
}

const queryInput=$('.find input');
if(queryInput){
  const cards=$$('main [data-group]');
  const grid=$('.estates');
  const more=$('.load-more');
  const reset=$('.reset-results');
  const counter=$('.result-count');
  let category='',limit=more?6:Infinity;
  function renderResults(resetLimit=true){
    if(resetLimit&&more)limit=6;
    const query=queryInput.value.trim().toLowerCase();
    let count=0;
    const wasVisible=new Set(cards.filter(c=>!c.hidden));
    cards.forEach(card=>{
      const match=(!category||card.dataset.group.split(' ').includes(category)) &&
        (card.textContent+' '+card.dataset.group).toLowerCase().includes(query);
      if(match) count++;
      card.hidden=!match||count>limit;
      if(!card.hidden&&!wasVisible.has(card))revealObserver.observe(card);
    });
    if(more)more.hidden=count<=limit;
    reset.hidden=count!==0;
    const noun=grid?(count===1?'project':'projects'):(count===1?'story':'stories');
    counter.textContent=count?(count>limit?limit+' of ':'')+count+' '+noun:'No matches. Try another search.';
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.value===category)));
  }
  filters.forEach(btn=>btn.onclick=()=>{
    category=btn.value;
    renderResults();
  });
  queryInput.addEventListener('input',()=>renderResults());
  reset.onclick=()=>{queryInput.value='';category='';renderResults();queryInput.focus();};
  if(more)more.onclick=()=>{
    const before=cards.filter(c=>!c.hidden).length;
    limit+=6;
    renderResults(false);
    cards.filter(c=>!c.hidden)[before]?.focus({preventScroll:true});
  };
  const views=$$('.switcher button');
  views.forEach((btn,index)=>btn.onclick=()=>{
    views.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    grid.classList.toggle('estate-list',index===1);
    if(!motionPreference.matches)grid.animate([{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'});
  });
  renderResults();
}

const photoSteps=$('.photo-steps');
if(photoSteps){
  const files=[pageCover.getAttribute('src'),...photoSteps.dataset.photos.split(' ')];
  let photoIndex=0;
  let ticket=0;
  async function stepPhoto(change){
    const key=++ticket;
    photoIndex=(photoIndex+change+files.length)%files.length;
    const source=files[photoIndex];
    const incoming=new Image();
    incoming.src=source;
    try{await incoming.decode();}catch{return;}
    if(ticket!==key)return;
    const shown=zoomPhoto.open?zoomPhoto.querySelector('img'):pageCover;
    if(!motionPreference.matches){
      const last=shown.cloneNode();
      last.removeAttribute('style');
      last.className='previous-photo';
      last.alt='';
      shown.after(last);
      const shift=last.animate([{clipPath:'inset(0)'},{clipPath:change>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:720,easing:'cubic-bezier(.65,0,.2,1)'});
      shift.finished.then(()=>last.remove());
    }
    pageCover.src=source;
    zoomPhoto.querySelector('img').src=source;
    photoSteps.querySelector('output').textContent=String(photoIndex+1).padStart(2,'0')+' / '+String(files.length).padStart(2,'0');
  }
  for(const parent of [photoSteps,zoomPhoto]){
    parent.querySelector('.prev').onclick=()=>stepPhoto(-1);
    parent.querySelector('.next').onclick=()=>stepPhoto(1);
    parent.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
        event.preventDefault();
        stepPhoto(event.key==='ArrowRight'?1:-1);
      }
    });
    const surface=parent===photoSteps?$('.folio-cover'):parent;
    let start;
    surface.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
    surface.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)*1.6)stepPhoto(dx<0?1:-1);
      start=null;
    },{passive:true});
  }
}

