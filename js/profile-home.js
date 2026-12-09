/* Startseite: Wenn lokal ein Profil existiert, begrüßen und Tool-Werkstatt vorbefüllen. Nur lesend, keine Netzwerkaufrufe. */
(function () {
  'use strict';
  if (!window.USProfileStore) return;
  var store = window.USProfileStore.create();
  var p = store.load();
  var nav = document.getElementById('navProfil'), hero = document.getElementById('heroProfil'), gruss = document.getElementById('profilGruss');
  if (!p) return;
  var vorname = (p.name || '').trim().split(/\s+/)[0];
  if (nav) { nav.textContent = 'Mein Profil'; nav.classList.add('profil-gruss'); }
  if (hero) hero.textContent = 'Mein Profil';
  if (gruss) {
    gruss.textContent = '';
    var t = document.createElement('span');
    t.textContent = vorname ? 'Hallo ' + vorname + ', schön, dass du da bist.' : 'Hallo, schön, dass du da bist.';
    var a = document.createElement('a'); a.href = 'profil/'; a.textContent = 'Profil ansehen';
    gruss.appendChild(t); gruss.appendChild(a); gruss.hidden = false;
  }
  // Tool-Werkstatt vorbefüllen, nur wenn die Felder noch leer sind
  var ROLE_MAP = { unternehmen: 'inhaber', coach: 'coach', selbststaendig: 'solo', sonstiges: '' };
  function prefill() {
    var fFirma = document.getElementById('fFirma'), fText = document.getElementById('fText'), fRolle = document.getElementById('fRolle');
    if (fFirma && !fFirma.value && p.firma) fFirma.value = p.firma;
    if (fText && !fText.value && p.bedarf) { fText.value = p.bedarf; fText.dispatchEvent(new Event('input', { bubbles: true })); }
    var rid = ROLE_MAP[p.rolle];
    if (fRolle && rid) {
      if (!fRolle.options.length) return false; // Optionen werden asynchron geladen
      if ([].some.call(fRolle.options, function (o) { return o.value === rid; })) fRolle.value = rid;
    }
    return true;
  }
  var tries = 0;
  (function tick() { if (prefill() || ++tries > 40) return; setTimeout(tick, 150); })();
})();
