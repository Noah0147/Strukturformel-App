/* Sprachumschaltung: Deutsch (Quelltext) und Englisch. T('deutscher Text', {platzhalter}) liefert die Übersetzung aus der Wörterliste (i18n_en.js).
   Fehlt ein Eintrag, bleibt der deutsche Text stehen. Statischer HTML-Text wird beim Start übersetzt; ein Wechsel lädt die Seite neu. */
(function () {
  'use strict';
  var KEY = 'strukturformel-lang-v1', lang = 'de', EN = {};
  try { var s = localStorage.getItem(KEY); if (s === 'en' || s === 'de') lang = s; } catch (e) {}
  function T(s, v) {
    var o = (lang === 'en' && EN[s] != null) ? EN[s] : s;
    if (lang === 'en' && EN[s] == null && s) (window.__miss = window.__miss || {})[s] = 1;
    if (v) o = o.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
    return o;
  }
  var ATTR = ['title', 'aria-label', 'placeholder', 'alt'];
  function dom(root) {
    if (lang !== 'en') return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [], k, i, el, els, a, v;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var raw = t.nodeValue, tr = raw.trim();
      if (tr && EN[tr] != null) t.nodeValue = raw.replace(tr, EN[tr]);
    });
    els = root.querySelectorAll('*');
    for (i = 0; i < els.length; i++) {
      el = els[i];
      for (k = 0; k < ATTR.length; k++) { a = ATTR[k]; v = el.getAttribute(a); if (v && EN[v] != null) el.setAttribute(a, EN[v]); }
    }
  }
  window.I18N = {
    lang: lang, T: T, dom: dom,
    add: function (d) { var k; for (k in d) EN[k] = d[k]; },
    cmp: function () { return lang === 'en' ? 'en' : 'de'; },
    set: function (l) { try { localStorage.setItem(KEY, l); } catch (e) {} if (l !== lang) location.reload(); }
  };
  window.T = T;
  document.documentElement.setAttribute('lang', lang);
})();
