/* Chat-artiger Analyse-Assistent. Automatisch, kein Mensch. Alles lokal im Browser. */
(function () {
  'use strict';
  var A = window.USA.create(window.VE, window.US_DATA);
  var D = window.US_DATA, NAMES = A.names();
  var log = document.getElementById('chatLog'), quick = document.getElementById('chatQuick');
  var form = document.getElementById('chatForm'), input = document.getElementById('chatText');
  var result = document.getElementById('result');
  var EXAMPLES = {
    kaelte: { label: 'Beispiel: Kältetechnik', a: 'Wir sind ein Kältetechnik-Betrieb mit zwölf Monteuren. Wir bauen Kälteanlagen und Kühlräume für Supermärkte und Gastronomie, haben Wartungsverträge und einen Notdienst.', b: 'Alles hängt an mir. Es gibt kaum feste Abläufe, die Einsatzplanung läuft im Kopf und das Team ist überlastet. Ich brauche Prozesse und Checklisten.' },
    coach: { label: 'Beispiel: Coach', a: 'Ich bin Business Coach für Selbstständige und Gründerinnen und biete Einzelsessions und ein Gruppenprogramm an.', b: 'Ich brauche ein Betriebssystem für mein Coaching-Business: eine klare Methode und feste Abläufe von der Anfrage bis zur Nachbetreuung.' },
    hotel: { label: 'Beispiel: Hotel-Event', a: 'Wir sind eine Beratungsfirma und organisieren Trainings für Führungskräfte.', b: 'Wir planen ein zweitägiges Event mit 100 Personen und brauchen ein Hotel mit Übernachtung, Seminarraum und Breakout-Räumen.' }
  };
  var S;
  function reset() { S = { step: 'branche', ex: null, text1: '', text2: '', ind: null, route: null, branche: null, rolle: null, ziel: null }; }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function user(t) { var m = el('div', 'msg user', t); log.appendChild(m); scroll(); }
  function bot(t, extra) {
    return new Promise(function (res) {
      var ty = el('div', 'typing'); ty.innerHTML = '<i></i><i></i><i></i>'; ty.setAttribute('aria-label', 'Assistent schreibt');
      log.appendChild(ty); scroll();
      setTimeout(function () {
        ty.remove();
        var m = el('div', 'msg bot'); m.appendChild(el('span', 'who', 'Assistent (automatisch)'));
        m.appendChild(document.createTextNode(t));
        if (extra) extra(m);
        log.appendChild(m); scroll(); res(m);
      }, window.US_FAST ? 10 : 420);
    });
  }
  function meter(p) { return function (m) { var s = el('span', 'meter'); var i = el('i'); i.style.width = Math.round(p * 100) + '%'; s.appendChild(i); m.appendChild(s); }; }
  function why(p, words, extraTxt) {
    return function (m) {
      meter(p)(m);
      m.appendChild(el('span', 'why', 'Sicherheit ' + Math.round(p * 100) + ' %' + (words.length ? ' · Signalwörter: ' + words.join(', ') : ' · keine bekannten Signalwörter') + (extraTxt || '')));
    };
  }
  function buttons(list) {
    quick.innerHTML = '';
    list.forEach(function (b) { var x = el('button', 'qr' + (b.pri ? ' pri' : ''), b.label); x.type = 'button'; if (b.id) x.dataset.qr = b.id; x.addEventListener('click', b.fn); quick.appendChild(x); });
  }
  function setInput(on, ph) { input.disabled = !on; document.getElementById('chatSend').disabled = !on; if (ph) input.placeholder = ph; if (on) input.focus({ preventScroll: true }); }

  async function start() {
    reset(); log.innerHTML = ''; result.innerHTML = ''; buttons([]);
    await bot('Hallo! Ich bin der Analyse-Assistent von Universal Solutions, ein automatisches Programm und kein Mensch. Ich laufe komplett in deinem Browser und speichere deine Texte nicht.');
    await bot('Erzähl mir kurz: Was macht dein Unternehmen? (Branche, Leistungen, Team)');
    buttons(Object.keys(EXAMPLES).map(function (k) { return { label: EXAMPLES[k].label, id: 'ex-' + k, fn: function () { S.ex = k; input.value = EXAMPLES[k].a; input.focus(); } }; }));
    setInput(true, 'z. B. Wir sind ein Kältetechnik-Betrieb …');
  }

  async function onText(t) {
    if (S.step === 'branche') {
      S.text1 = t; user(t); buttons([]); setInput(false);
      var r = A.industry(t); S.ind = r;
      if (r.sure) {
        S.branche = r.id;
        await bot('Analyse: Das klingt nach „' + NAMES[r.id] + '“.', why(r.p, r.signal));
        await bot('Stimmt das?');
        buttons([{ label: 'Ja, stimmt', pri: true, id: 'branche-ok', fn: function () { user('Ja, stimmt'); askNeed(); } }, { label: 'Andere Branche', id: 'branche-andere', fn: chooseIndustry }]);
      } else {
        await bot('Ich bin mir nicht sicher. Beste Schätzung: „' + NAMES[r.best] + '“, aber mit zu wenig Signal. Wähle bitte selbst, oder nimm „Allgemein“.', why(r.p, r.signal));
        chooseIndustry();
      }
    } else if (S.step === 'bedarf') {
      S.text2 = t; user(t); buttons([]); setInput(false);
      var q = A.route(t); S.route = q;
      if (q.weg === 'tool') {
        await bot('Analyse: Dein Bedarf passt zu „' + q.name + '“. Dafür baue ich dir direkt ein Tool.', why(q.p, q.signal));
        askRole();
      } else if (q.weg === 'kontakt') {
        await bot('Analyse: Dein Bedarf passt zu „' + q.name + '“. Das löst bei uns kein automatisches Tool, sondern ein Mensch aus dem Team.', why(q.p, q.signal));
        await bot('Ich zeige dir unten den Kontaktweg. In der Vorschau ist das ein Platzhalter, es wird nichts gesendet.');
        showContact();
      } else {
        await bot('Das kann ich nicht eindeutig zuordnen. Was ist dir lieber?', why(q.p, q.signal));
        buttons([{ label: 'Tool erzeugen', pri: true, id: 'unsicher-tool', fn: askRole }, { label: 'Mit Menschen verbinden', id: 'unsicher-kontakt', fn: function () { showContact(); } }, { label: 'Anders formulieren', id: 'unsicher-neu', fn: function () { S.step = 'bedarf'; setInput(true); } }]);
      }
    }
  }
  function chooseIndustry() {
    var list = D.training.branchen.map(function (b) { return { label: b.name, id: 'b-' + b.id, fn: function () { pickIndustry(b.id); } }; });
    list.push({ label: NAMES.allgemein, id: 'b-allgemein', fn: function () { pickIndustry('allgemein'); } });
    buttons(list);
  }
  function pickIndustry(id) { S.branche = id; user(NAMES[id]); askNeed(); }
  async function askNeed() {
    S.step = 'bedarf'; buttons([]);
    await bot('Was brauchst du gerade? Wo hakt es? (z. B. Abläufe, Kunden, ein Event, ein Raum, eine individuelle Software)');
    if (S.ex) buttons([{ label: 'Beispieltext einsetzen', id: 'ex-b', fn: function () { input.value = EXAMPLES[S.ex].b; input.focus(); } }]);
    setInput(true, 'Beschreibe deinen Bedarf …');
  }
  async function askRole() {
    S.step = 'rolle'; setInput(false);
    await bot('Welche Rolle hast du?');
    buttons(D.training.rollen.map(function (r) { return { label: r.label, id: 'r-' + r.id, fn: function () { S.rolle = r.id; user(r.label); askGoal(); } }; }));
  }
  async function askGoal() {
    S.step = 'ziel'; buttons([]);
    await bot('Und worauf soll dein Tool den Schwerpunkt legen?');
    buttons(D.training.ziele.map(function (z) { return { label: z.label, id: 'z-' + z.id, fn: function () { S.ziel = z.id; user(z.label); makeTool(); } }; }));
  }
  async function makeTool() {
    S.step = 'fertig'; buttons([]);
    var r = A.tool({ branche: S.branche, rolle: S.rolle, ziel: S.ziel, beschreibung: S.text1, engpass: S.text2 });
    await bot('Fertig! Dein Tool für „' + r.branche + '“ ist gebaut. Schwerpunkt-Module: ' + r.fokus.slice(0, 4).join(', ') + '. Sieh es dir unten in der Vorschau an und lade es dann als HTML-Datei herunter.');
    showTool(r);
    window.USDemo.add({ branche: S.branche, bedarf: S.route ? S.route.klasse : 'tool', ergebnis: 'tool' });
    buttons([{ label: 'Lieber mit Menschen sprechen', id: 'nach-kontakt', fn: function () { showContact(); } }, { label: 'Neu starten', id: 'neu', fn: start }]);
  }
  function showTool(r) {
    result.innerHTML = '';
    var c = el('div', 'res-card'); c.id = 'resTool';
    var h = el('div', 'res-head tool'); var ht = el('div');
    ht.appendChild(el('span', 'pill t', 'Ergebnis: Tool')); ht.appendChild(el('span', 'pill', 'Kostenloses Showcase-Tool'));
    ht.appendChild(el('h3', null, 'Dein Tool · Vorschau vor dem Download'));
    h.appendChild(ht);
    var dl = el('button', 'btn', 'Als HTML herunterladen'); dl.type = 'button'; dl.id = 'downloadTool';
    dl.addEventListener('click', function () {
      var blob = new Blob([r.html], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = r.dateiname;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      window.USDemo.add({ branche: S.branche, bedarf: S.route ? S.route.klasse : 'tool', ergebnis: 'download' });
      dl.textContent = 'Heruntergeladen ✓ (' + r.dateiname + ')';
    });
    h.appendChild(dl); c.appendChild(h);
    var b = el('div', 'res-body'), meta = el('div', 'res-meta');
    ['Branche: ' + r.branche, 'Datei: ' + r.dateiname, 'Offline nutzbar, keine Anmeldung', 'Inhalt: VIVA-Framework, Robin Brandt (Entwurf)'].forEach(function (t) { meta.appendChild(el('span', null, t)); });
    b.appendChild(meta);
    var fw = el('div', 'frame-wrap'), bar = el('div', 'frame-bar'); bar.innerHTML = '<i></i><i></i><i></i>'; bar.appendChild(el('span', null, r.dateiname + ' · Vorschau (abgeschottet)'));
    var f = document.createElement('iframe'); f.className = 'tool-frame'; f.title = 'Vorschau des erzeugten Tools'; f.setAttribute('sandbox', 'allow-scripts'); f.srcdoc = r.html;
    fw.appendChild(bar); fw.appendChild(f); b.appendChild(fw);
    b.appendChild(el('p', 'note', 'Die Vorschau läuft abgeschottet (sandbox). Nach dem Download öffnest du die Datei einfach im Browser; deine Eingaben im Tool bleiben auf deinem Gerät.'));
    c.appendChild(b); result.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function showContact() {
    S.step = 'fertig'; buttons([{ label: 'Trotzdem ein Tool erzeugen', id: 'kontakt-tool', fn: function () { if (!S.branche) S.branche = 'allgemein'; askRole(); } }, { label: 'Neu starten', id: 'neu', fn: start }]);
    var kat = S.route ? S.route.name : 'Allgemeine Anfrage';
    window.USDemo.add({ branche: S.branche || 'allgemein', bedarf: S.route ? S.route.klasse : 'unbekannt', ergebnis: 'kontakt' });
    result.innerHTML = '';
    var c = el('div', 'res-card'); c.id = 'resKontakt';
    var h = el('div', 'res-head kontakt'), ht = el('div');
    ht.appendChild(el('span', 'pill k', 'Ergebnis: Menschen')); ht.appendChild(el('span', 'pill', kat));
    ht.appendChild(el('h3', null, 'Mit den richtigen Menschen verbinden'));
    h.appendChild(ht); c.appendChild(h);
    var b = el('div', 'res-body'), g = el('div', 'k-grid');
    var who = el('div', 'k-who'); who.appendChild(el('b', null, 'Was der Assistent erkannt hat'));
    var ul = el('ul');
    ul.appendChild(el('li', null, 'Branche: ' + (NAMES[S.branche] || 'nicht angegeben')));
    ul.appendChild(el('li', null, 'Bedarf: ' + kat));
    ul.appendChild(el('li', null, 'Zuständig: ' + ({ hotel: 'Team Hotel-Komplettbuchung', seminarraum: 'Team Seminarräume', franchising: 'Team Franchising', session: 'Einzelsessions', individuell: 'Team Business-Lösungen' }[S.route && S.route.klasse] || 'Team Universal Solutions') + ' (Platzhalter)'));
    who.appendChild(ul);
    who.appendChild(el('p', 'note', 'E-Mail-Weg (Platzhalter): kontakt@[domain-folgt]. Die Adresse steht noch nicht fest.'));
    g.appendChild(who);
    var fm = el('form', 'k-form'); fm.id = 'kontaktForm'; fm.setAttribute('novalidate', '');
    fm.appendChild(el('div', 'k-warn', 'PLATZHALTER: Dieses Formular sendet nichts und speichert nichts. Der echte Kontaktweg folgt nach Freigabe.'));
    [['Name', 'input', 'kName'], ['E-Mail', 'input', 'kMail'], ['Nachricht', 'textarea', 'kMsg']].forEach(function (x) {
      var l = el('label', null, x[0]); var i = document.createElement(x[1]); i.id = x[2]; if (x[1] === 'textarea') { i.rows = 4; i.value = 'Bedarf laut Assistent: ' + kat + '.'; } l.appendChild(i); fm.appendChild(l);
    });
    var sb = el('button', 'btn dark', 'Anfrage senden (Platzhalter, sendet nichts)'); sb.type = 'submit'; fm.appendChild(sb);
    var st = el('p', 'note'); st.id = 'kontaktStatus'; fm.appendChild(st);
    fm.addEventListener('submit', function (e) { e.preventDefault(); st.textContent = 'Nicht gesendet: In der Vorschau gibt es noch keinen Versand. Nichts wurde übertragen.'; });
    g.appendChild(fm); b.appendChild(g); c.appendChild(b); result.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault(); var t = input.value.trim(); if (!t || input.disabled) return; input.value = ''; onText(t);
  });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  document.getElementById('clearDemo').addEventListener('click', function () { window.USDemo.clear(); this.textContent = 'Gelöscht ✓'; });
  window.USChat = { start: start, state: function () { return S; } };
  start();
})();
