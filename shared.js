'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const path = name => 'assets/' + name + '.webp';
const projects = [
  {
    name:'Highland Mayfields', location:'Mohali, Punjab', category:'Residential', image:'mayfields', detail:'aerial',
    description:'On Airport Road in Sector 118, residences open onto landscaped gardens, with three clubhouses and more than 15 sports facilities. Choose from three- and four-bedroom apartments, Earth Villas and Sky Villas.',
    facts:[['15','Acres'],['85+','Amenities']]
  },
  {
    name:'Highland Luxuria', location:'Zirakpur, Punjab', category:'Residential', image:'luxuria',
    description:'A gated neighbourhood on High Ground Road with just 41 villas. Each home occupies a 150-square-yard plot, with 16 families per acre across the community.',
    facts:[['2.5','Acres'],['41','Villas']]
  },
  {
    name:'IT Building Graphene', location:'Panchkula, Haryana', category:'Commercial', image:'graphene',
    description:'A dedicated office building in Panchkula’s IT Park. Completed in 2012, Graphene provides workspace for technology companies and other businesses in the Tricity region.',
    facts:[['2012','Year delivered'],['IT Park','Location']]
  },
  {
    name:'Sylvana Hotel', location:'Kasauli, Himachal Pradesh', category:'Hospitality', image:'sylvana',
    description:'A nine-bedroom hillside retreat surrounded by woodland in Kasauli. The villa sits at an elevation of around 5,000 feet, with views across the mountains.',
    facts:[['9','Bedrooms'],['2011','Year established']]
  },
  {
    name:'Highland Industrial City', location:'Lalru, Punjab', category:'Industrial', image:'industrial',
    description:'An integrated township near NH-44 with industrial plots, commercial spaces and housing. Plots range from approximately 500 to 5,000 square yards, served by roads up to 80 feet wide.',
    facts:[['100+','Acres'],['2025','Year launched']]
  },
  {
    name:'The Empire Gedi Route', location:'Rajpura–Patiala Highway, Punjab', category:'Commercial', image:'empire',
    description:'A six-acre destination on NH-7 that brings restaurants, shops and entertainment together along the route between Rajpura and Patiala.',
    facts:[['6','Acres'],['NH-7','Highway']]
  },
  {
    name:'Highland Park Rise & Terrace', location:'Zirakpur, Punjab', category:'Residential', image:'park',
    description:'An 11-acre residential community on Highland Park Road with two-, three- and four-bedroom homes ranging from 1,590 to 2,180 square feet.',
    facts:[['11','Acres'],['2016','Year launched']]
  },
  {
    name:'The Orchid Hotel', location:'Zirakpur, Punjab', category:'Hospitality', image:'orchid',
    description:'The Orchid opened at Tricity Trade Tower in April 2025. Guests can choose from five room categories and four dining venues, with private balconies in select rooms.',
    facts:[['122','Rooms'],['4','Dining venues']]
  },
  {
    name:'Tricity Trade Tower', location:'Zirakpur, Punjab', category:'Commercial', image:'trade',
    description:'Located on the Patiala–Zirakpur Road, Tricity Trade Tower brings offices, automotive businesses and hospitality together in a single development.',
    facts:[['2012','Year delivered']]
  }
];
projects.push({name:'Highland Kingsfield',location:'Morinda, Punjab',image:'sector-1'},
  {name:'Mewsgate',location:'Kharar, Punjab',image:'sector-5'});
const header = $('#mast'), menu = $('.hamburger');
function setMenu(open) {
  if(!open) toggleProjects(false);
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('header') || event.target.closest('nav a,header .brand')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {setMenu(false); menu.focus();}
});

const trigger=$('#project-trigger'), collections=$('#collections');
function toggleProjects(open){
  collections.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
  header.classList.toggle('browsing',open);
}
trigger.onclick=()=>toggleProjects(collections.hidden);
$('#collections button').onclick=()=>{toggleProjects(false);trigger.focus();};
header.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !collections.hidden){
    event.stopPropagation();
    toggleProjects(false);
    trigger.focus();
  }
});
header.addEventListener('focusout',event=>{
  if(!header.contains(event.relatedTarget) && event.relatedTarget) setMenu(false);
});
document.addEventListener('click',event=>{
  if(!event.target.closest('#project-trigger,#collections'))toggleProjects(false);
});
const enquiry=$('#inquiry');
for(const dialog of $$('dialog')){
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
  });
}
const form=$('#contact-form');
projects.forEach(p=>form.elements.project.add(new Option(p.name,p.name)));
function showEnquiry(name='General enquiry'){
  setMenu(false);
  form.elements.project.value=name;
  enquiry.showModal();
  enquiry.scrollTop=0;
}
$$('[data-enquire]').forEach(btn=>btn.onclick=()=>showEnquiry(btn.dataset.enquire || document.body.dataset.project));
const phone=form.elements.phone;
phone.oninput=()=>{
  const count=phone.value.replace(/\D/g,'').length;
  phone.setCustomValidity(count<7||count>15?'Enter a phone number with 7 to 15 digits.':'');
};
form.onsubmit=e=>{
  e.preventDefault();
  const data = new FormData(form);
  const visitRequest=data.has('visitDate');
  const subject = (visitRequest ? 'Visit request – ' : 'Highland Lifespaces – ')+data.get('project');
  const body = ['Hello Highland Lifespaces,','',visitRequest ? ['I would like to arrange a visit. Please contact me to confirm a time.',data.get('visitDate') && 'Preferred date: '+data.get('visitDate'),data.get('message').trim()].filter(Boolean).join('\r\n') : data.get('message').trim() || 'Please contact me about my enquiry.','','Project: '+data.get('project'),'Name: '+data.get('name').trim(),'Phone: '+data.get('phone')].join('\r\n');
  location.href='mailto:contact@highlandlifespaces.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
};

const filters=$$('.catalog-filters button');
filters.forEach(btn=>btn.onclick=()=>{
  filters.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
  document.querySelectorAll('[data-group]').forEach(item=>{
    item.hidden=!!btn.value && !item.dataset.group.split(' ').includes(btn.value);
  });
});
