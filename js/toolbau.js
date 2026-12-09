/* Tool-Werkstatt: nutzt den Coaching-Tool-Generator (generator/src/engine.js) komplett im Browser.
   Keine Netzwerkzugriffe außer dem Laden der lokalen Generator-Dateien. Keine Speicherung. */
(function(){
  'use strict';
  var $=function(s){return document.querySelector(s)};
  var form=$('#toolForm'); if(!form||!window.VE) return;
  var fFirma=$('#fFirma'),fText=$('#fText'),fBranche=$('#fBranche'),fRolle=$('#fRolle'),fZiel=$('#fZiel'),fChips=$('#fChips');
  var detect=$('#detect'),status=$('#toolStatus'),bDownload=$('#bDownload');
  var frame=$('#tpFrame'),empty=$('#tpEmpty'),tpName=$('#tpName'),tpOpen=$('#tpOpen');
  var ctx=null, last=null, lastUrl=null, timer=null;

  function get(url,json){return fetch(url).then(function(r){if(!r.ok)throw new Error(url+' '+r.status);return json?r.json():r.text()})}
  function opt(sel,v,t){var o=document.createElement('option');o.value=v;o.textContent=t;sel.appendChild(o)}

  Promise.all([get('generator/framework.json',1),get('generator/training.json',1),get('generator/src/tool.template.html',0)])
    .then(function(r){
      var fw=r[0],tr=r[1],tpl=r[2];
      ctx={framework:fw,training:tr,models:VE.buildModels(tr),toolTemplate:tpl};
      tr.branchen.concat([tr.allgemein]).forEach(function(b){opt(fBranche,b.id,b.name)});
      tr.rollen.forEach(function(x){opt(fRolle,x.id,x.label)});
      tr.ziele.forEach(function(z){opt(fZiel,z.id,z.label)});
      tr.engpass_chips.forEach(function(c){
        var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c.label;b.dataset.id=c.id;b.setAttribute('aria-pressed','false');
        b.addEventListener('click',function(){var on=b.classList.toggle('on');b.setAttribute('aria-pressed',on)});
        fChips.appendChild(b);
      });
      status.textContent='';
      updateDetect();
    })
    .catch(function(e){status.textContent='Die Tool-Werkstatt konnte nicht geladen werden ('+e.message+'). Bitte die Seite über einen lokalen Webserver öffnen, nicht als Datei.';});

  function chipIds(){return Array.prototype.map.call(fChips.querySelectorAll('.chip.on'),function(b){return b.dataset.id})}
  function nameOf(list,id){var x=list.filter(function(b){return b.id===id})[0];return x?x.name:id}
  function industry(){
    if(fBranche.value!=='auto') return {id:fBranche.value,auto:false,sure:true};
    var c=VE.classifyIndustry(ctx.models,ctx.training,fText.value||'');
    return {id:c.id,auto:true,sure:c.sure};
  }
  function updateDetect(){
    if(!ctx) return;
    var t=(fText.value||'').trim();
    if(fBranche.value!=='auto'){detect.textContent='Branche: '+nameOf(ctx.training.branchen.concat([ctx.training.allgemein]),fBranche.value)+' (von dir gewählt).';return}
    if(!t){detect.textContent='Branche: noch keine Eingabe.';return}
    var i=industry();
    var n=nameOf(ctx.training.branchen.concat([ctx.training.allgemein]),i.id);
    detect.textContent=i.sure?('Erkannte Branche: '+n):('Branche nicht sicher erkannt: '+n+'. Du kannst die Branche oben selbst wählen.');
  }
  fText.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(updateDetect,250)});
  fBranche.addEventListener('change',updateDetect);

  function build(){
    if(!ctx) return;
    var i=industry();
    var res=VE.generateTool({
      firma:fFirma.value.trim(),
      industryId:i.id,
      roleId:fRolle.value,
      goalId:fZiel.value,
      beschreibung:fText.value.trim(),
      engpassText:fText.value.trim(),
      chipIds:chipIds(),
      fokusAnzahl:5
    },ctx);
    last=res;
    if(lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl=URL.createObjectURL(new Blob([res.html],{type:'text/html;charset=utf-8'}));
    frame.srcdoc=res.html; frame.hidden=false; empty.hidden=true;
    tpOpen.href=lastUrl; tpOpen.hidden=false;
    tpName.textContent='Vorschau: '+res.dateiname;
    bDownload.disabled=false;
    status.textContent='Tool erstellt: '+res.dateiname+' · Branche: '+res.config.branche.name;
  }
  form.addEventListener('submit',function(e){e.preventDefault();build()});
  bDownload.addEventListener('click',function(){
    if(!last) return;
    var a=document.createElement('a');a.href=lastUrl;a.download=last.dateiname;document.body.appendChild(a);a.click();a.remove();
  });
})();
