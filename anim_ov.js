/* Übersichts-Animation: der Weg der Glucose durch Cytosol und Mitochondrium (Matrix, Cristae, innere Membran).
   Jeder Schritt legt Position und Sichtbarkeit aller Teile fest, CSS-Übergänge erzeugen die Bewegung. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg';
  var tr = {};
  function _(de, en) { tr[de] = en; return de; }

  var STEPS = [
    [_('Glucose', 'Glucose'), _('Die Zelle nimmt <b>Glucose</b> auf. Sie liegt im Cytosol.', 'The cell takes up <b>glucose</b>. It sits in the cytosol.')],
    [_('Glykolyse', 'Glycolysis'), _('<b>Im Cytosol</b> wird Glucose in zwei Pyruvat gespalten. Es entstehen etwas ATP und NADH.', '<b>In the cytosol</b> glucose is split into two pyruvate. A little ATP and NADH are formed.')],
    [_('Pyruvat-Dehydrogenase', 'Pyruvate dehydrogenase'), _('Pyruvat gelangt <b>in die Matrix</b> und wird zu Acetyl-CoA. Dabei entsteht je ein CO₂.', 'Pyruvate enters <b>the matrix</b> and becomes acetyl-CoA. One CO₂ is released each.')],
    [_('Citratzyklus', 'Citric acid cycle'), _('<b>In der Matrix</b> wird der Acetylrest zu CO₂ abgebaut. NADH und FADH₂ sammeln die Energie.', '<b>In the matrix</b> the acetyl group is broken down to CO₂. NADH and FADH₂ collect the energy.')],
    [_('Atmungskette', 'Respiratory chain'), _('<b>An der inneren Membran</b> (Cristae) geben NADH und FADH₂ Elektronen an O₂ ab. Es entstehen Wasser und viel ATP.', '<b>At the inner membrane</b> (cristae) NADH and FADH₂ pass electrons to O₂. Water and a lot of ATP are formed.')],
    [_('Bilanz', 'Balance'), _('1 Glucose + 6 O₂ → 6 CO₂ + 6 H₂O und ca. <b>30–32 ATP</b>.', '1 glucose + 6 O₂ → 6 CO₂ + 6 H₂O and approx. <b>30–32 ATP</b>.')]
  ];
  var LAB = { cy: 'Cytosol', ma: 'Matrix', om: 'Äußere Membran', ims: 'Intermembranraum', im: 'Innere Membran', cr: 'mit Cristae' };
  tr['Cytosol'] = 'Cytosol'; tr['Matrix'] = 'Matrix'; tr['Äußere Membran'] = 'Outer membrane'; tr['Intermembranraum'] = 'Intermembrane space'; tr['Innere Membran'] = 'Inner membrane'; tr['mit Cristae'] = 'with cristae';
  tr['Pyruvat'] = 'Pyruvate'; tr['Acetyl-CoA'] = 'Acetyl-CoA'; tr['Weg der Glucose durch Zelle und Mitochondrium'] = 'Route of glucose through cell and mitochondrion';
  tr['Nochmal'] = 'Replay'; tr['Abspielen'] = 'Play'; tr['Schritt {n}'] = 'Step {n}';
  tr['Glykolyse'] = 'Glycolysis'; tr['Pyruvat-Dehydrogenase'] = 'Pyruvate dehydrogenase'; tr['Citratzyklus'] = 'Citric acid cycle'; tr['Atmungskette'] = 'Respiratory chain';
  if (window.I18N && I18N.add) I18N.add(tr);

  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag), k; for (k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function set(e, v) { e.style.transform = 'translate(' + v[0] + 'px,' + v[1] + 'px)'; e.style.opacity = v[2]; }

  var CX = 180, CY = 308, OX = 164, OY = 128, IX = 150, IY = 112;
  var CRIST = [70, 110, 150, 210, 250, 290];
  function yb(x) { return CY + IY * Math.sqrt(1 - Math.pow((x - CX) / IX, 2)); }
  var TOP = [44, 100, 156, 212, 268, 324];

  /* Zustand aller beweglichen Teile in Schritt s (sub = zweite Hälfte des Schritts) */
  function state(s, sub) {
    var v = {}, a = s === 4 && sub, ended = s > 4 || a;
    v.glc = [180, 100, s === 0 ? 1 : 0];
    v.pyA = s < 1 ? [180, 100, 0] : s === 1 ? [120, 126, 1] : s === 2 ? [118, 270, sub ? 0 : 1] : [118, 270, 0];
    v.pyB = s < 1 ? [180, 100, 0] : s === 1 ? [240, 126, 1] : s === 2 ? [242, 270, sub ? 0 : 1] : [242, 270, 0];
    v.acA = s < 2 ? [118, 270, 0] : s === 2 ? [118, 270, sub ? 1 : 0] : s === 3 ? (sub ? [180, 306, 0] : [130, 262, 1]) : [180, 306, 0];
    v.acB = s < 2 ? [242, 270, 0] : s === 2 ? [242, 270, sub ? 1 : 0] : s === 3 ? (sub ? [180, 306, 0] : [230, 262, 1]) : [180, 306, 0];
    v.c0 = s < 2 || (s === 2 && !sub) ? [118, 270, 0] : [TOP[0], 22, 1];
    v.c1 = s < 2 || (s === 2 && !sub) ? [242, 270, 0] : [TOP[1], 22, 1];
    for (var k = 2; k < 6; k++) v['c' + k] = s < 3 || (s === 3 && !sub) ? [180, 306, 0] : [TOP[k], 22, 1];
    v.nG = s < 1 ? [52, 104, 0] : s < 4 ? [52, 104, 1] : [84, 392, s === 4 ? (sub ? 0.3 : 1) : 0];
    v.nP = s < 2 ? [66, 300, 0] : s < 4 ? [66, 300, 1] : [146, 392, s === 4 ? (sub ? 0.3 : 1) : 0];
    v.nT = s < 3 ? [108, 334, 0] : s < 4 ? [108, 334, 1] : [210, 392, s === 4 ? (sub ? 0.3 : 1) : 0];
    v.fd = s < 3 ? [250, 334, 0] : s < 4 ? [250, 334, 1] : [276, 392, s === 4 ? (sub ? 0.3 : 1) : 0];
    v.a1 = [180, 158, s >= 1 ? 1 : 0]; v.a2 = [284, 300, s >= 3 ? 1 : 0];
    v.a3 = [262, 356, ended ? 1 : 0]; v.h2o = [180, 356, ended ? 1 : 0];
    v.o2 = s < 4 ? [34, 150, 0] : s === 4 ? (sub ? [118, 356, 0] : [34, 150, 1]) : [118, 356, 0];
    v.bGly = [180, 54, s === 1 ? 1 : 0]; v.bPdh = [180, 236, s === 2 ? 1 : 0]; v.bTca = [180, 236, s === 3 ? 1 : 0]; v.bEtc = [180, 466, s === 4 ? 1 : 0];
    return v;
  }

  PA.mountOv = function (box) {
    var n = STEPS.length, cur = -1, play = true, timers = [], svg, N = {}, i;
    box.innerHTML = '<div class="pa ov2"><div class="pa-cap" aria-live="polite"><span class="pa-n" id="ov-n">1</span><div><p class="pa-t" id="ov-t"></p><p class="pa-d" id="ov-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="ov-svg" viewBox="0 0 360 490" xmlns="' + NS + '" role="img" aria-label="' + T('Weg der Glucose durch Zelle und Mitochondrium') + '"></svg></div>' +
      '<div class="pa-steps" id="ov-steps" role="group">' + STEPS.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[0]) + '">' + (i === n - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="ov-prev" aria-label="‹">‹</button><button type="button" class="tbtn pa-play" id="ov-play">' + T('Pause') + '</button><button type="button" class="tbtn" id="ov-next" aria-label="›">›</button></div></div>';
    svg = box.querySelector('#ov-svg');
    /* Zelle und Cytosol */
    mk('rect', { x: 4, y: 4, width: 352, height: 482, rx: 26, fill: '#FBFCFB', stroke: '#C9D3DA', 'stroke-width': 2 }, svg);
    N.z0 = mk('rect', { x: 12, y: 8, width: 336, height: 166, rx: 16, class: 'ovz' }, svg);
    /* Mitochondrium: äußere Membran, Intermembranraum, innere Membran, Matrix */
    mk('ellipse', { cx: CX, cy: CY, rx: OX, ry: OY, fill: '#F7CF9B', stroke: '#D9822B', 'stroke-width': 5 }, svg);
    mk('ellipse', { cx: CX, cy: CY, rx: IX, ry: IY, fill: '#FFF3E0', stroke: 'none' }, svg);
    N.z1 = mk('ellipse', { cx: CX, cy: CY, rx: IX - 3, ry: IY - 3, class: 'ovz' }, svg);
    N.im = mk('g', { class: 'imem' }, svg);
    mk('ellipse', { cx: CX, cy: CY, rx: IX, ry: IY, fill: 'none', class: 'ims' }, N.im);
    CRIST.forEach(function (x) {
      var b = yb(x) + 3, t = yb(x) - 46, d = 'M' + (x - 9) + ' ' + b + ' L' + (x - 9) + ' ' + (t + 9) + ' A9 9 0 0 1 ' + (x + 9) + ' ' + (t + 9) + ' L' + (x + 9) + ' ' + b;
      mk('path', { d: d + ' Z', fill: '#F7CF9B', stroke: 'none' }, N.im);
      mk('path', { d: d, fill: 'none', class: 'ims' }, N.im);
    });
    /* Citratzyklus-Ring */
    N.ring = mk('circle', { cx: 180, cy: 306, r: 28, fill: 'none', stroke: '#1F9D55', 'stroke-width': 3, 'stroke-dasharray': '10 8', class: 'ovr' }, svg);
    /* Beschriftung der Strukturen */
    function lab(t, x, y, anchor) { var e = mk('text', { x: x, y: y, class: 'ovl', 'text-anchor': anchor || 'start' }, svg); e.textContent = T(t); return e; }
    function lead(x1, y1, x2, y2) { mk('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#7A8A95', 'stroke-width': 1 }, svg); }
    lab(LAB.cy, 16, 164); lab(LAB.ma, 40, 328);
    lab(LAB.ims, 12, 204); lead(54, 208, 67, 222);
    lab(LAB.im, 348, 202, 'end'); lab(LAB.cr, 348, 214, 'end'); lead(300, 217, 287, 228);
    lab(LAB.om, 12, 452); lead(60, 446, 98, 420);
    /* bewegliche Teile */
    function chip(txt, w, fill, col) { var g = mk('g', { class: 'ovm' }, svg); mk('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11, fill: fill }, g); var t = mk('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'ovc', fill: col || '#fff' }, g); t.textContent = txt; return g; }
    function banner(txt, w) { var g = mk('g', { class: 'ovm' }, svg); mk('rect', { x: -w / 2, y: -13, width: w, height: 26, rx: 13, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 2.5 }, g); var t = mk('text', { x: 0, y: 5, 'text-anchor': 'middle', class: 'ovb' }, g); t.textContent = txt; return g; }
    N.glc = mk('g', { class: 'ovm' }, svg); mk('ellipse', { rx: 32, ry: 23, fill: '#CDE8F6', stroke: '#2B7BB0', 'stroke-width': 2.5 }, N.glc); var tg = mk('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'ovc', fill: '#17506F' }, N.glc); tg.textContent = T('Glucose');
    N.pyA = chip(T('Pyruvat'), 60, '#F2B544', '#4A3300'); N.pyB = chip(T('Pyruvat'), 60, '#F2B544', '#4A3300');
    N.acA = chip(T('Acetyl-CoA'), 82, '#8E6BE8'); N.acB = chip(T('Acetyl-CoA'), 82, '#8E6BE8');
    N.nG = chip('2 NADH', 54, '#1F9D55'); N.nP = chip('2 NADH', 54, '#1F9D55'); N.nT = chip('6 NADH', 54, '#1F9D55'); N.fd = chip('2 FADH₂', 62, '#7C4DFF');
    N.a1 = chip('+2 ATP', 62, '#E6A100', '#3A2900'); N.a2 = chip('+2 ATP', 62, '#E6A100', '#3A2900'); N.a3 = chip('+26–28 ATP', 100, '#E6A100', '#3A2900');
    N.o2 = chip('6 O₂', 50, '#2F6FDE'); N.h2o = chip('6 H₂O', 56, '#14A5C8');
    for (i = 0; i < 6; i++) N['c' + i] = chip('CO₂', 46, '#E8590C');
    N.bGly = banner(T('Glykolyse'), 110); N.bPdh = banner(T('Pyruvat-Dehydrogenase'), 168); N.bTca = banner(T('Citratzyklus'), 120); N.bEtc = banner(T('Atmungskette'), 132);
    mk('path', { d: 'M180 454 L172 462 H188 Z', fill: '#0F6E64', class: 'ovm', id: 'ov-arrow' }, svg);
    N.arrow = svg.querySelector('#ov-arrow'); N.arrow.removeAttribute('id');
    N.o2.classList.add('slow'); N.h2o.classList.add('slow'); N.a3.classList.add('slow');

    function clear() { timers.forEach(clearTimeout); timers = []; }
    function apply(s, sub) {
      var v = state(s, sub), k;
      for (k in v) if (N[k]) set(N[k], v[k]);
      N.arrow.style.opacity = s === 4 ? 1 : 0; N.arrow.style.transform = 'none';
      N.z0.classList.toggle('on', s <= 1); N.z1.classList.toggle('on', s === 2 || s === 3); N.im.classList.toggle('on', s === 4);
      N.ring.style.opacity = s === 3 ? 1 : 0.3; N.ring.classList.toggle('spin', s === 3);
    }
    function show(s) {
      clear(); cur = s;
      box.querySelector('#ov-n').textContent = s + 1;
      box.querySelector('#ov-t').textContent = T(STEPS[s][0]);
      box.querySelector('#ov-d').innerHTML = T(STEPS[s][1]);
      var bs = box.querySelectorAll('#ov-steps button'), k;
      for (k = 0; k < bs.length; k++) { if (k === s) bs[k].setAttribute('aria-current', 'step'); else bs[k].removeAttribute('aria-current'); }
      apply(s, 0);
      if (s === 2 || s === 3 || s === 4) timers.push(setTimeout(function () { apply(s, 1); }, 2000));
      if (play && s < n - 1) timers.push(setTimeout(function () { if (!box.isConnected) return; show(s + 1); }, 5600));
      label();
    }
    function label() { box.querySelector('#ov-play').textContent = T(play ? 'Pause' : (cur >= n - 1 ? 'Nochmal' : 'Abspielen')); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.hasAttribute('data-s')) { play = false; show(+b.getAttribute('data-s')); return; }
      if (b.id === 'ov-prev') { play = false; show(Math.max(0, cur - 1)); }
      else if (b.id === 'ov-next') { play = false; show(Math.min(n - 1, cur + 1)); }
      else if (b.id === 'ov-play') { if (play) { play = false; clear(); label(); } else { play = true; show(cur >= n - 1 ? 0 : cur); } }
    });
    apply(0, 0);
    timers.push(setTimeout(function () { show(0); }, 350));
  };
})();
