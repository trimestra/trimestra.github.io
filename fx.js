(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches,wide=matchMedia('(min-width:901px)').matches;
var dot=document.createElement('div');dot.className='dot';dot.setAttribute('aria-hidden','true');document.body.appendChild(dot);
var mx=-99,my=-99,dx=-99,dy=-99;
addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;dot.classList.add('on')});
document.addEventListener('mouseover',function(e){dot.classList.toggle('big',!!e.target.closest('a,button,select,input,summary'))});

/* scroll con inercia */
var cur=scrollY,tgt=scrollY,ours=false,smooth=fine&&!reduce;
if(smooth){
  addEventListener('wheel',function(e){if(e.ctrlKey||e.target.closest('select'))return;e.preventDefault();tgt=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,tgt+e.deltaY*(e.deltaMode===1?32:1)))},{passive:false});
  addEventListener('scroll',function(){if(!ours){cur=tgt=scrollY}ours=false},{passive:true});
  document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href')==='#')return;var el=document.querySelector(a.getAttribute('href'));if(!el)return;e.preventDefault();tgt=Math.min(document.documentElement.scrollHeight-innerHeight,el.getBoundingClientRect().top+scrollY-20)});
}
/* magnéticos */
var mags=[].slice.call(document.querySelectorAll('.mag'));
mags.forEach(function(m){m._x=m._y=m._tx=m._ty=0;
  m.addEventListener('mousemove',function(e){var r=m.getBoundingClientRect();m._tx=(e.clientX-r.left-r.width/2)*.32;m._ty=(e.clientY-r.top-r.height/2)*.32});
  m.addEventListener('mouseleave',function(){m._tx=m._ty=0})});

/* historia de la portada (1.210 €) */
var story=document.querySelector('.story'),num=story&&story.querySelector('.num .a'),bb=story&&story.querySelector('.num .b'),caps=story?story.querySelectorAll('.caps p'):[],bar=story&&story.querySelector('.bar'),orb=story&&story.querySelector('.orb');
function fmt(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'}
function storyTick(){
  if(!story||!wide||reduce)return;
  var r=story.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
  var s1=Math.min(1,Math.max(0,(p-.12)/.25));       // sale el IVA
  num.textContent=fmt(1210-210*s1);
  bb.style.setProperty('--bo',s1);bb.style.setProperty('--bx',(1-s1)*-60+'px');bb.style.setProperty('--br',(-4*s1)+'deg');
  var st=p<.12?0:p<.45?1:p<.75?2:3;
  caps.forEach(function(c,i){c.classList.toggle('on',i===st)});
  if(bar){var s2=Math.min(1,Math.max(0,(p-.45)/.25));
    bar.querySelector('.v').style.width=(210/1210*100*s1)+'%';
    bar.querySelector('.r').style.width=(14*s2)+'%';
    bar.querySelector('.c').style.width=(18*s2)+'%';
    bar.querySelector('.t').style.width=(100-210/1210*100*s1-32*s2)+'%';}
  if(orb){var s3=Math.min(1,Math.max(0,(p-.75)/.12));orb.style.setProperty('--oo',s3);orb.style.setProperty('--op',s3>.5?'auto':'none');story.querySelector('.hint').style.setProperty('--oo',s3)}
}
if(story&&(!wide||reduce)){num.textContent='1.000 €';var bar0=story.querySelector('.bar');if(bar0){bar0.querySelector('.t').style.width='54%';bar0.querySelector('.v').style.width='17.4%';bar0.querySelector('.r').style.width='12%';bar0.querySelector('.c').style.width='16.6%'}}

(function loop(){
  if(smooth){cur+=(tgt-cur)*.085;if(Math.abs(tgt-cur)<.4)cur=tgt;if(Math.abs(cur-scrollY)>.5){ours=true;scrollTo(0,cur)}}
  dx+=(mx-dx)*.22;dy+=(my-dy)*.22;dot.style.transform='translate('+dx+'px,'+dy+'px)';
  mags.forEach(function(m){m._x+=(m._tx-m._x)*.15;m._y+=(m._ty-m._y)*.15;m.style.transform='translate('+m._x+'px,'+m._y+'px)'});
  storyTick();
  requestAnimationFrame(loop);
})();

/* aparecer al entrar */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2});
document.querySelectorAll('.reveal,.cmp').forEach(function(el){io.observe(el)});
/* reloj */
var ck=document.getElementById('clock');function tick(){if(ck)ck.textContent=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}).format(new Date())}tick();setInterval(tick,20000);
})();
