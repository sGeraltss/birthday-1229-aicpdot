const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const stories = [
  {title:'一起去看海',alt:'晚霞下的海浪和沙滩上的爱心',text:'等太阳一点一点落进海里，我们就光着脚，沿着浪花走到天黑。',x:'151.33%'},
  {title:'分一块蛋糕',alt:'插着生日蜡烛的草莓蛋糕',text:'你负责闭上眼睛许愿，我负责举稳手机，拍下你睁开眼笑的那一秒。',x:'50%'},
  {title:'等一场初雪',alt:'路灯照亮了铺满初雪的小路',text:'下雪那天，想和你绕一点远路。两个人的手，揣在同一个口袋里。',x:'-51.33%'}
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
    page.querySelectorAll('img[loading="lazy"]').forEach(img=>img.loading='eager');
  }
  back.hidden=pageIndex===0;
  if(pageIndex>0)back.href='#'+chapters[pageIndex-1].id;
  document.body.classList.toggle('dark',['us','wish'].includes(chapters[pageIndex].id));
  window.scrollTo(0,0);
  if(chapters[pageIndex].id==='album')requestAnimationFrame(syncDots);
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
  gesture=e.touches.length===1&&!e.target.closest('.photos')?e.touches[0]:null;
},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(!gesture||e.touches.length||window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
  gesture=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)
},{passive:true});
history.scrollRestoration='manual';

const album=$('.photos'),dots=$('.dots'),photo=$('#photo'),note=$('#note'),finale=$('#finale');
let current=0,touchStart;
function renderFrame(el,item){
  el.style.setProperty('--x',item.x);
  const image=new Image();
  image.loading='lazy';
  image.src='wishes.webp';
  image.alt=item.alt;
  image.draggable=false;
  el.replaceChildren(image);
}
function show(index){
  mode='wish';
  current=(index+stories.length)%stories.length;
  const item=stories[current];
  $('.large').classList.remove('portrait');
  $('.controls').hidden=false;
  renderFrame($('.large'),item);
  $('#caption').textContent=item.title;
  $('.caption p').textContent=item.text;
  $('.controls span').textContent=(current+1)+' / '+stories.length;
  if(!photo.open)photo.showModal();
  photo.scrollTop=0;
}
stories.forEach((item,index)=>{
  const card=document.createElement('button');
  card.className='print';
  card.innerHTML='<span class="frame"></span><span class="label"></span>';
  card.lastChild.textContent=item.title;
  renderFrame(card.firstChild,item);
  card.onclick=()=>show(index);
  album.append(card);
  const dot=document.createElement('button');
  dot.setAttribute('aria-label',item.title);
  dot.onclick=()=>centerCard(index);
  dots.append(dot);
});
function centerCard(index){
  if(album.scrollWidth<=album.clientWidth)return;
  const rect=album.children[index].getBoundingClientRect();
  album.scrollBy({left:rect.left+rect.width/2-innerWidth/2,behavior:reduced.matches?'instant':'smooth'});
}
function syncDots(){
  let delta=Infinity,index=0;
  [...album.children].forEach((card,i)=>{
    const rect=card.getBoundingClientRect(),d=Math.abs(rect.left+rect.width/2-innerWidth/2);
    if(d<delta){delta=d;index=i}
  });
  [...dots.children].forEach((dot,i)=>dot.setAttribute('aria-pressed',i===index));
}
album.addEventListener('scroll',syncDots,{passive:true});
addEventListener('resize',syncDots);
syncDots();

const moments={"1":["围巾里的冬天","围着棕色条纹围巾的你，和身后的我","你把下巴藏进围巾，我往你身后挤了挤。刚好，两个人都进了镜头。"],"2":["灯亮的时候","一串串小灯下的街头合影","我只拍进了半张脸。还好，你的笑一点也没落下。"],"3":["一人一杯","两杯饮料和桌边的我们","一杯黄的，一杯紫的。下次我还想问你，能不能尝一口你的？"],"4":["花束旁边的手","蓝白色的花束旁，我们的手紧扣在一起","本来想好好看看这束花。可每次翻到这里，我都会先看左下角。"],"5":["十二月二日","照片上印着十二月二日，我们脸贴着脸","相机记下了日期，我记得你笑起来，脸颊贴着我的感觉。"],"6":["小猫作证","我们一起摸着一只花猫，手指勾在一起","说好了一起摸猫，怎么摸着摸着，小指就勾到一起了？"],"7":["落叶旁的背影","夜里，路边的落叶和黑色羽绒服的背影","这张有点糊，连脸都没拍到。可一看见它，我就想起了那条路。"],"8":["同一把伞","雨夜的街边，握在一起的手和伞柄","手里又是伞，又是袋子，居然还给我留了个位置。"],"9":["你镜头里的我","俯拍的我戴着兜帽，站在湿漉漉的街边","帽子戴好了，手揣好了。怎么拍出来，腿就剩这么一点啦？"],"10":["我镜头里的你","戴着兜帽低着头的你","帽檐压得这么低，我还是一眼就认出了你。"],"11":["眼睛出卖了我们","暖光下戴着口罩的我们","口罩遮住了嘴角，可一看眼睛，就知道咱俩都在笑。"]}, snaps=all('.snap');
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
function advance(by){
  if(mode==='couple')return;
  if(mode==='snap')look(activeSnap+by);
  else show(current+by);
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
 if(mode==='snap'&&location.hash===origin){
   const leaf=snaps[activeSnap].closest('.page');
   if(leaf.hidden)location.replace('#'+leaf.id);
   else snaps[activeSnap].focus({preventScroll:true});
 }
 if(mode==='wish'&&chapters[pageIndex].id==='album')centerCard(current);
 mode='';
 photo.classList.remove('snapshot-view');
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
$('#candles').onclick=()=>{
  $('#candles').classList.add('out');
  clearTimeout(timer);
  timer=setTimeout(celebrate,reduced.matches?0:950);
};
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
$('#restart').onclick=()=>finale.close();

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

$('#begin').onclick=()=>{
  if(autoTried||!audio.paused)return;
  autoTried=true;
  audio.play().catch(()=>{syncMusic();audioNotice('轻点右上角的唱片播放音乐。')});
};
route();
