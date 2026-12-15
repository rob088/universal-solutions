// Universal Solutions – eigene Galaxien-Flug-Engine (Canvas, 30 FPS Ziel, kein CDN).
(function(){
"use strict";
const BUILD="2026-12-15 · Entwurf";
const lite=new URLSearchParams(location.search).get("lite")==="1"||(navigator.hardwareConcurrency||8)<=4;
const canvas=document.getElementById("sky"),ctx=canvas.getContext("2d");
const mini=document.getElementById("minimap"),mctx=mini.getContext("2d");
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,lite?1:1.5);W=innerWidth;H=innerHeight;
 canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
 mini.width=118*DPR;mini.height=118*DPR;mctx.setTransform(DPR,0,0,DPR,0,0);}
addEventListener("resize",resize);resize();

// Planeten-Positionen: Cluster um Galaxie-Zentren
const planets=[];
GALAXIES.forEach((g,gi)=>{g.planets.forEach((p,pi)=>{
 const a=(pi/Math.max(g.planets.length,1))*Math.PI*2+gi*0.7;
 const rad=pi===0?0:150+ (pi%3)*85;
 p.pos=[g.center[0]+Math.cos(a)*rad,g.center[1]+Math.sin(a*1.7)*55,g.center[2]+Math.sin(a)*rad];
 p.r=pi===0?34:24+(pi%3)*5; p.galaxy=g; planets.push(p);});});

// Hintergrundsterne
const stars=[];const NST=lite?260:650;
for(let i=0;i<NST;i++)stars.push({a:Math.random()*Math.PI*2,e:(Math.random()-0.5)*Math.PI,d:2600+Math.random()*1600,s:Math.random()*1.7+0.4,tw:Math.random()*6.28});

// Schiff
const ship={pos:[-260,60,-520],yaw:0.45,pitch:-0.04,vel:[0,0,0],view:0};
let mode="flight"; // flight | landed
let landedPlanet=null,hero={x:0,y:0,vx:0,vy:0,jump:0,name:"Reisender",color:"#d8c38a"},pulse=0;
let autopilot=null,activeGalaxy=GALAXIES[0],nearest=null,keys={},joy={x:0,y:0,active:false};
const HEROES=[["Reisender","#d8c38a"],["Maya","#f0abfc"],["Robin","#93c5fd"],["Die Lichtfee","#6ee7b7"]];let heroIdx=0;

const $=id=>document.getElementById(id);
function toast(t){const el=$("toast");el.textContent=t;el.style.opacity=1;clearTimeout(el._t);el._t=setTimeout(()=>el.style.opacity=0,2600);}

// Galaxie-Navigation + Legende + Liste
const nav=$("galNav");
GALAXIES.forEach(g=>{const b=document.createElement("button");b.dataset.id=g.id;
 b.innerHTML='<span class="dot" style="background:'+g.color+'"></span>'+g.name;
 b.onclick=()=>warpToGalaxy(g);nav.appendChild(b);});
$("legend").innerHTML="<b>Farb-Legende</b><br>"+GALAXIES.map(g=>'<span class="dot" style="background:'+g.color+'"></span>'+g.short).join("<br>");
function markNav(){[...nav.children].forEach(b=>b.classList.toggle("active",b.dataset.id===activeGalaxy.id));}
markNav();

function warpToGalaxy(g){activeGalaxy=g;markNav();mode="flight";closePanel();
 const c=g.center;autopilot={target:[c[0]-330,c[1]+70,c[2]-430],label:g.name,planet:null};
 toast("Autopilot: "+g.name+" wird angeflogen");}
function warpToPlanet(p){activeGalaxy=p.galaxy;markNav();mode="flight";closePanel();
 autopilot={target:[p.pos[0]-p.r*3.2,p.pos[1]+p.r*0.7,p.pos[2]-p.r*4.2],label:p.name,planet:p};
 toast("Autopilot: "+p.name);}

// Listen-Ansicht
function openList(){const el=$("listPanel");el.hidden=false;
 el.querySelector(".body").innerHTML=GALAXIES.map(g=>
  '<div class="listGal"><h3><span class="dot" style="background:'+g.color+'"></span>'+g.name+'</h3><p class="sub">'+g.desc+'</p><div class="row">'+
  g.planets.map(p=>'<button data-p="'+p.name+'">'+p.name+'</button>').join("")+"</div></div>").join("");
 el.querySelectorAll("button[data-p]").forEach(b=>b.onclick=()=>{const p=planets.find(x=>x.name===b.dataset.p);el.hidden=true;warpToPlanet(p);});}
$("listBtn").onclick=openList;

// Landung / Panel
function openPanel(p){landedPlanet=p;mode="landed";hero.x=0;hero.y=0;
 const el=$("planetPanel");el.hidden=false;
 let finder="";
 if(p.name==="Tool Planet"){finder='<div class="station"><h3>Wo klemmt es bei dir?</h3>'+
  ["Buchhaltung / Belege","Angebote dauern zu lange","Kundenakten verstreut","Termine / Wartung vergessen","Anfragen unstrukturiert","Keine Webseite","Team- / Urlaubsplanung"]
  .map((t,i)=>'<label class="chk"><input type="checkbox" class="prob" value="'+t+'"> '+t+'</label>').join("")+
  '<button id="finderBtn">Ersteinschätzung zeigen</button><div id="finderResult" hidden></div></div>';}
 el.querySelector(".body").innerHTML="<h2>"+p.name+"</h2><p class='sub'><span class='dot' style='background:"+p.galaxy.color+"'></span>"+p.galaxy.name+" · "+p.desc+"</p>"+
  p.stations.map(s=>'<div class="station"><h3>'+s.title+"</h3><p>"+s.text+"</p>"+
   (s.link?'<p><a href="'+s.link+'" target="_blank" rel="noopener">Öffnen ↗</a></p>':"")+"</div>").join("")+finder+
  '<div class="station"><h3>Anfrage kopieren</h3><textarea id="enquiry">Hallo Brandt Solutions, ich war auf dem Planeten '+p.name+' ('+p.galaxy.name+') und möchte mehr erfahren. Mein Thema: </textarea><p><button id="copyBtn">Nachricht kopieren</button></p><p>Kontakt: [Telefon / E-Mail zu bestätigen]</p></div>'+
  '<p><button id="takeoffBtn">T · Abheben</button> <button id="walkBtn">Auf Oberfläche laufen</button></p>';
 const fb=$("finderBtn");if(fb)fb.onclick=()=>{const sel=[...el.querySelectorAll(".prob:checked")].map(x=>x.value);
  const tier=sel.length<=1?"Klein 300 €":sel.length<=3?"Mittel 600 €":"Heavy 2.400 €";
  const r=$("finderResult");r.hidden=false;
  r.innerHTML=sel.length?("Deine Schwierigkeiten: <b>"+sel.join(", ")+"</b>.<br>Unverbindliche Ersteinschätzung: <b>"+tier+"</b>. Finales Angebot nach Prüfung – unser Tool kann diese Schwierigkeiten lösen.")
   :"Kreuze mindestens eine Schwierigkeit an.";
  if(sel.length)$("enquiry").value="Hallo Brandt Solutions, meine Schwierigkeiten: "+sel.join(", ")+". Ersteinschätzung "+tier+" – ich möchte ein 15-Minuten-Gespräch.";};
 $("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText($("enquiry").value);toast("Anfrage kopiert");}
  catch(e){$("enquiry").select();document.execCommand("copy");toast("Anfrage kopiert");}};
 $("takeoffBtn").onclick=takeoff;
 $("walkBtn").onclick=()=>{el.hidden=true;toast("Oberfläche: WASD laufen · Shift rennen · Space springen · Q Fähigkeit · H Held · E reden · T abheben");};}
function closePanel(){$("planetPanel").hidden=true;$("listPanel").hidden=true;}
function land(p){if(!p)return;autopilot=null;openPanel(p);toast("Gelandet: "+p.name);}
function takeoff(){if(mode!=="landed")return;mode="flight";closePanel();
 if(landedPlanet)ship.pos=[landedPlanet.pos[0]-landedPlanet.r*3.2,landedPlanet.pos[1]+40,landedPlanet.pos[2]-landedPlanet.r*4.2];
 toast("Abgehoben");}

// Eingabe
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;
 if(e.key===" "){e.preventDefault();}
 const k=e.key.toLowerCase();
 if(k==="e"){if(mode==="flight"&&nearest)land(nearest);else if(mode==="landed"&&landedPlanet)openPanel(landedPlanet);}
 if(k==="t")takeoff();
 if(k==="v"){ship.view=(ship.view+1)%3;$("cockpit").style.display=ship.view===1?"block":"none";
  toast(["Ansicht: frei","Ansicht: Cockpit","Ansicht: Übersicht"][ship.view]);}
 if(k==="h"&&mode==="landed"){heroIdx=(heroIdx+1)%HEROES.length;hero.name=HEROES[heroIdx][0];hero.color=HEROES[heroIdx][1];toast("Held: "+hero.name);}
 if(k==="q"&&mode==="landed")pulse=1;});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let drag=null;
canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,moved:false};});
canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 if(mode==="flight"){ship.yaw+=dx*0.004;ship.pitch=Math.max(-1.1,Math.min(1.1,ship.pitch-dy*0.003));autopilot=null;}
 drag.x=e.clientX;drag.y=e.clientY;});
canvas.addEventListener("pointerup",e=>{const wasDrag=drag&&drag.moved;drag=null;
 if(wasDrag||mode!=="flight")return;
 // Tippen auf Planet/Galaxie-Label = Autopilot
 let best=null,bd=90;
 for(const p of planets){if(!p._scr)continue;const d=Math.hypot(p._scr[0]-e.clientX,p._scr[1]-e.clientY);
  if(d<Math.max(bd,p._scr[2]+18)){bd=d;best=p;}}
 if(best){if(nearest===best)land(best);else warpToPlanet(best);}});
// Joystick
const joyEl=$("joy"),stick=$("stick");
function joyMove(e){const r=joyEl.getBoundingClientRect();let dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
 let dy=(e.clientY-(r.top+r.height/2))/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
 joy.x=dx;joy.y=dy;stick.style.left=(39+dx*34)+"px";stick.style.top=(39+dy*34)+"px";}
joyEl.addEventListener("pointerdown",e=>{joy.active=true;joyEl.setPointerCapture(e.pointerId);joyMove(e);});
joyEl.addEventListener("pointermove",e=>{if(joy.active)joyMove(e);});
const joyEnd=()=>{joy.active=false;joy.x=joy.y=0;stick.style.left="39px";stick.style.top="39px";};
joyEl.addEventListener("pointerup",joyEnd);joyEl.addEventListener("pointercancel",joyEnd);
$("landBtn").onclick=()=>{if(mode==="flight"&&nearest)land(nearest);else if(autopilot&&autopilot.planet)warpToPlanet(autopilot.planet);};
$("takeoffHud").onclick=takeoff;
document.querySelectorAll(".close").forEach(b=>b.onclick=()=>{b.parentElement.hidden=true;if(mode==="landed"&&b.parentElement.id==="planetPanel")toast("Oberfläche: E reden · T abheben");});

// 3D-Projektion
function project(v){const dx=v[0]-ship.pos[0],dy=v[1]-ship.pos[1],dz=v[2]-ship.pos[2];
 const cy=Math.cos(-ship.yaw),sy=Math.sin(-ship.yaw);
 let x=dx*cy-dz*sy,z=dx*sy+dz*cy,y=dy;
 const cp=Math.cos(-ship.pitch),sp=Math.sin(-ship.pitch);
 const y2=y*cp-z*sp,z2=y*sp+z*cp;
 if(z2<8)return null;const f=(H*0.9)/z2;
 return [W/2+x*f,H/2-y2*f,f,z2];}
function fwd(){return [Math.sin(ship.yaw)*Math.cos(ship.pitch),Math.sin(ship.pitch),Math.cos(ship.yaw)*Math.cos(ship.pitch)];}
function right(){return [Math.cos(ship.yaw),0,-Math.sin(ship.yaw)];}

let last=0,acc=0;
function frame(ts){requestAnimationFrame(frame);
 if(ts-last<33)return;const dt=Math.min((ts-last)/1000,0.05);last=ts;acc+=dt;
 update(dt);draw();}
function update(dt){
 if(mode==="landed"){ // Oberfläche laufen
  const sp=(keys["shift"]?260:150)*dt;
  if(keys["w"]||keys["arrowup"])hero.y-=sp;if(keys["s"]||keys["arrowdown"])hero.y+=sp;
  if(keys["a"]||keys["arrowleft"])hero.x-=sp;if(keys["d"]||keys["arrowright"])hero.x+=sp;
  hero.x+=joy.x*sp*1.6;hero.y+=joy.y*sp*1.6;
  hero.x=Math.max(-420,Math.min(420,hero.x));hero.y=Math.max(-260,Math.min(260,hero.y));
  if(keys[" "]&&hero.jump===0)hero.vy=-330;
  hero.vy+=900*dt;hero.jump=Math.min(0,hero.jump+hero.vy*dt);if(hero.jump>=0){hero.jump=0;hero.vy=0;}
  if(pulse>0)pulse=Math.max(0,pulse-dt*1.4);return;}
 // Flug
 const F=fwd(),R=right();let ax=0,ay=0,az=0;const TH=340;
 const thrust=(keys["w"]?1:0)-(keys["s"]?1:0)-joy.y;
 const strafe=(keys["d"]?1:0)-(keys["a"]?1:0)+joy.x;
 if(keys["arrowleft"])ship.yaw-=1.5*dt;if(keys["arrowright"])ship.yaw+=1.5*dt;
 if(keys["arrowup"])ship.pitch=Math.min(1.1,ship.pitch+1.1*dt);
 if(keys["arrowdown"])ship.pitch=Math.max(-1.1,ship.pitch-1.1*dt);
 ax+=F[0]*thrust*TH+R[0]*strafe*TH*0.7;ay+=F[1]*thrust*TH;az+=F[2]*thrust*TH+R[2]*strafe*TH*0.7;
 if(keys["r"])ay+=TH*0.6;if(keys["f"])ay-=TH*0.6;
 if(thrust||strafe)autopilot=null;
 if(autopilot){const t=autopilot.target;const d=[t[0]-ship.pos[0],t[1]-ship.pos[1],t[2]-ship.pos[2]];
  const dist=Math.hypot(...d);
  ship.yaw=Math.atan2(d[0],d[2]);ship.pitch=Math.atan2(d[1],Math.hypot(d[0],d[2]));
  const speed=Math.min(950,dist*1.4+60);
  ship.vel=[d[0]/dist*speed,d[1]/dist*speed,d[2]/dist*speed];
  if(dist<26){toast("Angekommen: "+autopilot.label+(autopilot.planet?" – LAND oder E":""));autopilot=null;ship.vel=[0,0,0];}}
 else{ship.vel[0]=(ship.vel[0]+ax*dt)*0.94;ship.vel[1]=(ship.vel[1]+ay*dt)*0.94;ship.vel[2]=(ship.vel[2]+az*dt)*0.94;}
 ship.pos[0]+=ship.vel[0]*dt;ship.pos[1]+=ship.vel[1]*dt;ship.pos[2]+=ship.vel[2]*dt;
 // nächster Planet / aktive Galaxie
 nearest=null;let nd=1e9;
 for(const p of planets){const d=Math.hypot(p.pos[0]-ship.pos[0],p.pos[1]-ship.pos[1],p.pos[2]-ship.pos[2]);
  if(d<nd){nd=d;nearest=p;}}
 if(nearest&&nd>nearest.r*7)nearest=null;
 let gd=1e9;for(const g of GALAXIES){const d=Math.hypot(g.center[0]-ship.pos[0],g.center[1]-ship.pos[1],g.center[2]-ship.pos[2]);
  if(d<gd){gd=d;if(g!==activeGalaxy){activeGalaxy=g;markNav();}}}
 const pr=$("prompt");
 if(nearest){pr.innerHTML='<div class="name">'+nearest.name+'</div><div class="hint">'+nearest.galaxy.name+' · E oder LAND zum Landen · antippen = Autopilot</div>';}
 else if(autopilot){pr.innerHTML='<div class="name">✦ '+autopilot.label+'</div><div class="hint">Autopilot fliegt – WASD/Joystick übernimmt</div>';}
 else pr.innerHTML='<div class="name">'+activeGalaxy.name+'</div><div class="hint">'+activeGalaxy.desc+'</div>';
 const dirs=["N","NO","O","SO","S","SW","W","NW"];
 const idx=((Math.round(ship.yaw/(Math.PI/4))%8)+8)%8;
 $("compass").textContent=dirs[(idx+7)%8]+"  "+dirs[idx]+"  "+dirs[(idx+1)%8];
}
function draw(){
 ctx.fillStyle="#030712";ctx.fillRect(0,0,W,H);
 if(mode==="landed"){drawSurface();drawMini();return;}
 // Sterne
 for(const s of stars){const v=[ship.pos[0]+Math.cos(s.a)*Math.cos(s.e)*s.d,ship.pos[1]+Math.sin(s.e)*s.d,ship.pos[2]+Math.sin(s.a)*Math.cos(s.e)*s.d];
  const pr=project(v);if(!pr)continue;const tw=0.55+0.45*Math.sin(acc*2+s.tw);
  ctx.fillStyle="rgba(248,250,252,"+(0.75*tw)+")";ctx.beginPath();ctx.arc(pr[0],pr[1],s.s,0,6.29);ctx.fill();}
 // Galaxie-Nebel + Labels
 const drawList=[];
 for(const g of GALAXIES){const pr=project(g.center);if(!pr)continue;
  const rad=Math.max(60,520*pr[2]);
  const grad=ctx.createRadialGradient(pr[0],pr[1],0,pr[0],pr[1],rad);
  grad.addColorStop(0,g.color+"55");grad.addColorStop(0.55,g.color+"22");grad.addColorStop(1,"transparent");
  ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(pr[0],pr[1],rad,rad*0.42,-0.5,0,6.29);ctx.fill();
  // Spiral-Arme
  ctx.save();ctx.translate(pr[0],pr[1]);ctx.rotate(-0.5+acc*0.01);ctx.scale(1,0.42);
  for(let arm=0;arm<2;arm++){ctx.strokeStyle=g.color+"66";ctx.lineWidth=Math.max(1,rad*0.012);
   ctx.beginPath();for(let t=0;t<=1;t+=0.05){const ang=arm*Math.PI+t*3.6;const rr=rad*t*0.92;
    const x=Math.cos(ang)*rr,y=Math.sin(ang)*rr;t===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
  ctx.restore();
  drawList.push({z:pr[3],fn:()=>{ctx.font="600 "+Math.max(13,Math.min(30,900*pr[2]))+"px Georgia,serif";
   ctx.textAlign="center";ctx.fillStyle="#fff";ctx.shadowColor=g.color;ctx.shadowBlur=16;
   ctx.fillText(g.name,pr[0],pr[1]-rad*0.34);ctx.shadowBlur=0;
   ctx.font="12px system-ui";ctx.fillStyle="#e2e8f0";ctx.fillText(g.short,pr[0],pr[1]-rad*0.34+18);}});}
 // Planeten
 for(const p of planets){const pr=project(p.pos);p._scr=null;if(!pr)continue;
  const rad=Math.max(2.2,p.r*pr[2]);p._scr=[pr[0],pr[1],rad];
  drawList.push({z:pr[3],fn:()=>{
   const grad=ctx.createRadialGradient(pr[0]-rad*0.35,pr[1]-rad*0.35,rad*0.1,pr[0],pr[1],rad);
   grad.addColorStop(0,"#ffffff");grad.addColorStop(0.25,p.color);grad.addColorStop(1,"#0b1120");
   ctx.fillStyle=grad;ctx.beginPath();ctx.arc(pr[0],pr[1],rad,0,6.29);ctx.fill();
   ctx.strokeStyle=p.color+"aa";ctx.lineWidth=1;ctx.stroke();
   if(pr[3]<1500){ctx.font="600 "+Math.max(11,Math.min(17,420*pr[2]))+"px system-ui";ctx.textAlign="center";
    ctx.fillStyle="#f8fafc";ctx.shadowColor="#000";ctx.shadowBlur=6;
    ctx.fillText(p.name,pr[0],pr[1]-rad-8);ctx.shadowBlur=0;}
   if(nearest===p){ctx.strokeStyle="#d8c38a";ctx.setLineDash([5,5]);ctx.beginPath();
    ctx.arc(pr[0],pr[1],rad+10+Math.sin(acc*4)*2,0,6.29);ctx.stroke();ctx.setLineDash([]);}}});}
 drawList.sort((a,b)=>b.z-a.z).forEach(d=>d.fn());
 // Fadenkreuz / Schiffsnase
 ctx.strokeStyle="rgba(216,195,138,.8)";ctx.lineWidth=1.4;
 ctx.beginPath();ctx.arc(W/2,H/2,13,0,6.29);ctx.stroke();
 ctx.beginPath();ctx.moveTo(W/2-22,H/2);ctx.lineTo(W/2-7,H/2);ctx.moveTo(W/2+7,H/2);ctx.lineTo(W/2+22,H/2);ctx.stroke();
 drawMini();
}
function drawSurface(){const p=landedPlanet;if(!p)return;
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#050a18");grad.addColorStop(0.55,p.color+"44");grad.addColorStop(0.56,"#0b1120");grad.addColorStop(1,"#020617");
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 ctx.fillStyle="#fff";ctx.font="600 22px Georgia,serif";ctx.textAlign="center";ctx.fillText(p.name,W/2,64);
 ctx.font="13px system-ui";ctx.fillStyle="#e2e8f0";ctx.fillText(p.galaxy.name+" · E reden · T abheben",W/2,86);
 const cx=W/2,cy=H*0.62;
 // Stationen als Marker
 p.stations.forEach((s,i)=>{const a=i/Math.max(p.stations.length,1)*6.28;
  const x=cx+Math.cos(a)*Math.min(W*0.36,330),y=cy+Math.sin(a)*Math.min(H*0.2,150);
  ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,y,9,0,6.29);ctx.fill();
  ctx.fillStyle="#f8fafc";ctx.font="12px system-ui";ctx.fillText(s.title,x,y-16);});
 if(pulse>0){ctx.strokeStyle="rgba(216,195,138,"+pulse+")";ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(cx+hero.x,cy+hero.y+hero.jump,(1-pulse)*130+20,0,6.29);ctx.stroke();}
 // Held
 const hx=cx+hero.x,hy=cy+hero.y+hero.jump;
 ctx.fillStyle="rgba(0,0,0,.45)";ctx.beginPath();ctx.ellipse(hx,cy+hero.y+22,17,5,0,0,6.29);ctx.fill();
 ctx.fillStyle=hero.color;ctx.beginPath();ctx.arc(hx,hy-24,11,0,6.29);ctx.fill();
 ctx.fillRect(hx-8,hy-14,16,30);ctx.fillStyle="#f8fafc";ctx.font="12px system-ui";ctx.fillText(hero.name,hx,hy-44);
 $("prompt").innerHTML='<div class="name">'+p.name+'</div><div class="hint">WASD laufen · Shift rennen · Space springen · Q Fähigkeit · H Held · E reden · T abheben</div>';
}
function drawMini(){mctx.clearRect(0,0,118,118);
 mctx.strokeStyle="rgba(148,163,184,.4)";mctx.beginPath();mctx.arc(59,59,56,0,6.29);mctx.stroke();
 const scale=56/2400;
 for(const g of GALAXIES){const x=59+(g.center[0]-ship.pos[0])*scale,y=59+(g.center[2]-ship.pos[2])*scale;
  if(Math.hypot(x-59,y-59)>54)continue;mctx.fillStyle=g.color;mctx.beginPath();mctx.arc(x,y,g===activeGalaxy?5:3.4,0,6.29);mctx.fill();}
 mctx.fillStyle="#fff";mctx.save();mctx.translate(59,59);mctx.rotate(ship.yaw);
 mctx.beginPath();mctx.moveTo(0,-8);mctx.lineTo(5,6);mctx.lineTo(-5,6);mctx.closePath();mctx.fill();mctx.restore();}
$("build").textContent="Build "+BUILD+(lite?" · Lite":"");
requestAnimationFrame(frame);
setTimeout(()=>toast("Galaxie unten wählen oder WASD fliegen – Planet antippen = Autopilot"),600);
})();
