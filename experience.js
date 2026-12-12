'use strict';
const playback = $('.playback');
const timeline = $('.playback circle');
const background = $('#hero-video');
let paused = reduceMotion.matches, inView = true;

function syncPlayback(){
  updateControl();
  if(paused || !inView || document.hidden || $('dialog[open]')) background.pause();
  else background.play().catch(error=>{
    if(error.name !== 'AbortError') { paused=true; updateControl(); }
  });
}
function updateControl(){
  document.body.classList.toggle('film-still',paused);
  playback.classList.toggle('stopped',background.paused);
  playback.setAttribute('aria-label',background.paused ? 'Play background video' : 'Pause background video');
}
// Follow decoded frames so stalls and loop restarts never advance the title early.
function updateTitle(time=background.currentTime){
  if(!Number.isFinite(background.duration)) return;
  // Let the sunset linger while the type resolves, then return to normal at the cut.
  const closing = time >= 6;
  const rate = closing && !reduceMotion.matches ? 0.65 : 1;
  if(background.playbackRate !== rate) background.playbackRate = rate;
  // Reveal once per page load, independently of subsequent video loops.
  if(closing) document.body.classList.add('legacy-title');
  timeline.style.strokeDashoffset=1-time/background.duration;
}
if(background.requestVideoFrameCallback){
  background.requestVideoFrameCallback(function frame(_,info){
    updateTitle(info.mediaTime);
    background.requestVideoFrameCallback(frame);
  });
} else background.addEventListener('timeupdate',()=>updateTitle());
background.addEventListener('seeked',()=>updateTitle());
background.addEventListener('error',()=>{paused=true;updateControl();});
background.addEventListener('play',()=>{
  if(paused) background.pause();
  updateControl();
});
background.addEventListener('pause',updateControl);
playback.onclick=()=>{paused=!background.paused;syncPlayback();};
document.addEventListener('visibilitychange',syncPlayback);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncPlayback();},{threshold:.2}).observe(hero);
const modalWatch=new MutationObserver(syncPlayback);
$$('dialog').forEach(dialog=>modalWatch.observe(dialog,{attributes:true,attributeFilter:['open']}));
reduceMotion.addEventListener('change',()=>{paused=reduceMotion.matches;syncPlayback();motionFrame();});
updateControl();
updateTitle();
syncPlayback();

const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('arrived');
    reveal.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -4% 0px'});
function observeReveal(elements){
  elements.forEach((el,index)=>{
    el.classList.add('appear');
    if(el.classList.contains('card')) el.style.setProperty('--delay',index%2 ? '.08s':'0s');
    reveal.observe(el);
  });
}
observeReveal($$('.daily-heading,.daylight figure,.legacy-copy,.archive-notes,.section-top,.mayfields-intro,.planet-title,.practice-index,.contact>div'));
const milestones = [
  [projects[3], 'A nine-bedroom retreat in the hills of Kasauli.'],
  [projects[6], 'Families moved into Highland Park Terraces in Zirakpur.'],
  [projects[7], 'The Orchid welcomed its first guests at Tricity Trade Tower.']
];
const archiveImage = $('.archive img');
$$('.milestones button').forEach((button, index, buttons) => {
  button.onclick = () => {
    const [project, description] = milestones[index];
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $('.archive-year').textContent = button.querySelector('time').textContent;

    $('.era p').textContent = description;
    archiveImage.src = path(project.image);
    archiveImage.alt = project.name;
    $('.archive figcaption').textContent = project.location;
    if (!reduceMotion.matches) {
      archiveImage.animate([{clipPath:'inset(0 100% 0 0)',transform:'scale(1.06)'},{clipPath:'inset(0)',transform:'scale(1)'}],{duration:680,easing:'cubic-bezier(.22,1,.36,1)'});
      $('.era').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:420});
    }
  };
});
const portrait=$('.story-photo'), tour=$('.tour');
const gallerySection=$('#gallery'), landscape=$('#sustainability');
const garden=$('.green-building'), visit=$('#contact');
let queued=false;
const clamp=value=>Math.min(1,Math.max(0,value));
// Use viewport positions, not elapsed time, so each transition reverses on the way up.
function progress(top, start, finish) {
  const t=clamp((start-top)/(start-finish));
  return t*t*(3-2*t);
}
function motionFrame(){
  queued=false;
  const height=innerHeight;
  const still=reduceMotion.matches;
  const opening=hero.getBoundingClientRect(), story=portrait.getBoundingClientRect();
  const project=gallerySection.getBoundingClientRect(), planet=landscape.getBoundingClientRect();
  const gardenBox=garden.getBoundingClientRect(), contact=visit.getBoundingClientRect();
  // The tour ends flush with its section. Measure before the scale transform.
  const tourTop=project.bottom-tour.offsetHeight;
  if(opening.bottom>=-100 || still){
    const y=still?0:Math.max(0,-opening.top);
    hero.style.setProperty('--depth',y*.27+'px');
    hero.style.setProperty('--copy-offset',y*-.09+'px');
  }
  if(still) {
    portrait.style.removeProperty('--drift');
    return;
  }
  if(story.bottom>=-100 && story.top<=height+100){
    const entrance=progress(story.top,height*.99,height*.28);
    const offset=clamp((height-story.top)/(height+story.height))-.5;
    portrait.style.setProperty('--drift',offset*12+'%');
    portrait.parentElement.style.setProperty('--arch',entrance);
  }
  for(const [element,box] of [[gallerySection,project],[visit,contact]]){
    if(box.top>height+150 || box.bottom<0) continue;
    const arrival=progress(box.top,height*1.06,height*.31);
    element.style.setProperty('--crest',1-arrival);
    element.style.setProperty('--thread',progress(box.top,height*1.12,height*.68));
  }
  if(project.bottom>=-100 && tourTop<=height+100){
    const enter=progress(tourTop,height,height*.36);
    const leave=progress(project.bottom,height*.46,0);
    tour.style.setProperty('--frame',1-enter+leave*.52);
  }
  if(planet.top<=height+100 && planet.bottom>=-100){
    landscape.style.setProperty('--thread',progress(planet.top,height,height*.6));
    const opening=progress(gardenBox.top,height*.99,height*.34);
    const travel=clamp((height-gardenBox.top)/(height+gardenBox.height));
    garden.style.setProperty('--bloom',opening);
    garden.style.setProperty('--orbit',travel*145+'deg');
    landscape.style.setProperty('--contour', (travel-.5)*10+'%');
  }
}
function scheduleMotion(){
  if(!queued){queued=true;requestAnimationFrame(motionFrame);}
}
window.addEventListener('scroll',scheduleMotion,{passive:true});
window.addEventListener('resize',scheduleMotion);
window.addEventListener('load',motionFrame);
new ResizeObserver(scheduleMotion).observe(landscape);
motionFrame();
