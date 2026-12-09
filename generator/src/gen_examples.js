/* Erzeugt die Beispiel-Tools mit exakt demselben Code wie der Browser-Generator. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const VE=require('./engine.js');
const fw=JSON.parse(fs.readFileSync(process.argv[2] || path.join(root,'framework.json'),'utf8'));
const tr=JSON.parse(fs.readFileSync(path.join(root,'training.json'),'utf8'));
const toolTemplate=fs.readFileSync(path.join(__dirname,'tool.template.html'),'utf8');
const ctx={framework:fw,training:tr,models:VE.buildModels(tr),toolTemplate};
const profiles=[
 {datei:'viva-tool-kaeltetechnik.html',titel:'Kältetechnik-Betrieb: Betriebssystem',branche:'Beispiel 1 · Kältetechnik',
  f:{firma:'Beispiel Kältetechnik GmbH',rolle:'inhaber',ziel:'g_bs',beschreibung:'Wir sind ein Kältetechnik-Betrieb mit zwölf Monteuren. Wir bauen Kälteanlagen und Kühlräume für Supermärkte und Gastronomie, haben Wartungsverträge und einen Notdienst am Wochenende.',engpass:'Alles hängt an mir. Es gibt kaum feste Abläufe, die Einsatzplanung läuft im Kopf und mein Team ist ständig überlastet. Ich möchte Prozesse und Checklisten einführen.',chips:['c9','c2'],k:5}},
 {datei:'viva-tool-coach.html',titel:'Coach: Betriebssystem fürs Business',branche:'Beispiel 2 · Coaching',
  f:{firma:'Beispiel Coaching',rolle:'coach',ziel:'g_bs',beschreibung:'Ich bin Business Coach für Selbstständige und Gründerinnen und biete Einzelsessions und ein Gruppenprogramm an. Meine Klienten kommen fast nur über Empfehlungen.',engpass:'Ich habe keine klare Methode, die ich benennen kann, und keine festen Abläufe von der Anfrage bis zur Nachbetreuung. Ich will mein Coaching in ein System und ein Programm bringen.',chips:['c6','c9'],k:5}},
 {datei:'viva-tool-gastro.html',titel:'Hotel mit Restaurant: Gäste gewinnen und halten',branche:'Beispiel 3 · Gastronomie',
  f:{firma:'',rolle:'inhaber',ziel:'g_kunden',beschreibung:'Wir führen ein kleines Hotel mit Restaurant. Küche, Service und Rezeption sind im Saisonbetrieb stark ausgelastet.',engpass:'Zu wenig Direktbuchungen und wir wissen nicht genau, warum Gäste nicht wiederkommen.',chips:['c8','c4'],k:5}}
];
fs.mkdirSync(path.join(root,'examples'),{recursive:true});
const meta=[];
profiles.forEach(p=>{
  p.f.erzeugt='2026-12-08';
  const m=VE.makeOpts(ctx,p.f);
  const r=VE.generateTool(m.opts,ctx);
  fs.writeFileSync(path.join(root,'examples',p.datei),r.html);
  const fokus=r.config.module.filter(x=>x.fokus).sort((a,b)=>a.rang-b.rang).map(x=>`W${x.woche} ${x.titel} ${Math.round(x.gewicht*100)} %`).join(', ');
  meta.push({datei:'examples/'+p.datei,titel:p.titel,branche:p.branche,beschreibung:p.f.beschreibung,klassifikation:m.opts.klassifikation,fokus,industryId:m.opts.industryId,bytes:r.html.length});
  console.log(p.datei,r.html.length,'bytes |',m.opts.klassifikation,'| Fokus:',fokus);
});
fs.writeFileSync(path.join(root,'src','examples.meta.json'),JSON.stringify(meta,null,2));
