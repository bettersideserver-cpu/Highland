// Scroll remains native. Interpolate only the image masks and type, never the document.
const opening=$('.opening'), roomStory=$('.residence-story'), club=$('.club-track')
const chapterMotion=matchMedia('(min-height:600px) and (prefers-reduced-motion:no-preference)')
const roomMotion=matchMedia('(min-height:640px) and (min-width:981px) and (prefers-reduced-motion:no-preference)')
const heading=$('#architecture-title')
const headingText=heading.textContent
heading.setAttribute('aria-label',headingText)
heading.replaceChildren(...Array.from(headingText,c=>{
  const span=document.createElement('span')
  span.textContent=c
  span.setAttribute('aria-hidden','true')
  return span
}))
const panels=all('.panels figure')
const sceneHero=$('.hero'), architecture=$('.architecture')
const choices=$('.choices'), expand=$('.enlarge')
const ease=(p,start=0,end=1)=>{
  const x=Math.min(1,Math.max(0,(p-start)/(end-start)))
  return x*x*(3-2*x)
}
const set=(el,key,value,unit='')=>el.style.setProperty('--'+key,Number(value.toFixed(4))+unit)
function openingAt(p){
  const vertical=ease(p,.1,.52), crop=ease(p,.19,.72), fade=ease(p,0,.28), caption=ease(p,.48,.83)
  set(opening,'hero-alpha',1-fade)
  set(opening,'rise',-55*fade,'px')
  set(opening,'title-visibility',ease(p,.39,.51))
  set(opening,'zoom',1+.18*ease(p,0,.78))
  set(opening,'side-cut',crop*34,'%')
  opening.style.setProperty('--top-cut','calc(var(--photo-top) * '+vertical+')')
  opening.style.setProperty('--base-cut','calc(var(--photo-bottom) * '+vertical+')')
  panels.forEach((panel,i)=>{
    const reveal=ease(p,.34+i*.09,.76+i*.1)
    set(panel,'mask',100*(1-reveal),'%')
    set(panel,'scale',1+.18*(1-reveal))
  })
  Array.from(heading.children).forEach((letter,i)=>set(letter,'letter',185*(1-ease(p,.42+i*.013,.65+i*.013)),'%'))
  set(opening,'note',caption)
  set(opening,'lift',35*(1-caption),'px')
  sceneHero.inert=chapterMotion.matches&&p>.27
  architecture.inert=chapterMotion.matches&&p<.55
}
function roomAt(p){
  const fold=ease(p,.21,.91), reveal=ease(p,.52,.86)
  set(roomStory,'arrival',ease(p,-.54,-.02))
  set(roomStory,'backing',ease(p,0,.2))
  set(roomStory,'text-alpha',1-ease(p,.18,.43))
  set(roomStory,'text-y',-65*ease(p,.18,.5),'px')
  set(roomStory,'rule-scale',ease(p,-.38,.13))
  set(roomStory,'fold',fold*50,'%')
  set(roomStory,'photo-shift',-fold*25,'%')
  set(roomStory,'tint',.48*(1-fold))
  set(roomStory,'choice-alpha',reveal)
  set(roomStory,'choice-y',(1-reveal)*44,'px')
  choices.inert=expand.inert=roomMotion.matches&&p<.56
}
function clubAt(p){
  const fill=ease(p,-.38,.69), title=ease(p,.24,.72)
  set(club,'vertical',12*(1-fill),'%')
  set(club,'horizontal',29*(1-fill),'%')
  set(club,'club-scale',1+.24*(1-fill))
  set(club,'club-alpha',title)
  set(club,'club-shift',45*(1-title),'px')
}
const plansSection=$('#plans')
const neighbourhood=$('#location')
function planAt(p){
  const reveal=ease(p,.08,.91)
  set(plansSection,'sheet-cut',100*(1-reveal),'%')

  set(plansSection,'tool-rise',40*(1-ease(p,0,.66)),'px')
  set(plansSection,'tool-alpha',ease(p,0,.53))
}
// Track the photo itself so the stacked mobile layout gets the same travel.
function photoAt(p){
  set(plansSection,'parallax',(p-.5)*20,'%')
  set(roomStory,'exit-y',roomMotion.matches?8*ease(p,.05,.53):0,'%')
  set(plansSection,'join',ease(p,.05,.14))
}
function mapAt(p){
  set(neighbourhood,'route-left',1-ease(p,.18,.76))
  set(neighbourhood,'pin-size',.8+.2*ease(p,.08,.35))
  set(neighbourhood,'map-y',25*(1-ease(p,0,.75)),'px')
}
// The scrubber and scroll share one value. After a manual change, interpolate
// from that choice towards the next scroll endpoint without a jump.
const lightStory=$('.light-story')
const dial=$('.orbit input')
const timeButtons=all('.times button')
const phases=all('.light-title h2 span')
let sun=0, scrollPhase=0, manual=null, fadeFrame=0, currentPhase=-1
function paintLight(value){
  sun=value
  set(lightStory,'night',value)
  set(lightStory,'dusk',.73*Math.sin(Math.PI*value)**2)
  set(lightStory,'x',100*value,'%')
  // Match the quadratic arc drawn in the SVG.
  set(lightStory,'y',100*(61-204*value*(1-value))/68,'%')
  const selected=Math.round(value*2)
  if(currentPhase!==selected){
    phases.forEach((phase,i)=>{
      phase.hidden=i!==selected
      timeButtons[i].setAttribute('aria-pressed',i===selected)
    })
    if(currentPhase>=0&&!motion.matches){
      phases[selected].animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'ease-out'})
    }
    currentPhase=selected
  }
  dial.value=Math.round(value*100)
  dial.setAttribute('aria-valuetext',phases[selected].textContent)
}
function lightAt(p){
  const t=chapterMotion.matches?ease(p,.08,.9):0
  set(lightStory,'arrival',ease(p,-.55,-.02))
  set(lightStory,'drift',motion.matches?1:1+.045*ease(p,-.48,1))
  if(t===scrollPhase)return
  scrollPhase=t
  if(!chapterMotion.matches)return
  if(fadeFrame){
    cancelAnimationFrame(fadeFrame)
    fadeFrame=0
    manual={at:t,value:sun}
  }
  if(!manual)return paintLight(t)
  const {at,value}=manual
  const mix=t===at ? value : t<at ? value*t/at : value+(1-value)*(t-at)/(1-at)
  paintLight(mix)
  if(t===0||t===1)manual=null
}
function setLight(value,animate){
  cancelAnimationFrame(fadeFrame)
  fadeFrame=0
  manual={at:scrollPhase,value}
  if(!animate||motion.matches)return paintLight(value)
  const start=performance.now(),initial=sun
  function advance(now){
    const f=Math.min(1,(now-start)/900)
    paintLight(initial+(value-initial)*ease(f))
    fadeFrame=f<1?requestAnimationFrame(advance):0
  }
  fadeFrame=requestAnimationFrame(advance)
}
timeButtons.forEach((button,i)=>button.onclick=()=>setLight(i/2,true))
dial.oninput=()=>setLight(dial.valueAsNumber/100,false)
paintLight(0)
const scenesOnScroll=[
  {el:opening,paint:openingAt,media:chapterMotion},
  {el:lightStory,paint:lightAt,media:chapterMotion},
  {el:roomStory,paint:roomAt,media:roomMotion},
  {el:club,paint:clubAt,media:chapterMotion},
  {el:plansSection,paint:planAt,media:chapterMotion,enter:true},
  {el:$('.plan-tools'),paint:photoAt,media:chapterMotion,through:true},
  {el:neighbourhood,paint:mapAt,media:chapterMotion,enter:true}
]
let animationFrame=0, lastTime=0
function draw(time,reset=false){
  animationFrame=0
  const step=1-Math.exp(-Math.min(35,Math.max(1,time-lastTime))/78)
  lastTime=time
  const bar=header.offsetHeight
  const positions=scenesOnScroll.map(({el,media,enter,through},i)=>{
    if(!media.matches)return through ? .5 : 1
    const rect=el.getBoundingClientRect()
    if(through)return Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight-bar+rect.height)))
    if(enter){
      const windowHeight=innerHeight-bar
      const travel=el===neighbourhood&&innerWidth>900 ? windowHeight+Math.max(0,rect.height-windowHeight)*.66 : windowHeight
      return Math.min(1,Math.max(0,(innerHeight-rect.top)/travel))
    }
    const top=i?bar:0
    return Math.max(-.55,Math.min(1,(top-rect.top)/Math.max(1,rect.height-el.firstElementChild.offsetHeight)))
  })
  let again=false
  scenesOnScroll.forEach((scene,i)=>{
    const target=positions[i]
    if(scene.value===target&&!reset)return
    const diff=target-scene.value
    if(reset||!scene.media.matches||Math.abs(diff)<.001||Math.abs(diff)>.85)scene.value=target
    else{scene.value+=diff*step;again=true}
    scene.paint(scene.value)
  })
  if(again)requestDraw()
}
function requestDraw(){
  if(!animationFrame)animationFrame=requestAnimationFrame(draw)
}
function resetDraw(){
  cancelAnimationFrame(animationFrame)
  draw(performance.now(),true)
}
addEventListener('scroll',requestDraw,{passive:true})
addEventListener('resize',resetDraw)
motion.addEventListener('change',resetDraw)
resetDraw()
