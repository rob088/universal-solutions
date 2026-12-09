/* Universal Solutions · Live-Analyse (Stufe 1, komplett im Browser)
   - Branche: Naive-Bayes-Klassifikator aus dem VIVA-Tool-Generator (generator/engine.js)
   - Lösungsweg: eigener kleiner Naive-Bayes auf generator/route-training.json (Tool vs. Menschen)
   Keine Netzwerkzugriffe. */
(function (root) {
  'use strict';
  var ROUTE_MIN = 0.42;      // darunter gilt der Lösungsweg als unsicher
  function create(VE, D) {
    var models = VE.buildModels(D.training);
    var ex = [];
    Object.keys(D.route.klassen).forEach(function (c) { D.route.klassen[c].train.forEach(function (t) { ex.push({ label: c, text: t }); }); });
    var rm = VE.train(ex); rm.T = VE.calibrate(ex).T;
    var ctx = { framework: D.framework, training: D.training, models: models, toolTemplate: D.toolTemplate };
    function names() { var n = {}; D.training.branchen.forEach(function (b) { n[b.id] = b.name; }); n.allgemein = D.training.allgemein.name; return n; }
    function industry(text) {
      var c = VE.classifyIndustry(models, D.training, text);
      return { id: c.id, sure: c.sure, best: c.pred.top.label, p: c.pred.top.p, known: c.pred.nKnownWords,
        signal: c.erklaerung.map(function (e) { return e.wort; }), ranking: c.pred.ranking.slice(0, 3) };
    }
    function route(text) {
      var p = VE.predict(rm, text);
      var cls = p.top.label, sure = p.evidence && p.top.p >= ROUTE_MIN;
      var second = p.ranking[1].label;
      return { klasse: cls, name: D.route.klassen[cls].name, weg: sure ? D.route.klassen[cls].weg : 'unsicher', p: p.top.p, sure: sure,
        signal: p.evidence ? VE.explain(rm, text, cls, second).map(function (e) { return e.wort; }) : [], ranking: p.ranking.slice(0, 3) };
    }
    function tool(f) {
      var m = VE.makeOpts(ctx, { firma: f.firma || '', branche: f.branche, rolle: f.rolle, ziel: f.ziel, beschreibung: f.beschreibung, engpass: f.engpass, chips: [], k: 5, erzeugt: f.erzeugt });
      var r = VE.generateTool(m.opts, ctx);
      var fokus = r.config.module.filter(function (x) { return x.fokus; }).sort(function (a, b) { return a.rang - b.rang; }).map(function (x) { return x.titel; });
      return { html: r.html, dateiname: r.dateiname.replace(/^viva-tool-/, 'us-tool-'), fokus: fokus, branche: r.config.branche.name, klassifikation: m.opts.klassifikation };
    }
    return { industry: industry, route: route, tool: tool, names: names, data: D, looRoute: function () { return VE.loo(ex); } };
  }
  var API = { create: create, ROUTE_MIN: ROUTE_MIN };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.USA = API;
})(typeof window !== 'undefined' ? window : globalThis);
