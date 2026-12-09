/* Coaching-Tool-Generator · Engine
   Textklassifikator (Multinomial Naive Bayes) + Modulgewichtung + HTML-Generator.
   Läuft im Browser und in Node. Keine externen Abhängigkeiten, keine Netzwerkzugriffe. */
(function (root) {
  'use strict';

  /* ---------- Text-Verarbeitung ---------- */
  var STOP = new Set(('aber alle allem allen aller alles also auch auf aus bei bin bis das dass dein deine deinem deinen deiner dem den der des die dies diese diesem diesen dieser doch dort durch ein eine einem einen einer eines er es etwa euch fuer fur gegen gibt gut hab habe haben hat hatte hier ich ihm ihn ihr ihre im in ist ja jede jedem jeden jeder jedes jetzt kann kein keine keinen koennen konnte machen mal man mehr mein meine meinem meinen meiner mich mir mit muss nach nicht noch nun nur ob oder ohne sehr sein seine sich sie sind so soll sollen sowie ueber um und uns unser unsere unserem unseren unserer von vor war waren was weil wenn wer werden wie wieder will wir wird wo wollen wuerde zu zum zur zwar').split(' '));

  function norm(s) {
    return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  var SUFFIXES = ['ungen', 'ung', 'keit', 'heit', 'lich', 'isch', 'ern', 'en', 'er', 'es', 'em', 'e', 'n', 's'];
  function stem(w) {
    for (var i = 0; i < SUFFIXES.length; i++) {
      var s = SUFFIXES[i];
      if (w.length > s.length + 3 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }
  function words(text) {
    return norm(text).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3 && !STOP.has(w); });
  }
  /* Features: Wortstamm (Gewicht 1.0) + Zeichen-4-Gramme für lange Wörter (Gewicht 0.35, hilft bei deutschen Komposita) */
  function features(text) {
    var out = [];
    words(text).forEach(function (w) {
      var st = stem(w);
      out.push({ f: 'w:' + st, src: w, w: 1.0, kind: 'w' });
      if (st.length >= 6) for (var i = 0; i + 4 <= st.length; i++) out.push({ f: 'g:' + st.slice(i, i + 4), src: w, w: 0.35, kind: 'g' });
    });
    return out;
  }
  function aggregate(feats) {
    var m = {};
    feats.forEach(function (x) {
      var e = m[x.f] || (m[x.f] = { f: x.f, src: x.src, w: x.w, n: 0 });
      e.n++;
    });
    return Object.keys(m).map(function (k) { var e = m[k]; e.weight = e.w * (1 + Math.log(e.n)); return e; });
  }

  /* ---------- Naive Bayes ---------- */
  var ALPHA = 0.5;   // Laplace-Glättung
  var KCAP = 12;     // Längen-Normalisierung: Texte mit mehr Merkmalsgewicht werden auf KCAP zurückskaliert

  function train(examples) {
    var m = { classes: [], docs: {}, cnt: {}, tot: {}, vocab: {}, V: 0 };
    examples.forEach(function (ex) {
      if (!m.cnt[ex.label]) { m.classes.push(ex.label); m.cnt[ex.label] = {}; m.tot[ex.label] = 0; m.docs[ex.label] = 0; }
      m.docs[ex.label]++;
      aggregate(features(ex.text)).forEach(function (e) {
        m.cnt[ex.label][e.f] = (m.cnt[ex.label][e.f] || 0) + e.weight;
        m.tot[ex.label] += e.weight;
        m.vocab[e.f] = 1;
      });
    });
    m.V = Object.keys(m.vocab).length;
    return m;
  }
  function logp(m, c, f) { return Math.log(((m.cnt[c][f] || 0) + ALPHA) / (m.tot[c] + ALPHA * m.V)); }
  function softmax(arr) {
    var mx = Math.max.apply(null, arr), ex = arr.map(function (x) { return Math.exp(x - mx); });
    var s = ex.reduce(function (a, b) { return a + b; }, 0);
    return ex.map(function (x) { return x / s; });
  }
  function predict(m, text) {
    var feats = aggregate(features(text));
    var known = feats.filter(function (e) { return m.vocab[e.f]; });
    var allWords = words(text), knownWords = {};
    known.forEach(function (e) { if (e.f.charAt(0) === 'w') knownWords[e.src] = 1; });
    var nKnownWords = Object.keys(knownWords).length;
    var coverage = allWords.length ? nKnownWords / allWords.length : 0;
    var W = known.reduce(function (a, e) { return a + e.weight; }, 0);
    var scale = W > KCAP ? KCAP / W : 1;
    var logits = m.classes.map(function (c) {
      var s = 0;
      known.forEach(function (e) { s += e.weight * logp(m, c, e.f); });
      return s * scale;
    });
    var T = m.T || 1;
    var probs = known.length ? softmax(logits.map(function (x) { return x / T; })) : m.classes.map(function () { return 1 / m.classes.length; });
    var ranking = m.classes.map(function (c, i) { return { label: c, p: probs[i] }; }).sort(function (a, b) { return b.p - a.p; });
    return { logits: logits, ranking: ranking, top: ranking[0], coverage: coverage, nKnownWords: nKnownWords, nWords: allWords.length, evidence: known.length > 0 };
  }
  /* Erklärung: welche Wörter sprechen für die Gewinnerklasse gegenüber der zweitplatzierten */
  function explain(m, text, cls, other) {
    var by = {};
    aggregate(features(text)).forEach(function (e) {
      if (!m.vocab[e.f]) return;
      var d = e.weight * (logp(m, cls, e.f) - logp(m, other, e.f));
      by[e.src] = (by[e.src] || 0) + d;
    });
    return Object.keys(by).map(function (k) { return { wort: k, beitrag: by[k] }; })
      .filter(function (x) { return x.beitrag > 0.05; }).sort(function (a, b) { return b.beitrag - a.beitrag; }).slice(0, 6);
  }
  /* Leave-one-out-Genauigkeit auf den Trainingsbeispielen (optimistisch: Beispiele sind vom selben Autor) */
  function loo(examples) {
    var ok = 0, misses = [];
    examples.forEach(function (ex, i) {
      var rest = examples.filter(function (_, j) { return j !== i; });
      var p = predict(train(rest), ex.text);
      if (p.top.label === ex.label) ok++; else misses.push({ text: ex.text, soll: ex.label, ist: p.top.label });
    });
    return { n: examples.length, richtig: ok, genauigkeit: ok / examples.length, fehler: misses };
  }

  /* Temperatur-Kalibrierung: wählt T so, dass die Leave-one-out-Wahrscheinlichkeit der richtigen Klasse maximal wird
     (NB-Wahrscheinlichkeiten sind sonst fast immer ~0 oder ~1). */
  function calibrate(examples) {
    var raw = examples.map(function (ex, i) {
      var rest = examples.filter(function (_, j) { return j !== i; });
      var m = train(rest), p = predict(m, ex.text);
      return { logits: p.logits, idx: m.classes.indexOf(ex.label), ok: p.evidence };
    });
    var best = { T: 1, ll: -Infinity }, grid = [1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24];
    grid.forEach(function (T) {
      var ll = 0, n = 0;
      raw.forEach(function (r) {
        if (!r.ok || r.idx < 0) return;
        var pr = softmax(r.logits.map(function (x) { return x / T; }));
        ll += Math.log(Math.max(pr[r.idx], 1e-6)); n++;
      });
      ll = n ? ll / n : -Infinity;
      if (ll > best.ll) best = { T: T, ll: ll };
    });
    return best;
  }

  /* ---------- Modelle aus den Daten ---------- */
  function buildModels(training) {
    var ind = [], need = [];
    training.branchen.forEach(function (b) { b.train.forEach(function (t) { ind.push({ label: b.id, text: t }); }); });
    Object.keys(training.bedarf.klassen).forEach(function (c) { training.bedarf.klassen[c].forEach(function (t) { need.push({ label: c, text: t }); }); });
    var im = train(ind), nm = train(need);
    var ci = calibrate(ind), cn = calibrate(need);
    im.T = ci.T; nm.T = cn.T;
    return { ind: ind, need: need, indModel: im, needModel: nm, kalibrierung: { branche: ci, bedarf: cn } };
  }

  /* ---------- Modulgewichtung ---------- */
  var IND_CONF_MIN = 0.45, IND_WORDS_MIN = 2;
  function classifyIndustry(models, training, text) {
    var p = predict(models.indModel, text);
    var sure = p.evidence && p.top.p >= IND_CONF_MIN && p.nKnownWords >= IND_WORDS_MIN;
    var second = p.ranking[1];
    return {
      pred: p, sure: sure, id: sure ? p.top.label : 'allgemein',
      erklaerung: p.evidence ? explain(models.indModel, text, p.top.label, second.label) : []
    };
  }
  function moduleWeights(models, training, framework, text, chipIds, goalId) {
    var ids = framework.module.map(function (m) { return m.id; }), n = ids.length, uni = 1 / n;
    var p = predict(models.needModel, text);
    var post = {};
    ids.forEach(function (id) { post[id] = uni; });
    var evid = 0;
    if (p.evidence) {
      evid = Math.min(1, p.nKnownWords / 6);   // wenige bekannte Wörter -> weniger Vertrauen in den Text
      var sq = {}, sqs = 0;   // Glättung: Wurzel der Wahrscheinlichkeit, damit nicht ein Modul fast alles bekommt
      p.ranking.forEach(function (r) { sq[r.label] = Math.sqrt(r.p); sqs += sq[r.label]; });
      p.ranking.forEach(function (r) { post[r.label] = evid * (sq[r.label] / sqs) + (1 - evid) * uni; });
    }
    var bump = {}, bsum = 0;
    ids.forEach(function (id) { bump[id] = 0; });
    (chipIds || []).forEach(function (cid) {
      var c = training.engpass_chips.filter(function (x) { return x.id === cid; })[0];
      if (c) c.module.forEach(function (mid) { bump[mid] += 1; bsum += 1; });
    });
    var g = training.ziele.filter(function (x) { return x.id === goalId; })[0];
    if (g) g.module.forEach(function (mid) { bump[mid] += 1.5; bsum += 1.5; });
    var hasText = p.evidence, hasBump = bsum > 0, w = {};
    ids.forEach(function (id) {
      var b = hasBump ? bump[id] / bsum : uni;
      if (hasText && hasBump) w[id] = 0.6 * post[id] + 0.4 * b;
      else if (hasText) w[id] = post[id];
      else if (hasBump) w[id] = 0.85 * b + 0.15 * uni;
      else w[id] = uni;
    });
    var s = ids.reduce(function (a, id) { return a + w[id]; }, 0);
    ids.forEach(function (id) { w[id] = w[id] / s; });
    var ranking = ids.slice().sort(function (a, b) { return w[b] - w[a] || ids.indexOf(a) - ids.indexOf(b); });
    return { weights: w, ranking: ranking, textEvidence: hasText ? evid : 0, usedText: hasText, usedChips: hasBump, nKnownWords: p.nKnownWords, nWords: p.nWords };
  }

  /* ---------- Platzhalter ---------- */
  function vocabFor(training, industryId, roleId, firmName) {
    var b = industryId === 'allgemein' ? training.allgemein : training.branchen.filter(function (x) { return x.id === industryId; })[0] || training.allgemein;
    var role = training.rollen.filter(function (r) { return r.id === roleId; })[0] || training.rollen[0];
    var v = JSON.parse(JSON.stringify(b.vocab));
    if (firmName && firmName.trim()) { v.firma = firmName.trim(); v.firmaD = firmName.trim(); }
    v.rolle = role.kurz;
    v.teamP = role.team ? 'mein Team (' + v.team + ')' : 'mich';
    return { vocab: v, branche: b, role: role };
  }
  function fill(str, v) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; });
  }

  /* ---------- Generator ---------- */
  function jsonForScript(o) {
    return JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tool'; }

  function buildConfig(opts, ctx) {
    // opts: firma, industryId, roleId, goalId, beschreibung, engpassText, chipIds, fokusAnzahl, klassifikation(optional)
    var fw = ctx.framework, tr = ctx.training;
    var vf = vocabFor(tr, opts.industryId, opts.roleId, opts.firma);
    var mw = moduleWeights(ctx.models, tr, fw, (opts.engpassText || '') + ' ' + (opts.beschreibung || ''), opts.chipIds, opts.goalId);
    var k = Math.max(1, Math.min(fw.module.length, opts.fokusAnzahl || 5));
    var uni = 1 / fw.module.length;
    var fokus = mw.ranking.slice(0, k).filter(function (id, i) { return i < 3 || mw.weights[id] >= 0.5 * uni; });
    var firmaName = (opts.firma && opts.firma.trim()) || '';
    var mods = fw.module.map(function (m) {
      var sa = fw.saeulen.filter(function (s) { return s.id === m.saeule; })[0];
      var hinweise = (vf.branche.hinweise && vf.branche.hinweise[m.saeule]) || [];
      return {
        id: m.id, saeule: m.saeule, woche: m.woche, titel: m.titel, titel_en: m.titel_en,
        kern: m.kern, ergebnis: m.ergebnis, herkunft: m.herkunft,
        fragen: m.fragen.map(function (f) { return { t: fill(f.t, vf.vocab), q: f.q }; }),
        uebungen: m.uebungen.map(function (u) { return fill(u, vf.vocab); }),
        hinweis: m.woche === [1, 5, 9][['vision', 'education', 'mission'].indexOf(m.saeule)] + 0 ? hinweise.map(function (h) { return fill(h, vf.vocab); }) : [],
        gewicht: mw.weights[m.id], fokus: fokus.indexOf(m.id) >= 0, rang: mw.ranking.indexOf(m.id) + 1
      };
    });
    var cfg = {
      id: slug((firmaName || vf.branche.name) + '-' + vf.role.id),
      erzeugt: opts.erzeugt || new Date().toISOString().slice(0, 10),
      firma: firmaName || 'Dein Betriebssystem',
      branche: { id: vf.branche.id, name: vf.branche.name },
      rolle: vf.role.kurz, ziel: (tr.ziele.filter(function (z) { return z.id === opts.goalId; })[0] || {}).label || '',
      beschreibung: opts.beschreibung || '', engpassText: opts.engpassText || '',
      engpaesse: (opts.chipIds || []).map(function (cid) { return (tr.engpass_chips.filter(function (c) { return c.id === cid; })[0] || {}).label; }).filter(Boolean),
      klassifikation: opts.klassifikation || null,
      gewichtung: { nutzteText: mw.usedText, nutzteAuswahl: mw.usedChips, bekannteWoerter: mw.nKnownWords, woerter: mw.nWords },
      saeulen: fw.saeulen, module: mods, rahmen: fw.rahmen, meta: { name: fw.meta.name, status: fw.meta.status, legende: fw.meta.legende, quelle: fw.meta.quelle_oeffentlich || 'VIVA-Framework, Robin Brandt' }
    };
    return cfg;
  }
  function generateTool(opts, ctx) {
    var cfg = buildConfig(opts, ctx);
    var cj = jsonForScript(cfg), tt = escapeHtml(cfg.firma + ' · VIVA-Tool');
    var html = ctx.toolTemplate.replace('/*__CONFIG__*/null', function () { return cj; }).replace('__TITLE__', function () { return tt; });
    return { html: html, config: cfg, dateiname: 'viva-tool-' + cfg.id + '.html' };
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Formulareingaben -> Optionen für den Generator (gleiche Logik für Browser und Beispiel-Erzeugung) */
  function makeOpts(ctx, f) {
    var tr = ctx.training, names = {};
    tr.branchen.forEach(function (b) { names[b.id] = b.name; }); names.allgemein = tr.allgemein.name;
    var cls = classifyIndustry(ctx.models, tr, f.beschreibung || '');
    var auto = !f.branche || f.branche === 'auto';
    var id = auto ? cls.id : f.branche, kl;
    if (!auto) kl = 'manuell gewählt: ' + names[id];
    else if (cls.sure) kl = names[id] + ' (Konfidenz ' + Math.round(cls.pred.top.p * 100) + ' %, ' + cls.pred.nKnownWords + ' bekannte Wörter)';
    else kl = 'unsicher (beste Schätzung ' + names[cls.pred.top.label] + ', ' + Math.round(cls.pred.top.p * 100) + ' %), daher Allgemein';
    return { cls: cls, opts: { firma: f.firma, industryId: id, roleId: f.rolle, goalId: f.ziel, beschreibung: f.beschreibung, engpassText: f.engpass, chipIds: f.chips || [], fokusAnzahl: f.k || 5, klassifikation: kl, erzeugt: f.erzeugt } };
  }

  var API = {
    makeOpts: makeOpts,
    norm: norm, words: words, features: features, train: train, predict: predict, explain: explain, loo: loo, calibrate: calibrate,
    buildModels: buildModels, classifyIndustry: classifyIndustry, moduleWeights: moduleWeights,
    vocabFor: vocabFor, fill: fill, buildConfig: buildConfig, generateTool: generateTool, escapeHtml: escapeHtml,
    params: { ALPHA: ALPHA, KCAP: KCAP, IND_CONF_MIN: IND_CONF_MIN, IND_WORDS_MIN: IND_WORDS_MIN }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.VE = API;
})(typeof window !== 'undefined' ? window : globalThis);
