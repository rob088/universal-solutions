/* Universal Solutions · Anmeldewege (Adapter) · Stufe 1 = VORSCHAU.
   Drei Wege: 'email' (Formular), 'google', 'apple'.
   Google- und Apple-Login brauchen echte OAuth-Zugänge (Google-Cloud-Projekt bzw. Apple-Developer-Konto).
   Die sind NICHT angelegt. Hier stehen nur Platzhalter, KEINE Geheimnisse und KEINE echten Client-IDs.
   Es werden keine fremden Skripte geladen und keine externen Aufrufe gemacht.
   Im Vorschau-Modus simuliert ein Klick die Anmeldung und liefert ein lokales Profil mit provider = google | apple. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.USAuth = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var CONFIG = {
    mode: 'vorschau',            // 'vorschau' | 'live'  (live erst nach Freischaltung durch Robin)
    GOOGLE_CLIENT_ID: '',        // Platzhalter, wird später eingetragen (öffentliche ID, kein Geheimnis)
    APPLE_SERVICE_ID: '',        // Platzhalter für die Apple Services ID
    APPLE_REDIRECT_URI: ''       // Platzhalter, z. B. https://<domain>/profil/
  };
  var LABELS = { email: 'E-Mail', google: 'Google', apple: 'Apple' };
  var PREVIEW_HINT = 'Vorschau – Google/Apple-Login wird erst nach Freischaltung aktiv';

  function isConfigured(provider, cfg) {
    cfg = cfg || CONFIG;
    if (provider === 'google') return !!cfg.GOOGLE_CLIENT_ID;
    if (provider === 'apple') return !!(cfg.APPLE_SERVICE_ID && cfg.APPLE_REDIRECT_URI);
    return provider === 'email';
  }
  function isPreview(provider, cfg) { cfg = cfg || CONFIG; return cfg.mode !== 'live' || !isConfigured(provider, cfg); }

  /* Simuliert die Anmeldung. Liefert { status:'vorschau', provider, profil } oder wirft, wenn live angefordert aber nicht konfiguriert. */
  function signIn(provider, existing, cfg) {
    cfg = cfg || CONFIG;
    if (provider !== 'google' && provider !== 'apple') return Promise.reject(new Error('Unbekannter Anmeldeweg: ' + provider));
    if (!isPreview(provider, cfg)) {
      // Stufe 2: hier würde der echte OAuth-Ablauf starten (Google Identity Services / Sign in with Apple JS). Jetzt bewusst nicht gebaut.
      return Promise.reject(new Error(LABELS[provider] + '-Login ist noch nicht angebunden.'));
    }
    var base = existing && typeof existing === 'object' ? existing : {};
    return Promise.resolve({
      status: 'vorschau',
      provider: provider,
      hinweis: PREVIEW_HINT,
      profil: {
        name: base.name || '', email: base.email || '', firma: base.firma || '', rolle: base.rolle || '', bedarf: base.bedarf || '',
        datenschutz: base.datenschutz === true, provider: provider, vorschau: true,
        erstellt: base.erstellt || ''
      }
    });
  }

  /* Plattform-Erkennung (Vorbereitung): 'ios' | 'android' | 'desktop'. Nur zur Anzeige eines Platzhalter-Hinweises. */
  function detectPlatform(nav) {
    nav = nav || root.navigator || {};
    var ua = String(nav.userAgent || '');
    var iPadOS = nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1;
    if (/iPhone|iPad|iPod/i.test(ua) || iPadOS) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  }
  /* Welcher Platzhalter-Hinweis passt? iOS oder Apple-Login -> iOS-optimierte Version; Android -> Text-Version. */
  function platformHint(platform, provider) {
    if (provider === 'apple' || platform === 'ios') return 'ios';
    if (platform === 'android') return 'android';
    return null;
  }
  return { CONFIG: CONFIG, signIn: signIn, isPreview: isPreview, isConfigured: isConfigured, detectPlatform: detectPlatform, platformHint: platformHint, PREVIEW_HINT: PREVIEW_HINT, LABELS: LABELS };
});
