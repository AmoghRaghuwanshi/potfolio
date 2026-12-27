import '../fonts.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '../style.css';
import './reader.css';
import { profile } from '../profile.js';
import { entries } from './entries.js';
import { readingPosition } from './flow.js';
import { coverArt, chapterArt, plateArt } from './prints.js';

const $ = selector => document.querySelector(selector);
const number = n => String(n).padStart(2,'0');
const photos = JSON.parse($('#photos').textContent);
const media = entries.map(entry => {
  const files=photos[entry.id] || [];
  if(!files.length && entry.screenshot) return ['../'+entry.screenshot];
  return files;
});
const contents=$('#contents'), gallery=$('#gallery');
const stories=$('#stories'), stage=$('#stage');
const prev=$('#prev'), next=$('#next'), motionButton=$('#motion');

stories.insertAdjacentHTML('beforeend',entries.map((entry,i)=>`
  <section id="${entry.id}" tabindex="-1" aria-labelledby="title-${i}">
    <div class="copy">
      <div class="label"><b>${number(i+1)}</b> / ${entry.event} · ${entry.category}</div>
      <h2 id="title-${i}">${entry.title}<br><em>${entry.accent}</em></h2>
      <p>${entry.story}</p>
      <div class="lesson">
        <div class="label"><span aria-hidden="true">✳</span> What I learned</div>
        <p>${entry.lesson}</p>
      </div>
      ${media[i].length ? `<button class="text-link view" data-entry="${i}" aria-haspopup="dialog">${photos[entry.id]?.length ? 'View photos ('+media[i].length+')' : 'View project screenshot'} ↗</button>` : ''}
      ${i===entries.length-1 ? `<div class="end"><a class="text-link" href="../">← Back to portfolio</a><a class="text-link" href="${profile.linkedin}recent-activity/all/" target="_blank" rel="noopener noreferrer">LinkedIn posts ↗</a></div>` : ''}
    </div>
  </section>`).join(''));

const sections=Array.from(stories.children);
$('.start').href='#'+entries[0].id;
$('#total').textContent=number(entries.length);
$('#ticks').innerHTML='<i></i>'.repeat(entries.length);
const ticks=Array.from($('#ticks').children);
$('#contents ol').innerHTML=sections.map((section,i)=>`
  <li><a href="#${section.id}"><span>${number(i)}</span>${i ? entries[i-1].event+' · '+entries[i-1].result : 'Cover'} <span>↘</span></a></li>`).join('');
$('#index').onclick=()=>contents.showModal();
contents.querySelectorAll('a').forEach(a=>a.onclick=()=>contents.close());
for(const dialog of [contents,gallery]) {
  dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close();
  });
}

let album=0, slide=0;
function showPhoto(offset) {
  const files=media[album];
  slide=(slide+offset+files.length)%files.length;
  const caption=entries[album].event+' · '+entries[album].result+' — '+(slide+1)+' / '+files.length;
  $('#gallery img').alt=caption;
  $('#gallery img').src=files[slide];
  $('#gallery span').textContent=caption;
  $('#previous-photo').disabled=$('#next-photo').disabled=files.length===1;
}
function openGallery(index) {
  album=index;
  slide=0;
  showPhoto(0);
  gallery.showModal();
}
stories.querySelectorAll('.view').forEach(button=>button.onclick=()=>openGallery(Number(button.dataset.entry)));
$('#previous-photo').onclick=()=>showPhoto(-1);
$('#next-photo').onclick=()=>showPhoto(1);
gallery.onkeydown=e=>{
  if(e.key==='ArrowLeft') showPhoto(-1);
  if(e.key==='ArrowRight') showPhoto(1);
};

// Reuse the same printed surfaces for both renderers. Retain a small window
// around the current chapter and fetch full albums only when opened.
const prints=new Map();
let book, active=-1, lastPosition=-1, frame=0;
function art(key) {
  if(prints.has(key)) return prints.get(key);
  const index=Number(key.match(/\d+/)?.[0])-1;
  const entry=entries[index];
  let print;
  if(key==='cover') print=coverArt();
  else if(key.startsWith('left')) print=chapterArt(entry,index);
  else {
    print=plateArt(entry,index);
    if(media[index].length) {
      const image=new Image();
      image.onload=()=>{
        if(prints.get(key)!==print) return;
        prints.set(key,plateArt(entry,index,image));
        book?.invalidate();
        if(active===index+1) showFlat();
      };
      image.src=media[index][0];
    }
  }
  prints.set(key,print);
  if(prints.size>8) prints.delete(prints.keys().next().value);
  return print;
}
const flat=document.createElement('div');
flat.className='flat';
stage.append(flat);
function showFlat() {
  if(stage.classList.contains('ready')) return;
  if(active===0) flat.replaceChildren(art('cover'));
  else flat.replaceChildren(art('left'+active),art('right'+active));
}

const preference=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!preference.matches;
function setMotion(on) {
  motion=on;
  document.documentElement.classList.toggle('reduced-motion',!on);
  motionButton.setAttribute('aria-pressed',String(!on));
  motionButton.textContent=on ? 'Motion: on ◉' : 'Motion: off ○';
  lastPosition=-1;
  schedule();
}
preference.onchange=e=>setMotion(!e.matches);
motionButton.onclick=()=>setMotion(!motion);
setMotion(motion);

function update() {
  frame=0;
  const top=parseFloat(getComputedStyle(stories).paddingTop);
  const bottom=$('.reader').getBoundingClientRect().top;
  const position=readingPosition(sections.map(s=>s.getBoundingClientRect()),top,bottom,motion);
  if(lastPosition===position) return;
  lastPosition=position;
  const selected=Math.round(position);
  if(active!==selected) {
    active=selected;
    $('#current').textContent=number(active);
    ticks.forEach((tick,i)=>tick.classList.toggle('read',i<active));
    prev.disabled=active===0;
    next.disabled=active===entries.length;
    stage.classList.toggle('zoom',!!media[active-1]?.length);
    contents.querySelectorAll('li a').forEach((a,i)=>{
      if(i===active) a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    });
    showFlat();
  }
  book?.setPosition(position,motion);
}
function schedule() {
  if(!frame) frame=requestAnimationFrame(update);
}
function go(index) {
  sections[index]?.scrollIntoView({block:'start'});
}
prev.onclick=()=>go(active-1);
next.onclick=()=>go(active+1);
stage.onclick=()=>{
  if(media[active-1]?.length) openGallery(active-1);
};
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
new ResizeObserver(schedule).observe(stories);
update();

async function init() {
  await document.fonts.ready;
  prints.clear();
  showFlat();
  try {
    const {createBook}=await import('./book.js');
    book=createBook(stage,art,ready=>{
      stage.classList.toggle('ready',ready);
      if(!ready) showFlat();
    });
    book.setPosition(lastPosition,motion);
  } catch {
    showFlat();
  }
}
init();
