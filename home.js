/* Startbildschirm + Kurzführung. Beim ersten Öffnen steht die Führung oben, danach unter den Kacheln. */
(function () {
  'use strict';
  var KEY = 'strukturformel-tour-v1';
  var $ = function (id) { return document.getElementById(id); };
  var seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
  function markSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  markSeen(); /* gelesen, bevor gesetzt: dieses Öffnen zählt als erstes, jedes weitere als erneutes */

  var ICO = {
    learn: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h13a1 1 0 0 1 1 1v13"/>',
    db: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V5.5M4 12v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12"/>',
    path: '<path d="M3.84 8.2A9 9 0 0 1 19.31 6.72M20.16 15.8A9 9 0 0 1 4.69 17.28"/><circle cx="12" cy="8.9" r="1.3"/><path d="M12 10.3V14M9.8 11.7H14.2M12 14l-1.6 2.8M12 14l1.6 2.8"/>',
    stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    tour: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2 1-1.2 1.9M12 17h.01"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'; }

  var TILES = [
    { tab: 'learn', ico: 'learn', t: 'Quiz', d: 'Strukturformeln erkennen, Karte umdrehen, selbst bewerten.' },
    { tab: 'db', ico: 'db', t: 'Datenbank', d: 'Alle Moleküle nachschlagen, mit Suche und Kategorien.' },
    { tab: 'path', ico: 'path', t: 'Stoffwechsel', d: 'Stoffwechselwege als Schema, Animation und Übung.' },
    { tab: 'stats', ico: 'stats', t: 'Statistik', d: 'Dein Lernfortschritt und deine Erfolge.' }
  ];
  var STEPS = [
    { tab: 'home', hl: 'tab-home', t: 'Willkommen!', d: 'Diese Kurzführung zeigt dir in fünf Schritten, was die App kann. Über die Leiste unten wechselst du jederzeit zwischen den Bereichen.' },
    { tab: 'learn', hl: 'tab-learn', t: 'Quiz', d: 'Du siehst eine Strukturformel und rätst erst, welches Molekül es ist. Dann drehst du die Karte um und bewertest, wie gut du es wusstest. Schwierige Karten kommen öfter wieder.' },
    { tab: 'db', hl: 'tab-db', t: 'Datenbank', d: 'Hier schlägst du jedes Molekül nach: Suchfeld und Kategorien helfen beim Finden, ein Tipp auf einen Eintrag zeigt Struktur und Details.' },
    { tab: 'path', hl: 'tab-path', t: 'Stoffwechsel', d: 'Glykolyse, Citratzyklus, Atmungskette, Photosynthese und mehr: als Schema, als Schritt-für-Schritt-Animation und mit Übungsfragen.' },
    { tab: 'stats', hl: 'tab-stats', t: 'Statistik', d: 'Zeigt, wie viele Karten du kannst, wie oft du übst und welche Erfolge du schon freigeschaltet hast.' },
    { tab: 'home', hl: 'tab-home', t: 'Fertig!', d: 'Oben rechts wechselst du zwischen Deutsch und Englisch. Diese Führung findest du jederzeit wieder auf dem Startbildschirm.' }
  ];

  var root = $('view-home'), sheet = null, cur = 0;

  function tourCard() {
    return '<button type="button" class="hm-tour" id="hm-tour">' + svg('tour') +
      '<span><b>' + T('Kurzführung starten') + '</b><small>' + T('So funktioniert die App, in 1 Minute.') + '</small></span></button>';
  }
  function tiles() {
    return '<div class="hm-grid">' + TILES.map(function (x) {
      return '<button type="button" class="hm-tile" data-go="' + x.tab + '">' + svg(x.ico) + '<b>' + T(x.t) + '</b><small>' + T(x.d) + '</small></button>';
    }).join('') + '</div>';
  }
  function render() {
    root.innerHTML = '<h2 class="hm-h">' + T('Willkommen') + '</h2>' + (seen ? tiles() + tourCard() : tourCard() + tiles());
    I18N.dom(root);
    root.onclick = function (e) {
      var g = e.target.closest ? e.target.closest('[data-go]') : null;
      if (g) { window.AppTab(g.getAttribute('data-go')); window.scrollTo(0, 0); return; }
      if (e.target.closest && e.target.closest('#hm-tour')) startTour();
    };
  }

  function clearHl() { var a = document.querySelectorAll('.tabs .tour-hl'); for (var i = 0; i < a.length; i++) a[i].classList.remove('tour-hl'); }
  function step(i) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    var s = STEPS[cur];
    window.AppTab(s.tab);
    clearHl(); $(s.hl).classList.add('tour-hl');
    var dots = ''; for (var k = 0; k < STEPS.length; k++) dots += '<i' + (k === cur ? ' class="on"' : '') + '></i>';
    sheet.innerHTML = '<div class="tr-top"><span class="tr-n">' + T('Schritt {a} von {b}', { a: cur + 1, b: STEPS.length }) + '</span><button type="button" class="tr-x" data-a="close" aria-label="' + T('Schließen') + '">×</button></div>' +
      '<h3>' + T(s.t) + '</h3><p>' + T(s.d) + '</p><div class="tr-dots" aria-hidden="true">' + dots + '</div>' +
      '<div class="tr-btns"><button type="button" class="tbtn" data-a="prev"' + (cur === 0 ? ' disabled' : '') + '>' + T('Zurück') + '</button>' +
      '<button type="button" class="tbtn tr-next" data-a="next">' + (cur === STEPS.length - 1 ? T('Fertig') : T('Nächster Schritt')) + '</button></div>';
    I18N.dom(sheet);
    window.scrollTo(0, 0);
  }
  function endTour() {
    if (sheet) { sheet.remove(); sheet = null; }
    clearHl(); markSeen(); document.body.classList.remove('touring');
    window.AppTab('home');
  }
  function startTour() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.className = 'tour-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-live', 'polite');
    document.body.appendChild(sheet); document.body.classList.add('touring');
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'close') endTour();
      else if (a === 'prev') step(cur - 1);
      else if (cur === STEPS.length - 1) endTour(); else step(cur + 1);
    });
    step(0);
  }

  window.HomeUI = { render: render, start: startTour, seen: function () { return seen; } };
  render();
})();
