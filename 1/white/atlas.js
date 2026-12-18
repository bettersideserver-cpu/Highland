// Viewports are in the same 520 x 297 coordinates on every supplied layout sheet.
// Irregular boundaries keep the adjacent feature lists outside the visible plan.
const floorSheets = [
  ['1','3', [
    [46,113,56,132,219,'113,56 245,56 245,128 224,128 224,154 213,154 213,275 123,275 123,200 113,200'],
    [46,325,56,157,219,'325,56 482,56 482,249 468,249 468,255 451,255 451,275 380,275 380,196 355,196 355,128 325,128'],
    [45,177,54,287,221]
  ]],
  ['2','3+1',[[48,115,56,136,219,'115,56 251,56 251,164 204,164 204,275 115,275'],[47,207,54,271,220]]],
  ['3','4',[
    [50,71,54,174,220,'137,54 245,54 245,160 197,160 197,274 71,274 71,96 137,96'],
    [49,147,55,298,215,'210,55 445,55 445,270 147,270 147,96 210,96']
  ]],
  ['4','4+1',[
    [52,308,55,173,219,'308,55 481,55 481,274 374,274 374,185 350,185 350,162 308,162'],
    [51,160,58,317,214,'160,58 436,58 436,85 477,85 477,257 448,257 448,272 160,272']
  ]],
  ['5','4+1',[[54,314,51,169,225,'314,51 483,51 483,167 434,167 434,276 322,276 322,155 314,155'],[53,128,51,329,227,'128,51 457,51 457,278 128,278 128,108 131,108 131,103 128,103']]],
  ['6','4+1',[
    [56,39,56,245,189,'39,56 284,56 284,245 151,245 151,205 99,205 99,193 65,193 65,180 39,180'],
    [56,318,56,165,219,'318,56 483,56 483,275 366,275 366,168 318,168'],
    [55,83,54,395,220,'83,54 478,54 478,274 138,274 138,182 83,182']
  ]],
  ['7 & 8','3',[[57,121,54,125,160],[57,274,56,209,223,'280,56 476,56 476,61 483,61 483,273 476,273 476,279 280,279 280,273 274,273 274,61 280,61']]]
]
const floorBox=$('.plan-art')
const towerButtons=all('.tower-row button')
const variants=$('.plan-modes')
let selectedTower=0
let selectedView=0
let drawingNumber=0
function showLayout(index,mode){
  if(index!==selectedTower){
    const views=['90.webp','24.jpg','17.jpg','25.jpg','23.jpg','63.jpg','88.webp']
    swap($('.plan-view'),'project/view-'+views[index],'')
  }
  selectedTower=index
  selectedView=mode
  const [tower,bhk,list]=floorSheets[index]
  const title=index===6?'Towers 07 & 08':'Tower 0'+tower
  const number=document.createElement('span')
  number.textContent=title.slice(title.indexOf(' ')+1)
  $('#plan-name').replaceChildren(title.split(' ')[0]+' ',number)
  $('#plan-bhk').textContent=bhk+' BHK'
  towerButtons.forEach((el,i)=>el.setAttribute('aria-pressed',index===i))
  const names=list.length===3?['Unit A','Unit B','Typical floor']:['Residence','Typical floor']
  if(variants.childElementCount!==names.length){
    variants.replaceChildren(...names.map((name,i)=>{
      const el=document.createElement('button')
      el.textContent=name
      el.onclick=()=>showLayout(selectedTower,i)
      return el
    }))
  }
  Array.from(variants.children).forEach((el,i)=>el.setAttribute('aria-pressed',mode===i))
  const [file,x,y,w,h,boundary]=list[mode]
  const label=title+' · '+bhk+' BHK · '+names[mode]
  const key='outline-'+(++drawingNumber)
  const crop=boundary?'<clipPath id="'+key+'"><polygon points="'+boundary+'"/></clipPath>':''
  const rectangle='<clipPath id="'+key+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath>'
  const mask='clip-path="url(#'+key+')"'
  const src='project/plan-'+file+'.jpg'
  const serial=drawingNumber
  const source=new Image()
  const display=()=>{
    if(serial!==drawingNumber)return
    floorBox.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(' ')+'" role="img" aria-label="'+label+'">'+(crop||rectangle)+'<image href="'+src+'" width="520" height="297" preserveAspectRatio="none" '+mask+'/></svg>'
    floorBox.setAttribute('aria-label','Enlarge '+label)
    if(!motion.matches)floorBox.firstChild.animate([
      {opacity:.15,clipPath:'inset(0 0 96% 0)',transform:'translateY(9px)'},
      {opacity:1,clipPath:'inset(0)',transform:'none'}
    ],{duration:610,easing:'cubic-bezier(.22,.72,.2,1)'})
    floorBox.disabled=false
    $('#see-plan').disabled=false
  }
  floorBox.disabled=$('#see-plan').disabled=true
  source.onload=display
  source.src=src
}
towerButtons.forEach((button,i)=>button.onclick=()=>showLayout(i,0))
showLayout(0,0)
floorBox.onclick=$('#see-plan').onclick=()=>{
  const svg=floorBox.firstChild.cloneNode(true)
  const clip=svg.querySelector('clipPath')
  if(clip){
    clip.id='zoom-outline'
    svg.querySelector('image').setAttribute('clip-path','url(#zoom-outline)')
  }
  picture.hidden=true
  canvas.append(svg)
  picture=svg
  $('.tools strong').textContent=svg.getAttribute('aria-label')
  viewer.showModal()
  zoom(0)
}
viewer.addEventListener('close',()=>{
  if(picture.tagName==='svg'){
    picture.remove()
    picture=canvas.querySelector('img')
    picture.hidden=false
  }
})
const places=all('.places button')
const markers=all('.pin')
function highlight(i){
  places.forEach((btn,n)=>btn.setAttribute('aria-pressed',i===n))
  markers.forEach((pin,n)=>pin.setAttribute('aria-pressed',i===n))
  const line=$('.connection')
  line.setAttribute('d',markers[i].dataset.path)
  if(!motion.matches && neighbourhoodVisible()){
    line.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1080,easing:'ease-in-out'})
  }
}
function neighbourhoodVisible(){
  return $('.map-art').getBoundingClientRect().top<innerHeight
}
places.forEach((btn,i)=>{
  const pin=markers[i]
  pin.onclick=btn.onclick=()=>highlight(i)
  pin.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      highlight(i)
    }
  }
})
highlight(0)
