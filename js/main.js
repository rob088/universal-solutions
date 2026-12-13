/* Universal Solutions · Scroll-Dramaturgie im Stil der MyFridge-Seite: Nav, Reveal, Wort-für-Wort-Statement, Hero-Parallax, Pin-Zoom, Angebots-Sequenz, Galerie. Keine externen Aufrufe. */
(function(){
'use strict';
var doc=document.documentElement;
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var vh=window.innerHeight;

/* NAV */
var nav=$('#nav'),burger=$('#burger'),links=$('#links'),prog=$('#navProgress');
function closeMenu(){links.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Menü öffnen')}
burger.addEventListener('click',function(){var o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Menü schließen':'Menü öffnen')});
links.addEventListener('click',function(e){if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&links.classList.contains('open')){closeMenu();burger.focus()}});
var navLinks=$$('#links a'),secs=navLinks.map(function(a){return document.getElementById((a.getAttribute('href')||'').slice(1))});

/* REVEAL */
if('IntersectionObserver' in window&&!RM){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  $$('.reveal').forEach(function(el){io.observe(el)});
}else{$$('.reveal').forEach(function(el){el.classList.add('in')})}

/* STATEMENT: Wörter leuchten beim Scrollen auf */
var bw=$('.big-words'),words=[];
if(bw){bw.innerHTML=bw.textContent.trim().split(/\s+/).map(function(w){return '<span class="w">'+w+'</span>'}).join(' ');words=$$('.w',bw);if(RM)words.forEach(function(w){w.classList.add('lit')})}

var hero=$('[data-hero]'),heroImg=$('[data-hero-img]'),heroCopy=$('[data-hero-copy]'),heroStats=$('[data-hero-stats]');
var pz=$('[data-pinzoom]'),pzMedia=$('[data-pz-media]'),pzShade=$('[data-pz-shade]'),pzCopy=$('[data-pz-copy]');
var parallax=$$('[data-parallax]');
var seq=$('[data-seq]'),seqImgs=$$('[data-seq-img]'),seqTexts=$$('[data-st]'),seqDots=$$('[data-seq-go]'),seqBar=$('#seqBar'),seqIdx=-1,SEQN=seqTexts.length||1;

function setSeq(i){if(i===seqIdx)return;seqIdx=i;
  seqImgs.forEach(function(im,k){im.classList.toggle('on',k===i)});
  seqTexts.forEach(function(t,k){t.classList.toggle('on',k===i)});
  seqDots.forEach(function(d,k){d.classList.toggle('on',k===i)});
}
setSeq(0);

var ticking=false;
function frame(){
  ticking=false;
  var y=window.scrollY||doc.scrollTop;
  nav.classList.toggle('solid',y>30);
  var max=doc.scrollHeight-vh;prog.style.transform='scaleX('+(max>0?clamp(y/max,0,1):0)+')';

  var cur=-1;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<vh*.4)cur=i});
  navLinks.forEach(function(a,i){a.classList.toggle('active',i===cur)});

  if(words.length&&!RM){var r=bw.getBoundingClientRect(),p=clamp((vh*.85-r.top)/(r.height+vh*.35),0,1),n=Math.round(p*words.length);
    for(var i=0;i<words.length;i++)words[i].classList.toggle('lit',i<n)}

  if(seq){var sr=seq.getBoundingClientRect(),total=sr.height-vh,sp=clamp(-sr.top/total,0,1);
    seqBar.style.transform='scaleX('+sp+')';setSeq(Math.min(SEQN-1,Math.floor(sp*SEQN*.999)))}

  if(RM)return;
  var hp=clamp(y/(vh*.9),0,1);
  heroImg.style.transform='scale('+(1.06+hp*.18)+') translateY('+(hp*6)+'%)';
  heroCopy.style.transform='translateY('+(-hp*60)+'px) scale('+(1-hp*.06)+')';
  heroCopy.style.opacity=1-hp*1.3;
  heroStats.style.opacity=1-hp*1.6;

  if(pz){var pr=pz.getBoundingClientRect(),pp=clamp(-pr.top/(pr.height-vh),0,1),e=Math.min(1,pp/.55);
    var ee=1-Math.pow(1-e,3);
    pzMedia.style.transform='scale('+(.6+.4*ee)+')';pzMedia.style.borderRadius=(28*(1-ee))+'px';
    var c=clamp((pp-.45)/.3,0,1);pzShade.style.opacity=c;pzCopy.style.opacity=c;pzCopy.style.transform='translateY('+(30*(1-c))+'px)'}

  parallax.forEach(function(el){var r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
    var f=parseFloat(el.getAttribute('data-parallax'))||.1,c2=(r.top+r.height/2-vh/2);el.style.transform='translate3d(0,'+(c2*f)+'px,0)'});
}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',function(){vh=window.innerHeight;onScroll()});
frame();

/* Sequenz (Angebote 03 bis 05) */
function seqScrollTo(i){var top=seq.offsetTop+(seq.offsetHeight-vh)*((i+.5)/SEQN);window.scrollTo({top:top,behavior:RM?'auto':'smooth'})}
var playT=null,playBtn=$('#seqPlay');
function stopPlay(){if(playT){clearInterval(playT);playT=null;if(playBtn)playBtn.textContent='▶ Angebote durchlaufen'}}
seqDots.forEach(function(d,i){d.addEventListener('click',function(){stopPlay();seqScrollTo(i)})});
if(playBtn)playBtn.addEventListener('click',function(){
  if(playT){stopPlay();return}
  var i=0;seqScrollTo(0);playBtn.textContent='❚❚ Pause';
  playT=setInterval(function(){i++;if(i>=SEQN){stopPlay();return}seqScrollTo(i)},3200);
});
window.addEventListener('wheel',function(){if(playT)stopPlay()},{passive:true});
window.addEventListener('touchstart',function(){if(playT)stopPlay()},{passive:true});

/* Galerie */
var gal=$('#gallery');
$$('[data-gal]').forEach(function(b){b.addEventListener('click',function(){var c=$('.g-card',gal);gal.scrollBy({left:(c.offsetWidth+16)*parseInt(b.getAttribute('data-gal'),10),behavior:RM?'auto':'smooth'})})});
})();
