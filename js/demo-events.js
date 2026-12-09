/* Demo-Modus für die anonymisierte Auswertung, welche Tools gebraucht werden: speichert NUR anonyme Kategorien (keine Texte, keine IDs, keine IP)
   im localStorage DIESES Browsers. Es wird nichts gesendet. */
(function (root) {
  'use strict';
  var KEY = 'us-demo-events-v1';
  function read() { try { return JSON.parse(root.localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function add(ev) {
    try {
      var l = read();
      l.push({ t: new Date().toISOString().slice(0, 16), branche: ev.branche, bedarf: ev.bedarf, ergebnis: ev.ergebnis });
      root.localStorage.setItem(KEY, JSON.stringify(l.slice(-500)));
    } catch (e) { /* localStorage gesperrt: dann eben nichts */ }
  }
  function clear() { try { root.localStorage.removeItem(KEY); } catch (e) {} }
  root.USDemo = { read: read, add: add, clear: clear, KEY: KEY };
})(window);
