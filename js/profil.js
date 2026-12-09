/* Universal Solutions · Seite /profil/ · Profil anlegen, ansehen, bearbeiten, löschen, exportieren.
   Stufe 1: Speicherung nur lokal (USProfileStore). Google/Apple nur simuliert (USAuth, Vorschau). Keine Netzwerkaufrufe. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var store = window.USProfileStore.create();
  var auth = window.USAuth;
  var F = { name: $('#pName'), email: $('#pEmail'), firma: $('#pFirma'), rolle: $('#pRolle'), bedarf: $('#pBedarf'), ds: $('#pDs') };
  var ERR = { name: $('#pNameErr'), email: $('#pEmailErr'), datenschutz: $('#pDsErr') };
  var FIELD_LABEL = { name: 'Name', email: 'E-Mail', datenschutz: 'Datenschutz' };
  var anlegen = $('#anlegen'), ansicht = $('#ansicht'), form = $('#profilForm');
  var status = $('#profilStatus'), box = $('#fehlerBox'), liste = $('#fehlerListe');
  var editing = false;

  function say(t) { status.textContent = t || ''; }
  function readForm(provider) {
    return { name: F.name.value, email: F.email.value, firma: F.firma.value, rolle: F.rolle.value, bedarf: F.bedarf.value, datenschutz: F.ds.checked, provider: provider || 'email' };
  }
  function fillForm(p) {
    p = p || {};
    F.name.value = p.name || ''; F.email.value = p.email || ''; F.firma.value = p.firma || '';
    F.rolle.value = p.rolle || ''; F.bedarf.value = p.bedarf || ''; F.ds.checked = p.datenschutz === true;
  }
  function clearErrors() {
    Object.keys(ERR).forEach(function (k) { ERR[k].hidden = true; ERR[k].textContent = ''; });
    [F.name, F.email, F.ds].forEach(function (el) { el.removeAttribute('aria-invalid'); });
    box.hidden = true; liste.innerHTML = '';
  }
  function showErrors(errors) {
    clearErrors();
    var map = { name: F.name, email: F.email, datenschutz: F.ds };
    Object.keys(errors).forEach(function (k) {
      if (ERR[k]) { ERR[k].textContent = errors[k]; ERR[k].hidden = false; }
      if (map[k]) map[k].setAttribute('aria-invalid', 'true');
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + (map[k] ? map[k].id : 'profilForm'); a.textContent = (FIELD_LABEL[k] || k) + ': ' + errors[k];
      li.appendChild(a); liste.appendChild(li);
    });
    box.hidden = false;
    box.focus();
  }
  function providerText(p) {
    if (p.provider === 'google') return 'Angemeldet über Google (Vorschau)';
    if (p.provider === 'apple') return 'Angemeldet über Apple (Vorschau)';
    return 'Angemeldet per E-Mail';
  }
  function val(v) { return v && String(v).trim() ? v : '–'; }
  function renderView(p) {
    $('#vName').textContent = val(p.name); $('#vEmail').textContent = val(p.email); $('#vFirma').textContent = val(p.firma);
    $('#vRolle').textContent = val(window.USProfileStore.roleLabel(p.rolle)); $('#vBedarf').textContent = val(p.bedarf);
    var b = $('#providerBadge'); b.textContent = providerText(p); b.dataset.provider = p.provider;
    anlegen.hidden = true; ansicht.hidden = false;
    updatePlatform(p.provider);
  }
  function renderForm(p, isEdit) {
    editing = !!isEdit;
    ansicht.hidden = true; anlegen.hidden = false;
    $('#anlegenTitel').innerHTML = isEdit ? 'Profil <em>bearbeiten.</em>' : 'Profil <em>anlegen.</em>';
    $('#pSubmit').textContent = isEdit ? 'Änderungen speichern' : 'Profil anlegen';
    $('#pCancel').hidden = !isEdit;
    $('#oauthBox').hidden = !!isEdit;
    document.querySelector('.trenner').hidden = !!isEdit;
    fillForm(p);
    clearErrors();
    updatePlatform(p && p.provider);
  }
  function updatePlatform(provider) {
    var hint = auth.platformHint(auth.detectPlatform(), provider);
    var aside = $('#plattformHinweis');
    aside.querySelectorAll('[data-hint]').forEach(function (el) { el.hidden = el.dataset.hint !== hint; });
    aside.hidden = !hint;
    document.documentElement.dataset.plattform = auth.detectPlatform();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var old = store.load();
    var data = readForm(editing && old ? old.provider : 'email');
    if (old && old.erstellt) data.erstellt = old.erstellt;
    var v = store.validate(data);
    if (!v.ok) { showErrors(v.errors); say(''); return; }
    try {
      var saved = store.save(data);
      clearErrors(); renderView(saved);
      say(editing ? 'Änderungen gespeichert (nur in diesem Browser).' : 'Profil angelegt (nur in diesem Browser).');
      editing = false;
      $('#ansichtTitel').setAttribute('tabindex', '-1'); $('#ansichtTitel').focus();
    } catch (err) { showErrors(err.errors || {}); say('Das Profil konnte nicht gespeichert werden. Ist der Browser-Speicher blockiert?'); }
  });

  $('#pCancel').addEventListener('click', function () { var p = store.load(); if (p) renderView(p); else renderForm(null, false); say(''); });
  $('#pEdit').addEventListener('click', function () { renderForm(store.load(), true); F.name.focus(); });
  $('#pDelete').addEventListener('click', function () {
    if (!window.confirm('Profil aus diesem Browser löschen?')) return;
    store.delete(); renderForm(null, false); say('Profil gelöscht.');
  });
  $('#pExport').addEventListener('click', function () {
    var json = store.exportJSON(); if (!json) return;
    var blob = new Blob([json], { type: 'application/json' }), url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = 'universal-solutions-profil.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    say('Profil als JSON exportiert.');
  });

  // Google / Apple: nur Vorschau-Simulation
  [$('#btnGoogle'), $('#btnApple')].forEach(function (btn) {
    btn.addEventListener('click', function () {
      var provider = btn.dataset.provider;
      if (!F.ds.checked) {
        var e = ERR.datenschutz; e.textContent = 'Bitte bestätige zuerst die Datenschutzhinweise.'; e.hidden = false;
        F.ds.setAttribute('aria-invalid', 'true'); F.ds.focus(); return;
      }
      // Eingaben aus dem Formular übernehmen, falls schon etwas eingetragen ist
      var typed = readForm(provider);
      auth.signIn(provider, typed).then(function (res) {
        try {
          var saved = store.save(res.profil);
          renderView(saved);
          say(res.hinweis + '. Lokales Vorschau-Profil angelegt (Anmeldeweg: ' + auth.LABELS[provider] + ').');
        } catch (err) { say('Das Vorschau-Profil konnte nicht gespeichert werden.'); }
      }).catch(function (err) { say(err.message); });
    });
  });

  var existing = store.load();
  if (existing) renderView(existing); else renderForm(null, false);
})();
