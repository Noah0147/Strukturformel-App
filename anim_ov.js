/* Übersichts-Animation „Weg der Glucose“: Zelle mit Mitochondrium (äußere Membran, Intermembranraum,
   innere Membran mit Cristae, Matrix). Eine Kamera zoomt zum Ort jedes Prozesses; dort stehen Überschrift,
   Edukte (rein) und Produkte (raus). Punkte in den Kapseln = C-Atome, die aus der Glucose stammen. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg', W = 360, H = 400, tr = {};
  function _(de, en) { tr[de] = en; return de; }
  function mk(tag, a, p) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function tx(p, x, y, s, cls, anchor) { var e = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle' }, p); if (cls) e.setAttribute('class', cls); e.textContent = s; return e; }
  function st(e, x, y, o) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)'; e.style.opacity = o; }

  var STEPS = [
    [_('Glucose im Cytosol', 'Glucose in the cytosol'), _('Die Zellatmung beginnt mit <b>Glucose</b> im Cytosol. Die Punkte stehen für ihre 6 C-Atome. Verfolge, wo sie landen.', 'Cellular respiration starts with <b>glucose</b> in the cytosol. The dots stand for its 6 carbon atoms. Follow where they end up.')],
    [_('Glykolyse', 'Glycolysis'), _('<b>Im Cytosol</b> wird Glucose (6 C) in 2 Pyruvat (je 3 C) gespalten. Netto entstehen 2 ATP und 2 NADH.', '<b>In the cytosol</b> glucose (6 C) is split into 2 pyruvate (3 C each). Net 2 ATP and 2 NADH are formed.')],
    [_('Transport in die Matrix', 'Transport into the matrix'), _('Pyruvat gelangt durch <b>beide Membranen</b> in die Matrix: durch Porine in der äußeren und den Pyruvat-Carrier in der inneren Membran.', 'Pyruvate crosses <b>both membranes</b> into the matrix: through porins in the outer and the pyruvate carrier in the inner membrane.')],
    [_('Pyruvat-Dehydrogenase', 'Pyruvate dehydrogenase'), _('<b>In der Matrix</b> gibt jedes Pyruvat 1 C als CO₂ ab. Aus den restlichen 2 C wird Acetyl-CoA.', '<b>In the matrix</b> each pyruvate gives off 1 C as CO₂. The remaining 2 C become acetyl-CoA.')],
    [_('Citratzyklus', 'Citric acid cycle'), _('<b>In der Matrix</b> verlassen netto auch die letzten C-Atome den Zyklus als CO₂. Die Energie steckt jetzt in NADH und FADH₂.', '<b>In the matrix</b> the last carbon atoms also leave the cycle, net, as CO₂. The energy is now held in NADH and FADH₂.')],
    [_('Atmungskette', 'Respiratory chain'), _('<b>An der inneren Membran (Cristae)</b> geben NADH und FADH₂ Elektronen ab. Sie reduzieren O₂ zu Wasser. Die gepumpten H⁺ treiben die ATP-Synthase an.', '<b>At the inner membrane (cristae)</b> NADH and FADH₂ give up electrons, which reduce O₂ to water. The pumped H⁺ drive ATP synthase.')],
    [_('Bilanz der Zellatmung', 'Balance of cellular respiration'), _('Alle 6 C der Glucose gehen als <b>CO₂</b> weg (2 aus der PDH, 4 aus dem Citratzyklus). Der Sauerstoff landet im <b>Wasser</b>. Die Atmungskette bildet 12 H₂O, netto bleiben 6, weil an anderer Stelle Wasser verbraucht wird.', 'All 6 C of glucose leave as <b>CO₂</b> (2 from PDH, 4 from the citric acid cycle). The oxygen ends up in <b>water</b>. The respiratory chain makes 12 H₂O; net 6 remain because water is used elsewhere.')]
  ];
  [['Ort: Cytosol', 'Location: cytosol'], ['Ort: Mitochondrienmatrix', 'Location: mitochondrial matrix'], ['Ort: äußere und innere Membran', 'Location: outer and inner membrane'], ['Ort: innere Membran (Cristae)', 'Location: inner membrane (cristae)'],
    ['rein (Edukte)', 'in (substrates)'], ['raus (Produkte)', 'out (products)'], ['Cytosol', 'Cytosol'], ['Mitochondrium', 'Mitochondrion'], ['Äußere Membran', 'Outer membrane'], ['Intermembranraum', 'Intermembrane space'],
    ['Innere Membran', 'Inner membrane'], ['Crista', 'Crista'], ['Matrix', 'Matrix'], ['mtDNA', 'mtDNA'], ['Porin', 'Porin'], ['Pyruvat-Carrier', 'Pyruvate carrier'], ['Crista-Innenraum', 'Crista lumen'], ['(= Intermembranraum)', '(= intermembrane space)'],
    ['ATP-Synthase', 'ATP synthase'], ['Glucose', 'Glucose'], ['2 Pyruvat', '2 pyruvate'], ['2 ATP (netto)', '2 ATP (net)'], ['1 Glykolyse', '1 Glycolysis'], ['2 PDH', '2 PDH'], ['3 Citratzyklus', '3 Citric acid cycle'], ['4 Atmungskette', '4 Respiratory chain'],
    ['Weg der Glucose durch Zelle und Mitochondrium', 'Route of glucose through cell and mitochondrion'], ['Nochmal', 'Replay'], ['Abspielen', 'Play'], ['Schritt {n}', 'Step {n}'],
    ['Punkte = C-Atome aus der Glucose · weiße Kapseln = oxidierte Form', 'Dots = carbon atoms from glucose · white capsules = oxidised form']].forEach(function (p) { tr[p[0]] = p[1]; });
  if (window.I18N && I18N.add) I18N.add(tr);

  /* Moleküle: [Füllung, Rand, Schrift] */
  var MS = { glc: ['#D6ECFA', '#2B7BB0', '#17506F'], pyr: ['#F6C35B', '#B7791F', '#4A3300'], ac: ['#A68AEE', '#6B46C1', '#fff'], co2: ['#E8590C', '#B3440A', '#fff'],
    nadh: ['#1F9D55', '#157A41', '#fff'], nad: ['#fff', '#1F9D55', '#157A41'], fadh: ['#7C4DFF', '#5B32D6', '#fff'], fad: ['#fff', '#7C4DFF', '#5B32D6'],
    atp: ['#F2B01E', '#B7791F', '#3A2900'], adp: ['#fff', '#D19A0F', '#7A5600'], o2: ['#2F6FDE', '#1F4FA8', '#fff'], h2o: ['#14A5C8', '#0E7F9B', '#fff'], coa: ['#fff', '#64748B', '#334155'] };
  function chip(p, label, k, c) {
    var g = mk('g', {}, p), s = MS[k], w = Math.round(label.length * 6.3 + 18 + (c ? c * 6 + 2 : 0)), i;
    mk('rect', { x: -w / 2, y: -12, width: w, height: 24, rx: 12, fill: s[0], stroke: s[1], 'stroke-width': 1.6 }, g);
    tx(g, c ? -w / 2 + 9 : 0, 4, label, 'ov3c', c ? 'start' : 'middle').setAttribute('fill', s[2]);
    for (i = 0; i < (c || 0); i++) mk('circle', { cx: w / 2 - 9 - i * 6, cy: 0, r: 2.6, fill: '#1E293B', stroke: '#fff', 'stroke-width': 0.8 }, g);
    g.w = w; return g;
  }

  /* Weltkoordinaten: Zelle 360 × 400, Mitochondrium unten */
  var L = 27, R = 333, TT = 217, B = 363, RR = 73, TOPC = [140, 180, 220, 255], BOTC = [120, 160, 200, 240], D = 80, hw = 4;
  function innerPath() {
    var d = 'M' + (L + RR) + ' ' + TT;
    TOPC.forEach(function (x) { d += ' L' + (x - hw) + ' ' + TT + ' L' + (x - hw) + ' ' + (TT + D - hw) + ' A' + hw + ' ' + hw + ' 0 0 0 ' + (x + hw) + ' ' + (TT + D - hw) + ' L' + (x + hw) + ' ' + TT; });
    d += ' L' + (R - RR) + ' ' + TT + ' A' + RR + ' ' + RR + ' 0 0 1 ' + (R - RR) + ' ' + B;
    BOTC.slice().reverse().forEach(function (x) { d += ' L' + (x + hw) + ' ' + B + ' L' + (x + hw) + ' ' + (B - D + hw) + ' A' + hw + ' ' + hw + ' 0 0 0 ' + (x - hw) + ' ' + (B - D + hw) + ' L' + (x - hw) + ' ' + B; });
    return d + ' L' + (L + RR) + ' ' + B + ' A' + RR + ' ' + RR + ' 0 0 1 ' + (L + RR) + ' ' + TT + ' Z';
  }
  function bx(cx, cy, w) { var h = w * H / W; return [cx - w / 2, cy - h / 2, w, h]; }
  var CAM = [[0, 0, W, H], bx(160, 110, 200), bx(118, 240, 150), bx(72, 290, 150), bx(190, 290, 170), bx(180, 262, 46), [0, 0, W, H]];
  var DUR = [5200, 8600, 6800, 8600, 9200, 10000, 0];

  function drawWorld(svg) {
    /* ---------- Zelle und Mitochondrium ---------- */
    mk('rect', { x: -400, y: -400, width: 1160, height: 1300, fill: '#EAF2F7' }, svg);
    [[30, 40], [300, 60], [250, 150], [40, 170], [330, 130], [110, 180], [200, 30], [80, 70]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 2.2, fill: '#C7D7E2', class: 'ov3gr' }, svg); });
    mk('rect', { x: 20, y: 210, width: 320, height: 160, rx: 80, fill: '#F6CF9C', stroke: '#C26E22', 'stroke-width': 3 }, svg);
    mk('path', { d: innerPath(), fill: '#FFF4E4', stroke: '#A95A16', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg);
    [[58, 262], [92, 330], [152, 252], [196, 336], [235, 255], [282, 330], [306, 262], [118, 296]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 2.4, fill: '#E3B47E', class: 'ov3gr' }, svg); });
    [[70, 316], [264, 300], [170, 318]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 1.6, fill: '#B9773A', class: 'ov3gr' }, svg); mk('circle', { cx: p[0] + 3.5, cy: p[1] + 1, r: 1.2, fill: '#B9773A', class: 'ov3gr' }, svg); });
    mk('path', { d: 'M284 300c4-8 14-8 16 0s-6 12-10 8-12 0-6-8', fill: 'none', stroke: '#8E4B12', 'stroke-width': 1.3, class: 'ov3gr' }, svg);
    /* Strukturbeschriftung (Überblick) */
    var world = {};
    world.lab = mk('g', { class: 'ov3w' }, svg);
    function lab(t, x, y, a, l) { if (l) mk('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: '#5B6B76', 'stroke-width': 0.8 }, world.lab); tx(world.lab, x, y, T(t), 'ov3l', a); }
    lab('Cytosol', 14, 196, 'start');
    lab('Mitochondrium', 346, 196, 'end');
    lab('Äußere Membran', 30, 168, 'start', [58, 171, 62, 220]);
    lab('Intermembranraum', 110, 154, 'start', [150, 157, 150, 213]);
    lab('Innere Membran', 290, 168, 'end', [245, 171, 240, 217]);
    lab('Crista', 326, 248, 'end', [298, 246, 259, 262]);
    lab('Matrix', 66, 296, 'middle');
    lab('mtDNA', 292, 324, 'middle');
    /* Orte der Prozesse (Bilanz) */
    world.pl = mk('g', { class: 'ov3w' }, svg);
    function tag(t, x, y, l) { if (l) mk('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: '#0F6E64', 'stroke-width': 1 }, world.pl); var s = T(t), w = s.length * 6 + 14; mk('rect', { x: x - w / 2, y: y - 10, width: w, height: 20, rx: 10, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 1.4 }, world.pl); tx(world.pl, x, y + 3.5, s, 'ov3t'); }
    tag('1 Glykolyse', 70, 182);
    tag('2 PDH', 66, 292);
    tag('3 Citratzyklus', 192, 312);
    tag('4 Atmungskette', 250, 390, [240, 380, 240, 366]);

    return world;
  }
  /* Chloroplast-Welt für Lichtreaktion und Calvin-Zyklus (gleiches Koordinatensystem wie die Mitochondrien-Welt) */
  [['Chloroplast', 'Chloroplast'], ['Hüllmembran', 'Envelope'], ['Stroma', 'Stroma'], ['Thylakoid', 'Thylakoid'], ['Granum', 'Granum'], ['Thylakoidmembran', 'Thylakoid membrane'], ['Stärkekorn', 'Starch grain'],
    ['1 Lichtreaktion', '1 Light reactions'], ['2 Calvin-Zyklus', '2 Calvin cycle']].forEach(function (p) { tr[p[0]] = p[1]; });
  if (window.I18N && I18N.add) I18N.add(tr);
  var GR = [92, 180, 268], GY = 292;
  var CHLN = 0;
  function drawChl(svg) {
    var id = 'chl' + (++CHLN), defs = mk('defs', {}, svg);
    function grad(n, stops, rad) {
      var g = mk(rad ? 'radialGradient' : 'linearGradient', rad ? { id: id + n, cx: '45%', cy: '42%', r: '62%' } : { id: id + n, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      stops.forEach(function (q) { mk('stop', { offset: q[0], 'stop-color': q[1] }, g); }); return 'url(#' + id + n + ')';
    }
    var gStr = grad('s', [[0, '#EEF8E2'], [0.7, '#DDEFC8'], [1, '#C9E4AE']], true);
    var gDisc = grad('d', [[0, '#7CC86A'], [0.45, '#4FA046'], [1, '#2F7A2D']]);
    var gStarch = grad('k', [[0, '#FFFDF4'], [1, '#EADFBE']], true);
    mk('rect', { x: -400, y: -400, width: 1160, height: 1300, fill: '#EEF5E6' }, svg);
    [[30, 40], [300, 60], [250, 150], [40, 170], [330, 130], [110, 180], [200, 30], [80, 70]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 2.2, fill: '#CFE0C2', class: 'ov3gr' }, svg); });
    /* Hülle: zwei Membranen mit Zwischenraum, leicht bohnenförmig statt einer glatten Kapsel */
    var OUT = 'M60 212 C110 200 250 200 300 212 C335 221 344 262 342 292 C340 330 326 368 288 374 C230 383 130 383 72 374 C34 367 18 330 18 292 C18 254 28 220 60 212 Z';
    var INN = 'M63 219 C112 208 248 208 297 219 C327 227 335 263 334 292 C333 327 320 361 286 367 C230 375 130 375 74 367 C40 360 26 327 26 292 C26 257 35 226 63 219 Z';
    mk('path', { d: OUT, fill: '#BFDDA0', stroke: '#3F7A22', 'stroke-width': 3 }, svg);
    mk('path', { d: INN, fill: gStr, stroke: '#5E9A38', 'stroke-width': 2 }, svg);
    /* Ribosomen und Stroma-Körnchen */
    var R = 7;
    for (var i = 0; i < 70; i++) {
      R = (R * 9301 + 49297) % 233280; var u = R / 233280; R = (R * 9301 + 49297) % 233280; var v = R / 233280;
      var x = 40 + u * 280, y = 228 + v * 132, dx = (x - 180) / 150, dy = (y - 292) / 70;
      if (dx * dx + dy * dy > 0.86) continue;
      if (x > 30 && x < 76 && y > 276 && y < 318) continue; /* Calvin-Zoom: freie Stroma-Stelle */
      mk('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 0.9, fill: '#8DB46C', opacity: 0.8 }, svg);
    }
    /* DNA (Nucleoid) als feiner Faden */
    mk('path', { d: 'M286 338 c4 -6 10 2 14 -4 s8 6 12 0 s-2 -10 -8 -8 s-10 8 -16 4', fill: 'none', stroke: '#7E9C5E', 'stroke-width': 0.9, 'stroke-linecap': 'round' }, svg);
    /* Stroma-Thylakoide (Lamellen) verbinden die Grana, leicht geschwungen */
    function lam(d, w) { mk('path', { d: d, fill: 'none', stroke: '#2F6E2C', 'stroke-width': w || 5, 'stroke-linecap': 'round' }, svg); mk('path', { d: d, fill: 'none', stroke: '#A9D98F', 'stroke-width': (w || 5) - 3, 'stroke-linecap': 'round' }, svg); }
    lam('M80 296 C120 286 150 272 180 270 S262 266 326 282');
    lam('M80 310 C130 320 190 318 232 308 S296 294 328 298');
    lam('M106 266 C140 254 214 254 300 276', 4);
    /* Grana: Stapel aus Thylakoid-Scheiben, unterschiedlich hoch */
    function granum(cx, cy, n, w, rot) {
      var g = mk('g', { transform: 'rotate(' + (rot || 0) + ' ' + cx + ' ' + cy + ')' }, svg), h = 9.5, gap = 11, y0 = cy - (n * gap) / 2;
      mk('rect', { x: cx - w / 2 - 1.5, y: y0 - 1.5, width: w + 3, height: n * gap + 1, rx: 6, fill: '#2B5F28', opacity: 0.18 }, g);
      for (var k = 0; k < n; k++) {
        var y = y0 + k * gap, ww = w - (k % 2 ? 2 : 0);
        mk('rect', { x: cx - ww / 2, y: y, width: ww, height: h, rx: h / 2, fill: gDisc, stroke: '#245A24', 'stroke-width': 1.2 }, g);
        mk('rect', { x: cx - ww / 2 + 4, y: y + 2.6, width: ww - 8, height: 3.2, rx: 1.6, fill: '#B5E3A0', opacity: 0.85 }, g);
        mk('circle', { cx: cx - ww / 2 + 3.2, cy: y + h / 2, r: 1.1, fill: '#1E4D1F', opacity: 0.6 }, g);
        mk('circle', { cx: cx + ww / 2 - 3.2, cy: y + h / 2, r: 1.1, fill: '#1E4D1F', opacity: 0.6 }, g);
      }
    }
    granum(92, 292, 5, 44, -3); granum(180, 286, 6, 46, 0); granum(268, 292, 5, 42, 3);
    granum(136, 268, 3, 30, 4); granum(229, 300, 3, 30, -4); granum(314, 290, 3, 26, 6);
    /* Stärkekörner mit Wachstumsringen, Plastoglobuli (Lipidtröpfchen) */
    function starch(cx, cy, rx, ry, rot) {
      var g = mk('g', { transform: 'rotate(' + rot + ' ' + cx + ' ' + cy + ')' }, svg);
      mk('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: gStarch, stroke: '#C2B17E', 'stroke-width': 1.2 }, g);
      mk('ellipse', { cx: cx - 1, cy: cy, rx: rx * 0.62, ry: ry * 0.6, fill: 'none', stroke: '#DCCB98', 'stroke-width': 0.8 }, g);
      mk('ellipse', { cx: cx - 1.5, cy: cy, rx: rx * 0.3, ry: ry * 0.28, fill: 'none', stroke: '#DCCB98', 'stroke-width': 0.7 }, g);
    }
    starch(140, 344, 15, 9, -6); starch(196, 238, 9, 5.5, 8);
    [[62, 252, 2.8], [300, 330, 2.6], [226, 346, 2.4], [236, 240, 2.6], [122, 238, 2.2], [318, 262, 2], [96, 346, 2.2], [264, 252, 1.8]].forEach(function (p) {
      mk('circle', { cx: p[0], cy: p[1], r: p[2], fill: '#E7C84E', stroke: '#C29A2A', 'stroke-width': 0.6 }, svg);
      mk('circle', { cx: p[0] - p[2] * 0.35, cy: p[1] - p[2] * 0.35, r: p[2] * 0.35, fill: '#FFF3C2' }, svg);
    });
    var world = {};
    world.lab = mk('g', { class: 'ov3w' }, svg);
    function lab(t, x, y, a, l) { if (l) mk('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: '#5B6B76', 'stroke-width': 0.8 }, world.lab); tx(world.lab, x, y, T(t), 'ov3l', a); }
    lab('Cytosol', 14, 186, 'start');
    lab('Chloroplast', 346, 186, 'end');
    lab('Hüllmembran', 40, 160, 'start', [70, 163, 76, 208]);
    lab('Granum', 180, 152, 'middle', [180, 155, 180, 256]);
    lab('Thylakoid', 320, 160, 'end', [282, 163, 270, 274]);
    lab('Stroma', 52, 300, 'middle');
    lab('Stärkekorn', 140, 396, 'middle', [140, 385, 140, 353]);
    world.pl = mk('g', { class: 'ov3w' }, svg);
    return world;
  }
  PA.chlWorld = drawChl;
  PA.ovWorld = drawWorld; PA.ovCam = CAM;

  PA.mountOv = function (box) {
    var ovT0 = 0, ovFr = 0, n = STEPS.length, cur = -1, play = true, timers = [], svg, vb = CAM[0].slice(), raf = null, F = [], world = {};
    box.innerHTML = '<div class="pa ov3"><div class="pa-cap" aria-live="polite"><span class="pa-n" id="ov-n">1</span><div><p class="pa-t" id="ov-t"></p><p class="pa-d" id="ov-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="ov-svg" viewBox="0 0 360 400" xmlns="' + NS + '" role="img" aria-label="' + T('Weg der Glucose durch Zelle und Mitochondrium') + '"></svg></div>' +
      '<p class="ov3-leg">' + T('Punkte = C-Atome aus der Glucose · weiße Kapseln = oxidierte Form') + '</p>' +
      '<div class="pa-steps" id="ov-steps" role="group">' + STEPS.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[0]) + '">' + (i === n - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="ov-prev" aria-label="‹">‹</button><button type="button" class="tbtn pa-play" id="ov-play">' + T('Pause') + '</button><button type="button" class="tbtn" id="ov-next" aria-label="›">›</button></div></div>';
    svg = box.querySelector('#ov-svg');

    world = drawWorld(svg);

    /* ---------- Rahmen je Schritt (lokal 360 × 400, auf den Kameraausschnitt skaliert) ---------- */
    function frame(s) {
      var c = CAM[s], g = mk('g', { class: 'ov3f', transform: 'translate(' + c[0] + ' ' + c[1] + ') scale(' + (c[2] / W) + ')' }, svg);
      var f = { g: g, ins: [], outs: [], cns: [], cen: null, mv: null };
      F[s] = f; return f;
    }
    function head(f, h, ort) {
      var s = T(h), w = Math.round(s.length * 8.2 + 28), hg = mk('g', { class: 'ov3h' }, f.g);
      mk('rect', { x: 180 - w / 2, y: 14, width: w, height: 30, rx: 15 }, hg); tx(hg, 180, 34, s);
      if (ort) tx(f.g, 180, 62, T(ort), 'ov3o');
    }
    function slot(p, x, y) { var o = mk('g', { transform: 'translate(' + x + ' ' + y + ')' }, p); return mk('g', { class: 'ova' }, o); }
    function rxn(f, ins, outs, cy, kind, cl) {
      var lines = mk('g', {}, f.g), chips = mk('g', {}, f.g), sp = 34;
      function col(list, x, isIn) {
        var y0 = cy - (list.length - 1) * sp / 2;
        tx(chips, x, y0 - 24, T(isIn ? 'rein (Edukte)' : 'raus (Produkte)'), 'ov3k');
        list.forEach(function (m, i) {
          var y = y0 + i * sp, a = slot(chips, x, y), ch = chip(a, T(m[0]), m[1], m[2] || 0), d;
          var sx = isIn ? x + ch.w / 2 + 3 : 206, ex = isIn ? 154 : x - ch.w / 2 - 3, sy = isIn ? y : cy, ey = isIn ? cy : y, mx = (sx + ex) / 2;
          d = 'M' + sx + ' ' + sy + ' C' + mx + ' ' + sy + ' ' + mx + ' ' + ey + ' ' + ex + ' ' + ey;
          f.cns.push({ e: mk('path', { d: d, class: 'ov3cn' + (isIn ? '' : ' o') }, lines), out: !isIn });
          (isIn ? f.ins : f.outs).push({ a: a, dx: isIn ? -26 : 180 - x, dy: isIn ? 0 : cy - y });
        });
      }
      col(ins, 70, true); col(outs, 290, false);
      var cg = mk('g', { transform: 'translate(180 ' + cy + ')' }, lines), ca = mk('g', { class: 'ova' }, cg);
      if (kind === 'cyc') {
        mk('circle', { r: 24, fill: '#fff', stroke: '#1F9D55', 'stroke-width': 3, 'stroke-dasharray': '11 7', class: 'ov3spin' }, ca);
        mk('path', { d: 'M17 -17 l6 -1 -1 6', fill: 'none', stroke: '#1F9D55', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, ca);
      } else {
        mk('circle', { r: 24, fill: '#fff', stroke: cl || '#0F6E64', 'stroke-width': 2.4 }, ca);
        mk('path', { d: 'M-10 0h18m-6 -6 6 6 -6 6', fill: 'none', stroke: cl || '#0F6E64', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ca);
      }
      f.cen = ca;
    }

    /* 0: Überblick */
    var f0 = frame(0); head(f0, STEPS[0][0], 'Ort: Cytosol');
    var ga = slot(f0.g, 160, 112); mk('ellipse', { rx: 44, ry: 27, fill: MS.glc[0], stroke: MS.glc[1], 'stroke-width': 2.2 }, ga);
    tx(ga, 0, 0, T('Glucose'), 'ov3c').setAttribute('fill', MS.glc[2]);
    for (var i = 0; i < 6; i++) mk('circle', { cx: -15 + i * 6, cy: 11, r: 2.6, fill: '#1E293B', stroke: '#fff', 'stroke-width': 0.8 }, ga);
    f0.ins.push({ a: ga, dx: 0, dy: -16 });
    /* 1: Glykolyse */
    var f1 = frame(1); head(f1, STEPS[1][0], 'Ort: Cytosol');
    rxn(f1, [['Glucose', 'glc', 6], ['2 NAD⁺', 'nad'], ['2 ADP + 2 Pᵢ', 'adp']], [['2 Pyruvat', 'pyr', 3], ['2 NADH', 'nadh'], ['2 ATP (netto)', 'atp']], 210);
    /* 2: Transport */
    var f2 = frame(2), c2 = CAM[2], sc = W / c2[2], yo = (210 - c2[1]) * sc, yi = (217 - c2[1]) * sc;
    head(f2, STEPS[2][0], 'Ort: äußere und innere Membran');
    mk('rect', { x: 171, y: yo - 9, width: 18, height: 18, rx: 4, fill: '#0F8A5F', opacity: 0.9 }, f2.g);
    mk('rect', { x: 171, y: yi + 4, width: 18, height: 22, rx: 4, fill: '#2F6FDE', opacity: 0.9 }, f2.g);
    var lp = mk('g', {}, f2.g); tx(lp, 160, yo + 4, T('Porin'), 'ov3o', 'end'); tx(lp, 160, yi + 30, T('Pyruvat-Carrier'), 'ov3o', 'end');
    var pa = slot(f2.g, 180, 92); chip(pa, T('2 Pyruvat'), 'pyr', 3); f2.mv = { a: pa, y: 178 };
    /* 3: PDH */
    var f3 = frame(3); head(f3, STEPS[3][0], 'Ort: Mitochondrienmatrix');
    rxn(f3, [['2 Pyruvat', 'pyr', 3], ['2 NAD⁺', 'nad'], ['2 CoA-SH', 'coa']], [['2 Acetyl-CoA', 'ac', 2], ['2 CO₂', 'co2', 1], ['2 NADH', 'nadh']], 210);
    /* 4: Citratzyklus */
    var f4 = frame(4); head(f4, STEPS[4][0], 'Ort: Mitochondrienmatrix');
    rxn(f4, [['2 Acetyl-CoA', 'ac', 2], ['6 NAD⁺', 'nad'], ['2 FAD', 'fad'], ['2 GDP + 2 Pᵢ', 'adp']], [['4 CO₂', 'co2', 1], ['6 NADH', 'nadh'], ['2 FADH₂', 'fadh'], ['2 GTP', 'atp'], ['2 CoA-SH', 'coa']], 222, 'cyc');
    /* 5: Atmungskette (Ausschnitt der Crista-Membran) */
    var f5 = frame(5), e = f5.g;
    mk('rect', { x: 0, y: 0, width: 360, height: 142, fill: '#F6CF9C' }, e);
    mk('rect', { x: 0, y: 142, width: 360, height: 258, fill: '#FFF4E4' }, e);
    mk('rect', { x: 0, y: 142, width: 360, height: 34, fill: '#EFC58F' }, e);
    mk('line', { x1: 0, y1: 143, x2: 360, y2: 143, stroke: '#A95A16', 'stroke-width': 3 }, e);
    mk('line', { x1: 0, y1: 175, x2: 360, y2: 175, stroke: '#A95A16', 'stroke-width': 3 }, e);
    tx(e, 8, 84, T('Intermembranraum'), 'ov3o', 'start'); tx(e, 8, 395, T('Matrix'), 'ov3o', 'start');
    function cx_(x, y, w, h, col, t) { mk('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: col }, e); tx(e, x + w / 2, y + h / 2 + 4, t, 'ov3x'); }
    cx_(24, 120, 44, 76, '#4B7BE5', 'I'); cx_(88, 150, 26, 40, '#7C4DFF', 'II'); cx_(140, 124, 40, 70, '#D97706', 'III'); cx_(206, 124, 38, 70, '#1F9D55', 'IV');
    mk('path', { d: 'M46 168 L128 160 L160 164 L198 128 L225 164', fill: 'none', stroke: '#EAB308', 'stroke-width': 2.6, class: 'ov3e' }, e);
    mk('circle', { cx: 128, cy: 160, r: 8, fill: '#F2B01E' }, e); tx(e, 128, 163.5, 'Q', 'ov3x s');
    mk('circle', { cx: 198, cy: 128, r: 8, fill: '#E8590C' }, e); tx(e, 198, 131.5, 'c', 'ov3x s');
    /* ATP-Synthase wie in der Lichtreaktion und der Atmungskette: a-Untereinheit, F0 mit c-Ring, γ-Welle, Stator, F1 mit 3 β-Zentren */
    (function () {
      var KK = PA.K, AT = '#B5651D';
      mk('rect', { x: 313, y: 133, width: 12, height: 50, rx: 4, fill: AT }, e);
      mk('polyline', { points: '319,183 319,196 312,203', fill: 'none', stroke: AT, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, e);
      mk('rect', { x: 284, y: 133, width: 28, height: 50, rx: 6, fill: KK ? KK.C.atp : '#E08A2C' }, e);
      [-8, 0, 8].forEach(function (d) { mk('circle', { cx: 298 + d, cy: 172, r: 2.6, fill: '#7A3E08' }, e); });
      mk('rect', { x: 296, y: 183, width: 4, height: 7, fill: '#7A3E08' }, e);
      mk('circle', { cx: 298, cy: 207, r: 18, fill: '#F7E6CC', stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1 }, e);
      mk('circle', { cx: 298, cy: 207, r: 2.6, fill: '#7A3E08' }, e);
      if (KK && KK.pac) [[307.5, 212.5, 30, 40, 0], [298, 196, -90, 22, 1], [288.5, 212.5, 150, 4, 2]].forEach(function (p) {
        mk('path', { d: KK.pac(p[0], p[1], 7, p[2], p[3]), fill: KK.BETA[p[4]], stroke: 'rgba(0,0,0,.28)', 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, e);
      });
      tx(e, 300, 124, T('ATP-Synthase'), 'ov3o');
    })();
    [[130, 90], [262, 96], [336, 104], [186, 86], [112, 112]].forEach(function (p) { var h = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' }, e); mk('circle', { r: 7, fill: '#DC2626' }, h); tx(h, 0, 3, 'H⁺', 'ov3x s'); });
    [46, 160, 225].forEach(function (x, k) { var h = mk('g', { transform: 'translate(' + x + ' 120)' }, e), a = mk('g', { class: 'ov3hu', style: 'animation-delay:' + (k * 0.5) + 's' }, h); mk('circle', { r: 7, fill: '#DC2626' }, a); tx(a, 0, 3, 'H⁺', 'ov3x s'); });
    var hv = mk('g', { transform: 'translate(300 120)' }, e), hva = mk('g', { class: 'ov3hd' }, hv); /* fließt durch die ATP-Synthase zurück in die Matrix */ mk('circle', { r: 7, fill: '#DC2626' }, hva); tx(hva, 0, 3, 'H⁺', 'ov3x s');
    head(f5, STEPS[5][0], 'Ort: innere Membran (Cristae)');
    rxn(f5, [['10 NADH', 'nadh'], ['2 FADH₂', 'fadh'], ['6 O₂', 'o2'], ['≈26–28 ADP + Pᵢ', 'adp']], [['10 NAD⁺', 'nad'], ['2 FAD', 'fad'], ['12 H₂O', 'h2o'], ['≈26–28 ATP', 'atp']], 316);
    /* 6: Bilanz */
    var f6 = frame(6); head(f6, STEPS[6][0], '');
    rxn(f6, [['Glucose', 'glc', 6], ['6 O₂', 'o2'], ['≈30–32 ADP + Pᵢ', 'adp']], [['6 CO₂', 'co2', 1], ['6 H₂O', 'h2o'], ['≈30–32 ATP', 'atp']], 116);

    /* ---------- Ablauf ---------- */
    /* Vollbild 9:16: gleicher Kamera-Ausschnitt, nur höher (oben etwas, unten mehr Umgebung) */
    var ovFull = false;
    function adj(c) { if (!ovFull) return c.slice(); var h = c[2] * 16 / 9; return [c[0], c[1] - (h - c[3]) * 0.3, c[2], h]; }
    box._onFull = function (f) { ovFull = f; if (raf) cancelAnimationFrame(raf); vb = adj(CAM[Math.max(0, cur)]); svg.setAttribute('viewBox', vb.join(' ')); };
    function cam(to, ms) {
      to = adj(to); var from = vb.slice(), t0 = null; if (raf) cancelAnimationFrame(raf);
      function fr(ts) {
        if (!box.isConnected) return; if (t0 == null) t0 = ts;
        var k = Math.min(1, (ts - t0) / ms), q = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, j;
        for (j = 0; j < 4; j++) vb[j] = from[j] + (to[j] - from[j]) * q;
        svg.setAttribute('viewBox', vb.join(' ')); if (k < 1) raf = requestAnimationFrame(fr);
      }
      raf = requestAnimationFrame(fr);
    }
    function reset(f) {
      f.g.classList.add('nt');
      f.ins.forEach(function (o) { st(o.a, o.dx, o.dy, 0); }); f.outs.forEach(function (o) { st(o.a, o.dx, o.dy, 0); });
      f.cns.forEach(function (c) { c.e.style.opacity = 0; }); if (f.cen) f.cen.style.opacity = 0; if (f.mv) st(f.mv.a, 0, -16, 0);
      void f.g.getBoundingClientRect(); f.g.classList.remove('nt');
    }
    function later(ms, fn) { timers.push(setTimeout(function () { if (box.isConnected) fn(); }, ms)); }
    function show(s) {
      timers.forEach(clearTimeout); timers = []; cur = s; ovT0 = performance.now();
      box.querySelector('#ov-n').textContent = s + 1;
      box.querySelector('#ov-t').textContent = T(STEPS[s][0]);
      box.querySelector('#ov-d').innerHTML = T(STEPS[s][1]);
      var bs = box.querySelectorAll('#ov-steps button'), k;
      for (k = 0; k < bs.length; k++) { if (k === s) bs[k].setAttribute('aria-current', 'step'); else bs[k].removeAttribute('aria-current'); }
      F.forEach(function (f, j) { f.g.classList.toggle('act', false); if (j === s) reset(f); });
      world.lab.classList.toggle('on', s === 0); world.pl.classList.toggle('on', s === 6);
      cam(CAM[s], 1400);
      var f = F[s];
      later(s === 0 ? 300 : 1200, function () { f.g.classList.add('act'); });
      later(s === 0 ? 500 : 1500, function () { f.ins.forEach(function (o) { st(o.a, 0, 0, 1); }); if (f.mv) st(f.mv.a, 0, 0, 1); });
      later(2700, function () { f.cns.forEach(function (c) { if (!c.out) c.e.style.opacity = 1; }); if (f.cen) f.cen.style.opacity = 1; if (f.mv) { f.mv.a.classList.add('slow'); st(f.mv.a, 0, f.mv.y, 1); } });
      later(3400, function () { f.cns.forEach(function (c) { c.e.style.opacity = 1; }); f.outs.forEach(function (o) { st(o.a, 0, 0, 1); }); });
      if (play && s < n - 1) later(DUR[s], function () { show(s + 1); });
      label();
    }
    function label() { box.querySelector('#ov-play').textContent = T(play ? 'Pause' : (cur >= n - 1 ? 'Nochmal' : 'Abspielen')); }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
      if (b.hasAttribute('data-s')) { play = false; show(+b.getAttribute('data-s')); return; }
      if (b.id === 'ov-prev') { play = false; show(Math.max(0, cur - 1)); }
      else if (b.id === 'ov-next') { play = false; show(Math.min(n - 1, cur + 1)); }
      else if (b.id === 'ov-play') { if (play) { play = false; timers.forEach(clearTimeout); timers = []; label(); } else { play = true; show(cur >= n - 1 ? 0 : cur); } }
    });
    F.forEach(reset);
    /* Zeitleiste (anim_ui) */
    function OD(i) { return (DUR[i] || 6000) / 1000; }
    function ost(i) { var x = 0, k; for (k = 0; k < i; k++) x += OD(k); return x; }
    box.addEventListener('click', function (ev) { var b = ev.target.closest ? ev.target.closest('#ov-play') : null; if (b && play) ovFr = Math.min(performance.now() - ovT0, OD(cur) * 1000); }, true);
    box._tl = {
      total: function () { return ost(n); },
      pos: function () { return ost(Math.max(0, cur)) + Math.min(OD(Math.max(0, cur)), (play ? performance.now() - ovT0 : ovFr) / 1000); },
      ch: function () { var a = [], k; for (k = 1; k < n; k++) a.push(ost(k)); return a; },
      seek: function (sec, force) { var i = 0; while (i < n - 1 && sec >= ost(i + 1)) i++; if (i !== cur || force) { var p = play; show(i); play = p; ovFr = 0; label(); } }
    };
    play = false; show(0);
  };
})();
