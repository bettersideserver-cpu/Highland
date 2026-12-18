(() => {
// Coordinates are in the half-resolution aerial view. No layer crosses the high-rise cluster.
const stage=document.querySelector('.township-stage')
const photo=stage.querySelector('img')
const button=document.querySelector('.cinema-bar button')
const projects=[
 ['Parkrise','Residential','Zirakpur','Low-rise apartments arranged around a shared garden.',539,252],
 ['Mewsgate','Residential & commercial','Kharar','Apartments and street-facing showrooms share a tree-lined address.',1236,306],
 ['Tricity Trade Tower','Commercial','Zirakpur','A glass-fronted office tower with views across the city.',143,376],
 ['Sylvana Hotel','Hospitality','Kasauli','A boutique hillside hotel tucked among the trees.',1122,280],
 ['Gedi Route','Commercial','Rajpura','A curved retail promenade wraps around an open-air plaza.',166,240],
 ['Kingsfield','Mixed-use','Morinda','An upcoming neighbourhood bringing homes and shops together.',1276,470],
 ['Mayfields','Residential','Mohali','3 and 4 BHK homes, Earth Villas and Sky Villas in Sector 118.',718,206]
]
const hero=stage.closest('.township')
hero.insertAdjacentHTML('beforeend','<div class="project-note" aria-live="polite" aria-atomic="true"><div class="note-meta"></div><div class="note-name"></div><div class="note-text"></div></div><svg class="project-trace" aria-hidden="true"><path pathLength="1"/><circle r="8"/><circle r="3"/></svg>')
const note=hero.querySelector('.project-note'),trace=hero.querySelector('.project-trace')
let active=null
function connect(){
  if(!active)return
  const bounds=hero.getBoundingClientRect(),s=stage.getBoundingClientRect()
  const [, , , ,u,v]=projects[active.index]
  const x=s.left-bounds.left+s.width*u/1344,y=s.top-bounds.top+s.height*v/756
  const startY=note.getBoundingClientRect().bottom-bounds.top+10
  let from=Math.max(bounds.width*.36,Math.min(bounds.width*.64,x))
  const path=trace.querySelector('path')
  path.setAttribute('d','M'+from+' '+startY+' H'+x+' V'+(y-9))
  trace.querySelectorAll('circle').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y)})
}
new ResizeObserver(connect).observe(hero)
function bindProject(hit,index,art){
  const [name,type,place,description]=projects[index]
  hit.setAttribute('aria-label',name+', '+place+'. '+description)
  hit.setAttribute('aria-pressed','false')
  function set(on){
    hit.setAttribute('aria-pressed',String(on))
    if(art)art.style.opacity=on?'0':'1'
  }
  function select(){
    if(active?.hit===hit)return
    active?.set(false)
    active={hit,index,set}
    set(true)
    note.children[0].textContent=type+'   ·   '+place
    note.children[1].textContent=name
    note.children[2].textContent=description
    hero.classList.add('view-project')
    connect()
    if(!motion.matches){
      note.getAnimations().filter(a=>!a.transitionProperty).forEach(a=>a.cancel())
      note.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:580,easing:'ease-out'})
      trace.querySelector('path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:730,easing:'ease-out'})
    }
  }
  function clear(){
    if(active?.hit!==hit)return
    active=null;set(false)
    note.getAnimations().forEach(a=>a.cancel())
    hero.classList.remove('view-project')
  }
  hit.onpointerenter=e=>{if(e.pointerType==='mouse')select()}
  hit.onpointerleave=e=>{if(e.pointerType==='mouse')clear()}
  hit.onfocus=()=>{if(hit.matches(':focus-visible'))select()}
  hit.onblur=clear
  hit.onclick=e=>{if(e.pointerType!=='mouse'&&e.detail>0&&active?.hit===hit)clear();else select()}
  hit.onkeydown=e=>{if(e.key==='Escape')clear()}
}
document.addEventListener('pointerdown',e=>{if(active&&e.target!==active.hit){active.set(false);active=null;hero.classList.remove('view-project')}})

const plots=[
  [0,[493,258,508,257,508,248,521,248,540,250,541,241,560,243,571,237,578,237,579,245,593,247,592,287,533,304,493,288]],
  [850,[1209,286,1222,286,1222,282,1255,284,1257,292,1265,295,1265,300,1295,310,1296,315,1325,322,1326,333,1338,341,1337,397,1316,404,1316,430,1116,430,1116,351,1125,349,1125,340,1138,340,1138,336,1152,337,1165,343,1165,349,1178,349,1178,341,1191,341,1191,337,1208,338]],
  [1750,[73,425,91,421,91,384,160,356,186,357,187,432,233,428,255,442,139,519,75,517]],
  [2600,[1078,281,1097,261,1167,277,1175,303,1153,311,1081,293]],
  [3450,[46,301,69,281,69,263,115,219,157,218,187,223,189,229,265,251,264,282,231,302]],
  [4450,[1234,481,1241,451,1253,448,1305,477,1301,511,1293,507,1296,484,1275,473,1270,501,1259,495,1261,468,1249,463,1244,485]]
]
function surface(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas.getContext('2d')
}
function build([delay,points],index,assets){
  const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
  const x=Math.min(...xs)-9,y=Math.min(...ys)-9
  const w=(Math.max(...xs)-x+9)*2,h=(Math.max(...ys)-y+9)*2
  const [draft,land]=assets[index]
  const out=surface(w,h)
  Object.assign(out.canvas.style,{left:x/13.44+'%',top:y/7.56+'%',width:w/26.88+'%',height:h/15.12+'%'})

  const hit=document.createElement('button')
  hit.type='button'
  hit.className='building-hit'

  hit.setAttribute('aria-pressed','false')
  hit.style.cssText=out.canvas.style.cssText
  hit.style.clipPath='polygon('+xs.map((u,i)=>((u-x)*200/w)+'% '+((ys[i]-y)*200/h)+'%').join(',')+')'
  out.canvas.style.transition='opacity .9s cubic-bezier(.25,.55,.3,1)'
  bindProject(hit,index,out.canvas)
  stage.append(out.canvas,hit)
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let previous=-1
  return time=>{
    const t=Math.max(0,Math.min(2700,time-delay))
    if(previous===t)return
    previous=t
    out.clearRect(0,0,w,h)

    function wipe(amount){
      const edge=h*(1.16-1.32*amount)
      const grad=out.createLinearGradient(0,edge-h*.16,0,edge+h*.16)
      grad.addColorStop(0,'transparent');grad.addColorStop(1,'black')
      out.globalCompositeOperation='destination-out';out.fillStyle=grad
      out.fillRect(0,0,w,h);out.globalCompositeOperation='source-over'
    }
    if(t>=2700)out.drawImage(draft,0,0)
    if(t<2700){out.globalAlpha=.52;out.drawImage(land,0,0);out.globalAlpha=1;wipe(ease(t/2700))
      // Restore the exposed sketch underneath the clearing landscape.
      out.globalCompositeOperation='destination-over';out.drawImage(draft,0,0);out.globalCompositeOperation='source-over'
    }

  }
}
button.style.display='none'
const motion=matchMedia('(prefers-reduced-motion:reduce)')
async function startReveal(){

  stage.style.visibility='hidden'
  try{
    const assets=plots.map((_,i)=>['sketch','land'].map(kind=>{
      const img=new Image()
      img.src='hero/site-'+i+'-'+kind+'.webp'
      return img
    }))
    await Promise.all([photo,...assets.flat()].map(img=>img.decode()))
    const layers=plots.map((plot,index)=>build(plot,index,assets))
    const centre=document.createElement('button')
    centre.className='building-hit'
    centre.type='button'
    centre.style.cssText='inset:0;width:100%;height:100%;clip-path:polygon(20.3% 33%,35.5% 28%,35.5% 43%,44.5% 43%,44.5% 26%,53% 24.5%,62% 26%,62% 47%,63.4% 47%,63.4% 33%,75.5% 35%,75.5% 59%,63.4% 54%,62% 50%,44.5% 50%,35.5% 56%,30% 70%,26% 70%,20.3% 64%)'
    bindProject(centre,6)
    stage.append(centre)
    let elapsed=0,origin=performance.now()+Math.max(650,3400-performance.now()),id
    const duration=7150
    function render(t){layers.forEach(draw=>draw(t))}
    function state(name,path){
      button.setAttribute('aria-label',name+' reveal')
      button.querySelector('path').setAttribute('d',path)
    }
    function tick(now){
      elapsed=Math.max(0,now-origin)
      render(elapsed)
      if(elapsed<duration)id=requestAnimationFrame(tick)
      else {id=0;state('Replay','M3 4v6h6 M3 10a9 9 0 1 1 2 8')}
    }
    button.onclick=()=>{
      if(id){
        cancelAnimationFrame(id);id=0;state('Resume','M6 4L19 12L6 20Z')
      }else{
        origin=performance.now()-(elapsed>=duration?0:elapsed)
        state('Pause','M8 5v14M16 5v14');id=requestAnimationFrame(tick)
      }
    }
    if(motion.matches){render(duration);return}
    render(0);button.style.display='';state('Pause','M8 5v14M16 5v14')
    id=requestAnimationFrame(tick)
    motion.addEventListener('change',()=>{cancelAnimationFrame(id);render(duration);button.style.display='none'})
  }finally{stage.style.visibility=''}
}
startReveal().catch(error=>console.warn("Hero artwork could not load",error))



})()
