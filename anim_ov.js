/* Übersichts-Animation: der Weg der Glucose durch Cytosol, Matrix und innere Membran, ohne Einzelheiten.
   Jeder Schritt legt Position und Sichtbarkeit aller Teile fest; CSS-Übergänge machen die Bewegung. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg';
  var tr = {};
  function _(de, en) { tr[de] = en; return de; }

  var STEPS = [
    [_('Glucose', 'Glucose'), _('Die Zelle nimmt <b>Glucose</b> auf. Die sechs Kohlenstoff-Atome sind der Brennstoff.', 'The cell takes up <b>glucose</b>. Its six carbon atoms are the fuel.')],
    [_('Glykolyse', 'Glycolysis'), _('Im Cytosol wird Glucose in zwei <b>Pyruvat</b> (je 3 C) gespalten. Es entstehen etwas ATP und NADH.', 'In the cytosol glucose is split into two <b>pyruvate</b> (3 C each). A little ATP and NADH are formed.')],
    [_('Pyruvat-Dehydrogenase', 'Pyruvate dehydrogenase'), _('In der Matrix verliert jedes Pyruvat ein <b>CO₂</b> und wird zu Acetyl-CoA (2 C).', 'In the matrix each pyruvate loses a <b>CO₂</b> and becomes acetyl-CoA (2 C).')],
    [_('Citratzyklus', 'Citric acid cycle'), _('Die letzten Kohlenstoff-Atome verlassen die Zelle als <b>CO₂</b>. Die Energie steckt nun in NADH und FADH₂.', 'The last carbon atoms leave the cell as <b>CO₂</b>. The energy is now held in NADH and FADH₂.')],
    [_('Atmungskette', 'Respiratory chain'), _('NADH und FADH₂ geben Elektronen an <b>O₂</b> ab. Es entsteht Wasser und der größte Teil des <b>ATP</b>.', 'NADH and FADH₂ pass electrons to <b>O₂</b>. Water and most of the <b>ATP</b> are formed.')],
    [_('Bilanz', 'Balance'), _('Aus 1 Glucose und 6 O₂ werden 6 CO₂ und 6 H₂O. Dazu kommen ca. <b>30–32 ATP</b>.', 'One glucose and 6 O₂ become 6 CO₂ and 6 H₂O, plus approx. <b>30–32 ATP</b>.')]
  ];
  var LEG = [['#475569', 'C-Atom', 'C-atom'], ['#E8590C', 'CO₂', 'CO₂'], ['#1F9D55', 'NADH', 'NADH'], ['#7C4DFF', 'FADH₂', 'FADH₂'], ['#2F6FDE', 'O₂', 'O₂'], ['#E6A100', 'ATP', 'ATP']];
  LEG.forEach(function (l) { tr[l[1]] = l[2]; });
  tr['Cytosol'] = 'Cytosol'; tr['Matrix'] = 'Matrix'; tr['Mitochondrium'] = 'Mitochondrion'; tr['Innere Membran'] = 'Inner membrane';
  tr['Schritt {n}'] = tr['Schritt {n}'] || 'Step {n}';
  tr['Weg der Glucose durch Zelle und Mitochondrium'] = 'Route of glucose through cell and mitochondrion';
  tr['Nochmal'] = 'Replay'; tr['Abspielen'] = 'Play';
  if (window.I18N && I18N.add) I18N.add(tr);

  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag), k; for (k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function set(e, x, y, o) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)'; e.style.opacity = o; }

  /* Positionen: Kohlenstoff c0..c5 */
  function zig(cx, cy, n) { var r = [], i; for (i = 0; i < n; i++) r.push([cx + (i - (n - 1) / 2) * 12, cy + (i % 2 ? -4 : 4)]); return r; }
  var GLC = zig(180, 92, 6), PA_ = zig(100, 112, 3), PB_ = zig(260, 112, 3);
  var MA = zig(100, 266, 3), MB = zig(260, 266, 3);
  var RING = [[146, 266], [180, 232], [214, 266], [180, 300]];
  var OUT = [[40, 24], [130, 24], [210, 24], [320, 24]];
  var NBAND = [], i; for (i = 0; i < 12; i++) NBAND.push([66 + i * 22.5, 390]);
  var NAPP = [[56, 150], [304, 150], [62, 300], [298, 300], [128, 238], [232, 238], [124, 274], [236, 274], [140, 304], [220, 304], [180, 206], [180, 326]];

  function carbons(s, sub) { /* -> [[x,y,o,co2]] für c0..c5 */
    var r = [], k;
    if (s === 0) for (k = 0; k < 6; k++) r.push([GLC[k][0], GLC[k][1], 1, 0]);
    else if (s === 1) { for (k = 0; k < 3; k++) r.push([PA_[k][0], PA_[k][1], 1, 0]); for (k = 0; k < 3; k++) r.push([PB_[k][0], PB_[k][1], 1, 0]); }
    else if (s === 2) {
      r = [[MA[0][0], MA[0][1], 1, 0], [MA[1][0], MA[1][1], 1, 0], [MA[2][0], MA[2][1], 1, 0], [MB[0][0], MB[0][1], 1, 0], [MB[1][0], MB[1][1], 1, 0], [MB[2][0], MB[2][1], 1, 0]];
      if (sub) { r[0] = [OUT[0][0], OUT[0][1], 0, 1]; r[3] = [OUT[3][0], OUT[3][1], 0, 1]; }
    } else {
      r = [[OUT[0][0], OUT[0][1], 0, 1], [RING[0][0], RING[0][1], 1, 0], [RING[1][0], RING[1][1], 1, 0], [OUT[3][0], OUT[3][1], 0, 1], [RING[2][0], RING[2][1], 1, 0], [RING[3][0], RING[3][1], 1, 0]];
      if (s > 3 || sub) { r[1] = [OUT[1][0], OUT[1][1], 0, 1]; r[2] = [OUT[2][0], OUT[2][1], 0, 1]; r[4] = [OUT[2][0] + 30, OUT[2][1], 0, 1]; r[5] = [OUT[1][0] - 30, OUT[1][1], 0, 1]; }
    }
    return r;
  }
  function carrier(k, s, sub) { /* k 0..11 -> [x,y,o,ox] */
    var born = k < 2 ? 1 : k < 4 ? 2 : 3;
    if (s < born) return [NAPP[k][0], NAPP[k][1], 0, 0];
    if (s < 4) return [NAPP[k][0], NAPP[k][1], 1, 0];
    if (s === 4) return [NBAND[k][0], NBAND[k][1], sub ? 0.28 : 1, sub ? 1 : 0];
    return [NBAND[k][0], NBAND[k][1], 0, 1];
  }

  PA.mountOv = function (box) {
    var n = STEPS.length, cur = -1, play = true, timers = [], svg, nodes = {};
    box.innerHTML = '<div class="pa ov2"><div class="pa-cap" aria-live="polite"><span class="pa-n" id="ov-n">1</span><div><p class="pa-t" id="ov-t"></p><p class="pa-d" id="ov-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="ov-svg" viewBox="0 0 360 470" xmlns="' + NS + '" role="img" aria-label="' + T('Weg der Glucose durch Zelle und Mitochondrium') + '"></svg></div>' +
      '<div class="pa-steps" id="ov-steps" role="group">' + STEPS.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[0]) + '">' + (i === n - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="ov-prev" aria-label="‹">‹</button><button type="button" class="tbtn pa-play" id="ov-play">' + T('Pause') + '</button><button type="button" class="tbtn" id="ov-next" aria-label="›">›</button></div>' +
      '<div class="pa-leg ov-leg">' + LEG.map(function (l) { return '<span class="ov-lg"><i style="background:' + l[0] + '"></i>' + T(l[1]) + '</span>'; }).join('') + '</div></div>';
    svg = box.querySelector('#ov-svg');
    var g;
    mk('rect', { x: 4, y: 4, width: 352, height: 462, rx: 26, fill: '#FBFCFB', stroke: '#C9D3DA', 'stroke-width': 2 }, svg);
    nodes.z0 = mk('rect', { x: 12, y: 34, width: 336, height: 132, rx: 16, class: 'ovz' }, svg);
    mk('rect', { x: 20, y: 176, width: 320, height: 280, rx: 64, fill: '#FDEFDD', stroke: '#E0933A', 'stroke-width': 3 }, svg);
    nodes.z1 = mk('rect', { x: 44, y: 202, width: 272, height: 150, rx: 20, class: 'ovz' }, svg);
    nodes.z2 = mk('rect', { x: 44, y: 364, width: 272, height: 52, rx: 14, class: 'ovz' }, svg);
    [['Cytosol', 24, 52], ['Mitochondrium', 40, 192], ['Matrix', 56, 220], ['Innere Membran', 56, 378]].forEach(function (l) {
      var t = mk('text', { x: l[1], y: l[2], class: 'ovl' }, svg); t.textContent = T(l[0]);
    });
    mk('path', { d: 'M52 424c12-14 24 14 36 0s24 14 36 0 24 14 36 0 24 14 36 0 24 14 36 0 24 14 36 0 24 14 36 0', fill: 'none', stroke: '#E0933A', 'stroke-width': 2.5, opacity: .55 }, svg);
    nodes.ring = mk('circle', { cx: 180, cy: 266, r: 38, fill: 'none', stroke: '#1F9D55', 'stroke-width': 3, 'stroke-dasharray': '10 8', class: 'ovr' }, svg);
    nodes.ringA = mk('circle', { cx: 180, cy: 266, r: 38, fill: 'none', stroke: 'none' }, svg);
    var lab = mk('text', { x: 180, y: 270, class: 'ovl mid', 'text-anchor': 'middle' }, svg); nodes.ringT = lab; lab.textContent = '';
    nodes.c = []; nodes.n = [];
    function chip(txt, col, w) { var gg = mk('g', { class: 'ovm' }, svg); mk('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11, fill: col }, gg); var t = mk('text', { x: 0, y: 4.5, 'text-anchor': 'middle', class: 'ovc' }, gg); t.textContent = txt; return gg; }
    nodes.co2 = chip('', '#E8590C', 70); nodes.atp1 = chip('+2 ATP', '#E6A100', 64); nodes.atp2 = chip('+2 ATP', '#E6A100', 64); nodes.atp3 = chip('+26–28 ATP', '#E6A100', 104);
    for (i = 0; i < 12; i++) { g = mk('circle', { r: 5.5, fill: i >= 10 ? '#7C4DFF' : '#1F9D55', class: 'ovm ovd' }, svg); nodes.n.push(g); }
    for (i = 0; i < 6; i++) { g = mk('circle', { r: 7, fill: '#475569', class: 'ovm ovd c' }, svg); nodes.c.push(g); }
    nodes.o2 = mk('g', { class: 'ovm o2' }, svg); mk('circle', { cx: -7, cy: 0, r: 7, fill: '#2F6FDE' }, nodes.o2); mk('circle', { cx: 7, cy: 0, r: 7, fill: '#2F6FDE' }, nodes.o2);
    var t2 = mk('text', { x: 0, y: -12, 'text-anchor': 'middle', class: 'ovc dk' }, nodes.o2); t2.textContent = 'O₂';
    nodes.h2o = mk('g', { class: 'ovm h2o' }, svg); mk('rect', { x: -26, y: -11, width: 52, height: 22, rx: 11, fill: '#14A5C8' }, nodes.h2o); var t3 = mk('text', { x: 0, y: 4.5, 'text-anchor': 'middle', class: 'ovc' }, nodes.h2o); t3.textContent = 'H₂O';

    function clear() { timers.forEach(clearTimeout); timers = []; }
    function apply(s, sub) {
      var cs = carbons(s, sub), k, v;
      for (k = 0; k < 6; k++) { set(nodes.c[k], cs[k][0], cs[k][1], cs[k][2]); nodes.c[k].setAttribute('fill', cs[k][3] ? '#E8590C' : '#475569'); }
      for (k = 0; k < 12; k++) { v = carrier(k, s, sub); set(nodes.n[k], v[0], v[1], v[2]); nodes.n[k].style.filter = v[3] ? 'saturate(.2)' : 'none'; }
      set(nodes.atp1, 180, 142, s >= 1 ? 1 : 0); set(nodes.atp2, 272, 226, s >= 3 ? 1 : 0); set(nodes.atp3, 180, 440, s >= 4 && (s > 4 || sub) ? 1 : 0);
      var cn = s < 2 ? 0 : s === 2 ? (sub ? 2 : 0) : s === 3 ? (sub ? 6 : 2) : 6;
      nodes.co2.lastChild.textContent = cn + ' CO₂'; set(nodes.co2, 180, 20, cn ? 1 : 0);
      set(nodes.o2, s === 4 && sub ? 96 : 34, s === 4 && sub ? 388 : 330, s === 4 && !sub ? 1 : 0);
      set(nodes.h2o, 262, 338, s >= 4 && (s > 4 || sub) ? 1 : 0);
      nodes.z0.classList.toggle('on', s <= 1); nodes.z1.classList.toggle('on', s === 2 || s === 3); nodes.z2.classList.toggle('on', s === 4);
      nodes.ring.classList.toggle('spin', s === 3);
      nodes.ring.style.opacity = s >= 2 && s <= 3 ? 1 : 0;
      nodes.ringT.textContent = '';
    }
    function show(s, auto) {
      clear(); cur = s;
      box.querySelector('#ov-n').textContent = s + 1;
      box.querySelector('#ov-t').textContent = T(STEPS[s][0]);
      box.querySelector('#ov-d').innerHTML = T(STEPS[s][1]);
      var bs = box.querySelectorAll('#ov-steps button'), k;
      for (k = 0; k < bs.length; k++) { if (k === s) bs[k].setAttribute('aria-current', 'step'); else bs[k].removeAttribute('aria-current'); }
      apply(s, 0);
      if (s === 2 || s === 3 || s === 4) timers.push(setTimeout(function () { apply(s, 1); }, 1700));
      if (play && s < n - 1) timers.push(setTimeout(function () { if (!box.isConnected) return; show(s + 1, true); }, 5200));
    }
    function setPlay(p) { play = p; box.querySelector('#ov-play').textContent = T(p ? 'Pause' : (cur >= n - 1 ? 'Nochmal' : 'Abspielen')); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.hasAttribute('data-s')) { setPlay(false); show(+b.getAttribute('data-s')); return; }
      if (b.id === 'ov-prev') { setPlay(false); show(Math.max(0, cur - 1)); }
      else if (b.id === 'ov-next') { setPlay(false); show(Math.min(n - 1, cur + 1)); }
      else if (b.id === 'ov-play') { if (play) setPlay(false); else { setPlay(true); show(cur >= n - 1 ? 0 : cur); } }
      setPlayLabel();
    });
    function setPlayLabel() { box.querySelector('#ov-play').textContent = T(play ? 'Pause' : (cur >= n - 1 ? 'Nochmal' : 'Abspielen')); }
    apply(0, 0);
    setTimeout(function () { show(0); }, 350);
  };
})();
