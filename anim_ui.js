/* Gemeinsame Bedienung aller Animationen: großer Play-Button in der Mitte, Tippen aufs Bild pausiert.
   Vor den Animationen der Zellatmung zoomt eine kurze Einleitung vom Mitochondrium zum Ort des Prozesses. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg';
  if (window.I18N && I18N.add) I18N.add({ 'Animation abspielen': 'Play animation', 'Wo findet das statt?': 'Where does this happen?', 'Ort: Cytosol': 'Location: cytosol',
    'Ort: Mitochondrienmatrix': 'Location: mitochondrial matrix', 'Ort: innere Membran (Cristae)': 'Location: inner membrane (cristae)',
    'Tippe auf Play: Die Kamera zoomt zum Ort des Prozesses, danach startet die Animation.': 'Tap play: the camera zooms to where the process happens, then the animation starts.' });

  /* api: playing() -> bool, set(bool) */
  function attach(box, api) {
    var stage = box.querySelector('.pa-stage'); if (!stage) return;
    var old = stage.querySelector('.pa-big'); if (old) old.remove();
    var big = document.createElement('button');
    big.type = 'button'; big.className = 'pa-big'; big.setAttribute('aria-label', T('Animation abspielen'));
    big.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
    stage.appendChild(big);
    function sync() { big.hidden = api.playing(); stage.classList.toggle('paused', !api.playing()); }
    stage.addEventListener('click', function (e) {
      e.stopPropagation();
      api.set(!api.playing()); sync();
    });
    box.addEventListener('click', function () { setTimeout(sync, 0); });
    sync();
    return sync;
  }
  function btnApi(box, id) {
    var b = function () { return box.querySelector('#' + id); };
    return {
      playing: function () { var x = b(); return !!x && x.textContent === T('Pause'); },
      set: function (p) { var x = b(); if (x && (x.textContent === T('Pause')) !== p) x.click(); }
    };
  }
  function wrap(name, id) {
    var orig = PA[name]; if (!orig) return null;
    PA[name] = function (box, cb) {
      orig(box, cb);
      var api = btnApi(box, id);
      api.set(false);
      attach(box, api);
    };
    return orig;
  }

  /* Einleitung: Zoom vom Mitochondrium zum Ort */
  var W = 360, H = 400;
  var INTRO = { mountGly: [1, 'Glykolyse', 'Ort: Cytosol'], mountPdh: [3, 'Pyruvat-Dehydrogenase', 'Ort: Mitochondrienmatrix'], mountTca: [4, 'Citratzyklus', 'Ort: Mitochondrienmatrix'], mountEtc: [5, 'Atmungskette', 'Ort: innere Membran (Cristae)'] };
  function mk(tag, a, p) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function intro(box, cfg, start) {
    var cam = PA.ovCam, c = cam[cfg[0]], running = false, raf = null;
    box.innerHTML = '<div class="pa ov3"><div class="pa-cap"><span class="pa-n">⌕</span><div><p class="pa-t">' + T(cfg[1]) + '</p><p class="pa-d">' + T('Tippe auf Play: Die Kamera zoomt zum Ort des Prozesses, danach startet die Animation.') + '</p></div></div>' +
      '<div class="pa-stage"><svg viewBox="0 0 360 400" xmlns="' + NS + '" role="img" aria-label="' + T('Wo findet das statt?') + '"></svg></div></div>';
    var svg = box.querySelector('svg'), wl = PA.ovWorld(svg);
    wl.lab.classList.add('on');
    var f = mk('g', { class: 'ov3f', transform: 'translate(' + c[0] + ' ' + c[1] + ') scale(' + (c[2] / W) + ')' }, svg);
    var s = T(cfg[1]), w = Math.round(s.length * 8.2 + 28), hg = mk('g', { class: 'ov3h' }, f);
    mk('rect', { x: 180 - w / 2, y: 14, width: w, height: 30, rx: 15 }, hg);
    var t1 = mk('text', { x: 180, y: 34, 'text-anchor': 'middle' }, hg); t1.textContent = s;
    var t2 = mk('text', { x: 180, y: 62, 'text-anchor': 'middle', class: 'ov3o' }, f); t2.textContent = T(cfg[2]);
    mk('circle', { cx: 180, cy: 200, r: 44, fill: 'none', stroke: '#0F6E64', 'stroke-width': 3, 'stroke-dasharray': '8 6', class: 'ov3spin' }, f);
    function go() {
      if (running) return; running = true;
      wl.lab.classList.remove('on');
      var from = [0, 0, W, H], t0 = null, ms = 1800;
      function fr(ts) {
        if (!box.isConnected) return; if (t0 == null) t0 = ts;
        var k = Math.min(1, (ts - t0) / ms), q = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, v = [], j;
        for (j = 0; j < 4; j++) v[j] = from[j] + (c[j] - from[j]) * q;
        svg.setAttribute('viewBox', v.join(' '));
        if (k < 1) raf = requestAnimationFrame(fr);
        else { f.classList.add('act'); setTimeout(function () { if (box.isConnected) start(); }, 1500); }
      }
      raf = requestAnimationFrame(fr);
    }
    attach(box, { playing: function () { return running; }, set: function (p) { if (p) go(); } });
  }

  ['mount', 'mountCalvin', 'mountOv'].forEach(function (n) { wrap(n, n === 'mountOv' ? 'ov-play' : 'pa-play'); });
  Object.keys(INTRO).forEach(function (n) {
    var orig = PA[n]; if (!orig) return;
    PA[n] = function (box, cb) {
      if (!PA.ovWorld) { orig(box, cb); attach(box, btnApi(box, 'pa-play')); return; }
      intro(box, INTRO[n], function () {
        orig(box, cb);
        attach(box, btnApi(box, 'pa-play'));
      });
    };
  });
})();
