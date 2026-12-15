const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const header = $('header')
function menu(open){
  header.classList.toggle('open',open)
  $('.menu').setAttribute('aria-expanded',open)
}
$('.menu').onclick=()=>menu(!header.classList.contains('open'))
header.onclick=e=>{if(e.target.closest('a')) menu(false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)})
const nav=all('header nav a')
const chapters=nav.map(link=>$(link.hash))
function destination(el){
  if(el.id==='overview' && getComputedStyle($('.opening-frame')).position==='sticky'){
    return $('.opening').getBoundingClientRect().bottom-$('.opening-frame').offsetHeight
  }
  return el.getBoundingClientRect().top-header.offsetHeight
}
all('a[href="#overview"]').forEach(link=>link.addEventListener('click',e=>{
  e.preventDefault()
  window.scrollTo({top:scrollY+destination($('#overview')),behavior:motion.matches?'instant':'smooth'})
}))
let queued=false
function scrollEffects(){
  queued=false
  const y=scrollY
  const inOpening=y<$('.opening').offsetHeight-header.offsetHeight
  const active=chapters.findLastIndex(el=>destination(el)<=60)
  header.classList.toggle('solid',y>50&&!inOpening)
  header.classList.toggle('glass',y>50&&inOpening)
  nav.forEach((link,i)=>{
    if(i===active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
addEventListener('scroll',()=>{
  if(!queued) requestAnimationFrame(scrollEffects)
  queued=true
},{passive:true})
addEventListener('resize',scrollEffects)
scrollEffects()
const observer=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
  if(isIntersecting){target.classList.add('shown');observer.unobserve(target)}
}),{threshold:.09})
all('.reveal').forEach(el=>observer.observe(el))

// Keep the current render visible until its replacement has decoded.
const pendingImages=new WeakMap()
function swap(box,src,alt){
  const next=new Image()
  next.alt=alt
  const request=Symbol()
  pendingImages.set(box,request)
  next.onload=async()=>{
    if(pendingImages.get(box)!==request)return
    const old=box.querySelector('img:last-of-type')
    old.after(next)
    if(!motion.matches){
      const residence=box.matches('.photo')
      await next.animate([{opacity:0},{opacity:1}],{
        duration:residence?1850:1150,easing:'cubic-bezier(.37,0,.22,1)'
      }).finished
    }
    if(pendingImages.get(box)===request) {
      for(const img of box.querySelectorAll("img")) if(img!==next) img.remove()
    }
  }
  next.src=src
}
const scenes=[
 ['99.webp','Highland Mayfields towers at dusk'],['87.webp','Arrival on Airport Road'],
 ['80.webp','Landscaped courtyard'],['63.jpg','Sky Villa terraces']
]
let scene=0
function slide(step){
  scene=(scene+step+scenes.length)%scenes.length
  swap($('.scenery'),'project/view-'+scenes[scene][0],scenes[scene][1])
  $('#count').textContent='0'+(scene+1)
  $('.rail').style.setProperty('--progress',(scene+1)/scenes.length)
}
all('.slider button').forEach((btn,i)=>btn.onclick=()=>slide(i?1:-1))
let start
$('.hero').addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
$('.hero').addEventListener('touchend',e=>{
  const end=e.changedTouches[0]
  if(start&&Math.abs(end.clientX-start.clientX)>Math.max(45,Math.abs(end.clientY-start.clientY)))slide(end.clientX<start.clientX?1:-1)
},{passive:true})
const rooms=all('details')
rooms.forEach((room,i)=>room.querySelector('summary').onclick=e=>{
  e.preventDefault()
  if(room.open)return
  rooms.forEach(item=>item.open=item===room)
  swap($('.photo'),'project/view-'+[23,33,63][i]+'.jpg',room.querySelector('summary').textContent.trim())
})

const viewer=$('#viewer')
const canvas=$('.canvas')
let picture=$('.canvas img')
let scale=1
function zoom(factor){
  const x=(canvas.scrollLeft+canvas.clientWidth/2)/canvas.scrollWidth
  const y=(canvas.scrollTop+canvas.clientHeight/2)/canvas.scrollHeight
  scale=Math.min(5,Math.max(1,scale*factor))
  picture.style.width=picture.style.height=(100*scale)+'%'
  picture.style.cursor=scale===5?'zoom-out':'zoom-in'
  canvas.scrollLeft=canvas.scrollWidth*x-canvas.clientWidth/2
  canvas.scrollTop=canvas.scrollHeight*y-canvas.clientHeight/2
}
function view(src,alt){
  picture.src=src
  picture.alt=$('.tools strong').textContent=alt
  viewer.showModal()
  zoom(0)
}
canvas.onclick=()=>zoom(scale===5?0:1.6)
all('.tools button').slice(0,2).forEach((b,i)=>b.onclick=()=>zoom(i?1.5:1/1.5))
$('.enlarge').onclick=()=>{
  const img=$('.photo img:last-of-type')
  view(img.src,img.alt)
}
all('[data-plan]').forEach(b=>b.onclick=()=>view('project/plan-'+b.dataset.plan+'.jpg',b.dataset.plan==='44'?'Site plan':'Location map'))
const amenities=[
 ['84.webp','The Pearl','Private dining, a café and banquet spaces at the clubhouse.'],
 ['29.jpg','Poolside','A swim at sunset, framed by palms.'],
 ['4.jpg','Fitness studio','Dedicated space for weight training and cardio.'],
 ['96.webp','Outdoor courts','A place for a game after work.'],
 ['32.jpg','Garden walks','Shaded paths and quiet corners to pause along the way.'],
 ['34.jpg','Music room','A room for practice and intimate performances.'],
 ['6.jpg','Badminton','An indoor court for play through the seasons.']
]
const reel=$('.amenities')
for(const [file,title,copy] of amenities){
  const btn=document.createElement('button')
  btn.className='amenity'
  btn.innerHTML='<div><img loading="lazy" src="project/view-'+file+'" alt=""></div><h3>'+title+'</h3><p>'+copy+'</p>'
  btn.onclick=()=>view('project/view-'+file,title)
  reel.append(btn)
}
all('.arrows button').forEach((btn,i)=>btn.onclick=()=>{
  const step=reel.children[1].offsetLeft-reel.children[0].offsetLeft
  const max=reel.scrollWidth-reel.clientWidth
  const pos=reel.scrollLeft
  const left=i?(pos>=max-2?0:pos+step):(pos<=2?max:pos-step)
  reel.scrollTo({left,behavior:motion.matches?'instant':'smooth'})
})
all('[data-contact]').forEach(btn=>btn.onclick=()=>{
  menu(false)
  const subject=btn.closest('details')?.querySelector('summary').textContent||'Site visit'
  $('#email').href='mailto:marketing@highlandlifespaces.com?subject='+encodeURIComponent('Highland Mayfields — '+subject)
  $('#contact').showModal()
})
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{
  const rect=d.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()
})
