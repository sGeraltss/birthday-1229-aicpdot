const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const stories = [
  // 重庆原味老火锅 · https://www.ywxsj.com/uploads/20260410/e5281b2c97c45802992b83ea7b1c13aa.webp
  {title:'徐升记火锅',alt:'徐升记重庆原味老火锅，红汤翻滚，四周铺满红辣椒',src:'xushengji.webp',text:''},
  {title:'源麦甜',alt:'插着生日蜡烛的草莓蛋糕',text:'你负责闭上眼睛许愿，我负责举稳手机，拍下你睁开眼笑的那一秒。',x:'50%'},
  {title:'我的终身使用权',breakAt:2,alt:'路灯照亮了铺满初雪的小路',text:'下雪那天，想和你绕一点远路。两个人的手，揣在同一个口袋里。',x:'-51.33%'}
];

const chapters=all('.page'),nav=$('nav'),back=$('.back');
let pageIndex=0,timer=0,gesture=null,autoTried=false;
chapters.forEach((page,i)=>{
  const a=document.createElement('a');
  a.href='#'+page.id;
  a.setAttribute('aria-label',page.getAttribute('aria-label'));
  a.innerHTML='<svg aria-hidden="true"><use href="#heart"/></svg>';
  nav.append(a);
});
function route(){
  clearTimeout(timer);
  const legacyPhoto={'#close':'1','#little':'6','#rain':'8'}[location.hash];
  if(legacyPhoto){
    book.frame=filmPhotos.findIndex(btn=>btn.dataset.pic===legacyPhoto);
    history.replaceState(null,'','#hoods');
  }
  all('dialog[open]').forEach(d=>d.close());
  $('#candles').classList.remove('out');
  player.hidden=true;
  pageIndex=Math.max(0,chapters.findIndex(p=>p.id===location.hash.slice(1)));
  chapters.forEach((page,i)=>{
    page.hidden=i!==pageIndex;
    page.classList.toggle('enter',!page.hidden&&location.hash!=='');
    if(page.hidden)nav.children[i].removeAttribute('aria-current');
    else nav.children[i].setAttribute('aria-current','page');
  });
  // Fetch this spread and warm up the next after the cover.
  for (const page of chapters.slice(pageIndex,pageIndex+2)) {
    page.querySelectorAll('img[loading="lazy"]').forEach(img=>{
      if(!img.closest('.course[hidden]'))img.loading='eager';
    });
  }
  back.hidden=pageIndex===0;
  if(pageIndex>0)back.href='#'+chapters[pageIndex-1].id;
  document.body.classList.toggle('dark',['travel','wish'].includes(chapters[pageIndex].id));
  window.scrollTo(0,0);
  enterChapter(chapters[pageIndex].id);
}
function turn(by){
  const next=chapters[pageIndex+by];
  if(next)location.hash=next.id;
}
addEventListener('hashchange',route);
addEventListener('keydown',event=>{
  if($('dialog[open]')||event.target.closest('audio,input,header'))return;
  if(event.key==='ArrowRight')turn(1);
  if(event.key==='ArrowLeft')turn(-1);
});
$('main').addEventListener('touchstart',e=>{
  gesture=e.touches.length===1&&!e.target.closest('[data-local]')?e.touches[0]:null;
},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(!gesture||e.touches.length||window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
  gesture=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)
},{passive:true});
history.scrollRestoration='manual';

const photo=$('#photo'),note=$('#note'),finale=$('#finale');
let current=0,touchStart;
function renderFrame(el,item){
  el.classList.toggle('portrait',Boolean(item.src));
  el.style.setProperty('--x',item.x||'');
  const image=new Image();
  image.src=item.src||'wishes.webp';
  image.alt=item.alt;
  image.draggable=false;
  el.replaceChildren(image);
}
function show(index){
  mode='wish';
  current=(index+stories.length)%stories.length;
  const item=stories[current];
  $('.controls').hidden=book.prizes.size<2;
  renderFrame($('.large'),item);
  $('#caption').textContent=item.title;
  $('.caption p').textContent=item.text;
  $('.controls span').textContent='约会券 0'+(current+1);
  if(!photo.open)photo.showModal();
  photo.scrollTop=0;
}
const moments={"1":["围巾里的冬天","围着棕色条纹围巾的你，和身后的我","看完复联5之后，公交站牌给了我们冷白皮体验卡"],"2":["恒隆圣诞日","一串串小灯下的街头合影","没有拍到圣诞树的我们，留下了这张情意浓浓的照片"],"3":["微醺时刻","两杯饮料和桌边的我们","好喜欢我们两个把滚烫的脸贴在一起"],"4":["2026.10.25 表白那天","蓝白色的花束旁，我们的手紧扣在一起",""],"5":["只属于你我的缠绵","照片上印着十二月二日，我们脸贴着脸","猜猜这是在哪里拍的"],"6":["上辈子养过的小猫","我们一起摸着一只花猫，手指勾在一起","如果有条件，咱俩一定会收养他的"],"7":["落叶旁的背影","夜里，路边的落叶和黑色羽绒服的背影","把我拍得像一只黑色大金毛"],"8":["同一把伞","雨夜的街边，握在一起的手和伞柄","当你把手放上去时，我便拥有了全世界"],"9":["你镜头里的我","俯拍的我戴着兜帽，站在湿漉漉的街边",""],"10":["我镜头里的你","戴着兜帽低着头的你",""],"11":["眼睛出卖了我们","暖光下戴着口罩的我们","我深深地迷恋你的眼睛"]}, snaps=all('.snap');
let mode='',activeSnap=0,origin='';
function enlarge(btn,title,text){
  $('.large').classList.add('portrait');
  const image=btn.querySelector('img').cloneNode(true);
  image.loading="eager";
  image.removeAttribute("height");
  image.removeAttribute("width");
  image.draggable=false;
  $('.large').replaceChildren(image);
  $('#caption').textContent=title;
  $('.caption p').textContent=text;
  $('.controls').hidden=mode==='couple';
  if(!photo.open)photo.showModal();
  photo.scrollTop=0;
}
function look(i){
  mode='snap';
  photo.classList.add('snapshot-view');
  activeSnap=(i+snaps.length)%snaps.length;
  const btn=snaps[activeSnap],item=moments[btn.dataset.pic];
  $('.controls span').textContent=(activeSnap+1)+' / '+snaps.length;
  enlarge(btn,item[0],item[2]);
}
snaps.forEach((btn,i)=>btn.onclick=()=>{origin=location.hash;look(i)});
// Keep the table's photo sequence separate from the original album.
const dishes=all('#meals .dish'), courses=all('#meals .course'), menu=$('#meals .menu');
let activeDish=0, courseIndex=0, menuTouch=null;
function serve(index){
  courseIndex=(index+courses.length)%courses.length;
  const course=courses[courseIndex];
  courses.forEach(c=>c.hidden=c!==course);
  course.querySelectorAll('img').forEach(img=>img.loading='eager');
  $('.guest-check strong').textContent=course.dataset.name;
  $('.menu-controls output').textContent=String(courseIndex+1).padStart(2,'0')+' / '+courses.length;
}
$('#earlier').onclick=()=>serve(courseIndex-1);
$('#later').onclick=()=>serve(courseIndex+1);
menu.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.stopPropagation();
  serve(courseIndex+(e.key==='ArrowRight'?1:-1));
  if(e.target.closest('.dish'))courses[courseIndex].querySelector('button').focus({preventScroll:true});
});
menu.addEventListener('touchstart',e=>{
  menuTouch=e.touches.length===1?e.touches[0]:null;
},{passive:true});
menu.addEventListener('touchend',e=>{
  if(!menuTouch||e.touches.length||window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-menuTouch.clientX,dy=e.changedTouches[0].clientY-menuTouch.clientY;
  menuTouch=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)serve(courseIndex-Math.sign(dx));
},{passive:true});
function viewDish(index){
  mode='dish';
  activeDish=(index+dishes.length)%dishes.length;
  const dish=dishes[activeDish];
  if(!courses[courseIndex].contains(dish))serve(courses.indexOf(dish.closest('.course')));
  photo.classList.add('snapshot-view','dish-view');
  photo.removeAttribute('aria-labelledby');
  photo.setAttribute('aria-label','用餐照片，第'+(activeDish+1)+'张，共'+dishes.length+'张');
  $('.controls span').textContent='';
  enlarge(dish,'','');
}
dishes.forEach((dish,i)=>dish.onclick=()=>viewDish(i));
function advance(by){
  if(mode==='couple')return;
  if(mode==='dish')return viewDish(activeDish+by);
  if(mode==='snap')look(activeSnap+by);
  else { const open=stories.map((_,i)=>i).filter(i=>book.prizes.has(i)); show(open[(open.indexOf(current)+by+open.length)%open.length]); }
}
$('#next').onclick=()=>advance(1);
$('#prev').onclick=()=>advance(-1);
photo.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?e.touches[0]:null},{passive:true});
photo.addEventListener('touchend',e=>{
 if(!touchStart||e.touches.length||window.visualViewport?.scale>1)return;
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)advance(-Math.sign(dx));
 touchStart=null;
},{passive:true});
photo.onclose=()=>{
 if(mode==='dish'&&location.hash==='#meals')dishes[activeDish].focus({preventScroll:true});
 if(mode==='snap'&&location.hash===origin){
   const leaf=snaps[activeSnap].closest('.page');
   if(leaf.id==='hoods')book.frame=filmPhotos.indexOf(snaps[activeSnap]);
   if(leaf.hidden)location.replace('#'+leaf.id);
   else {
     if(leaf.id==='hoods')positionFilm();
     snaps[activeSnap].focus({preventScroll:true});
   }
 }

 mode='';
 photo.classList.remove('snapshot-view','dish-view');
 photo.removeAttribute('aria-label');
 photo.setAttribute('aria-labelledby','caption');
};
$('#couple').onclick=()=>{mode='couple';enlarge($('#couple'),'你和我','以后的每个生日，都会有我')};
document.addEventListener('keydown',e=>{
 if(!photo.open)return;
 if(e.key==='ArrowRight')advance(1);
 if(e.key==='ArrowLeft')advance(-1);
});
for(const dlg of all('dialog')){
  dlg.querySelector('.close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{
    if(e.target!==dlg)return;
    const rect=dlg.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dlg.close();
  });
}
$('.envelope').onclick=$('#open').onclick=()=>{note.showModal();note.scrollTop=0};
$('#toWish').onclick=()=>note.close();
function celebrate(){
  const shower=$('.shower');
  shower.replaceChildren();
  for(let i=0;i<18;i++){
    const streak=document.createElement('i');
    streak.style.cssText='left:'+(20+Math.random()*110)+'%;top:'+(-12+Math.random()*73)+'%;animation-delay:'+i*.19+'s';
    shower.append(streak);
  }
  finale.showModal();
};
finale.onclose=()=>$('#candles').classList.remove('out');
$('#restart').onclick=()=>{resetBook();finale.close()};

const sound=$('#sound'), player=$('#player'), audio=$('#localTrack'), hint=$('#trackHint');
function syncMusic(){
  const on=!audio.paused && !audio.error;
  sound.setAttribute('aria-pressed',String(on));
  sound.title=(on?'暂停':'播放')+'陶喆《就是爱你》';
  sound.setAttribute('aria-label',sound.title);
}
function audioNotice(text){
  hint.hidden=!text;
  hint.textContent=text;
  if(text)player.hidden=false;
}
audio.addEventListener('play',syncMusic);
audio.addEventListener('playing',()=>{syncMusic();audioNotice('')});
audio.addEventListener('pause',syncMusic);
audio.addEventListener('error',()=>{
  syncMusic();
  audioNotice('音乐加载失败，请再点一次音符重试。');
});
sound.onclick=async()=>{
  autoTried=true;
  if(!audio.paused && !audio.error){audio.pause();player.hidden=true;return}
  player.hidden=false;
  if(audio.error)audio.load();
  audioNotice('正在加载音乐…');
  try{await audio.play()}
  catch(e){
    if(e.name==='AbortError')return;
    syncMusic();
    audioNotice(e.name==='NotAllowedError'?'请轻点播放器里的播放键。':'音乐加载失败，请再点一次音符重试。');
  }
};
$('.track button').onclick=()=>{player.hidden=true;sound.focus()};
document.addEventListener('click',e=>{
  if(!player.contains(e.target)&&!sound.contains(e.target))player.hidden=true;
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!player.hidden){player.hidden=true;sound.focus()}
});

$('#begin').onclick=e=>{
  if(!reduced.matches&&Element.prototype.animate){e.preventDefault();unwrap()}
  if(autoTried||!audio.paused)return;
  autoTried=true;
  audio.play().catch(()=>{syncMusic();audioNotice('轻点右上角的唱片播放音乐。')});
};
const book={look:'party',frame:0,prizes:new Set(),layers:0};
const film=$('.film'),strip=$('.strip'),roll=$('#roll'),candles=$('#candles');
const covers=[];
let drag=null,ignoreClick=false,particlesTimer;
function enterChapter(id){
  gesture=null;
  drag=null;
  film.classList.remove('dragging');
  clearTimeout(particlesTimer);
  $('.confetti')?.remove();
  if(id==='hoods')positionFilm();
  cancelAnimationFrame(flightFrame);
  if(id==='travel')flyRoute();
  if(id==='album')covers.forEach(card=>{
    card.stroke=null;
    if(!card.cells)coat(card);
  });
  if(id==='wish')makeCake();
}
let flightFrame=0,flightLegs;
const world=$('.world'),plane=$('.airliner'),replay=$('#replayFlight');
function mapPin(point){
  const pin=document.createElementNS('http://www.w3.org/2000/svg','circle');
  pin.setAttribute('cx',point.x);
  pin.setAttribute('cy',point.y);
  pin.setAttribute('r',16);
  $('.destinations').append(pin);
  return pin;
}
function prepareFlight(){
  let distance=0;
  const legs=all('.routes path').map((path,i)=>{
    const length=path.getTotalLength();
    const rim=path.cloneNode();
    rim.setAttribute('class','rim');
    path.before(rim);
    if(i===0)mapPin(path.getPointAtLength(0));
    // Only pin actual stops, leaving the heart over the ocean unobstructed.
    const pin=[0,1,2,5,6].includes(i)?mapPin(path.getPointAtLength(length)):null;
    const start=distance;
    distance+=length;
    return {start,end:distance,length,path,rim,pin};
  });
  return {legs,distance};
}
function flyRoute(skip=false){
  cancelAnimationFrame(flightFrame);
  if(!flightLegs)flightLegs=prepareFlight();
  const {legs,distance}=flightLegs;
  const start=performance.now();
  const zoom=world.clientWidth<510 ? .78 : .32;
  replay.hidden=reduced.matches;
  replay.lastChild.textContent=skip?'再飞一次':'查看全程';
  const ease=t=>t*t*(3-2*t);
  function tick(now){
    const t=skip||reduced.matches?1:Math.min(1,Math.max(0,(now-start)/10400));
    const traveled=distance*(t*.72+ease(t)*.28);
    for(const leg of legs){
      const drawn=traveled>=leg.end?leg.length:Math.max(0,traveled-leg.start);
      if(leg.drawn===drawn)continue;
      leg.drawn=drawn;
      for(const line of [leg.path,leg.rim]){
        line.style.strokeDasharray=drawn+' '+(leg.length+1);
        line.style.visibility=drawn?'visible':'hidden';
      }
      if(leg.pin)leg.pin.style.visibility=traveled>=leg.end?'visible':'hidden';
      leg.path.classList.toggle('closed',traveled>=leg.end);
    }
    const leg=legs.find(l=>l.end>=traveled)||legs[legs.length-1];
    const d=traveled-leg.start;
    const at=leg.path.getPointAtLength(d);
    const prev=leg.path.getPointAtLength(Math.max(0,d-3));
    const next=leg.path.getPointAtLength(Math.min(leg.length,d+3));
    const angle=Math.atan2(next.y-prev.y,next.x-prev.x)*180/Math.PI;
    plane.setAttribute('transform','translate('+at.x+' '+at.y+') rotate('+angle+')');
    // Keep the airplane in view while panning, then reveal the complete route.
    const extra=zoom*ease(Math.min(1,t*9,(1-t)*7));
    world.style.transform='translate('+(-100*extra*at.x/1586)+'%,'+(-100*extra*at.y/992)+'%) scale('+(1+extra)+')';
    if(t<1)flightFrame=requestAnimationFrame(tick);
    else {flightFrame=0;replay.lastChild.textContent='再飞一次'}
  }
  tick(start);
}
replay.onclick=()=>flyRoute(Boolean(flightFrame));
reduced.addEventListener('change',()=>{if(!$('#travel').hidden)flyRoute()});
function resetBook(){
  serve(0);
  costume('party');
  book.frame=book.layers=0;
  book.prizes.clear();
  covers.forEach((card,i)=>{
    card.cells=null;
    card.silver.hidden=false;
    card.offer.setAttribute('aria-label','刮开第'+(i+1)+'张约会券');
  });
  $('#prize').textContent='用手指来回刮开灰色涂层';
  $('.tap-hint').textContent='也可以轻点揭晓';
  $('#album').classList.remove('won');
}
function confetti(){
  if(reduced.matches)return;
  const field=document.createElement('div');
  field.className='confetti';
  field.setAttribute('aria-hidden','true');
  for(let i=0;i<52;i++){
    const bit=document.createElement('i');
    bit.style.left=Math.random()*100+'%';
    bit.style.animationDelay=Math.random()*.45+'s';
    bit.style.setProperty('--color',['#c51738','#fffdf9','#231a21','#eb254b'][i%4]);
    bit.style.setProperty('--dx',Math.random()*180-90+'px');
    field.append(bit);
  }
  document.body.append(field);
  particlesTimer=setTimeout(()=>field.remove(),2500);
}
function unwrap(){
  if($('#wrapper'))return;
  const wrapper=document.createElement('div');
  wrapper.id='wrapper';
  wrapper.inert=true;
  wrapper.setAttribute('aria-hidden','true');
  const edge=Array.from({length:63},(_,i)=>(50+Math.sin(i*1.32)*.6+Math.random()*1.1)+'% '+i/62*100+'%').join(',');
  const home=$('#home');
  for(const side of [-1,1]){
    const sheet=home.cloneNode(true);
    sheet.removeAttribute('id');
    sheet.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    sheet.style.padding=getComputedStyle(home).padding;
    sheet.style.height=home.offsetHeight+'px';
    sheet.style.top=-scrollY+'px';
    const x=side===1?100:0;
    sheet.style.clipPath='polygon('+x+'% 0,'+edge+','+x+'% 100%)';
    wrapper.append(sheet);
  }
  document.body.append(wrapper);
  location.hash='studio';
  const animations=[...wrapper.children].map((sheet,i)=>{
    const dir=i?1:-1;
    return sheet.animate([{transform:'none'},{transform:'translateX('+dir*70+'%) rotate('+dir*9+'deg)'}],
      {delay:110,duration:725,easing:'cubic-bezier(.55,.03,.22,1)',fill:'both'}).finished;
  });
  Promise.allSettled(animations).then(()=>wrapper.remove());
}
$('.topper').append($('.doll').cloneNode(true));
function costume(look){
  book.look=look;
  document.body.dataset.costume=look;
  for(const btn of all('[data-look]'))btn.setAttribute('aria-pressed',btn.dataset.look===look);
}
all('[data-look]').forEach(btn=>btn.onclick=()=>{
  costume(btn.dataset.look);
  if(!reduced.matches)$('.portrait-bg .doll').animate([{scale:'.91'},{scale:'1.05'},{scale:'1'}],{duration:340});
});
const filmPhotos=all('.strip .snap');
const lastFrame=filmPhotos.length; // The last slot is an invitation for a future photo.
function positionFilm(delta=0){
  const slot=strip.children[book.frame];
  const max=-strip.lastElementChild.offsetLeft;
  const centered=(strip.clientWidth-slot.offsetWidth)/2-slot.offsetLeft;
  const shift=Math.min(max,Math.max(0,centered));
  film.style.setProperty('--shift',Math.min(max,Math.max(0,shift+delta))+'px');
  if(delta)return;
  const end=book.frame===lastFrame;
  const count=n=>String(n).padStart(2,'0');
  $('#counter').textContent=end?'下一张？':count(book.frame+1)+' / '+count(lastFrame);
  $('#rewind').disabled=book.frame===0;
  roll.textContent=end?'从头看':'下一张';
  $('#pull').textContent=end?'←':'→';
  $('#pull').setAttribute('aria-label',end?'倒回胶卷':'向右拉出下一格胶卷');
  filmPhotos.forEach((btn,i)=>btn.tabIndex=i===book.frame?0:-1);
}
function wind(dir){
  book.frame=Math.min(lastFrame,Math.max(0,book.frame+dir));
  positionFilm();
}
$('#rewind').onclick=()=>wind(-1);
$('#pull').onclick=roll.onclick=()=>wind(book.frame===lastFrame?-lastFrame:1);
film.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  ignoreClick=false;
  drag={id:e.pointerId,x:e.clientX};
});
film.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)>6){
    film.setPointerCapture(e.pointerId);
    film.classList.add('dragging');
    ignoreClick=true;
  }
  if(ignoreClick)positionFilm(dx);
});
function endDrag(e){
  if(e.type==='lostpointercapture'&&e.target!==film)return;
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  drag=null;
  film.classList.remove('dragging');
  wind(e.type==='pointerup'&&Math.abs(dx)>film.clientWidth*.085?Math.sign(dx):0);
}
film.onpointerup=film.onpointercancel=film.onlostpointercapture=endDrag;
film.addEventListener('click',e=>{
  if(ignoreClick&&e.detail){e.preventDefault();e.stopPropagation();ignoreClick=false}
},true);
$('.reel').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.stopPropagation();e.preventDefault();wind(e.key==='ArrowRight'?1:-1);
});
addEventListener('resize',()=>{if(!$('#hoods').hidden)positionFilm()});
$('main').addEventListener('touchcancel',()=>gesture=null);
// A direct link to the scratch cards can open before the webfont arrives.
document.fonts.load('32px "Ma Shan Zheng"').then(()=>{
  for(const card of covers){
    if(!card.silver.hidden && card.cells?.size===0 && !card.stroke)coat(card);
  }
}).catch(()=>{});
function coat(card){
  const {canvas,ctx}=card;
  card.cells=new Set();
  const width=canvas.width=320,height=canvas.height=736;
  const foil=ctx.createLinearGradient(0,0,width,height);
  ['#514d59','#5d5865','#504d58','#5a5562','#4b4853'].forEach((color,j)=>foil.addColorStop(j/4,color));
  ctx.fillStyle=foil;
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#fff8e912';
  for(let y=0;y<height;y+=7)for(let x=0;x<width;x+=7){
    ctx.fillRect(x+y%14/2,y,2,2);
  }
  ctx.textAlign='center';
  ctx.fillStyle='#fffafa';
  ctx.font='33px "Ma Shan Zheng", serif';
  ctx.fillText('SCRATCH',160,354);
  ctx.font='32px "Ma Shan Zheng",serif';
  ctx.fillText('刮 开 有 奖',160,406);
  ctx.globalCompositeOperation='destination-out';
}
function reveal(card,i){
  if(book.prizes.has(i))return;
  book.prizes.add(i);
  card.revealedAt=performance.now();
  card.silver.hidden=true;
  card.offer.setAttribute('aria-label','查看约会券，'+stories[i].title);
  const won=book.prizes.size===stories.length;
  $('#prize').textContent=won?'全部中奖！三次约会都归你':'还剩 '+(stories.length-book.prizes.size)+' 格好运，继续刮吧';
  $('.tap-hint').textContent='轻点已刮开的约会券，看看我们去哪儿';
  $('#album').classList.toggle('won',won);
  if(won)confetti();
}
function scratch(e,card,i){
  if(card.stroke?.id!==e.pointerId)return;
  const {canvas,ctx,cells,stroke,silver}=card;
  const x=e.offsetX*canvas.width/silver.clientWidth;
  const y=e.offsetY*canvas.height/silver.clientHeight;
  const dx=x-(stroke.x??x),dy=y-(stroke.y??y);
  ctx.lineWidth=104;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+.01,y);ctx.stroke();
  // Sample the brush footprint between pointer events, including fast swipes.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/16));
  for(let n=0;n<=steps;n++){
    const cx=(x-dx*n/steps)/16,cy=(y-dy*n/steps)/16;
    for(let row=Math.max(0,Math.floor(cy-3));row<Math.min(46,cy+3);row++){
      for(let col=Math.max(0,Math.floor(cx-3));col<Math.min(20,cx+3);col++){
        if((row+.5-cy)**2+(col+.5-cx)**2<10.56)cells.add(row*20+col);
      }
    }
  }
  stroke.x=x;stroke.y=y;
  if(cells.size>=20*46*.42){card.stroke=null;reveal(card,i)}
}
stories.forEach((item,i)=>{
  const ticket=document.createElement('div');
  ticket.className='coupon';
  const title=item.breakAt?item.title.slice(0,item.breakAt)+'<br>'+item.title.slice(item.breakAt):item.title;
  ticket.innerHTML='<button class="offer"><small>NO. 0'+(i+1)+'</small><b>'+title+'</b><span>约会券</span></button><div class="silver" aria-hidden="true"><canvas></canvas></div>';
  $('.coupons').append(ticket);
  const offer=ticket.querySelector('button'),silver=ticket.querySelector('.silver');
  const canvas=silver.firstChild;
  const card={offer,silver,canvas,ctx:canvas.getContext('2d')};
  covers.push(card);
  offer.setAttribute('aria-label','刮开第'+(i+1)+'张约会券');
  offer.onclick=e=>{
    if(e.detail && performance.now()-card.revealedAt<350)return;
    if(book.prizes.has(i))show(i);
    else reveal(card,i);
  };
  silver.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    silver.setPointerCapture(e.pointerId);
    card.stroke={id:e.pointerId,startX:e.clientX,startY:e.clientY};
    scratch(e,card,i);
  };
  silver.onpointermove=e=>scratch(e,card,i);
  silver.onpointerup=e=>{
    if(card.stroke?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-card.stroke.startX,e.clientY-card.stroke.startY)<9)reveal(card,i);
    card.stroke=null;
  };
  silver.onpointercancel=silver.onlostpointercapture=()=>card.stroke=null;
});
function makeCake(){
  const ready=book.layers===3;
  all('.tier').forEach((tier,i)=>{
    tier.classList.toggle('waiting',i>=book.layers);
    tier.classList.toggle('placed',i<book.layers);
  });
  $('.wick').hidden=!ready;
  $('#finish').hidden=ready;
  $('#cue').textContent=['点一下，贴上第一层祝福','再贴一层，抱抱你','最后一层，留给最甜的你','闭上眼睛许个愿，再轻点蛋糕吹灭蜡烛。'][book.layers];
  candles.setAttribute('aria-label',ready?'吹灭蜡烛':'贴上第'+(book.layers+1)+'层祝福');
}
$('#finish').onclick=()=>{book.layers=3;makeCake();candles.focus({preventScroll:true})};
candles.onclick=()=>{
  if(candles.classList.contains('out'))return;
  if(book.layers<3){book.layers++;makeCake();return}
  candles.classList.add('out');
  timer=setTimeout(celebrate,reduced.matches?0:800);
};

route();
