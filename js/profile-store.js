/* Universal Solutions · Profil-Speicher (Stufe 1: nur lokal im Browser, kein Backend, keine Netzwerkaufrufe).
   Schnittstelle: USProfileStore.create(storage?) -> { save(profil), load(), delete(), exportJSON(), validate(profil) }
   Später (Stufe 2) kann dieselbe Schnittstelle ein Backend-Adapter erfüllen (z. B. Supabase Frankfurt). Jetzt ist nichts angeschlossen. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.USProfileStore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'us.profil.v1';
  var ROLES = [
    { id: 'unternehmen', label: 'Unternehmen' },
    { id: 'coach', label: 'Coach' },
    { id: 'selbststaendig', label: 'Selbstständig' },
    { id: 'sonstiges', label: 'Sonstiges' }
  ];
  var PROVIDERS = ['email', 'google', 'apple'];
  var LIMITS = { name: 80, email: 120, firma: 120, bedarf: 800 };

  function memoryStorage() {
    var m = {};
    return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } };
  }
  function defaultStorage() {
    try { var s = (typeof window !== 'undefined' && window.localStorage) || null; if (s) { s.getItem(KEY); return s; } } catch (e) {}
    return memoryStorage();
  }
  function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }

  /* Normalisiert Eingaben. opts.mode: 'email' (Formular) oder 'provider' (Google/Apple-Vorschau: Name/E-Mail dürfen fehlen). */
  function normalize(p) {
    p = p || {};
    return {
      version: 1,
      name: clean(p.name, LIMITS.name),
      email: clean(p.email, LIMITS.email).toLowerCase(),
      firma: clean(p.firma, LIMITS.firma),
      rolle: ROLES.some(function (r) { return r.id === p.rolle; }) ? p.rolle : '',
      bedarf: clean(p.bedarf, LIMITS.bedarf),
      datenschutz: p.datenschutz === true,
      provider: PROVIDERS.indexOf(p.provider) >= 0 ? p.provider : 'email',
      vorschau: p.vorschau === true || p.provider === 'google' || p.provider === 'apple',
      erstellt: typeof p.erstellt === 'string' ? p.erstellt : '',
      geaendert: ''
    };
  }
  function validate(p, opts) {
    opts = opts || {};
    var n = normalize(p), errors = {};
    var isProvider = n.provider === 'google' || n.provider === 'apple' || opts.mode === 'provider';
    if (!n.name && !isProvider) errors.name = 'Bitte gib deinen Namen ein.';
    if (!n.email && !isProvider) errors.email = 'Bitte gib deine E-Mail-Adresse ein.';
    else if (n.email && !validEmail(n.email)) errors.email = 'Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@beispiel.de.';
    if (n.rolle && !ROLES.some(function (r) { return r.id === n.rolle; })) errors.rolle = 'Bitte wähle eine Rolle aus der Liste.';
    if (!n.datenschutz) errors.datenschutz = 'Bitte bestätige, dass du die Datenschutzhinweise gelesen hast.';
    return { ok: Object.keys(errors).length === 0, errors: errors, value: n };
  }
  function roleLabel(id) { var r = ROLES.filter(function (x) { return x.id === id; })[0]; return r ? r.label : ''; }

  function create(storage) {
    var store = storage || defaultStorage();
    function load() {
      try {
        var raw = store.getItem(KEY); if (!raw) return null;
        var o = JSON.parse(raw); if (!o || typeof o !== 'object') return null;
        var n = normalize(o); n.erstellt = o.erstellt || ''; n.geaendert = o.geaendert || ''; return n;
      } catch (e) { return null; }
    }
    function save(p) {
      var v = validate(p);
      if (!v.ok) { var err = new Error('Profil ungültig'); err.errors = v.errors; throw err; }
      var old = load(), now = new Date().toISOString();
      var n = v.value; n.erstellt = (old && old.erstellt) || n.erstellt || now; n.geaendert = now;
      store.setItem(KEY, JSON.stringify(n));
      return n;
    }
    function del() { store.removeItem(KEY); return true; }
    function exportJSON() { var p = load(); return p ? JSON.stringify({ profil: p, hinweis: 'Export aus der lokalen Vorschau. Gespeichert nur in diesem Browser.' }, null, 2) : null; }
    return { save: save, load: load, delete: del, exportJSON: exportJSON, validate: validate, key: KEY };
  }
  return { create: create, validate: validate, normalize: normalize, roleLabel: roleLabel, ROLES: ROLES, PROVIDERS: PROVIDERS, KEY: KEY, memoryStorage: memoryStorage };
});
