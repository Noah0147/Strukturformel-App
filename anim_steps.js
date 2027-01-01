/* Zellatmung im Hochformat: Glykolyse, Pyruvat-Dehydrogenase, Citratzyklus.
   Schrittweise Animation: Edukte links rein, Enzym in der Mitte, Produkte rechts raus; der Name des
   entstehenden Zwischenprodukts erscheint oben groß. Punkte = C-Atome (blau: aus dem Acetylrest). */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg', tr = {};
  function _(de, en) { tr[de] = en; return de; }
  function mk(tag, a, p) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function tx(p, x, y, s, cls, anchor) { var e = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle' }, p); if (cls) e.setAttribute('class', cls); e.textContent = s; return e; }
  function sl(e, x, y, o) { e.style.transform = 'translate(' + x + 'px,' + y + 'px)'; e.style.opacity = o; }

  var MS = { glc: ['#D6ECFA', '#2B7BB0', '#17506F'], pyr: ['#F6C35B', '#B7791F', '#4A3300'], ac: ['#A68AEE', '#6B46C1', '#fff'], co2: ['#E8590C', '#B3440A', '#fff'],
    nadh: ['#1F9D55', '#157A41', '#fff'], nad: ['#fff', '#1F9D55', '#157A41'], fadh: ['#7C4DFF', '#5B32D6', '#fff'], fad: ['#fff', '#7C4DFF', '#5B32D6'],
    atp: ['#F2B01E', '#B7791F', '#3A2900'], adp: ['#fff', '#D19A0F', '#7A5600'], h2o: ['#14A5C8', '#0E7F9B', '#fff'], coa: ['#fff', '#64748B', '#334155'],
    mid: ['#F8FAFC', '#64748B', '#1E293B'], cof: ['#E2E8F0', '#64748B', '#1E293B'],
    o2: ['#2F6FDE', '#1E4FB0', '#fff'], ph: ['#FCE38A', '#D4A106', '#5A4300'], e1: ['#F1EBFF', '#7C4DFF', '#5B32D6'], e2: ['#FDE8F3', '#D6409F', '#A8287A'], e3: ['#E0F5F1', '#0F9D8A', '#0B7466'] };
  var DOT = { d: '#1E293B', b: '#2F6FDE' };
  function chip(p, label, k, dots) {
    var g = mk('g', {}, p), s = MS[k], d = typeof dots === 'number' ? new Array(dots + 1).join('d') : (dots || ''), w = Math.round(label.length * 6.3 + 18 + (d.length ? d.length * 6 + 2 : 0)), i;
    mk('rect', { x: -w / 2, y: -12, width: w, height: 24, rx: 12, fill: s[0], stroke: s[1], 'stroke-width': 1.6 }, g);
    tx(g, d.length ? -w / 2 + 9 : 0, 4, label, 'ov3c', d.length ? 'start' : 'middle').setAttribute('fill', s[2]);
    for (i = 0; i < d.length; i++) mk('circle', { cx: w / 2 - 9 - i * 6, cy: 0, r: 2.6, fill: DOT[d[d.length - 1 - i]], stroke: '#fff', 'stroke-width': 0.8 }, g);
    g.w = w; return g;
  }
  function head(svg, title, right, bg) {
    mk('rect', { x: -20, y: -20, width: 400, height: 2000, fill: bg }, svg);
    var s = T(title), w = Math.round(s.length * 7.2 + 26), g = mk('g', { class: 'ov3h sa-hd' }, svg);
    mk('rect', { x: 8, y: 8, width: w, height: 26, rx: 13 }, g); tx(g, 8 + w / 2, 25.5, s);
    tx(svg, 352, 25.5, T(right), 'ov3o', 'end');
  }
  /* Großes Namensfeld oben */
  function popup(svg, y) {
    var g = mk('g', { class: 'sa-pop', transform: 'translate(180 ' + y + ')' }, svg), a = mk('g', { class: 'sa-popa' }, g);
    var r = mk('rect', { x: -100, y: -21, width: 200, height: 42, rx: 14 }, a), t = tx(a, 0, -1, '', 'sa-pt'), s = tx(a, 0, 14, '', 'sa-ps');
    return {
      set: function (name, sub, pop) {
        var n = T(name), b = T(sub || ''), w = Math.max(n.length * 9.6, b.length * 5.8) + 34;
        r.setAttribute('x', -w / 2); r.setAttribute('width', w); t.textContent = n; s.textContent = b;
        t.setAttribute('y', b ? -1 : 5.5); g.style.opacity = 1;
        if (pop) { a.classList.remove('pop'); void a.getBoundingClientRect(); a.classList.add('pop'); }
      },
      hide: function () { g.style.opacity = 0; }
    };
  }
  function tag(p, x, y, label) {
    var g = mk('g', { class: 'sa-e', transform: 'translate(' + x + ' ' + y + ')' }, p), s = T(label), w = Math.round(s.length * 6 + 16);
    mk('rect', { x: -w / 2, y: -9.5, width: w, height: 19, rx: 9.5 }, g); tx(g, 0, 3.8, s); return g;
  }
  function slot(p, x, y) { var o = mk('g', { transform: 'translate(' + x + ' ' + y + ')' }, p); return mk('g', { class: 'sa-ch' }, o); }
  /* Bilanz wie in der Übersicht: Edukte gleiten herein, laufen in den Reaktionskreis, Produkte kommen heraus */
  function st(e, x, y, o, d) { e.style.transitionDelay = (d || 0) + 's'; e.style.transform = 'translate(' + x + 'px,' + y + 'px)'; e.style.opacity = o; }
  function card(svg, y0, y1, title, ins, outs, note) {
    var bgc = (svg.querySelector('rect') || { getAttribute: function () { return '#fff'; } }).getAttribute('fill') || '#fff';
    var g = mk('g', { class: 'sa-card' }, svg), cy = (y0 + y1) / 2 + 4, sp = 34, I = [], O = [], CI = [], CO2 = [], KL = [], nt;
    if (svg._wide) mk('rect', { x: -3000, y: -3000, width: 6400, height: 7000, fill: bgc }, g);
    mk('rect', { x: -20, y: 40, width: 400, height: 3000, fill: bgc }, g); /* nichts von der Animation scheint durch */
    mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18, class: 'sa-cbg' }, g);
    g.bgc = bgc;
    var ttl = tx(g, 180, y0 + 30, T(title), 'sa-ct');
    var lines = mk('g', {}, g), chips = mk('g', {}, g);
    function col(list, x, isIn) {
      var t0 = cy - (list.length - 1) * sp / 2;
      KL.push(tx(chips, isIn ? 78 : 282, t0 - 26, T(isIn ? 'rein (Edukte)' : 'raus (Produkte)'), 'ov3k'));
      list.forEach(function (m, i) {
        var y = t0 + i * sp, o = mk('g', {}, chips), a = mk('g', { class: 'sa-ba' }, o), ch = chip(a, T(m[0]), m[1], m[2]), d;
        /* Kapseln zur Mitte hin bündig: alle Linien gleich lang und ohne Kreuzungen */
        x = isIn ? 126 - ch.w / 2 : 234 + ch.w / 2; o.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
        /* S-Kurve mit Kontrollpunkten in der Mitte: kreuzt sich nicht, egal wie breit die Kapsel ist */
        var sx = isIn ? x + ch.w / 2 + 3 : 204, ex = isIn ? 156 : x - ch.w / 2 - 3, sy = isIn ? y : cy, ey = isIn ? cy : y, mx = (sx + ex) / 2;
        d = 'M' + sx + ' ' + sy + ' C' + mx + ' ' + sy + ' ' + mx + ' ' + ey + ' ' + ex + ' ' + ey;
        (isIn ? CI : CO2).push(mk('path', { d: d, class: 'ov3cn' + (isIn ? '' : ' o') }, lines));
        (isIn ? I : O).push({ a: a, dx: isIn ? -26 : 180 - x, dy: isIn ? 0 : cy - y, x: x, y: y });
      });
    }
    col(ins, 80, true); col(outs, 280, false);
    var cg = mk('g', { transform: 'translate(180 ' + cy + ')' }, lines), ca = mk('g', { class: 'sa-ba' }, cg);
    mk('circle', { r: 22, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 2.4 }, ca);
    mk('path', { d: 'M-9 0h16m-6 -6 6 6 -6 6', fill: 'none', stroke: '#0F6E64', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ca);
    if (note) nt = tx(g, 180, y1 - 18, T(note), 'ov3o sa-cn');
    g.set = function (on, ph) {
      var a1 = on && ph >= 1, a2 = on && ph >= 2;
      g.classList.toggle('on', a1);
      I.forEach(function (o, k) { st(o.a, a1 ? 0 : o.dx, a1 ? 0 : o.dy, a1 ? 1 : 0, a1 ? 0.25 + k * 0.12 : 0); });
      CI.forEach(function (c) { c.style.transitionDelay = a1 ? '0.7s' : '0s'; c.style.opacity = a1 ? 1 : 0; });
      ca.style.transitionDelay = a1 ? '0.8s' : '0s'; ca.style.opacity = a1 ? 1 : 0; ca.style.transform = 'scale(' + (a1 ? 1 : 0.4) + ')';
      O.forEach(function (o, k) { st(o.a, a2 ? 0 : o.dx, a2 ? 0 : o.dy, a2 ? 1 : 0, a2 ? 0.2 + k * 0.12 : 0); });
      CO2.forEach(function (c) { c.style.transitionDelay = a2 ? '0.1s' : '0s'; c.style.opacity = a2 ? 1 : 0; });
      if (nt) { nt.style.transitionDelay = a2 ? '0.9s' : '0s'; nt.style.opacity = a2 ? 1 : 0; }
    };
    g.set(false, 0);
    g.outs = O; g.y0 = y0; g.y1 = y1;
    /* Übergang: alles außer dem Hintergrund ausblenden (die Produkte übernimmt eine Kopie darüber) */
    g.dim = function () { g.style.transition = 'opacity .3s 1.2s'; g.style.opacity = 0; };
    g.undim = function () { ttl.style.opacity = 1; g.style.transition = ''; g.style.opacity = ''; KL.forEach(function (e) { e.style.opacity = 1; }); };
    return g;
  }
  PA._card = card;
  function tally(svg, y, items) {
    var n = items.length, gap = 360 / n;
    return items.map(function (it, i) {
      var g = mk('g', { class: 'sa-tl', transform: 'translate(' + (gap / 2 + i * gap) + ' ' + y + ')' }, svg), s = MS[it[1]];
      mk('rect', { x: -(gap / 2 - 5), y: -13, width: gap - 10, height: 26, rx: 13, fill: s[0], stroke: s[1], 'stroke-width': 1.6 }, g);
      var t = tx(g, 0, 4.5, '', 'ov3c'); t.setAttribute('fill', s[2]);
      return function (v) { t.textContent = T(it[0]) + ' ' + v; g.classList.toggle('z', v === 0 || v === '0' || /^0\//.test(String(v))); };
    });
  }

  /* ---------- gemeinsamer Ablauf ---------- */
  function engine(box, cfg) {
    var bd = cfg.dur;
    cfg.dur = function (i) {
      var v = box._vo && box._vo.on() ? box._vo.d[i + 1] : 0, d = bd(i);
      if (!v) return d;
      var t2 = typeof cfg.t2 === 'function' ? cfg.t2(i) : cfg.t2 || 1500;
      return cfg.voDur ? cfg.voDur(i, v * 1000) : Math.max(t2 + 500, v * 1000 + 500);
    };
    var n = cfg.steps.length, cur = 0, play = true, timers = [], t0 = 0, frozen = 0;
    function mark(i) { return cfg.marks && cfg.marks[i] != null ? cfg.marks[i] : i === n - 1 ? '✓' : i + 1; }
    box.innerHTML = '<div class="pa sa">' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="pa-svg" viewBox="0 0 360 ' + (typeof cfg.H === 'function' ? cfg.H(false) : cfg.H) + '" xmlns="' + NS + '" role="img" aria-label="' + T(cfg.label) + '"></svg></div>' +
      (cfg.leg ? '<p class="sa-leg">' + cfg.leg() + '</p>' : '') +
      '<div class="pa-steps sm" id="pa-steps" role="group">' + cfg.steps.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[0]) + '">' + mark(i) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="‹">‹</button><button type="button" class="tbtn pa-play" id="pa-play">' + T('Pause') + '</button><button type="button" class="tbtn" id="pa-next" aria-label="›">›</button></div></div>';
    var svg = box.querySelector('#pa-svg'), $ = function (id) { return box.querySelector('#' + id); };
    cfg.build(svg, false);
    function later(ms, fn) { timers.push(setTimeout(function () { if (box.isConnected) fn(); }, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function show(i, fin, off) {
      off = off || 0; clear(); cur = i; t0 = performance.now() + off; frozen = 0;
      $('pa-n').textContent = mark(i); $('pa-t').textContent = T(cfg.steps[i][0]); $('pa-d').innerHTML = T(cfg.steps[i][1]);
      [].forEach.call(box.querySelectorAll('#pa-steps [data-s]'), function (b, k) { b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      svg.classList.add('nt'); cfg.apply(i, 0); void svg.getBoundingClientRect(); svg.classList.remove('nt');
      if (fin) { cfg.apply(i, 1); cfg.apply(i, 2); return; }
      later(off + 450, function () { cfg.apply(i, 1); });
      later(off + (typeof cfg.t2 === 'function' ? cfg.t2(i) : cfg.t2 || 1500), function () { cfg.apply(i, 2); });
      if (play && i < n - 1) later(off + cfg.dur(i), function () { show(i + 1); });
      if (box._vo) { if (play && !fin) box._vo.play(i + 1, off); else box._vo.stop(); }
    }
    function setPlay(p) { if (!p && play) frozen = Math.min(performance.now() - t0, cfg.dur(cur)); play = p; $('pa-play').textContent = p ? T('Pause') : T('Weiter'); if (p) show(cur >= n - 1 && frozen >= cfg.dur(cur) - 50 ? 0 : cur); else { clear(); if (box._vo) box._vo.stop(); cfg.apply(cur, 1); cfg.apply(cur, 2); } }
    /* Zeitleiste (anim_ui): Gesamtdauer, Position und Springen in Sekunden */
    function D(i) { return cfg.dur(i) / 1000; }
    function st(i) { var s = 0, k; for (k = 0; k < i; k++) s += D(k); return s; }
    /* nach der Zoom-Einleitung: Schritt 1 erst in Ruhe zeigen, dann starten */
    box._startDelayed = function (ms) { play = true; $('pa-play').textContent = T('Pause'); show(0, false, ms); };
    box._tl = {
      total: function () { return st(n); },
      pos: function () { return st(cur) + Math.max(0, Math.min(D(cur), (play ? performance.now() - t0 : frozen) / 1000)); },
      ch: function () { var a = [], k; for (k = 1; k < n; k++) a.push(st(k)); return a; },
      seek: function (sec, force) { var i = 0; while (i < n - 1 && sec >= st(i + 1)) i++; if (i !== cur || force) show(i, !play); }
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!play);
      else if (b.id === 'pa-next') show(Math.min(n - 1, cur + 1));
      else if (b.id === 'pa-prev') show(Math.max(0, cur - 1));
      else if (b.hasAttribute('data-s')) show(+b.getAttribute('data-s'));
    });
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) play = false;
    show(0, !play);
    if (typeof cfg.H === 'function') box._onFull = function (full) {
      clear(); while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.setAttribute('viewBox', '0 0 ' + (cfg.W ? cfg.W(full) : 360) + ' ' + cfg.H(full)); cfg.build(svg, full); show(cur, !play);
    };
  }

  /* ================= Glykolyse ================= */
  var GROW = [['Glucose', 'glc', 6], ['G6P', 'mid', 6], ['F6P', 'mid', 6], ['FBP', 'mid', 6], ['2 × GAP', 'mid', 3], ['2 × 1,3-BPG', 'mid', 3], ['2 × 3-PG', 'mid', 3], ['2 × 2-PG', 'mid', 3], ['2 × PEP', 'mid', 3], ['2 × Pyruvat', 'pyr', 3]];
  var GFULL = [[_('Glucose', 'Glucose'), 'C₆'], [_('Glucose-6-phosphat', 'Glucose 6-phosphate'), 'C₆'], [_('Fructose-6-phosphat', 'Fructose 6-phosphate'), 'C₆'],
    [_('Fructose-1,6-bisphosphat', 'Fructose 1,6-bisphosphate'), 'C₆'], [_('Glycerinaldehyd-3-phosphat', 'Glyceraldehyde 3-phosphate'), '2 × C₃'],
    [_('1,3-Bisphosphoglycerat', '1,3-Bisphosphoglycerate'), '2 × C₃'], [_('3-Phosphoglycerat', '3-Phosphoglycerate'), '2 × C₃'], [_('2-Phosphoglycerat', '2-Phosphoglycerate'), '2 × C₃'],
    [_('Phosphoenolpyruvat', 'Phosphoenolpyruvate'), '2 × C₃'], [_('Pyruvat', 'Pyruvate'), '2 × C₃']];
  var GENZ = [_('Hexokinase', 'Hexokinase'), _('Phosphoglucose-Isomerase', 'Phosphoglucose isomerase'), _('Phosphofructokinase-1', 'Phosphofructokinase-1'), _('Aldolase + Triosephosphat-Isomerase', 'Aldolase + triose phosphate isomerase'),
    _('GAP-Dehydrogenase', 'GAP dehydrogenase'), _('Phosphoglycerat-Kinase', 'Phosphoglycerate kinase'), _('Phosphoglycerat-Mutase', 'Phosphoglycerate mutase'), _('Enolase', 'Enolase'), _('Pyruvatkinase', 'Pyruvate kinase')];
  var GCH = [[[['ATP', 'atp']], [['ADP', 'adp']]], [[], []], [[['ATP', 'atp']], [['ADP', 'adp']]], [[], []], [[['2 NAD⁺ + 2 Pᵢ', 'nad']], [['2 NADH', 'nadh']]],
    [[['2 ADP', 'adp']], [['2 ATP', 'atp']]], [[], []], [[], [['2 H₂O', 'h2o']]], [[['2 ADP', 'adp']], [['2 ATP', 'atp']]]];
  var GATP = [-1, -1, -2, -2, -2, 0, 0, 0, 2], GNADH = [0, 0, 0, 0, 2, 2, 2, 2, 2];
  var GST = [
    [_('Hexokinase: Glucose wird phosphoryliert', 'Hexokinase: glucose is phosphorylated'), _('Ein <b>ATP</b> wird investiert. Glucose-6-phosphat ist geladen und kann die Zelle nicht mehr verlassen.', 'One <b>ATP</b> is invested. Glucose 6-phosphate is charged and can no longer leave the cell.')],
    [_('Isomerase: Umbau zur Ketose', 'Isomerase: rearranged to a ketose'), _('Die <b>Phosphoglucose-Isomerase</b> macht aus der Aldose eine Ketose: Fructose-6-phosphat.', '<b>Phosphoglucose isomerase</b> turns the aldose into a ketose: fructose 6-phosphate.')],
    [_('PFK-1: zweite Phosphorylierung', 'PFK-1: second phosphorylation'), _('Das zweite <b>ATP</b> wird investiert. Die PFK-1 ist der wichtigste <b>Kontrollpunkt</b> und irreversibel.', 'The second <b>ATP</b> is invested. PFK-1 is the main <b>control point</b> and irreversible.')],
    [_('Aldolase: Spaltung in zwei C₃', 'Aldolase: split into two C₃'), _('FBP (C₆) zerfällt in <b>DHAP</b> und <b>GAP</b>. Die Triosephosphat-Isomerase wandelt DHAP in GAP um: <b>2 GAP</b>.', 'FBP (C₆) splits into <b>DHAP</b> and <b>GAP</b>. Triose phosphate isomerase converts DHAP into GAP: <b>2 GAP</b>.')],
    [_('GAP-Dehydrogenase: NADH entsteht', 'GAP dehydrogenase: NADH is formed'), _('GAP wird oxidiert, die Elektronen gehen auf NAD⁺: <b>2 NADH</b>. Pᵢ wird an das GAP gebunden: 2 × 1,3-Bisphosphoglycerat.', 'GAP is oxidised and its electrons go to NAD⁺: <b>2 NADH</b>. Pᵢ is attached to GAP: 2 × 1,3-bisphosphoglycerate.')],
    [_('Phosphoglycerat-Kinase: erstes ATP', 'Phosphoglycerate kinase: first ATP'), _('Substratkettenphosphorylierung: <b>2 ATP</b> entstehen. Die Investition ist ausgeglichen.', 'Substrate-level phosphorylation: <b>2 ATP</b> are formed. The investment is paid back.')],
    [_('Mutase: Phosphat wandert', 'Mutase: phosphate moves'), _('Die <b>Phosphoglycerat-Mutase</b> verschiebt die Phosphatgruppe von C3 nach C2.', '<b>Phosphoglycerate mutase</b> moves the phosphate group from C3 to C2.')],
    [_('Enolase: Wasser wird abgespalten', 'Enolase: water is removed'), _('Es entsteht <b>Phosphoenolpyruvat</b> mit einer sehr energiereichen Phosphatbindung.', '<b>Phosphoenolpyruvate</b> is formed, with a very high-energy phosphate bond.')],
    [_('Pyruvatkinase: zweites ATP', 'Pyruvate kinase: second ATP'), _('Wieder <b>2 ATP</b> durch Substratkettenphosphorylierung. Es entsteht <b>Pyruvat</b>.', 'Again <b>2 ATP</b> by substrate-level phosphorylation. <b>Pyruvate</b> is formed.')],
    [_('Bilanz der Glykolyse', 'Balance of glycolysis'), _('2 ATP investiert, 4 ATP gewonnen: netto <b>2 ATP</b>, dazu <b>2 NADH</b> und <b>2 Pyruvat</b>.', '2 ATP invested, 4 ATP gained: net <b>2 ATP</b>, plus <b>2 NADH</b> and <b>2 pyruvate</b>.')],
    [_('Wie geht es weiter?', 'What happens next?'), _('<b>Pyruvat</b> wandert in die Matrix: Bei der oxidativen Decarboxylierung (Pyruvat-Dehydrogenase) wird es zu Acetyl-CoA. <b>NADH</b> liefert seine Elektronen an die Atmungskette in der inneren Membran (aus dem Cytosol über Shuttle-Systeme). ATP und H₂O bleiben im Cytosol.', '<b>Pyruvate</b> moves into the matrix: oxidative decarboxylation (pyruvate dehydrogenase) turns it into acetyl-CoA. <b>NADH</b> delivers its electrons to the respiratory chain in the inner membrane (from the cytosol via shuttle systems). ATP and H₂O stay in the cytosol.')]
  ];

  /* Zeilen-Diagramm (Glykolyse, PDH): Zeilen = Zwischenprodukte, Pfeile mit Enzym, Chips links/rechts */
  function ladder(svg, rows, ys, enz, chs, xIn, xOut) {
    var R = { rows: [], tags: [], ch: [] }, i;
    for (i = 0; i < rows.length - 1; i++) {
      mk('path', { d: 'M180 ' + (ys[i] + 14) + 'V' + (ys[i + 1] - 15) + 'm-5 -7 5 7 5 -7', fill: 'none', class: 'sa-ar' }, svg);
    }
    rows.forEach(function (r, k) { var o = mk('g', { transform: 'translate(180 ' + ys[k] + ')' }, svg), a = mk('g', { class: 'sa-n' }, o); chip(a, T(r[0]), r[1], r[2]); R.rows.push(a); });
    enz.forEach(function (e, k) { R.tags.push(tag(svg, 180, (ys[k] + ys[k + 1]) / 2, e)); });
    chs.forEach(function (c, k) {
      var my = (ys[k] + ys[k + 1]) / 2, o = { i: [], o: [] };
      c[0].forEach(function (m, j) { var a = slot(svg, xIn, my + (j - (c[0].length - 1) / 2) * 26); chip(a, T(m[0]), m[1], m[2]); o.i.push(a); });
      c[1].forEach(function (m, j) { var a = slot(svg, xOut, my + (j - (c[1].length - 1) / 2) * 26); chip(a, T(m[0]), m[1], m[2]); o.o.push(a); });
      R.ch.push(o);
    });
    R.apply = function (i, ph, last) {
      var bil = i >= last;
      R.rows.forEach(function (a, r) {
        var st = bil || r < i ? 'p' : r === i ? (ph < 2 ? 'h' : 'p') : r === i + 1 ? (ph < 2 ? 'f' : 'h') : 'f';
        a.setAttribute('class', 'sa-n ' + st);
      });
      R.tags.forEach(function (g, k) { g.setAttribute('class', 'sa-e ' + (bil || k < i ? 'off' : k === i ? (ph >= 1 ? 'on' : 'off') : 'hid')); });
      R.ch.forEach(function (o, k) {
        var act = !bil && k === i;
        o.i.forEach(function (a) { if (!act) sl(a, 0, 0, 0); else if (ph === 0) sl(a, -22, 0, 0); else sl(a, 0, 0, 1); });
        o.o.forEach(function (a) { if (!act) sl(a, 0, 0, 0); else if (ph < 2) sl(a, -30, 0, 0); else sl(a, 0, 0, 1); });
      });
    };
    return R;
  }

  /* Kleine Kapsel für Cofaktoren (ATP, ADP, NAD⁺ …) */
  function mini(p, label, k) {
    var g = mk('g', {}, p), s = MS[k], w = Math.round(label.length * 6 + 14);
    mk('rect', { x: -w / 2, y: -8.5, width: w, height: 17, rx: 8.5, fill: s[0], stroke: s[1], 'stroke-width': 1.4 }, g);
    tx(g, 0, 3.8, label, 'sa-mc').setAttribute('fill', s[2]);
    g.w = w; return g;
  }
  /* Cofaktor-Bogen wie im Lehrbuch: Edukt → gebogener Pfeil, der den Reaktionspfeil berührt → Produkt.
     side 'L': links vom Pfeil, Fluss abwärts; 'R': rechts, Fluss aufwärts; 'B': unter einem waagerechten Pfeil, Fluss nach rechts */
  function cof(p, side, ax, my, inp, out, dy) {
    dy = dy || 13;
    var g = mk('g', { class: 'sa-cf f' }, p), o = { g: g, i: null, o: null }, d, pi, po, tip;
    var wi = inp ? Math.round(T(inp[0]).length * 6 + 14) : 0, wo = out ? Math.round(T(out[0]).length * 6 + 14) : 0, MG = 16;
    /* Kapseln bündig am Rand ausrichten (links und rechts gleicher Abstand) */
    if (side === 'L') { pi = [MG + wi / 2, my - dy]; po = [MG + wo / 2, my + dy]; }
    else if (side === 'R') { pi = [360 - MG - wi / 2, my + dy]; po = [360 - MG - wo / 2, my - dy]; }
    else if (side === 'T') { pi = [ax + 40, my - 30]; po = pi; }
    else { pi = [ax - 72, my + 30]; po = [ax + 72, my + 30]; }
    if (side === 'T') { d = 'M' + (pi[0] - wi / 2 - 2) + ' ' + pi[1] + ' Q' + ax + ' ' + pi[1] + ' ' + ax + ' ' + (my - 5); tip = [ax, my - 5, 0]; }
    else if (side === 'L') { var x0 = inp ? pi[0] + wi / 2 + 2 : ax - 4, y0 = inp ? pi[1] : my, x1 = po[0] + wo / 2 + 4, y1 = po[1]; d = 'M' + x0 + ' ' + y0 + ' Q' + (ax - 2) + ' ' + my + ' ' + x1 + ' ' + y1; if (!inp) d = 'M' + (ax - 4) + ' ' + my + ' Q' + (ax - 14) + ' ' + (my + 12) + ' ' + x1 + ' ' + y1; tip = [x1, y1, -1]; }
    else if (side === 'R') { var a0 = inp ? pi[0] - wi / 2 - 2 : ax + 4, b0 = inp ? pi[1] : my, a1 = po[0] - wo / 2 - 4, b1 = po[1]; d = 'M' + a0 + ' ' + b0 + ' Q' + (ax + 2) + ' ' + my + ' ' + a1 + ' ' + b1; if (!inp) d = 'M' + (ax + 4) + ' ' + my + ' Q' + (ax + 14) + ' ' + (my - 12) + ' ' + a1 + ' ' + b1; tip = [a1, b1, 1]; }
    else { var c0 = pi[0] + wi / 2 + 3, c1 = po[0] - wo / 2 - 4; d = 'M' + c0 + ' ' + pi[1] + ' Q' + ax + ' ' + (my + 2) + ' ' + c1 + ' ' + po[1]; tip = [c1, po[1], 0]; }
    o.pi = pi; o.po = po;
    o.path = mk('path', { d: d, class: 'sa-cfp', pathLength: 1 }, g);
    /* einseitige Pfeilspitze (ein Strich) entlang der Tangente am Kurvenende, nach außen gerichtet */
    var m = /Q([\d.\-]+) ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)$/.exec(d), cxq = +m[1], cyq = +m[2], ex = +m[3], ey = +m[4];
    var vx = ex - cxq, vy = ey - cyq, vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
    function barb(sg) { var an = sg * 2.62, c = Math.cos(an), sn = Math.sin(an); return [ex + 8 * (vx * c - vy * sn), ey + 8 * (vx * sn + vy * c)]; }
    var b1 = barb(1), b2 = barb(-1), bb = side === 'L' ? (b1[0] < b2[0] ? b1 : b2) : side === 'R' ? (b1[0] > b2[0] ? b1 : b2) : side === 'T' ? (b1[0] < b2[0] ? b1 : b2) : (b1[1] > b2[1] ? b1 : b2);
    var hd = 'M' + bb[0].toFixed(1) + ' ' + bb[1].toFixed(1) + ' L' + ex + ' ' + ey;
    o.head = mk('path', { d: hd, class: 'sa-cfh' }, g);
    if (inp) { var gi = mk('g', { transform: 'translate(' + pi[0] + ' ' + pi[1] + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
    if (out) { var go = mk('g', { transform: 'translate(' + po[0] + ' ' + po[1] + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
    o.set = function (st, ph) {
      g.setAttribute('class', 'sa-cf ' + st);
      var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
      if (o.i) o.i.style.opacity = showI ? 1 : 0;
      if (o.o) o.o.style.opacity = showO ? 1 : 0;
      var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
    };
    return o;
  }

  /* Übergang nach der Glykolyse-Bilanz: die Bilanzkarte löst sich auf, dahinter liegt die Zelle
     (Kamera fährt aus dem Cytosol heraus), dann wandern die Produkte nacheinander zu ihrem Prozess */
  var HOID = 0;
  function handoff(svg, cd, full, kind, ht) {
    var tca = kind === 'tca', pdh = kind === 'pdh';
    var g = mk('g', { class: 'sa-ho' }, svg), y0 = cd.y0, y1 = cd.y1, O = cd.outs, id = 'saho' + (++HOID), anims = [], run = false;
    var cov = mk('rect', svg._wide ? { x: -3000, y: -3000, width: 6400, height: 7000, fill: cd.bgc } : { x: -20, y: 40, width: 400, height: 3000, fill: cd.bgc }, g); cov.style.opacity = 0; /* übernimmt erst, wenn die Szene die Karte verdeckt */
    var defs = mk('defs', {}, g), cp = mk('clipPath', { id: id }, defs);
    mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18 }, cp);
    var sc = 340 / 360, ox = 10, oy = (y0 + 44 + y1) / 2 - 245 * sc;
    var scene = mk('g', { 'clip-path': 'url(#' + id + ')' }, g); scene.style.opacity = 0;
    var W = mk('g', { class: 'sa-how' }, scene);
    W.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')';
    if (PA.ovWorld) { var wd = PA.ovWorld(W); wd.lab.style.display = 'none'; wd.pl.style.display = 'none'; }
    mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18, fill: 'none', class: 'sa-hof' }, g);
    var ttl = tx(g, 180, y0 + 30, T('Wie geht es weiter?'), 'sa-ct'); ttl.style.opacity = 0;
    function S(p) { return [ox + p[0] * sc, oy + p[1] * sc]; } /* Welt → Bühne */
    var top = mk('g', {}, g); /* Schilder und Kapseln in Bühnenkoordinaten, gleich groß wie in der Bilanz */
    function lbl(t, p, a) { var c = S(p), e = tx(top, c[0], c[1], T(t), 'sa-hl3'); e.style.textAnchor = a || 'middle'; e.style.opacity = 0; return e; }
    var lC = lbl('Cytosol', [36, 64], 'start'), /* überall an derselben Stelle */ lM = lbl('Mitochondrium', [180, 396]);
    function tag(t, p) {
      var q = mk('g', { class: 'sa-hot' }, top), s2 = T(t), w = s2.length * 5.9 + 14, c = S(p);
      mk('rect', { x: c[0] - w / 2, y: c[1] - 10, width: w, height: 20, rx: 10, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 1.4 }, q); tx(q, c[0], c[1] + 3.5, s2, 'ov3t');
      q.style.opacity = 0; return q;
    }
    /* Ziele in Weltkoordinaten: Pyruvat in die Matrix, NADH an die Membran, ATP und H₂O bleiben im Cytosol */
    var CL = pdh ? [[118, 300], [190, 300], [262, 300]] : tca ? [[120, 292], [190, 292], [262, 292], [236, 332], [150, 332]]   /* Citratzyklus: Sammelpunkte in der Matrix (CO₂, NADH, FADH₂, GTP, CoA-SH) */
      : [[92, 156], [226, 156], [110, 94], [300, 158]];         /* Glykolyse: Sammelpunkte im Cytosol: Pyruvat, NADH, ATP, H₂O */
    var PYR = tca ? [92, 296] : [92, 280], NAD = [232, 246], EL = [232, 246];
    var tOx = pdh ? tag('Citratzyklus', [118, 356]) : tag('Oxidative Decarboxylierung', [PYR[0] + 12, PYR[1] + 28]), tEtc = tag('Atmungskette', tca ? [234, 276] : [EL[0], EL[1] + 30]);
    var C = O.map(function (o) {
      var w = mk('g', {}, top); w.appendChild(o.a.querySelector('g').cloneNode(true)); w.style.opacity = 0;
      return { el: w, from: [o.x, o.y] };
    });
    var a0 = S(CL[2]), nA = tx(top, a0[0] + 60, a0[1] + 4, T('→ Energie für die Zelle'), 'sa-hl2'); nA.style.textAnchor = 'start'; nA.style.opacity = 0;
    if (pdh) { nA.style.display = 'none'; var cq2 = S([150, 124]); var nC2 = tx(top, cq2[0] + 36, cq2[1] + 4.5, T('→ wird ausgeatmet'), 'sa-hl2'); nC2.style.textAnchor = 'start'; nC2.style.fontSize = '13px'; nC2.style.opacity = 0; }
    if (tca) { nA.style.display = 'none';
      var gq = S(CL[3]); var nG = tx(top, gq[0] + 22, gq[1] + 4, T('→ wird zu ATP'), 'sa-hl2'); nG.style.textAnchor = 'start'; nG.style.opacity = 0;
      var cq = S([150, 124]); var nC = tx(top, cq[0] + 46, cq[1] + 4.5, T('→ wird ausgeatmet'), 'sa-hl2'); nC.style.textAnchor = 'start'; nC.style.fontSize = '13px'; nC.style.opacity = 0; }
    var E = [0, 1].map(function () { var b = mk('g', {}, top); mk('circle', { r: 7, fill: '#2563EB', stroke: '#1E40AF', 'stroke-width': 1.2 }, b); tx(b, 0, 3, 'e⁻', 'sa-flt').setAttribute('fill', '#fff'); b.style.opacity = 0; return b; });
    function P(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function A(el, kf, delay, dur, o) { if (!el.animate) return; o = o || {}; anims.push(el.animate(kf, { delay: delay, duration: dur, fill: o.fw ? 'forwards' : 'both', easing: o.e || 'ease-in-out', iterations: o.it || 1 })); }
    function fade(el, delay, dur) { if (!el || g._pre && (el === lC || el === lM)) return; A(el, [{ opacity: 0 }, { opacity: 1 }], delay, dur || 700); }
    function Ap(el, kf, d, t, o) { if (!g._pre) A(el, kf, d, t, o); } /* steht in der Vorschau schon */
    function startTca() {
      run = true;
      var H = ht || [3600, 5600, 8000, 9900];
      var z = 2.0, f = [190, 300], m = [180, (y0 + y1) / 2], ez = 'cubic-bezier(.45,0,.25,1)';
      Ap(scene, [{ opacity: 0 }, { opacity: 1 }], 0, 900, { e: 'ease' }); Ap(cov, [{ opacity: 0 }, { opacity: 1 }], 950, 150);
      Ap(W, [{ transform: 'translate(' + (m[0] - f[0] * z) + 'px,' + (m[1] - f[1] * z) + 'px) scale(' + z + ')' }, { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')' }], 700, 2400, { e: ez });
      Ap(ttl, [{ opacity: 0 }, { opacity: 1 }], 300, 700);
      fade(lC, 3000); fade(lM, 3000);
      /* Produkte gleiten von der Bilanz an ihre Plätze in der Matrix */
      C.forEach(function (c, k) { A(c.el, [{ transform: P(c.from), opacity: 1 }, { transform: P(S(CL[k])), opacity: 1 }], 900 + k * 80, 2200, { e: ez }); });
      /* 1) NADH und FADH₂ → Atmungskette in der inneren Membran */
      A(C[1].el, [{ transform: P(S(CL[1])) }, { transform: P(S([198, 246])) }], H[0], 1700, { fw: 1 });
      A(C[2].el, [{ transform: P(S(CL[2])) }, { transform: P(S([272, 246])) }], H[0] + 150, 1700, { fw: 1 });
      A(C[1].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(31,157,85,.85))' }], H[0] + 1700, 600, { fw: 1 });
      A(C[2].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(124,77,255,.85))' }], H[0] + 1700, 600, { fw: 1 });
      fade(tEtc, H[0] + 1700);
      /* 2) CO₂ verlässt Mitochondrium und Zelle */
      A(C[0].el, [{ transform: P(S(CL[0])) }, { transform: P(S([170, 214])), offset: 0.5 }, { transform: P(S([150, 124])) }], H[1], 2200, { fw: 1 });
      fade(nC, H[1] + 2000);
      /* 3) CoA-SH wird wieder bei der oxidativen Decarboxylierung gebraucht */
      A(C[4].el, [{ transform: P(S(CL[4])) }, { transform: P(S(PYR)) }], H[2], 1400, { fw: 1 });
      fade(tOx, H[2] + 1300);
      /* 4) GTP liefert Energie (wird zu ATP) */
      fade(nG, H[3]);
    }
    function startPdh() {
      run = true;
      var z = 2.0, f = [150, 300], m = [180, (y0 + y1) / 2], ez = 'cubic-bezier(.45,0,.25,1)';
      Ap(scene, [{ opacity: 0 }, { opacity: 1 }], 0, 900, { e: 'ease' }); Ap(cov, [{ opacity: 0 }, { opacity: 1 }], 950, 150);
      Ap(W, [{ transform: 'translate(' + (m[0] - f[0] * z) + 'px,' + (m[1] - f[1] * z) + 'px) scale(' + z + ')' }, { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')' }], 700, 2400, { e: ez });
      Ap(ttl, [{ opacity: 0 }, { opacity: 1 }], 300, 700);
      fade(lC, 3000); fade(lM, 3000);
      C.forEach(function (c, k) { A(c.el, [{ transform: P(c.from), opacity: 1 }, { transform: P(S(CL[k])), opacity: 1 }], 900 + k * 80, 2200, { e: ez }); });
      /* 1) Acetyl-CoA → Citratzyklus in der Matrix */
      var H = ht || [3600, 6000, 8600];
      A(C[0].el, [{ transform: P(S(CL[0])) }, { transform: P(S([118, 330])) }], H[0], 1500, { fw: 1 });
      A(C[0].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(107,70,193,.85))' }], H[0] + 1500, 600, { fw: 1 });
      fade(tOx, H[0] + 1400);
      /* 2) NADH → Atmungskette in der inneren Membran */
      A(C[2].el, [{ transform: P(S(CL[2])) }, { transform: P(S([232, 246])) }], H[1], 1700, { fw: 1 });
      A(C[2].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(31,157,85,.85))' }], H[1] + 1700, 600, { fw: 1 });
      fade(tEtc, H[1] + 1600);
      /* 3) CO₂ verlässt Mitochondrium und Zelle */
      A(C[1].el, [{ transform: P(S(CL[1])) }, { transform: P(S([170, 214])), offset: 0.5 }, { transform: P(S([150, 124])) }], H[2], 2400, { fw: 1 });
      fade(nC2, H[2] + 2300);
    }
    /* Langvideo (Querformat): Reihenfolge wie im Sprechtext, das Produkt für den nächsten Schritt zuletzt; Zeiten aus window.__HT */
    function startLS(H) {
      run = true;
      var ez = 'cubic-bezier(.45,0,.25,1)';
      C.forEach(function (c, k) { A(c.el, [{ transform: P(c.from), opacity: 1 }, { transform: P(S(CL[k])), opacity: 1 }], 150 + k * 60, 1300, { e: ez }); });
      function glow(el, col, d) { A(el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px ' + col + ')' }], d, 600, { fw: 1 }); }
      function pulse(el, p, d) { var c = S(p); A(el, [{ transform: P(c) + ' scale(1)' }, { transform: P(c) + ' scale(1.18)', offset: 0.4 }, { transform: P(c) + ' scale(1)' }], d, 900, { fw: 1 }); }
      function out(el, p, d, lab) { A(el, [{ transform: P(S(p)) }, { transform: P(S([170, 214])), offset: 0.5 }, { transform: P(S([150, 124])) }], d, 2000, { fw: 1 }); fade(lab, d + 1800, 500); }
      if (pdh) {
        out(C[1].el, CL[1], H[0] + 200, nC2);
        A(C[2].el, [{ transform: P(S(CL[2])) }, { transform: P(S([232, 246])) }], H[1] + 200, 1500, { fw: 1 }); glow(C[2].el, 'rgba(31,157,85,.85)', H[1] + 1700); fade(tEtc, H[1] + 1500, 500);
        A(C[0].el, [{ transform: P(S(CL[0])) }, { transform: P(S([118, 330])) }], H[2] + 300, 1500, { fw: 1 }); glow(C[0].el, 'rgba(107,70,193,.85)', H[2] + 1800); fade(tOx, H[2] + 1700, 500);
      } else if (tca) {
        out(C[0].el, CL[0], H[0] + 200, nC);
        A(C[4].el, [{ transform: P(S(CL[4])) }, { transform: P(S(PYR)) }], H[1] + 300, 1400, { fw: 1 }); fade(tOx, H[1] + 1500, 500);
        pulse(C[3].el, CL[3], H[2] + 200); fade(nG, H[2] + 600, 500);
        A(C[1].el, [{ transform: P(S(CL[1])) }, { transform: P(S([198, 246])) }], H[3] + 200, 1500, { fw: 1 });
        A(C[2].el, [{ transform: P(S(CL[2])) }, { transform: P(S([272, 246])) }], H[3] + 350, 1500, { fw: 1 });
        glow(C[1].el, 'rgba(31,157,85,.85)', H[3] + 1700); glow(C[2].el, 'rgba(124,77,255,.85)', H[3] + 1850); fade(tEtc, H[3] + 1700, 500);
      } else {
        pulse(C[2].el, CL[2], H[0] + 200); fade(nA, H[0] + 500, 500);
        var h = CL[3], dr = [[h[0], h[1]], [h[0] + 8, h[1] - 6], [h[0] + 2, h[1] - 14], [h[0] - 9, h[1] - 8], [h[0], h[1]]];
        A(C[3].el, dr.map(function (p) { return { transform: P(S(p)) }; }), 1500, 14000, { it: Infinity, fw: 1, e: 'linear' });
        A(C[1].el, [{ transform: P(S(CL[1])) }, { transform: P(S([230, 205])), offset: 0.45 }, { transform: P(S(NAD)) }], H[1] + 200, 2000, { fw: 1 }); glow(C[1].el, 'rgba(31,157,85,.85)', H[1] + 2200); fade(tEtc, H[1] + 2000, 500);
        A(C[0].el, [{ transform: P(S(CL[0])) }, { transform: P(S([96, 214])), offset: 0.5 }, { transform: P(S(PYR)) }], H[2] + 300, 2000, { fw: 1 }); glow(C[0].el, 'rgba(183,121,31,.85)', H[2] + 2300); fade(tOx, H[2] + 2200, 500);
      }
    }
    function start() {
      var HL = window.__LS && window.__HT && window.__HT[pdh ? 'pdh' : tca ? 'tca' : 'gly'];
      if (HL) return startLS(HL);
      if (pdh) return startPdh();
      if (tca) return startTca();
      run = true;
      /* 1) Bilanzkarte blendet aus, die Zelle (stark vergrößert im Cytosol) blendet ein, die Kamera fährt heraus */
      var z = 2.0, f = [190, 118], m = [180, (y0 + y1) / 2], ez = 'cubic-bezier(.45,0,.25,1)';
      Ap(scene, [{ opacity: 0 }, { opacity: 1 }], 0, 900, { e: 'ease' }); Ap(cov, [{ opacity: 0 }, { opacity: 1 }], 950, 150);
      Ap(W, [{ transform: 'translate(' + (m[0] - f[0] * z) + 'px,' + (m[1] - f[1] * z) + 'px) scale(' + z + ')' }, { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(' + sc + ')' }], 700, 2400, { e: ez });
      Ap(ttl, [{ opacity: 0 }, { opacity: 1 }], 300, 700);
      /* Produkte gleiten von der Bilanz an ihre Plätze im Cytosol */
      C.forEach(function (c, k) { A(c.el, [{ transform: P(c.from), opacity: 1 }, { transform: P(S(CL[k])), opacity: 1 }], 900 + k * 80, 2200, { e: ez }); });
      /* 2) Pyruvat → Matrix: oxidative Decarboxylierung */
      A(C[0].el, [{ transform: P(S(CL[0])) }, { transform: P(S([96, 214])), offset: 0.5 }, { transform: P(S(PYR)) }], 3600, 2600, { fw: 1 });
      A(C[0].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(183,121,31,.85))' }], 6100, 600, { fw: 1 });
      fade(tOx, 6000);
      /* 3) NADH an die Außenmembran, Elektronen zur Atmungskette in der Innenmembran */
      A(C[1].el, [{ transform: P(S(CL[1])) }, { transform: P(S([230, 205])), offset: 0.45 }, { transform: P(S(NAD)) }], 7000, 2400, { fw: 1 });
      A(C[1].el, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px rgba(31,157,85,.85))' }], 9400, 600, { fw: 1 });
      if (0) E.forEach(function (b, k) { A(b, [{ transform: P(S([NAD[0] - 6 + k * 12, NAD[1] + 8])), opacity: 0 }, { transform: P(S([NAD[0] - 6 + k * 12, NAD[1] + 14])), opacity: 1, offset: 0.2 }, { transform: P(S([EL[0] - 4 + k * 8, EL[1]])), opacity: 1 }], 8500 + k * 250, 1500); });
      fade(tEtc, 9300); fade(lC, 3000); fade(lM, 3000);
      /* 4) ATP: Energie für die Zelle; H₂O treibt frei im Cytosol */
      fade(nA, 10600);
      var h = CL[3], dr = [[h[0], h[1]], [h[0] + 8, h[1] - 6], [h[0] + 2, h[1] - 14], [h[0] - 9, h[1] - 8], [h[0], h[1]]];
      A(C[3].el, dr.map(function (p) { return { transform: P(S(p)) }; }), 3400, 14000, { it: Infinity, fw: 1, e: 'linear' });
    }
    function stop() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; run = false; }
    /* Vorschau (Querformat): Rahmen, Titel und leere Szene stehen schon, während links die Bilanz läuft */
    g.pre = function (on) {
      if (!on) { if (g._pre) { g._pre = false; g.style.display = 'none'; g.style.opacity = ''; } return; }
      if (g._pre || run) return;
      g._pre = true; g.style.display = ''; g.style.transition = 'none'; g.style.opacity = 0;
      scene.style.opacity = 1; ttl.style.opacity = 1; lC.style.opacity = 1; lM.style.opacity = 1;
      void g.getBoundingClientRect(); g.style.transition = 'opacity .7s ease'; g.style.opacity = 1;
    };
    g.set = function (on, ph, keep) {
      if (!on && g._pre) return;
      g.style.display = on ? '' : 'none';
      if (keep && run) return;
      if (!on || ph === 0) { stop(); if (!on) return; }
      if (ph >= 1 && !run) start();
    };
    g.set(false, 0);
    return g;
  }

  /* Merkspruch-Karte: jedes Wort mit hervorgehobenem Anfangsbuchstaben, daneben das Zwischenprodukt */
  function mnemo(svg, y0, y1, bgc, words, names) {
    var g = mk('g', { class: 'sa-mn' }, svg), n = words.length, sp = Math.min(54, (y1 - y0 - 100) / n), top = y0 + 50 + ((y1 - y0 - 70) - n * sp) / 2 + 14, rows = [];
    mk('rect', { x: -20, y: 40, width: 400, height: 3000, fill: bgc }, g);
    mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 2 }, g);
    tx(g, 180, y0 + 34, T('Merkspruch'), 'sa-ct');
    words.forEach(function (w, k) {
      var r = mk('g', { class: 'sa-mr' }, g), y = top + k * sp, t = mk('text', { x: 40, y: y + 6, class: 'sa-mw' }, r);
      var a = mk('tspan', { class: 'sa-mi' }, t); a.textContent = w.charAt(0); var b = mk('tspan', {}, t); b.textContent = w.slice(1);
      var nm = tx(r, 330, y + 5, names[k], 'sa-mt'); nm.style.textAnchor = 'end';
      var ln = mk('line', { x1: 40, x2: 330, y1: y + 18, y2: y + 18 }, r); ln.style.stroke = '#E2E8F0'; ln.style.strokeWidth = '1px';
      r.style.transitionDelay = (0.5 + k * 0.28) + 's'; rows.push(r);
    });
    g.set = function (on) { g.classList.toggle('on', on); };
    return g;
  }

  /* Querformat-Helfer (Langvideo) */
  function f1(q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
  function wdm(l) { return Math.round(T(l[0]).length * 6 + 14); }
  /* Kofaktor-Bogen im Querformat, gleiche Maße wie im Citratzyklus (Kapseln 34 über/unter dem Pfeil, Bogen 51 lang) */
  function hcof(p, side, ax, my, dir, inp, out) {
    var g = mk('g', { class: 'sa-cf f' }, p), o = { g: g, i: null, o: null }, wi = inp ? wdm(inp) : 0, wo = out ? wdm(out) : 0, pi, po, s0, s1, C, bb;
    if (side === 'R' || side === 'L') { /* senkrechter Pfeil, Fluss abwärts */
      var sg = side === 'R' ? 1 : -1;
      if (!out) { pi = [ax + sg * (48 + wi / 2), my]; s0 = [ax + sg * 45, my]; s1 = [ax + sg * 5, my]; C = s0; }
      else { pi = [ax + sg * (48 + wi / 2), my - 50]; po = [ax + sg * (48 + wo / 2), my + 50]; C = [ax + sg * 4, my]; s0 = [ax + sg * 45, my - 50]; s1 = [ax + sg * 44, my + 50]; }
    } else {
      var sv = side === 'T' ? -1 : 1, yy = my + sv * 34;
      if (!inp) { po = [ax, yy]; s0 = [ax, my + sv * 5]; s1 = [ax, yy - sv * 11]; C = s0; }
      else if (!out) { pi = [ax, yy]; s0 = [ax, yy - sv * 11]; s1 = [ax, my + sv * 5]; C = s0; }
      else { pi = [ax - dir * 50, yy]; s0 = [pi[0] + dir * (wi / 2 + 3), yy]; s1 = [s0[0] + dir * 51, yy]; po = [s1[0] + dir * (wo / 2 + 4), yy]; C = [(s0[0] + s1[0]) / 2, my + sv * 2]; }
    }
    o.pi = pi; o.po = po || pi;
    o.path = mk('path', { d: C === s0 ? 'M' + f1(s0) + ' L' + f1(s1) : 'M' + f1(s0) + ' Q' + f1(C) + ' ' + f1(s1), class: 'sa-cfp', pathLength: 1 }, g);
    var vx = s1[0] - C[0], vy = s1[1] - C[1], vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
    if (C === s0) { /* gerader Pfeil: volle Spitze */
      var hb = [[s1[0] - 7 * vx + 5 * vy, s1[1] - 7 * vy - 5 * vx], [s1[0] - 7 * vx - 5 * vy, s1[1] - 7 * vy + 5 * vx]];
      o.head = mk('path', { d: 'M' + f1(hb[0]) + ' L' + f1(s1) + ' L' + f1(hb[1]), class: 'sa-cfh' }, g);
    } else {
      function barb(q) { var an = q * 2.62, c = Math.cos(an), sn = Math.sin(an); return [s1[0] + 8 * (vx * c - vy * sn), s1[1] + 8 * (vx * sn + vy * c)]; }
      var b1 = barb(1), b2 = barb(-1);
      if (side === 'L') bb = b1[0] < b2[0] ? b1 : b2; else if (side === 'R') bb = b1[0] > b2[0] ? b1 : b2;
      else if (side === 'T') bb = b1[1] < b2[1] ? b1 : b2; else bb = b1[1] > b2[1] ? b1 : b2;
      o.head = mk('path', { d: 'M' + f1(bb) + ' L' + f1(s1), class: 'sa-cfh' }, g);
    }
    if (inp) { var gi = mk('g', { transform: 'translate(' + f1(pi) + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
    if (out) { var go = mk('g', { transform: 'translate(' + f1(po) + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
    o.set = function (st, ph) {
      g.setAttribute('class', 'sa-cf ' + st);
      var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
      if (o.i) o.i.style.opacity = showI ? 1 : 0;
      if (o.o) o.o.style.opacity = showO ? 1 : 0;
      var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
    };
    return o;
  }
  PA.mountGly = function (box) {
    if (PA.voice) box._vo = window.I18N && I18N.lang === 'en'
      ? PA.voice('gly-en', [6.31, 3.94, 3.58, 4.94, 6.25, 7.2, 4.35, 2.83, 3.47, 5.39, 6.47, 6.78])
      : PA.voice('gly-de', [6.87, 4.18, 4.01, 5.78, 6.84, 8.4, 4.95, 3.13, 4.53, 6.24, 6.82, 7.7]);
    var AXL = 88, AXR = 252, pop, cd, ho, rows, tags, cofs, POS, LY, S, TOP, fx, anims = [];
    /* Querformat (nur Langvideo, window.__LS): U liegt waagerecht, oben Investitionsphase →, rechts Übergang ↓, unten Ertragsphase ← */
    var LS = false, LSOV = null, LX = 0, TY = 0, BY = 0;
    /* Phosphat-Markierungen pro Zwischenprodukt (Glucose … Pyruvat) */
    var NP = [0, 1, 1, 2, 1, 2, 1, 1, 1, 0];
    /* Zeitpunkt, an dem das neue Zwischenprodukt aufleuchtet: genau bei Ankunft der wandernden Kapsel */
    function T2(i) { return i === 3 ? 450 + 5200 * 1.15 : i === 4 ? 450 + 4800 + 50 : i >= 9 ? 2150 : 450 + 4200 + 50; }
    function chipP(p, m, lab) {
      var r = GROW[m], c = chip(p, lab || T(r[0]), r[1], r[2]), j;
      for (j = 0; j < NP[m]; j++) { var b = mk('g', { transform: 'translate(' + (c.w / 2 - 7 - j * 12) + ' -12)' }, p); mk('circle', { r: 5.6, fill: '#FCE7A6', stroke: '#B7791F', 'stroke-width': 1.2 }, b); tx(b, 0, 2.6, 'P', 'sa-pb'); }
      return c;
    }
    /* Weg des Moleküls von Zwischenprodukt k zu k+1 (Wegpunkte) */
    function route(k) {
      var a = POS[k], b = POS[k + 1];
      if (k === 4) return LS ? [a, [LX, TY], [LX, BY], b] : [[AXL, a[1]], [AXL, LY], [AXR, LY], [AXR, b[1]]];
      return [a, b];
    }
    function at(pts, f) {
      var L = [], tot = 0, i;
      for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
      var d = f * tot;
      for (i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { var q = L[i] ? Math.min(1, d / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; } d -= L[i]; }
    }
    function tr(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function stopFx() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; if (fx) while (fx.firstChild) fx.removeChild(fx.firstChild); }
    function an(el, kf, o) { if (!el.animate) return; var a = el.animate(kf, o); anims.push(a); return a; }
    /* kleine fliegende Kugel (P, e⁻, H₂O) */
    function fly(from, to, lab, cl, t0, dur) {
      var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 11 : 7;
      mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
      tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]);
      g.style.opacity = 0;
      an(g, [{ transform: tr(from), opacity: 0 }, { transform: tr(from), opacity: 1, offset: 0.15 }, { transform: tr(to), opacity: 1, offset: 0.85 }, { transform: tr(to), opacity: 0 }],
        { duration: dur, delay: t0, easing: 'ease-in-out', fill: 'both' });
    }
    var BP = ['#FCE7A6', '#B7791F', '#4A3300'], BE = ['#2563EB', '#1E40AF', '#fff'], BW = ['#BAE6FD', '#0284C7', '#0C4A6E'];
    function travel(k) {
      stopFx();
      if (!fx || !fx.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      var D = k === 3 ? 5200 : k === 4 ? 4800 : 4200, F = D / 1000, pts = route(k), kf = [], n = 12, j;
      for (j = 0; j <= n; j++) kf.push({ transform: tr(at(pts, j / n)), offset: j / n });
      var tv = mk('g', {}, fx), ga = mk('g', {}, tv), gb = mk('g', {}, tv);
      chipP(ga, k); chipP(gb, k + 1);
      an(tv, kf, { duration: D, easing: 'ease-in-out', fill: 'both' });
      var fade = [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.58 }, { opacity: 0 }];
      if (k === 3) {
        /* Aldolase: FBP (C₆) bricht in zwei C₃-Hälften, daraus wird 2 × GAP */
        var h1 = mk('g', {}, tv), h2 = mk('g', {}, tv);
        chipP(h1, 4, 'GAP'); chipP(h2, 4, 'GAP');
        /* Spaltung erst unterhalb des Enzym-Schilds, damit nichts überlappt */
        an(ga, [{ opacity: 1 }, { opacity: 1, offset: 0.66 }, { opacity: 0, offset: 0.74 }, { opacity: 0 }], { duration: D, fill: 'both' });
        [[h1, -1], [h2, 1]].forEach(function (h) {
          an(h[0], [{ transform: 'translate(0px,0px)', opacity: 0 }, { transform: 'translate(0px,0px)', opacity: 0, offset: 0.66 }, { transform: 'translate(' + (h[1] * 42) + 'px,0px)', opacity: 1, offset: 0.78 }, { transform: 'translate(' + (h[1] * 42) + 'px,0px)', opacity: 1, offset: 0.9 }, { transform: 'translate(0px,0px)', opacity: 0 }], { duration: D * 1.15, fill: 'both' });
        });
        an(gb, [{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], { duration: D * 1.15, fill: 'both' });
      } else {
        an(ga, fade, { duration: D, fill: 'both' });
        an(gb, [{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: D, fill: 'both' });
        /* Umlagerung (Isomerase, Mutase): kurzes Kippen */
        if (k === 1 || k === 6) [ga, gb].forEach(function (g) { an(g, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.3 }, { transform: 'rotate(-9deg)', offset: 0.4 }, { transform: 'rotate(9deg)', offset: 0.5 }, { transform: 'rotate(-6deg)', offset: 0.6 }, { transform: 'rotate(0deg)', offset: 0.7 }, { transform: 'rotate(0deg)' }], { duration: D, fill: 'both' }); });
      }
      /* Enzym greift zu */
      if (tags[k]) an(tags[k], [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: 0.35 }, { transform: 'scale(1.12)', offset: 0.5 }, { transform: 'scale(1)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: D });
      var c = cofs[k];
      if (k === 0 || k === 2) fly(c.pi, at(pts, 0.5), 'P', BP, 100 * F, 450 * F);
      if (k === 4) { fly(c.pi.pi, at(pts, 0.3), 'P', BP, 0, 380 * F); fly(at(pts, 0.5), c.nad.pi, 'e⁻', BE, 380 * F, 450 * F); fly(at(pts, 0.52), [c.nad.pi[0] + 6, c.nad.pi[1] - 4], 'e⁻', BE, 440 * F, 450 * F); }
      if (k === 5 || k === 8) fly(at(pts, 0.45), c.pi, 'P', BP, 380 * F, 500 * F);
      if (k === 7) fly(at(pts, 0.45), c.po, 'H₂O', BW, 380 * F, 520 * F);
    }
    function geo(full) {
      S = full ? 86 : 62; TOP = full ? 160 : 130;
      POS = []; var r;
      for (r = 0; r < 5; r++) POS.push([AXL, TOP + r * S]);
      for (r = 0; r < 5; r++) POS.push([AXR, TOP + (4 - r) * S]); /* gleiche Höhe wie links */
      LY = Math.round(TOP + 4.5 * S + 32);
    }
    var CO = [[['ATP', 'atp'], ['ADP', 'adp']], null, [['ATP', 'atp'], ['ADP', 'adp']], null, [['2 × NAD⁺', 'nad'], ['2 × NADH', 'nadh']],
      [['2 × ADP', 'adp'], ['2 × ATP', 'atp']], null, [null, ['2 × H₂O', 'h2o']], [['2 × ADP', 'adp'], ['2 × ATP', 'atp']]];
    function wch(m) { return Math.round(T(GROW[m][0]).length * 6.3 + 18 + GROW[m][2] * 6 + 2); }
    function buildLS(svg, full) {
      var root = svg, BG = '#EAF2F7', XS = [110, 262, 414, 566, 718], m, k;
      LX = 810; TY = 130; BY = 420; var MYc = (TY + BY) / 2;
      POS = []; for (m = 0; m < 5; m++) POS.push([XS[m], TY]); for (m = 5; m < 10; m++) POS.push([XS[9 - m], BY]);
      mk('rect', { x: -20, y: -20, width: 1000, height: 580, fill: BG }, root);
      pop = popup(mk('g', { transform: 'translate(480 ' + MYc + ') scale(1.4) translate(-180 ' + (-MYc) + ')' }, root), MYc); /* Namensfeld mitten im U: dort landet der Zoom auf die Glucose */
      tx(root, (XS[0] + XS[4]) / 2, TY - 66, T('Investitionsphase'), 'sa-ph'); tx(root, (XS[0] + XS[4]) / 2, BY + 72, T('Ertragsphase'), 'sa-ph');
      /* Reaktionspfeile, die vor den Kapseln enden */
      function hw(m2) { return wch(m2) / 2 + 7; }
      for (k = 0; k < 4; k++) mk('path', { d: 'M' + (POS[k][0] + hw(k)) + ' ' + TY + ' H' + (POS[k + 1][0] - hw(k + 1)) + ' m-7 -5 7 5 -7 5', fill: 'none', class: 'sa-ar' }, root);
      for (k = 5; k < 9; k++) mk('path', { d: 'M' + (POS[k][0] - hw(k)) + ' ' + BY + ' H' + (POS[k + 1][0] + hw(k + 1)) + ' m7 -5 -7 5 7 5', fill: 'none', class: 'sa-ar' }, root);
      mk('path', { d: 'M' + (POS[4][0] + hw(4)) + ' ' + TY + ' H' + (LX - 12) + ' Q' + LX + ' ' + TY + ' ' + LX + ' ' + (TY + 12) + ' V' + (BY - 12) + ' Q' + LX + ' ' + BY + ' ' + (LX - 12) + ' ' + BY + ' H' + (POS[5][0] + hw(5)) + ' m7 -5 -7 5 7 5', fill: 'none', class: 'sa-ar' }, root);
      GROW.forEach(function (r, m2) { var o = mk('g', { transform: 'translate(' + POS[m2][0] + ' ' + POS[m2][1] + ')' }, root), a = mk('g', { class: 'sa-n' }, o); chipP(a, m2); rows.push(a); });
      EN2.forEach(function (lines, k2) {
        var x, y;
        if (k2 < 4) { x = (POS[k2][0] + POS[k2 + 1][0]) / 2; y = TY + 36; }
        else if (k2 === 4) { x = null; y = MYc + 52; } /* unter der Höhe des Namensfelds */
        else { x = (POS[k2][0] + POS[k2 + 1][0]) / 2; y = BY - 36; }
        lines = lines.map(function (l) { return T(l); });
        var w = Math.round(Math.max.apply(null, lines.map(function (l) { return l.length; })) * 5.6 + 14), hh = lines.length > 1 ? 26 : 19, rx = x === null ? LX - 48 - w : x - w / 2;
        var g = mk('g', { class: 'sa-e hid' }, root);
        mk('rect', { x: rx, y: y - hh / 2, width: w, height: hh, rx: 9.5 }, g);
        lines.forEach(function (l, j) { tx(g, rx + w / 2, y + (lines.length > 1 ? (j ? 9 : -2) : 3.8), l); });
        tags.push(g);
      });
      CO.forEach(function (c, k2) {
        if (!c) { cofs.push(null); return; }
        var mx = k2 === 4 ? 0 : (POS[k2][0] + POS[k2 + 1][0]) / 2;
        if (k2 < 4) cofs.push(hcof(root, 'T', mx, TY, 1, c[0], c[1]));
        else if (k2 === 4) { var cb = hcof(root, 'R', LX, MYc, 1, c[0], c[1]), cp = hcof(root, 'L', LX, TY + 52, 1, ['2 × Pᵢ', 'adp'], null); cofs.push({ set: function (a, b) { cb.set(a, b); cp.set(a, b); }, nad: cb, pi: cp }); }
        else cofs.push(hcof(root, 'B', mx, BY, -1, c[0], c[1]));
      });
      fx = mk('g', { class: 'sa-fx' }, root);
      /* Bilanz links, „Wie geht es weiter?“ rechts, auf eigener Ebene wie im Citratzyklus */
      var stg = root.parentNode, ov = mk('svg', { class: 'etc-ov', viewBox: '0 0 900 506', preserveAspectRatio: 'xMidYMid meet' }); ov.style.overflow = 'visible'; stg.appendChild(ov);
      ov.bg = mk('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: BG }, ov); ov.bg.style.transition = 'opacity .5s ease'; ov.bg.style.opacity = 0; LSOV = ov;
      var gL = mk('g', { transform: 'translate(70 0)' }, ov); mk('rect', { width: 0, height: 0, fill: BG }, gL); gL._wide = true;
      cd = card(gL, 60, 494, 'Bilanz pro Glucose', [['Glucose', 'glc', 6], ['2 NAD⁺', 'nad'], ['2 ADP + 2 Pᵢ', 'adp']], [['2 Pyruvat', 'pyr', 3], ['2 NADH', 'nadh'], ['2 ATP (netto)', 'atp'], ['2 H₂O', 'h2o']], null);
      var gR = mk('g', { transform: 'translate(470 0)' }, ov), cdp = { y0: cd.y0, y1: cd.y1, bgc: cd.bgc, outs: cd.outs.map(function (o) { return { a: o.a, x: o.x - 400, y: o.y }; }) };
      ho = handoff(gR, cdp, full);
    }
    var EN2 = [['Hexokinase'], ['Phosphoglucose-', 'Isomerase'], ['Phosphofructo-', 'kinase-1'], ['Aldolase + TPI'], ['GAP-Dehydrogenase'],
      ['Phosphoglycerat-', 'Kinase'], ['Phosphoglycerat-', 'Mutase'], ['Enolase'], ['Pyruvatkinase']];
    engine(box, {
      H: function (full) { return full ? (window.__LS ? 540 : 640) : 500; }, W: function (full) { return full && window.__LS ? 960 : 360; }, label: 'Animation der Glykolyse im Cytosol', steps: GST,
      leg: function () { return T('Punkte = C-Atome pro Molekül · ab der Spaltung läuft alles doppelt (2 ×)'); },
      dur: function (i) { return i === 10 ? 13500 : i === 9 ? 7000 : T2(i) + 1500; }, marks: { 9: '✓', 10: '→' },
      t2: function (i) { return T2(i); },
      voDur: function (i, a) { return i === 10 ? Math.max(12800, a + 600) : Math.max(T2(i) + 450, a + 450); },
      build: function (svg, full) {
        stopFx(); geo(full); rows = []; tags = []; cofs = [];
        LS = !!(full && window.__LS); LSOV = null;
        var stg0 = svg.parentNode, oo0 = stg0 && stg0.querySelector('.etc-ov'); if (oo0) oo0.parentNode.removeChild(oo0);
        if (LS) return buildLS(svg, full);
        var HH = full ? 640 : 500, half = S / 2, dy = full ? 17 : 13;
        head(svg, 'Glykolyse im Cytosol', 'pro Glucose', '#EAF2F7');
        pop = popup(svg, full ? 72 : 62);
        var phy = full ? 124 : 104;
        tx(svg, AXL, phy, T('Investitionsphase'), 'sa-ph'); tx(svg, AXR, phy, T('Ertragsphase'), 'sa-ph');
        tx(svg, AXR, phy + 15, '↑', 'sa-ph2');
        var k;
        for (k = 0; k < 4; k++) mk('path', { d: 'M' + AXL + ' ' + (POS[k][1] + 14) + 'V' + (POS[k + 1][1] - 15) + 'm-5 -7 5 7 5 -7', fill: 'none', class: 'sa-ar' }, svg);
        for (k = 5; k < 9; k++) mk('path', { d: 'M' + AXR + ' ' + (POS[k][1] - 14) + 'V' + (POS[k + 1][1] + 15) + 'm-5 7 5 -7 5 7', fill: 'none', class: 'sa-ar' }, svg);
        /* Verbindung: 2 GAP (Ende der Investitionsphase) läuft in die Ertragsphase weiter */
        mk('path', { d: 'M' + AXL + ' ' + (POS[4][1] + 14) + ' V' + (LY - 10) + ' Q' + AXL + ' ' + LY + ' ' + (AXL + 10) + ' ' + LY + ' H' + (AXR - 10) + ' Q' + AXR + ' ' + LY + ' ' + AXR + ' ' + (LY - 10) + ' V' + (POS[5][1] + 15) + ' m-5 7 5 -7 5 7', fill: 'none', class: 'sa-ar' }, svg);
        GROW.forEach(function (r, m) { var o = mk('g', { transform: 'translate(' + POS[m][0] + ' ' + POS[m][1] + ')' }, svg), a = mk('g', { class: 'sa-n' }, o); chipP(a, m); rows.push(a); });
        /* Enzyme (lila) jeweils neben dem Pfeil, mit Abstand zu den Zwischenprodukten */
        EN2.forEach(function (lines, k) {
          var g, w, x, y, anchor;
          if (k < 4) { x = AXL + 9; y = POS[k][1] + half; anchor = 'start'; }
          else if (k === 4) { x = 170; y = LY; anchor = 'middle'; }
          else { x = AXR - 9; y = POS[k][1] - half; anchor = 'end'; }
          lines = lines.map(function (l) { return T(l); });
          w = Math.round(Math.max.apply(null, lines.map(function (l) { return l.length; })) * 5.6 + 14);
          var hh = lines.length > 1 ? 26 : 19, rx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
          g = mk('g', { class: 'sa-e hid' }, svg);
          mk('rect', { x: rx, y: y - hh / 2, width: w, height: hh, rx: 9.5 }, g);
          lines.forEach(function (l, j) { tx(g, rx + w / 2, y + (lines.length > 1 ? (j ? 9 : -2) : 3.8), l); });
          tags.push(g);
        });
        CO.forEach(function (c, k) {
          if (!c) { cofs.push(null); return; }
          if (k < 4) cofs.push(cof(svg, 'L', AXL, POS[k][1] + half, c[0], c[1], dy));
          else if (k === 4) { var cb = cof(svg, 'B', 170, LY, c[0], c[1]), cp = cof(svg, 'T', AXL + 16, LY, ['2 × Pᵢ', 'adp'], null); cofs.push({ set: function (a, b) { cb.set(a, b); cp.set(a, b); }, nad: cb, pi: cp }); }
          else cofs.push(cof(svg, 'R', AXR, POS[k][1] - half, c[0], c[1], dy));
        });
        fx = mk('g', { class: 'sa-fx' }, svg); ho = null;
        cd = card(svg, full ? 110 : 90, HH - 14, 'Bilanz pro Glucose', [['Glucose', 'glc', 6], ['2 NAD⁺', 'nad'], ['2 ADP + 2 Pᵢ', 'adp']], [['2 Pyruvat', 'pyr', 3], ['2 NADH', 'nadh'], ['2 ATP (netto)', 'atp'], ['2 H₂O', 'h2o']], 'investiert: 2 ATP · gewonnen: 4 ATP');
        ho = handoff(svg, cd, full);
      },
      apply: function (i, ph) {
        var bil = i >= 9;
        if (LS && LSOV) LSOV.bg.style.opacity = i >= 10 || (i === 9 && ph >= 1) ? 1 : 0;
        if (LS) ho.pre(i === 9 && ph >= 1 || i >= 10);
        ho.set(i === 10, ph);
        rows.forEach(function (a, r) {
          var st = bil || r < i ? 'p' : r === i ? (ph < 2 ? 'h' : 'p') : r === i + 1 ? (ph < 2 ? 'f' : 'h') : 'f';
          a.setAttribute('class', 'sa-n ' + st);
        });
        tags.forEach(function (g, k) { g.setAttribute('class', 'sa-e ' + (!bil && k === i && ph >= 1 ? 'on' : 'hid')); });
        cofs.forEach(function (c, k) { if (c) c.set(bil || k < i ? 'p' : k === i ? 'h' : 'f', ph); });
        cd.set(bil, i === 10 ? 2 : ph);
        if (i === 10 && ph >= 1) { if (LS) { cd.undim(); cd.style.transition = 'opacity .4s .9s'; cd.style.opacity = 0.4; } else cd.dim(); } else cd.undim();
        if (!bil && ph === 1) travel(i); else stopFx();
        if (bil) pop.hide();
        else if (ph < 2) pop.set(GFULL[i][0], GFULL[i][1], false);
        else pop.set(GFULL[i + 1][0], GFULL[i + 1][1], true);
      }
    });
  };

  /* ================= Oxidative Decarboxylierung (PDH-Komplex) ================= */
  /* Farben der drei Untereinheiten, im Schema und im Fließschema gleich */
  var EC = { 1: ['#F1EBFF', '#7C4DFF', '#5B32D6'], 2: ['#FDE8F3', '#D6409F', '#A8287A'], 3: ['#E0F5F1', '#0F9D8A', '#0B7466'] };
  var PDF = [[_('Pyruvat', 'Pyruvate'), 'C₃'], [_('Hydroxyethyl-TPP', 'Hydroxyethyl-TPP'), 'C₂'], [_('Acetyl-Liponamid', 'Acetyl-lipoamide'), 'C₂'], [_('Acetyl-CoA', 'Acetyl-CoA'), 'C₂'],
    [_('Liponamid-(SH)₂', 'Lipoamide-(SH)₂'), ''], [_('Liponamid', 'Lipoamide'), '']];
  _('Pyruvat-Dehydrogenase-Komplex', 'Pyruvate dehydrogenase complex'); _('drei Enzyme, ein Komplex', 'three enzymes, one complex');
  _('Pyruvat-Dehydrogenase', 'Pyruvate dehydrogenase'); _('Dihydrolipoyl-Transacetylase', 'Dihydrolipoyl transacetylase'); _('Dihydrolipoyl-Dehydrogenase', 'Dihydrolipoyl dehydrogenase');
  _('TPP = Thiaminpyrophosphat (Vitamin B₁)', 'TPP = thiamine pyrophosphate (vitamin B₁)'); _('Liponamid (Liponsäure) und Coenzym A', 'Lipoamide (lipoic acid) and coenzyme A');
  _('FAD (Vitamin B₂) und NAD⁺ (Vitamin B₃)', 'FAD (vitamin B₂) and NAD⁺ (vitamin B₃)'); _('Coenzym:', 'Coenzyme:'); _('Coenzyme:', 'Coenzymes:');
  _('Der PDH-Komplex', 'The PDH complex'); _('Drei Enzyme arbeiten als ein Komplex zusammen: <b>E1</b>, <b>E2</b> und <b>E3</b>. Jedes nutzt eigene Coenzyme.', 'Three enzymes work together as one complex: <b>E1</b>, <b>E2</b> and <b>E3</b>. Each uses its own coenzymes.');
  _('<b>Acetyl-CoA</b> geht in den Citratzyklus. <b>NADH</b> gibt seine Elektronen an die Atmungskette. <b>CO₂</b> wird ausgeatmet.', '<b>Acetyl-CoA</b> enters the citric acid cycle. <b>NADH</b> passes its electrons to the respiratory chain. <b>CO₂</b> is exhaled.');
  _('Punkte = C-Atome · blau: wird zur Acetylgruppe', 'Dots = C atoms · blue: becomes the acetyl group'); _('Citratzyklus', 'Citric acid cycle');
  _('Oxidative Decarboxylierung', 'Oxidative decarboxylation');
  _('→ wird ausgeatmet', '→ exhaled');
  PA.mountPdh = function (box) {
    var AX = 180, pkL, arr = [], POS, S, TOP, Y4, pop, cd, ho, rows, tags, cofs, fx, intro, flow, anims = [], r4 = [], r4a;
    var LS = false, LSOV = null; /* Querformat (Langvideo): Kette waagerecht, Regeneration darunter */
    var EN = !!(window.I18N && I18N.lang === 'en');
    if (PA.voice) box._vo = EN ? PA.voice('pdh-en', [7.86, 22.14, 6.24, 6.52, 6.79, 7.58, 8.04, 12.67]) : PA.voice('pdh-de', [7.68, 21.95, 5.58, 7.09, 6.81, 7.40, 7.75, 12.74]);
    var TF = 1, VLD = EN ? [3.86, 10.29, 16.16] : [3.58, 10.33, 16.43], VHT = EN ? [3200, 7100, 10800] : [3200, 6700, 10700];
    function von() { return !!(box._vo && box._vo.on()); }
    /* Dauer der Wanderung folgt der Erklärung, damit Bild und Ton zusammenpassen */
    function DD(k) { return von() ? Math.max(4200, Math.min(6000, box._vo.d[k + 2] * 750)) : 4200; }
    function T2(i) { return i === 0 ? 1500 : i >= 5 ? 2150 : 450 + DD(i - 1) + 50; }
    function stopFx() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; if (fx) while (fx.firstChild) fx.removeChild(fx.firstChild); if (pkL) while (pkL.firstChild) pkL.removeChild(pkL.firstChild); }
    function an(el, kf, o) { if (!el.animate) return; anims.push(el.animate(kf, o)); }
    function trp(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function fly(from, to, lab, cl, t0, dur) {
      var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 12 : 8;
      mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
      tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]); g.style.opacity = 0;
      an(g, [{ transform: trp(from), opacity: 0 }, { transform: trp(from), opacity: 1, offset: 0.15 }, { transform: trp(to), opacity: 1, offset: 0.85 }, { transform: trp(to), opacity: 0 }], { duration: dur * TF, delay: t0 * TF, easing: 'ease-in-out', fill: 'both' });
    }
    var BE = ['#2563EB', '#1E40AF', '#fff'], BC = ['#E8590C', '#B3440A', '#fff'], BG = ['#E2E8F0', '#64748B', '#1E293B'], BA = ['#fff', '#64748B', '#334155'], B1 = EC[1], B2 = EC[2];
    var RW = [['Pyruvat', 'pyr', 'dbb'], ['Hydroxyethyl-TPP', 'mid', 'bb'], ['Acetyl-Liponamid', 'mid', 'bb'], ['Acetyl-CoA', 'ac', 'bb']];
    function rowChip(p, m) { var r = RW[m]; return chip(p, T(r[0]), r[1], r[2]); }
    /* Kofaktor-Bogen für einen abwärts laufenden Pfeil, links (sg −1) oder rechts (sg 1): oben rein, unten raus, Kapseln am Rand */
    function dcof(sg, my, inp, out, dy, par) {
      var g = mk('g', { class: 'sa-cf f' }, par || flow), o = { g: g, i: null, o: null }, MG = 16, d, ex, ey, cx, cy;
      var wi = inp ? Math.round(T(inp[0]).length * 6 + 14) : 0, wo = out ? Math.round(T(out[0]).length * 6 + 14) : 0;
      function px(w) { return AX + sg * (40 + w / 2); } /* wie in der Glykolyse: Kapseln 40 vom Pfeil */
      var pi = [px(wi), my - dy], po = [px(wo), my + dy], ei = pi[0] - sg * (wi / 2 + 2), eo = po[0] - sg * (wo / 2 + 4);
      if (inp && out) { d = 'M' + ei + ' ' + pi[1] + ' Q' + (AX + sg * 2) + ' ' + my + ' ' + eo + ' ' + po[1]; cx = AX + sg * 2; cy = my; ex = eo; ey = po[1]; }
      else if (out) { d = 'M' + (AX + sg * 3) + ' ' + (my - 4) + ' Q' + (AX + sg * 3) + ' ' + po[1] + ' ' + eo + ' ' + po[1]; cx = AX + sg * 3; cy = po[1]; ex = eo; ey = po[1]; }
      else { d = 'M' + ei + ' ' + pi[1] + ' Q' + (AX + sg * 3) + ' ' + pi[1] + ' ' + (AX + sg * 3) + ' ' + (my + 2); cx = AX + sg * 3; cy = pi[1]; ex = AX + sg * 3; ey = my + 2; }
      o.pi = pi; o.po = po;
      o.path = mk('path', { d: d, class: 'sa-cfp', pathLength: 1 }, g);
      var vx = ex - cx, vy = ey - cy, vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
      function barb(q) { var a = q * 2.62, c = Math.cos(a), s = Math.sin(a); return [ex + 8 * (vx * c - vy * s), ey + 8 * (vx * s + vy * c)]; }
      var b1 = barb(1), b2 = barb(-1), bb = inp && !out ? ((sg < 0 ? b1[0] < b2[0] : b1[0] > b2[0]) ? b1 : b2) : !inp ? (b1[1] < b2[1] ? b1 : b2) : ((sg < 0 ? b1[0] < b2[0] : b1[0] > b2[0]) ? b1 : b2);
      o.head = mk('path', { d: 'M' + bb[0].toFixed(1) + ' ' + bb[1].toFixed(1) + ' L' + ex + ' ' + ey, class: 'sa-cfh' }, g);
      if (inp) { var gi = mk('g', { transform: 'translate(' + pi[0] + ' ' + pi[1] + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
      if (out) { var go = mk('g', { transform: 'translate(' + po[0] + ' ' + po[1] + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
      o.set = function (st, ph) {
        g.setAttribute('class', 'sa-cf ' + st);
        var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
        if (o.i) o.i.style.opacity = showI ? 1 : 0;
        if (o.o) o.o.style.opacity = showO ? 1 : 0;
        var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
      };
      return o;
    }
    function multi(list) { return { set: function (a, b) { list.forEach(function (c) { c.set(a, b); }); }, l: list }; }
    var EN3 = { 1: ['E1', _('Dehydrogenase', 'Dehydrogenase')], 2: ['E2', _('Transacetylase', 'Transacetylase')], 3: ['E3', _('Dehydrogenase', 'Dehydrogenase')] };
    function etag(n, x, y, anchor) {
      var c = EC[n], g0 = mk('g', {}, flow), g = mk('g', { class: 'sa-e sa-ex hid' }, g0), L = EN3[n].map(function (l) { return T(l); });
      var w = Math.round(L[1].length * 5.6 + 18), h = 30, rx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      if (anchor === 'below') { anchor = 'middle'; var up = true; }
      g.style.setProperty('--ec', c[1]); g.style.setProperty('--ecl', c[0]); g.style.setProperty('--ect', c[2]);
      mk('rect', { x: rx, y: y - h / 2, width: w, height: h, rx: 10 }, g); tx(g, rx + w / 2, y - 2.5, L[0]).style.fontSize = '11.5px'; tx(g, rx + w / 2, y + 9.5, L[1]);
      var cd0 = up ? 'M' + x + ' ' + (y - h / 2) + 'V' + (y - h / 2 - 9) : anchor === 'middle' ? 'M' + x + ' ' + (y + h / 2) + 'V' + (y + h / 2 + 9) : anchor === 'start' ? 'M' + rx + ' ' + y + 'H' + (AX + 4) : 'M' + (rx + w) + ' ' + y + 'H' + (AX - 4);
      g.con = mk('path', { d: cd0, class: 'sa-ecn', stroke: c[1] }, g0); g0.insertBefore(g.con, g);
      return g;
    }
    /* Schema des Komplexes: E2-Kern, außen E1 und E3, dazu die Coenzyme ausgeschrieben */
    function drawIntro(full) {
      intro = mk('g', { class: 'sa-pdhi' }, flow.parentNode);
      /* Kurzes Schema vorweg: Pyruvat wird zu Acetyl-CoA (während der Einleitung) */
      var sch = mk('g', { class: 'sa-fd' }, intro), cxg = mk('g', { class: 'sa-fd' }, intro);
      var y1 = full ? 236 : 200, y2 = full ? 404 : 336, ym = (y1 + y2) / 2, dyS = full ? 24 : 19, sa = mk('g', {}, sch), sb = mk('g', {}, sch);
      mk('path', { d: 'M180 ' + (y1 + 15) + 'V' + (y2 - 16) + 'm-5 -7 5 7 5 -7', fill: 'none', class: 'sa-ar' }, sch);
      sch.cf = [dcof(-1, ym, ['NAD⁺', 'nad'], ['NADH', 'nadh'], dyS, sch), dcof(1, ym, ['CoA-SH', 'coa'], ['CO₂', 'co2'], dyS, sch)];
      sch.cf.forEach(function (c) { c.set('p', 2); });
      var ca = mk('g', { transform: 'translate(180 ' + y1 + ')' }, sch), cb = mk('g', { transform: 'translate(180 ' + y2 + ')' }, sch);
      rowChip(ca, 0); rowChip(cb, 3); sch.b = cb; sch.an = [];
      intro.sch = sch; intro.cx = cxg;
      var cy = full ? 268 : 218, sc = full ? 1.15 : 0.86, cg = mk('g', { transform: 'translate(180 ' + cy + ') scale(' + sc + ')' }, cxg), k, parts = [];
      function unit(n, x, y, r, lab) {
        var c = EC[n], u0 = mk('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, cg), u = mk('g', { class: 'sa-pu' }, u0), a = mk('g', {}, u);
        mk('circle', { r: r, fill: c[0], stroke: c[1], 'stroke-width': 2.2 }, a); if (lab) tx(a, 0, 4.5, lab, 'sa-pul').setAttribute('fill', c[2]);
        parts.push([u, n]); return u;
      }
      /* Liponamid-Arme zwischen Kern und den äußeren Untereinheiten */
      for (k = 0; k < 6; k++) { var a0 = (k * 60 - 90) * Math.PI / 180; parts.push([mk('path', { d: 'M' + (46 * Math.cos(a0)).toFixed(1) + ' ' + (46 * Math.sin(a0)).toFixed(1) + ' L' + (70 * Math.cos(a0)).toFixed(1) + ' ' + (70 * Math.sin(a0)).toFixed(1), stroke: EC[2][1], 'stroke-width': 2, 'stroke-dasharray': '2 3', 'stroke-linecap': 'round', class: 'sa-pu' }, cg), 2]); }
      var core = mk('g', { class: 'sa-pu' }, cg), hx = [];
      for (k = 0; k < 6; k++) { var a1 = (k * 60) * Math.PI / 180; hx.push((50 * Math.cos(a1)).toFixed(1) + ' ' + (50 * Math.sin(a1)).toFixed(1)); }
      mk('path', { d: 'M' + hx.join(' L') + ' Z', fill: EC[2][0], stroke: EC[2][1], 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, core);
      tx(core, 0, 6, 'E2', 'sa-pul2').setAttribute('fill', EC[2][2]);
      parts.unshift([core, 2]);
      for (k = 0; k < 6; k++) { var a2 = (k * 60 - 90) * Math.PI / 180; unit(1, 92 * Math.cos(a2), 92 * Math.sin(a2), 21, 'E1'); }
      [[0], [180]].forEach(function (q) { var a3 = q[0] * Math.PI / 180; unit(3, 98 * Math.cos(a3), 98 * Math.sin(a3), 15, 'E3'); });
      /* Legende: Name und Coenzyme */
      var ly = full ? 452 : 372, L = [[1, 'Pyruvat-Dehydrogenase', 'Coenzym:', 'TPP = Thiaminpyrophosphat (Vitamin B₁)'], [2, 'Dihydrolipoyl-Transacetylase', 'Coenzyme:', 'Liponamid (Liponsäure) und Coenzym A'], [3, 'Dihydrolipoyl-Dehydrogenase', 'Coenzyme:', 'FAD (Vitamin B₂) und NAD⁺ (Vitamin B₃)']];
      var leg = [], lgG = mk('g', {}, cxg);
      L.forEach(function (e, j) {
        var c = EC[e[0]], y = ly + j * (full ? 46 : 38), g = mk('g', { class: 'sa-pl' }, lgG);
        mk('rect', { x: 20, y: y - 12, width: 30, height: 20, rx: 10, fill: c[1] }, g); tx(g, 35, y + 2.5, 'E' + e[0], 'sa-pll').setAttribute('fill', '#fff');
        tx(g, 60, y + 2, T(e[1]), 'sa-plt', 'start').setAttribute('fill', c[2]);
        tx(g, 60, y + 17, T(e[2]) + ' ' + T(e[3]), 'sa-pls', 'start');
        leg.push(g);
      });
      intro.parts = parts; intro.leg = leg; intro.cg = cg; intro.lg = lgG; intro.ly = ly;
    }
    var LD = [1.2, 5.0, 8.8]; /* Zeitpunkte, zu denen E1, E2, E3 vorgestellt werden */
    function introSet(on, ph) {
      intro.style.opacity = on ? 1 : 0; flow.style.opacity = on ? 0 : 1;
      var sch = intro.sch, show = on && ph >= 1;
      sch.style.opacity = on && ph === 0 ? 1 : 0; intro.cx.style.opacity = show ? 1 : 0;
      sch.an.forEach(function (a) { try { a.cancel(); } catch (e) {} }); sch.an = [];
      if (on && ph === 0 && sch.animate) {
        /* Bögen zeichnen sich, dann erscheint Acetyl-CoA */
        var A2 = function (el, kf, d, t) { sch.an.push(el.animate(kf, { delay: d, duration: t, fill: 'both', easing: 'ease-in-out' })); };
        sch.cf.forEach(function (c) { A2(c.i, [{ opacity: 0 }, { opacity: 1 }], 300, 500); A2(c.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, 1100); A2(c.head, [{ opacity: 0 }, { opacity: 1 }], 1550, 250); A2(c.o, [{ opacity: 0 }, { opacity: 1 }], 1500, 500); });
        A2(sch.b, [{ opacity: 0 }, { opacity: 1 }], 1300, 700);
      }
      intro.parts.forEach(function (p, j) { var o = p[0]; o.style.transitionDelay = show ? (p[1] === 2 ? 0.2 + j * 0.02 : p[1] === 1 ? 0.9 + j * 0.05 : 1.8) + 's' : '0s'; o.classList.toggle('on', show); });
      var ld = von() ? VLD.map(function (t) { return t - 0.45; }) : LD;
      if (!show || ph === 0) { intro.leg.forEach(function (g) { g.style.transition = 'none'; g.classList.remove('on'); void g.getBoundingClientRect(); g.style.transition = ''; }); intro.parts.forEach(function (p) { p[0].style.animation = 'none'; }); return; }
      if (ph !== 1) return;
      intro.leg.forEach(function (g, j) { g.style.transitionDelay = ld[j] + 's'; g.classList.add('on'); });
      intro.parts.forEach(function (p) { var e = p[0]; void e.getBoundingClientRect(); e.style.animation = 'saBlink' + p[1] + ' 1.2s ease-in-out ' + (ld[p[1] - 1] + 0.15) + 's 3'; });
    }
    function geo(full) { if (LS) { POS = [[130, 214], [352, 214], [574, 214], [796, 214]]; Y4 = 384; return; } S = full ? 100 : 84; TOP = full ? 168 : 128; POS = []; for (var r = 0; r < 4; r++) POS.push([AX, TOP + r * S]); Y4 = Math.round(TOP + 3 * S + (full ? 86 : 72)); }
    function travel(k) {
      stopFx();
      if (!fx || !fx.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      var D = DD(k), tv = mk('g', {}, fx);
      TF = D / 4200;
      var ga = mk('g', {}, tv), gb = mk('g', {}, tv), a, b, mid;
      if (k < 3) { a = POS[k]; b = POS[k + 1]; rowChip(ga, k); rowChip(gb, k + 1); }
      else { a = [r4[0].x, Y4]; b = [r4[1].x, Y4]; chip(ga, T('Liponamid-(SH)₂'), 'e2'); chip(gb, T('Liponamid'), 'e2'); }
      mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      an(tv, [{ transform: trp(a) }, { transform: trp(b) }], { duration: D, easing: 'ease-in-out', fill: 'both' });
      an(ga, [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.58 }, { opacity: 0 }], { duration: D, fill: 'both' });
      an(gb, [{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: D, fill: 'both' });
      /* Das Enzym blinkt in seiner Farbe, während es die Reaktion katalysiert */
      var n = [1, 2, 2, 3][k];
      if (tags[k]) an(tags[k].querySelector('rect'), [{ filter: 'none' }, { filter: 'drop-shadow(0 0 7px ' + EC[n][1] + ')' }, { filter: 'none' }], { duration: 1100, delay: 300, iterations: 3, easing: 'ease-in-out' });
      var c = cofs[k];
      /* Kugel läuft genau auf dem Kofaktor-Bogen; der Bogen zeichnet sich dabei mit, die Kapsel erscheint, wenn die Kugel ankommt */
      function onArc(o, f0, f1, lab, cl, t0, dur) {
        t0 *= TF; dur *= TF;
        var P = o.path, L = P.getTotalLength ? P.getTotalLength() : 0, kf = [], n = 14, j;
        if (!L) return;
        for (j = 0; j <= n; j++) { var q = P.getPointAtLength(L * (f0 + (f1 - f0) * j / n)); kf.push({ transform: trp([q.x, q.y]), offset: j / n }); }
        var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 12 : 8;
        mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
        tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]); g.style.opacity = 0;
        an(g, kf, { duration: dur, delay: t0, easing: 'ease-in-out', fill: 'both' });
        an(g, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: dur, delay: t0, fill: 'both' });
      }
      function draw(o, t0, t1) {
        t0 *= TF; t1 *= TF;
        an(o.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t0, duration: t1 - t0, easing: 'ease-in-out', fill: 'both' });
        an(o.head, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 150, duration: 250, fill: 'both' });
        if (o.o) an(o.o, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 250, duration: 400, fill: 'both' });
      }
      if (k === 0) { onArc(c.l[0], 0, 0.72, 'TPP', B1, 100, 1300); onArc(c.l[1], 0.3, 1, 'CO₂', BC, 2800, 1200); draw(c.l[1], 2600, 4000); }
      if (k === 1) { onArc(c, 0, 0.38, 'Lip', B2, 100, 1300); onArc(c, 0.62, 1, 'TPP', B1, 2900, 1100); draw(c, 100, 4000); }
      if (k === 2) { onArc(c, 0, 0.38, 'CoA', BA, 100, 1300); onArc(c, 0.62, 1, 'Lip', B2, 2900, 1100); draw(c, 100, 4000); }
      if (k === 3) { onArc(c, 0.6, 1, 'e⁻', BE, 2400, 1300); onArc(c, 0.6, 1, 'e⁻', BE, 2650, 1300); draw(c, 100, 3800); }
    }
    function buildLS(svg, full) {
      var root = svg, BG = '#FFF4E4', TY = POS[0][1], k;
      function wr(m) { var r = RW[m]; return Math.round(T(r[0]).length * 6.3 + 18 + r[2].length * 6 + 2); }
      mk('rect', { x: -20, y: -20, width: 1000, height: 580, fill: BG }, root);
      pop = popup(mk('g', { transform: 'translate(480 58) scale(1.4) translate(-180 -58)' }, root), 58);
      flow = mk('g', { class: 'sa-pdhf', transform: 'translate(480 300) scale(1.12) translate(-480 -300)' }, root); /* etwas größer: füllt das Querformat */
      arr = []; for (k = 0; k < 3; k++) arr.push(mk('path', { d: 'M' + (POS[k][0] + wr(k) / 2 + 7) + ' ' + TY + 'H' + (POS[k + 1][0] - wr(k + 1) / 2 - 7) + 'm-7 -5 7 5 -7 5', fill: 'none', class: 'sa-ar sa-arx' }, flow));
      pkL = mk('g', {}, flow);
      RW.forEach(function (r, m) { var o = mk('g', { transform: 'translate(' + POS[m][0] + ' ' + POS[m][1] + ')' }, flow), a = mk('g', { class: 'sa-n' }, o); rowChip(a, m); rows.push(a); });
      /* Regeneration des Liponamids (E3) als eigene Zeile darunter */
      var w4a = Math.round(T('Liponamid-(SH)₂').length * 6.3 + 18), w4b = Math.round(T('Liponamid').length * 6.3 + 18), xa = 360, xb = 620;
      [[xa, 'Liponamid-(SH)₂'], [xb, 'Liponamid']].forEach(function (q) { var o = mk('g', { transform: 'translate(' + q[0] + ' ' + Y4 + ')' }, flow), a = mk('g', { class: 'sa-n' }, o); chip(a, T(q[1]), 'e2'); a.x = q[0]; r4.push(a); });
      var x4a = xa + w4a / 2 + 7, x4b = xb - w4b / 2 - 7;
      r4a = mk('path', { d: 'M' + x4a + ' ' + Y4 + 'H' + x4b + 'm-7 -5 7 5 -7 5', fill: 'none', class: 'sa-ar sa-arx' }, flow); arr.push(r4a);
      var mids = [0, 1, 2].map(function (j) { return (POS[j][0] + wr(j) / 2 + POS[j + 1][0] - wr(j + 1) / 2) / 2; });
      /* oben die Enzyme, unten die Kofaktoren; TPP kommt von oben dazu */
      cofs.push(multi([hcof(flow, 'T', mids[0] - 34, TY, 1, ['TPP', 'e1'], null), hcof(flow, 'B', mids[0], TY, 1, null, ['CO₂', 'co2'])]));
      cofs.push(hcof(flow, 'B', mids[1], TY, 1, ['Liponamid', 'e2'], ['TPP', 'e1']));
      cofs.push(hcof(flow, 'B', mids[2], TY, 1, ['CoA-SH', 'coa'], ['Liponamid-(SH)₂', 'e2']));
      var m4 = (x4a + x4b) / 2; cofs.push(hcof(flow, 'B', m4, Y4, 1, ['NAD⁺', 'nad'], ['NADH', 'nadh']));
      tags.push(etag(1, mids[0] + 40, TY - 38, 'middle'), etag(2, mids[1], TY - 38, 'middle'), etag(2, mids[2], TY - 38, 'middle'), etag(3, m4, Y4 - 38, 'middle'));
      fx = mk('g', { class: 'sa-fx' }, flow);
      drawIntro(full);
      /* Einleitung: Schema mittig, dann Komplex links und Legende rechts */
      intro.sch.setAttribute('transform', 'translate(480 300) scale(1.45) translate(-180 -320)');
      intro.cg.setAttribute('transform', 'translate(330 300) scale(1.25)');
      intro.lg.setAttribute('transform', 'translate(490 ' + (300 - 46 * 1.15 - intro.ly * 1.15) + ') scale(1.15)');
      var stg = root.parentNode, ov = mk('svg', { class: 'etc-ov', viewBox: '0 0 900 506', preserveAspectRatio: 'xMidYMid meet' }); ov.style.overflow = 'visible'; stg.appendChild(ov);
      ov.bg = mk('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: BG }, ov); ov.bg.style.transition = 'opacity .5s ease'; ov.bg.style.opacity = 0; LSOV = ov;
      var gL = mk('g', { transform: 'translate(70 0)' }, ov); mk('rect', { width: 0, height: 0, fill: BG }, gL); gL._wide = true;
      cd = card(gL, 60, 494, 'Bilanz pro Pyruvat', [['Pyruvat', 'pyr', 3], ['NAD⁺', 'nad'], ['CoA-SH', 'coa']], [['Acetyl-CoA', 'ac', 2], ['CO₂', 'co2', 1], ['NADH', 'nadh']], 'pro Glucose läuft das 2-mal ab');
      var gR = mk('g', { transform: 'translate(470 0)' }, ov), cdp = { y0: cd.y0, y1: cd.y1, bgc: cd.bgc, outs: cd.outs.map(function (o) { return { a: o.a, x: o.x - 400, y: o.y }; }) };
      ho = handoff(gR, cdp, full, 'pdh', von() ? VHT : null);
    }
    box._cap = function () { return !von() ? null : EN ? { w: ['What', 'actually', 'happens', 'during', 'oxidative', 'decarboxylation?'], t: [0.03, 0.25, 0.51, 0.95, 1.24, 1.63], hi: 4 } : { w: ['Was', 'passiert', 'eigentlich', 'bei', 'der', 'oxidativen', 'Decarboxylierung?'], t: [0.06, 0.26, 0.6, 1.03, 1.18, 1.36, 1.9], hi: 5 }; };
    box._rest = 2200; box._zd = function () { return von() ? 3350 : 500; };
    engine(box, {
      H: function (full) { return full ? (window.__LS ? 540 : 640) : 540; }, W: function (full) { return full && window.__LS ? 960 : 360; }, label: 'Animation der oxidativen Decarboxylierung in der Matrix',
      steps: [['Der PDH-Komplex', 'Drei Enzyme arbeiten als ein Komplex zusammen: <b>E1</b>, <b>E2</b> und <b>E3</b>. Jedes nutzt eigene Coenzyme.'],
        ['Decarboxylierung (E1)', 'Pyruvat bindet an <b>TPP</b> (E1). Die Carboxygruppe geht als <b>CO₂</b> ab. Es bleibt <b>Hydroxyethyl-TPP</b> (C₂).'],
        ['Oxidation und Übertragung (E2)', 'Die C₂-Einheit wird oxidiert und als Acetylgruppe auf <b>Liponamid</b> (E2) übertragen. Dessen Disulfid wird reduziert.'],
        ['Übertragung auf CoA (E2)', 'Die Acetylgruppe geht auf <b>Coenzym A</b>: <b>Acetyl-CoA</b> entsteht. Liponamid bleibt voll reduziert (2 SH).'],
        ['Regeneration (E3)', '<b>E3</b> oxidiert Liponamid wieder. Die e⁻ gehen über FAD auf <b>NAD⁺</b>: <b>NADH</b>.'],
        ['Bilanz pro Pyruvat', '<b>1 Acetyl-CoA</b>, <b>1 CO₂</b>, <b>1 NADH</b>. Pro Glucose 2-mal, irreversibel.'],
        ['Wie geht es weiter?', '<b>Acetyl-CoA</b> geht in den Citratzyklus. <b>NADH</b> gibt seine Elektronen an die Atmungskette. <b>CO₂</b> wird ausgeatmet.']],
      marks: { 5: '✓', 6: '→' },
      leg: function () { return T('Punkte = C-Atome · blau: wird zur Acetylgruppe'); },
      dur: function (i) { return i === 0 ? 13000 : i === 6 ? 12500 : i === 5 ? 7000 : T2(i) + 1500; },
      voDur: function (i, a) { return i === 0 ? a + 900 : i === 6 ? Math.max(14800, a + 800) : i === 5 ? Math.max(6500, a + 600) : Math.max(T2(i) + 450, a + 450); },
      t2: function (i) { return T2(i); },
      build: function (svg, full) {
        LS = !!(full && window.__LS); LSOV = null;
        var stg0 = svg.parentNode, oo0 = stg0 && stg0.querySelector('.etc-ov'); if (oo0) oo0.parentNode.removeChild(oo0);
        stopFx(); geo(full); rows = []; tags = []; cofs = []; r4 = [];
        if (LS) return buildLS(svg, full);
        var HH = full ? 640 : 540, dy = full ? 17 : 13, k;
        mk('rect', { x: -20, y: -20, width: 400, height: 2000, fill: '#FFF4E4' }, svg);
        pop = popup(svg, full ? 84 : 58);
        flow = mk('g', { class: 'sa-pdhf' }, svg);
        arr = []; for (k = 0; k < 3; k++) arr.push(mk('path', { d: 'M' + AX + ' ' + (POS[k][1] + 14) + 'V' + (POS[k + 1][1] - 15) + 'm-5 -7 5 7 5 -7', fill: 'none', class: 'sa-ar sa-arx' }, flow));
        pkL = mk('g', {}, flow); /* Leuchten des Enzyms liegt hinter Pfeilen und Kapseln */
        RW.forEach(function (r, m) { var o = mk('g', { transform: 'translate(' + POS[m][0] + ' ' + POS[m][1] + ')' }, flow), a = mk('g', { class: 'sa-n' }, o); rowChip(a, m); rows.push(a); });
        /* Regeneration des Liponamids (E3) als eigene Zeile unten */
        var w4a = Math.round(T('Liponamid-(SH)₂').length * 6.3 + 18), w4b = Math.round(T('Liponamid').length * 6.3 + 18), xa = 30 + w4a / 2, xb = 330 - w4b / 2;
        [[xa, 'Liponamid-(SH)₂'], [xb, 'Liponamid']].forEach(function (q) { var o = mk('g', { transform: 'translate(' + q[0] + ' ' + Y4 + ')' }, flow), a = mk('g', { class: 'sa-n' }, o); chip(a, T(q[1]), 'e2'); a.x = q[0]; r4.push(a); });
        r4a = mk('path', { d: 'M' + (xa + w4a / 2 + 6) + ' ' + Y4 + 'H' + (xb - w4b / 2 - 6) + 'm-7 -5 7 5 -7 5', fill: 'none', class: 'sa-ar sa-arx' }, flow); arr.push(r4a);
        var mids = [0, 1, 2].map(function (j) { return (POS[j][1] + POS[j + 1][1]) / 2; });
        cofs.push(multi([dcof(-1, mids[0], ['TPP', 'e1'], null, dy), dcof(1, mids[0], null, ['CO₂', 'co2'], dy)]));
        cofs.push(dcof(1, mids[1], ['Liponamid', 'e2'], ['TPP', 'e1'], dy));
        cofs.push(dcof(-1, mids[2], ['CoA-SH', 'coa'], ['Liponamid-(SH)₂', 'e2'], dy));
        var cb = cof(flow, 'B', 180, Y4, ['NAD⁺', 'nad'], ['NADH', 'nadh']); cofs.push(cb);
        tags.push(etag(1, AX + 72, mids[0] - 20, 'start'), etag(2, AX - 72, mids[1], 'end'), etag(2, AX + 72, mids[2], 'start'), etag(3, 180, Y4 - 28, 'middle'));
        fx = mk('g', { class: 'sa-fx' }, flow);
        drawIntro(full);
        cd = card(svg, full ? 110 : 84, HH - 14, 'Bilanz pro Pyruvat', [['Pyruvat', 'pyr', 3], ['NAD⁺', 'nad'], ['CoA-SH', 'coa']], [['Acetyl-CoA', 'ac', 2], ['CO₂', 'co2', 1], ['NADH', 'nadh']], 'pro Glucose läuft das 2-mal ab');
        ho = handoff(svg, cd, full, 'pdh', von() ? VHT : null);
      },
      apply: function (i, ph) {
        var bil = i >= 5, k = i - 1;
        introSet(i === 0, ph);
        if (LS && LSOV) LSOV.bg.style.opacity = i >= 6 || (i === 5 && ph >= 1) ? 1 : 0;
        if (LS) ho.pre(i === 5 && ph >= 1 || i >= 6);
        ho.set(i === 6, ph);
        rows.forEach(function (a, r) {
          var st = bil || k >= 3 || r < k ? 'p' : r === k ? (ph < 2 ? 'h' : 'p') : r === k + 1 ? (ph < 2 ? 'f' : 'h') : 'f';
          if (i === 0) st = 'f';
          a.setAttribute('class', 'sa-n ' + st);
        });
        r4[0].setAttribute('class', 'sa-n ' + (bil ? 'p' : k === 3 ? (ph < 2 ? 'h' : 'p') : k === 2 && ph >= 2 ? 'h' : 'f'));
        r4[1].setAttribute('class', 'sa-n ' + (bil ? 'p' : k === 3 ? (ph < 2 ? 'f' : 'h') : 'f'));
        r4a.style.opacity = bil || k === 3 ? 1 : 0.35;
        tags.forEach(function (g, j) { var on = !bil && j === k && ph >= 1; g.setAttribute('class', 'sa-e sa-ex ' + (on ? 'on' : 'off')); g.con.style.opacity = on && ph < 2 ? 1 : 0; });
        arr.forEach(function (p, j) { var on = !bil && j === k && ph === 1; p.style.stroke = on ? EC[[1, 2, 2, 3][j]][1] : ''; p.style.strokeWidth = on ? '2.6px' : ''; });
        cofs.forEach(function (c, j) { c.set(bil || j < k ? 'p' : j === k ? 'h' : 'f', ph); });
        cd.set(bil, i === 6 ? 2 : ph);
        if (i === 6 && ph >= 1) { if (LS) { cd.undim(); cd.style.transition = 'opacity .4s .9s'; cd.style.opacity = 0.4; } else cd.dim(); } else cd.undim();
        if (k >= 0 && !bil && ph === 1) travel(k); else stopFx();
        if (bil) pop.hide();
        else if (i === 0) { if (ph === 0) pop.set('Oxidative Decarboxylierung', '', true); else pop.set('Pyruvat-Dehydrogenase-Komplex', '', false); }
        else if (ph < 2) pop.set(PDF[k === 3 ? 4 : k][0], PDF[k === 3 ? 4 : k][1], false);
        else pop.set(PDF[k === 3 ? 5 : k + 1][0], PDF[k === 3 ? 5 : k + 1][1], true);
      }
    });
  };

  /* „Wie geht es weiter?“ im Chloroplasten: ADP, Pᵢ und NADP⁺ zurück zur Thylakoidmembran, G3P wird zu Stärke und Saccharose */
  function chlHo(svg, cd, SP) {
    var g = mk('g', { class: 'sa-ho' }, svg), y0 = cd.y0, y1 = cd.y1, id = 'saho' + (++HOID), an2 = [];
    var defs = mk('defs', {}, g), cp = mk('clipPath', { id: id }, defs); mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18 }, cp);
    var sc = 340 / 300, ox = 10 - 30 * sc, oy = (y0 + 44 + y1) / 2 - 262 * sc;
    var scene = mk('g', { 'clip-path': 'url(#' + id + ')' }, g); scene.style.opacity = 0; scene.style.transition = 'opacity .6s ease';
    var zg = mk('g', {}, scene); zg.style.transformBox = 'view-box'; zg.style.transformOrigin = (10 + 170) + 'px ' + ((y0 + y1) / 2) + 'px';
    var Wd = mk('g', { transform: 'translate(' + ox + ' ' + oy + ') scale(' + sc + ')' }, zg);
    if (PA.chlWorld) { var wd = PA.chlWorld(Wd); wd.lab.style.display = 'none'; }
    var frm = mk('rect', { x: 10, y: y0, width: 340, height: y1 - y0, rx: 18, fill: 'none', class: 'sa-hof' }, g); frm.style.opacity = 0;
    var ttl = tx(g, 180, y0 + 30, T('Wie geht es weiter?'), 'sa-ct'); ttl.style.opacity = 0; ttl.style.transition = 'opacity .5s ease';
    function S(p) { return [ox + p[0] * sc, oy + p[1] * sc]; }
    var top = mk('g', {}, g), items = [];
    function pop(e, t) { e.style.opacity = 0; items.push([e, t]); }
    function lbl(t, p, cls) { var c = S(p), e = tx(top, c[0], c[1], T(t), cls || 'sa-hl3'); return e; }
    function tg(t, p) { var q = mk('g', { class: 'sa-hot' }, top), s2 = T(t), w = s2.length * 5.9 + 14, c = S(p); mk('rect', { x: c[0] - w / 2, y: c[1] - 10, width: w, height: 20, rx: 10, fill: '#fff', stroke: '#0F6E64', 'stroke-width': 1.4 }, q); tx(q, c[0], c[1] + 3.5, s2, 'ov3t'); return q; }
    SP.lab.forEach(function (l) { pop(lbl(l[0], l[1], l[3]), l[2]); });
    SP.tag.forEach(function (l) { pop(tg(l[0], l[1]), l[2]); });
    (SP.img || []).forEach(function (l) { var c = S(l[1]), w = l[3], q = mk('g', {}, top), im = mk('image', { href: l[0], x: c[0] - w / 2, y: c[1] - w / 2, width: w, height: w, preserveAspectRatio: 'xMidYMid meet' }, q); q.style.transformBox = 'fill-box'; q.style.transformOrigin = 'center'; pop(q, l[2]); });
    var FL = SP.fl; /* Flüge in Weltkoordinaten: [Ausgangskapsel, Ziel, Start ms] */
    var fl = FL.map(function (f) { var o = cd.outs[f[0]], w = mk('g', {}, top); w.appendChild(o.a.querySelector('g').cloneNode(true)); w.style.opacity = 0; return { el: w, from: [o.x, o.y], to: S(f[1]), t: f[2], stay: !!f[3] }; });
    function stop() { an2.forEach(function (a) { try { a.cancel(); } catch (e) {} }); an2 = []; }
    var was = null;
    g.set = function (on) {
      if (on === was) return; was = on;
      stop(); scene.style.opacity = on ? 1 : 0; ttl.style.opacity = on ? 1 : 0; frm.style.opacity = on ? 1 : 0;
      /* ruhige Kamerafahrt, damit das Bild nicht stehen bleibt */
      if (on && zg.animate) an2.push(zg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }], { duration: 14000, easing: 'ease-in-out', fill: 'forwards' }));
      items.forEach(function (it) { it[0].style.opacity = 0; if (on && it[0].animate) an2.push(it[0].animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { delay: it[1], duration: 450, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' })); });
      fl.forEach(function (f) {
        f.el.style.opacity = 0; if (!on || !f.el.animate) return;
        var dx = f.to[0], dy = f.to[1], fx0 = f.from[0], fy0 = f.from[1];
        an2.push(f.el.animate([{ transform: 'translate(' + fx0 + 'px,' + fy0 + 'px) scale(1)', opacity: 0 }, { transform: 'translate(' + fx0 + 'px,' + fy0 + 'px) scale(1)', opacity: 1, offset: 0.15 },
          f.stay ? { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 1, offset: 0.85 } : { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1, offset: 0.85 },
          f.stay ? { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 1 } : { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.6)', opacity: 0 }], { delay: f.t, duration: 2000, easing: 'ease-in-out', fill: 'forwards' }));
      });
    };
    return g;
  }
  PA._chlHo = chlHo;

  /* ================= Calvin-Zyklus (neu, im Stil des Citratzyklus) ================= */
  var CN = ['3 RuBP', '6 3-PGA', '6 1,3-BPG', '6 G3P', '3 Ru5P'];
  var CNF = [_('Ribulose-1,5-bisphosphat', 'Ribulose 1,5-bisphosphate'), _('3-Phosphoglycerat', '3-Phosphoglycerate'), _('1,3-Bisphosphoglycerat', '1,3-Bisphosphoglycerate'), _('Glycerinaldehyd-3-phosphat', 'Glyceraldehyde 3-phosphate'), _('Ribulose-5-phosphat', 'Ribulose 5-phosphate')];
  var CC = ['C₅', 'C₃', 'C₃', 'C₃', 'C₅'], CCOMP = ['ddddd', 'ddb', 'ddb', 'ddb', 'ddddd'];
  var CENZ = [_('RubisCO', 'RuBisCO'), _('Phosphoglycerat-Kinase', 'Phosphoglycerate kinase'), _('GAP-Dehydrogenase', 'GAP dehydrogenase'), _('Regeneration|(mehrere Enzyme)', 'Regeneration|(several enzymes)'), _('Phosphoribulo-|kinase', 'Phosphoribulo-|kinase')];
  PA.mountCal = function (box) {
    var phG, PHN = [[1, 'Fixierung', '#C2410C'], [2, 'Reduktion', '#1D4ED8'], [2, 'Reduktion', '#1D4ED8'], [3, 'Regeneration', '#15803D'], [3, 'Regeneration', '#15803D']];
    var flow, nodes, arcs, pop, cd, ho, cofs, fx, tags = [], grays = [], anims = [], H = function (full) { return full ? (window.__LS ? 540 : 640) : 580; };
    var LS = false, ROT = function (p) { return p; }, LCX = 0, MXr = 0, AXL, AXR, TOP, S, YT, YB, RC, LOOP = [], NI = [], NN = 5;
    function NP0(k) { return k === 0 ? [AXL, TOP] : k <= 3 ? [AXR, TOP + (k - 1) * S] : [AXL, TOP + 2 * S]; }
    function NP(k) { return ROT(NP0(k)); }
    function buildLoop() {
      LOOP = []; var j, a, add = function (x, y) { LOOP.push([x, y]); };
      for (j = 0; j <= 12; j++) { a = Math.PI + j / 12 * Math.PI / 2; add(AXL + RC + RC * Math.cos(a), YT + RC + RC * Math.sin(a)); }
      for (j = 1; j < 40; j++) add(AXL + RC + (AXR - AXL - 2 * RC) * j / 40, YT);
      for (j = 0; j <= 12; j++) { a = -Math.PI / 2 + j / 12 * Math.PI / 2; add(AXR - RC + RC * Math.cos(a), YT + RC + RC * Math.sin(a)); }
      for (j = 1; j < 70; j++) add(AXR, YT + RC + (YB - YT - 2 * RC) * j / 70);
      for (j = 0; j <= 12; j++) { a = j / 12 * Math.PI / 2; add(AXR - RC + RC * Math.cos(a), YB - RC + RC * Math.sin(a)); }
      for (j = 1; j < 40; j++) add(AXR - RC - (AXR - AXL - 2 * RC) * j / 40, YB);
      for (j = 0; j <= 12; j++) { a = Math.PI / 2 + j / 12 * Math.PI / 2; add(AXL + RC + RC * Math.cos(a), YB - RC + RC * Math.sin(a)); }
      for (j = 1; j < 70; j++) add(AXL, YB - RC - (YB - YT - 2 * RC) * j / 70);
      LOOP = LOOP.map(ROT);
      NI = []; for (var k = 0; k < NN; k++) { var p = NP(k), bi = 0, bd = 1e9; LOOP.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; bi = i; } }); NI.push(bi); }
    }
    function seg(k, cut) {
      var i0 = NI[k], i1 = k === NN - 1 ? NI[0] + LOOP.length : NI[k + 1], out = [], i;
      for (i = i0; i <= i1; i++) out.push(LOOP[i % LOOP.length]);
      if (!cut) return out;
      var L = 0, acc = [0]; for (i = 1; i < out.length; i++) { L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); acc.push(L); }
      /* Abstand zum Kästchen: waagerecht halbe Breite, senkrecht halbe Höhe, plus Luft für die Pfeilspitze */
      function cw(n, a, b) { var hw = Math.round(Math.max(CN[n].length * 6.3 + 18, 58)) / 2, dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]); return (dx > dy ? hw : 17) + 9; }
      var m = Math.min(6, out.length - 1), c0 = cut === true ? cw(k, out[0], out[m]) : cut, c1 = cut === true ? cw((k + 1) % NN, out[out.length - 1 - m], out[out.length - 1]) : cut;
      return out.filter(function (q, i) { return acc[i] >= c0 && acc[i] <= L - c1; });
    }
    function along(pts, f) {
      var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var d = f * L[L.length - 1]; for (i = 1; i < pts.length; i++) if (L[i] >= d) { var q = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q]; }
      return pts[pts.length - 1];
    }
    function nodeChip(p, k) {
      var a = mk('g', {}, p), s = CN[k], w = Math.round(Math.max(s.length * 6.3 + 18, 58)), dots = [], j;
      mk('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 12, fill: '#F8FAFC', stroke: '#64748B', 'stroke-width': 1.6 }, a);
      tx(a, 0, -2, s, 'ov3c').setAttribute('fill', '#1E293B');
      for (j = 0; j < 5; j++) dots.push(mk('circle', { cy: 9, r: 2.6, stroke: '#fff', 'stroke-width': 0.8 }, a));
      a.dots = dots; a.w = w; setDots(a, CCOMP[k]); return a;
    }
    function setDots(a, comp) {
      a.dots.forEach(function (d, j) {
        if (j >= comp.length) { d.setAttribute('opacity', 0); return; }
        d.setAttribute('opacity', 1); d.setAttribute('fill', DOT[comp[j]]); d.setAttribute('cx', ((j - (comp.length - 1) / 2) * 6.5).toFixed(1));
      });
    }
    /* Kofaktoren je Schritt (pro 3 CO₂) */
    var CF = [{ i: ['3 CO₂', 'co2'], o: null }, { i: ['6 ATP', 'atp'], o: ['6 ADP', 'adp'] }, { i: ['6 NADPH', 'nadh'], o: ['6 NADP⁺', 'nad'], x: ['6 Pᵢ', 'adp'] },
      { i: null, o: ['1 G3P', 'pyr'] }, { i: ['3 ATP', 'atp'], o: ['3 ADP', 'adp'] }];
    function stopFx() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; if (fx) while (fx.firstChild) fx.removeChild(fx.firstChild); }
    function an(el, kf, o) { if (el.animate) anims.push(el.animate(kf, o)); }
    function trp(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function onArc(o, f0, f1, lab, cl, t0, dur) {
      var P = o.path, L = P && P.getTotalLength ? P.getTotalLength() : 0, kf = [], n = 14, j2;
      if (!L) return;
      for (j2 = 0; j2 <= n; j2++) { var q = P.getPointAtLength(L * (f0 + (f1 - f0) * j2 / n)); kf.push({ transform: trp([q.x, q.y]), offset: j2 / n }); }
      var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 11 : 8;
      mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
      tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]); g.style.opacity = 0;
      an(g, kf, { duration: dur, delay: t0, easing: 'ease-in-out', fill: 'both' });
      an(g, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: dur, delay: t0, fill: 'both' });
    }
    function draw(o, t0, t1) {
      an(o.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t0, duration: t1 - t0, easing: 'ease-in-out', fill: 'both' });
      an(o.head, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 150, duration: 250, fill: 'both' });
      if (o.o) an(o.o, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 250, duration: 400, fill: 'both' });
    }
    var BC = ['#E8590C', '#B3440A', '#fff'], BP = ['#FCE7A6', '#B7791F', '#4A3300'], BE = ['#2563EB', '#1E40AF', '#fff'];
    var EN = !!(window.I18N && I18N.lang === 'en');
    /* Kurzfassung für Shorts (window.__SHORT): eigene, kürzere Sprechertexte, kurzer Einstieg, keine Einblendungen der App (Untertitel kommen beim Schnitt dazu) */
    var SHORT = !!window.__SHORT;
    if (PA.voice && !EN) box._vo = SHORT ? PA.voice('calvin-sh-de', [5.69, 9.59, 5.43, 5.75, 3.27, 7.55, 5.88, 4.57]) : PA.voice('calvin-de', [8.65, 10.08, 7.68, 10.06, 7.68, 8.23, 9.20, 16.85]);
    function von() { return !!(box._vo && box._vo.on()); }
    box._rest = SHORT ? 250 : 1500; box._zd = function () { return von() ? (SHORT ? 5000 : 3000) : 500; };
    if (SHORT) box._zms = 2000;
    /* zu „aus Kohlenstoffdioxid Zucker“ ploppen CO₂ auf, dann Zucker */
    box._pops = function () { return !von() || SHORT ? null : [{ label: 'CO₂', fill: '#E8590C', stroke: '#B3440A', ink: '#fff', w: 46, h: 24, fs: 13, k: window.__LS ? 0.55 : 1, t: [6.75, 6.95, 7.15], out: 8.0, pos: [[0.3, 0.6], [0.5, 0.66], [0.7, 0.6]] },
      { label: T('Zucker'), fill: '#D6ECFA', stroke: '#2B7BB0', ink: '#17506F', w: 70, h: 26, fs: 14, k: window.__LS ? 0.55 : 1, t: [8.05], out: 9.4, pos: [[0.5, 0.52]] }]; };
    box._cap = function () { return !von() || SHORT ? null : { w: ['Was', 'passiert', 'eigentlich', 'im', 'Calvin-Zyklus?'], t: [0.03, 0.25, 0.6, 1.08, 1.24], hi: 4 }; };
    function DT(k) { var b = k === 3 ? 4600 : 3800; if (SHORT && von()) return Math.max(1800, Math.min(9000, box._vo.d[k + 1] * 1000 - 700)); return von() ? Math.max(b, Math.min(6000, box._vo.d[k + 1] * 600)) : b; }
    function T2(i) { return 450 + DT(i) + 50; }
    function travel(k) {
      stopFx();
      if (!fx || !fx.animate) return;
      var D = DT(k), pts = seg(k), kf = [], n = 16, j;
      for (j = 0; j <= n; j++) kf.push({ transform: trp(along(pts, j / n)), offset: j / n });
      var tv = mk('g', {}, fx), ga = nodeChip(tv, k), gb = nodeChip(tv, (k + 1) % NN);
      an(tv, kf, { duration: D, easing: 'ease-in-out', fill: 'both' });
      an(ga, [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.58 }, { opacity: 0 }], { duration: D, fill: 'both' });
      an(gb, [{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: D, fill: 'both' });
      var c = cofs[k]; if (!c) return;
      var a0 = 0.02 * D, a1 = 0.36 * D, b0 = 0.62 * D, b1 = 0.3 * D;
      if (k === 0) { onArc(c, 0, 1, 'CO₂', BC, a0, 0.45 * D); draw(c, a0, 0.47 * D); }
      if (k === 1 || k === 4) { onArc(c, 0.05, 0.5, 'P', BP, a0, a1); draw(c, a0, b0 + b1); }
      if (k === 2) { onArc(c, 0.05, 0.5, 'e⁻', BE, a0, a1); onArc(c, 0.05, 0.5, 'e⁻', BE, a0 + 0.05 * D, a1); draw(c, a0, b0 + b1); }
      if (k === 3) draw(c, 0.35 * D, 0.75 * D);
    }
    var CALHO = { lab: [['Cytosol', [110, 176], 700], ['Stroma', [236, 354], 700], ['Stärke', [140, 368], 10200, 'sa-hl2']], img: [['img/sugar.webp', [250, 158], 13600, 40]],
      tag: [['Lichtreaktion', [180, 226], 3500]], fl: [[1, [180, 262], 1400], [3, [92, 262], 1600], [2, [268, 262], 1800], [0, [140, 344], 8000], [0, [250, 186], 11800]] };
    function calHo(svg, cd) { return chlHo(svg, cd, CALHO); }
    engine(box, {
      H: H, W: function (full) { return full && window.__LS ? 960 : 360; }, label: 'Animation des Calvin-Zyklus im Stroma',
      steps: [['RubisCO: CO₂-Fixierung', '<b>3 CO₂</b> werden an <b>3 RuBP</b> (C₅) gebunden. Das C₆-Zwischenprodukt zerfällt sofort in <b>6 × 3-PGA</b> (C₃).'],
        ['Phosphoglycerat-Kinase', '<b>6 ATP → 6 ADP</b>: 3-PGA wird zu <b>1,3-Bisphosphoglycerat</b> phosphoryliert.'],
        ['GAP-Dehydrogenase: Reduktion', '<b>6 NADPH → 6 NADP⁺</b>: Reduktion zu <b>6 G3P</b>, dabei werden 6 Pᵢ frei.'],
        ['Regeneration: 1 G3P geht raus', '<b>1 G3P</b> verlässt den Zyklus und wird zu Zucker. Aus den übrigen <b>5 G3P</b> (15 C) entstehen <b>3 Ru5P</b> (15 C).'],
        ['Phosphoribulokinase: RuBP zurück', '<b>3 ATP → 3 ADP</b>: Ru5P wird zu <b>RuBP</b>. Der Zyklus ist geschlossen.'],
        ['Bilanz pro 3 CO₂', '<b>3 CO₂</b>, <b>9 ATP</b> und <b>6 NADPH</b> ergeben <b>1 G3P</b>. Für 1 Glucose läuft das 2-mal.'],
        ['Wie geht es weiter?', '<b>ADP</b>, <b>Pᵢ</b> und <b>NADP⁺</b> gehen zurück zur Lichtreaktion an der Thylakoidmembran. Aus <b>G3P</b> entsteht Glucose: gespeichert als <b>Stärke</b> oder als <b>Saccharose</b> in die Pflanze verschickt.']],
      marks: { 5: '✓', 6: '→' },
      leg: function () { return '<i class="sa-dot"></i>' + T('C aus RuBP') + ' <i class="sa-dot b"></i>' + T('C aus CO₂') + '<br>' + T('Die Zahlen gelten pro 3 CO₂: Daraus entsteht netto 1 G3P.'); },
      dur: function (i) { return i >= 6 ? 11500 : i >= 5 ? 6000 : T2(i) + 1500; },
      voDur: function (i, a) { if (SHORT) return i >= 6 ? a + 350 : i === 5 ? Math.max(a + 700, 4600) : Math.max(T2(i) + 150, a + 300); return i >= 6 ? Math.max(11500, a + 800) : i >= 5 ? Math.max(6000, a + 600) : Math.max(T2(i) + 450, a + 450); },
      t2: function (i) { return SHORT && i >= 5 ? 1500 : T2(i); }, /* Kurzfassung: Bilanzkarte baut sich zügig auf, damit die Produkte sichtbar sind, solange der Satz läuft */
      build: function (svg, full) {
        stopFx(); nodes = []; arcs = []; cofs = []; tags = []; grays = [];
        LS = !!(full && window.__LS);
        var HH = H(full); AXL = LS ? 60 : 100; AXR = LS ? 280 : 246; var MX = (AXL + AXR) / 2; S = LS ? 205 : full ? 150 : 130; TOP = full ? 196 : 176; RC = 40; YT = TOP - RC; YB = TOP + 2 * S + RC;
        /* Querformat: um 90° im Uhrzeigersinn gedreht (rechte Spalte → obere Reihe, linke Spalte → untere Reihe) */
        LCX = (YT + YB) / 2; ROT = LS ? function (p) { return [p[1] - LCX + 480, MX - p[0] + 305]; } : function (p) { return p; };
        buildLoop();
        var root = svg; mk('rect', LS ? { x: -20, y: -20, width: 1000, height: 600, fill: '#EEF7E6' } : { x: -20, y: -20, width: 400, height: 2000, fill: '#EEF7E6' }, root);
        pop = popup(LS ? mk('g', { transform: 'translate(300 0)' }, root) : root, LS ? 30 : full ? 74 : 64);
        flow = mk('g', {}, root); svg = flow;
        var k;
        for (k = 0; k < NN; k++) {
          var pp = seg(k, true), d0 = 'M' + pp.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
          var gl = mk('path', { d: d0, fill: 'none', class: 'sa-ar sa-tg' }, svg);
          var e1 = pp[pp.length - 1], e0 = pp[pp.length - 3], an2 = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) * 180 / Math.PI;
          grays.push([gl, mk('path', { d: 'M-7 -5 L0 0 L-7 5', transform: 'translate(' + e1[0].toFixed(1) + ' ' + e1[1].toFixed(1) + ') rotate(' + an2.toFixed(1) + ')', fill: 'none', class: 'sa-ar sa-tg' }, svg)]);
          arcs.push(mk('path', { d: d0, class: 'sa-arc' }, svg));
        }
        function wd(l) { return Math.round(T(l[0]).length * 6 + 14); }
        var DY = full ? 17 : 13, GAPX = 40;
        /* Kofaktor-Bogen wie im Citratzyklus; ohne Edukt: gerader Pfeil nach außen */
        function tcof(side, ax, my, dir, inp, out) {
          var g = mk('g', { class: 'sa-cf f' }, svg), o = { g: g, i: null, o: null }, wi = inp ? wd(inp) : 0, wo = out ? wd(out) : 0, pi, po, s0, s1, C, d;
          function f(q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
          if (side === 'L' || side === 'R') {
            var sg = side === 'L' ? -1 : 1, edge = ax + sg * GAPX;
            if (!out) { pi = [edge + sg * wi / 2, my]; s0 = [edge - sg * 2, my]; s1 = [ax + sg * 5, my]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else if (!inp) { po = [edge + sg * wo / 2, my]; s0 = [ax + sg * 5, my]; s1 = [edge - sg * 3, my]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else {
              pi = [edge + sg * wi / 2, my - dir * DY]; po = [edge + sg * wo / 2, my + dir * DY]; C = [ax + sg * 2, my];
              s0 = [edge - sg * 2, pi[1]]; s1 = [edge - sg * 4, po[1]]; d = 'M' + f(s0) + ' Q' + f(C) + ' ' + f(s1);
            }
          } else {
            var sv = side === 'T' ? -1 : 1, yy = my + sv * 36;
            if (!out) { pi = [ax, yy]; s0 = [ax, yy - sv * 11]; s1 = [ax, my + sv * 5]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else if (!inp) { po = [ax, yy + sv * 4]; s0 = [ax, my + sv * 5]; s1 = [ax, po[1] - sv * 12]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else {
              pi = [ax - dir * 50, yy]; po = [ax + dir * 50, yy]; C = [ax, my + sv * 2];
              s0 = [pi[0] + dir * (wi / 2 + 3), yy]; s1 = [po[0] - dir * (wo / 2 + 4), yy]; d = 'M' + f(s0) + ' Q' + f(C) + ' ' + f(s1);
            }
          }
          o.pi = pi || po; o.po = po || pi;
          o.path = mk('path', { d: d, class: 'sa-cfp', pathLength: 1 }, g);
          var vx = s1[0] - C[0], vy = s1[1] - C[1], vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
          if (C === s0) o.head = mk('path', { d: 'M' + f([s1[0] - 7 * vx + 5 * vy, s1[1] - 7 * vy - 5 * vx]) + ' L' + f(s1) + ' L' + f([s1[0] - 7 * vx - 5 * vy, s1[1] - 7 * vy + 5 * vx]), class: 'sa-cfh' }, g);
          else {
            var bb = (function () { var r = []; [1, -1].forEach(function (q) { var an = q * 2.62, c = Math.cos(an), sn = Math.sin(an); r.push([s1[0] + 8 * (vx * c - vy * sn), s1[1] + 8 * (vx * sn + vy * c)]); }); return side === 'L' ? (r[0][0] < r[1][0] ? r[0] : r[1]) : side === 'R' ? (r[0][0] > r[1][0] ? r[0] : r[1]) : side === 'T' ? (r[0][1] < r[1][1] ? r[0] : r[1]) : (r[0][1] > r[1][1] ? r[0] : r[1]); })();
            o.head = mk('path', { d: 'M' + f(bb) + ' L' + f(s1), class: 'sa-cfh' }, g);
          }
          if (inp) { var gi = mk('g', { transform: 'translate(' + f(pi) + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
          if (out) { var go = mk('g', { transform: 'translate(' + f(po) + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
          o.ex = [];
          o.set = function (st, ph) {
            g.setAttribute('class', 'sa-cf ' + st);
            var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
            if (o.i) o.i.style.opacity = showI ? 1 : 0;
            if (o.o) o.o.style.opacity = showO ? 1 : 0;
            o.ex.forEach(function (e) { e.style.opacity = showO ? 1 : 0; });
            var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
          };
          return o;
        }
        CF.forEach(function (c, k) {
          var o, q;
          if (LS) { /* gedrehte Seiten: T → links, R → oben, B → rechts, L → unten */
            if (k === 0) { q = ROT([MX, YT]); o = tcof('L', q[0], q[1], 1, c.i, null); }
            else if (k <= 2) { q = ROT([AXR, TOP + (k - 0.5) * S]); o = tcof('T', q[0], q[1], 1, c.i, c.o); }
            else if (k === 3) { q = ROT([MX, YB]); o = tcof('R', q[0], q[1], 1, null, c.o); }
            else { q = ROT([AXL, TOP + S]); o = tcof('B', q[0], q[1], -1, c.i, c.o); }
          }
          else if (k === 0) o = tcof('T', MX, YT, 1, c.i, null);
          else if (k <= 2) o = tcof('R', AXR, TOP + (k - 0.5) * S, 1, c.i, c.o);
          else if (k === 3) o = tcof('B', MX, YB, -1, null, c.o);
          else o = tcof('L', AXL, TOP + S, -1, c.i, c.o);
          if (c.x) { var gx = mk('g', { transform: 'translate(' + o.po[0].toFixed(1) + ' ' + (o.po[1] + (LS ? -24 : 24)).toFixed(1) + ')' }, o.g), m = mk('g', { class: 'sa-co' }, gx); mini(m, T(c.x[0]), c.x[1]); o.ex.push(m); }
          if (k === 3) { var lx = LS ? o.po[0] - 8 : MX - 26, ly = LS ? o.po[1] + 34 : YB + 70, lab = tx(o.g, lx, ly, T('→ Zucker'), 'sa-hol'), zi = mk('image', { href: 'img/sugar.webp', x: lx + 46, y: ly - 33, width: 46, height: 46, preserveAspectRatio: 'xMidYMid meet' }, o.g); o.ex.push(lab); o.ex.push(zi); }
          cofs.push(o);
        });
        CN.forEach(function (nm, k) { var p = NP(k), o = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' }, svg), a = mk('g', { class: 'sa-n' }, o); nodeChip(a, k); nodes.push(a); });
        /* die drei Phasen des Zyklus (Fixierung, Reduktion, Regeneration) mittig im Kreislauf */
        /* die drei Phasen (Fixierung, Reduktion, Regeneration) als farbige Marke direkt über dem Namensfeld */
        if (LS) {
          phG = [[1, 'Fixierung', '#C2410C', [128, 372]], [2, 'Reduktion', '#1D4ED8', [480, 118]], [3, 'Regeneration', '#15803D', [480, 494]]].map(function (q) {
            var s2 = q[0] + '  ' + T(q[1]).toUpperCase(), w = s2.length * 7.6 + 26, g = mk('g', { class: 'sa-ph', transform: 'translate(' + q[3][0] + ' ' + q[3][1] + ')' }, root);
            mk('rect', { x: -w / 2, y: -13, width: w, height: 26, rx: 13, fill: q[2] }, g); var tt = tx(g, 0, 5, s2, 'sa-pht'); tt.style.fontSize = '13px'; g.style.transition = 'opacity .5s ease'; g._ls = true; return g;
          });
        } else
        phG = [[1, 'Fixierung', '#C2410C'], [2, 'Reduktion', '#1D4ED8'], [3, 'Regeneration', '#15803D']].map(function (q) {
          var py = (full ? 74 : 64) - 38, s2 = T('Phase {n}', { n: q[0] }).toUpperCase() + '  ' + T(q[1]).toUpperCase(), w = s2.length * 6.9 + 22;
          var g = mk('g', { class: 'sa-ph', transform: 'translate(180 ' + py + ')' }, root);
          mk('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11, fill: q[2] }, g); tx(g, 0, 4, s2, 'sa-pht'); g.style.opacity = 0; return g;
        });
        CENZ.forEach(function (en, k) {
          var s2 = T(en), l1 = s2, l2 = '', c = -1;
          if (s2.indexOf('|') > 0) { l1 = s2.split('|')[0]; l2 = s2.split('|')[1]; } else if (s2.length > 15) { c = s2.lastIndexOf('-', 16); if (c < 5) c = s2.lastIndexOf(' ', 16); if (c > 4) { l1 = s2.slice(0, c + 1); l2 = s2.slice(c + 1); if (l1.slice(-1) === ' ') l1 = l1.slice(0, -1); } }
          var lines = l2 ? [l1, l2] : [l1], w = Math.round(Math.max.apply(null, lines.map(function (l) { return l.length; })) * 5.6 + 14), hh = lines.length > 1 ? 26 : 19, x, y, rx;
          if (LS) { var q3 = ROT(k === 0 ? [MX, TOP + 70] : k === 3 ? [MX, TOP + 2 * S - 70] : k < 3 ? [AXR - 48, TOP + (k - 0.5) * S] : [AXL + 48, TOP + S]); x = q3[0]; y = q3[1]; rx = x - w / 2; }
          else if (k === 0) { x = MX; y = TOP + 40; rx = x - w / 2; }
          else if (k === 3) { x = MX; y = TOP + 2 * S - 44; rx = x - w / 2; }
          else if (k < 3) { x = AXR - 9; y = TOP + (k - 0.5) * S; rx = x - w; }
          else { x = AXL + 9; y = TOP + S; rx = x; }
          var g = mk('g', { class: 'sa-e hid' }, svg);
          mk('rect', { x: rx, y: y - hh / 2, width: w, height: hh, rx: 9.5 }, g);
          lines.forEach(function (l, j) { tx(g, rx + w / 2, y + (lines.length > 1 ? (j ? 9 : -2) : 3.8), l); });
          tags.push(g);
        });
        fx = mk('g', { class: 'sa-fx' }, svg);
        svg = root; var gR = null;
        if (LS) {
          var stg = root.parentNode, oo = stg && stg.querySelector('.etc-ov'); if (oo) oo.parentNode.removeChild(oo);
          var ov = mk('svg', { class: 'etc-ov', viewBox: '0 0 900 506', preserveAspectRatio: 'xMidYMid meet' }); ov.style.overflow = 'visible'; stg.appendChild(ov);
          ov.bg = mk('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: '#EEF7E6' }, ov); ov.bg.style.transition = 'opacity .5s ease'; ov.bg.style.opacity = 0; box._lsov = ov;
          var gL = mk('g', { transform: 'translate(70 0)' }, ov); mk('rect', { width: 0, height: 0, fill: '#EEF7E6' }, gL); gL._wide = true; svg = gL; gR = mk('g', { transform: 'translate(470 0)' }, ov);
        } else box._lsov = null;
        cd = card(svg, LS ? 60 : full ? 110 : 90, LS ? 494 : HH - 14, 'Bilanz pro 3 CO₂', [['3 CO₂', 'co2'], ['9 ATP', 'atp'], ['6 NADPH', 'nadh'], ['5 H₂O', 'h2o']],
          [['1 G3P', 'pyr'], ['9 ADP', 'adp'], ['6 NADP⁺', 'nad'], ['8 Pᵢ', 'adp']], 'für 1 Glucose läuft der Zyklus 2-mal');
        if (LS) { var cdp = { y0: cd.y0, y1: cd.y1, bgc: cd.bgc, outs: cd.outs.map(function (o) { return { a: o.a, x: o.x - 400, y: o.y }; }) }; ho = calHo(gR, cdp); }
        else ho = calHo(svg, cd, full);
      },
      apply: function (i, ph) {
        var bil = i >= 5;
        if (phG) { var q = PHN[i]; phG.forEach(function (g, k) { g.style.opacity = g._ls ? (bil ? 0 : !q || (i === 0 && ph === 0) ? 1 : q[0] === k + 1 ? 1 : 0.4) : q && q[0] === k + 1 ? 1 : 0; }); }
        cd.set(bil, i >= 6 ? 2 : ph); ho.set(i >= 6);
        if (box._lsov) box._lsov.bg.style.opacity = i >= 6 || (i === 5 && ph >= 1) ? 1 : 0;
        if (LS && i >= 6) { cd.undim(); cd.style.transition = 'opacity .4s .9s'; cd.style.opacity = 0.4; } else if (i >= 6) cd.dim(); else cd.undim();
        if (!bil && ph === 1) travel(i); else stopFx();
        nodes.forEach(function (a, k) {
          var st;
          if (bil) st = 'p'; else if (ph < 2 && k === i) st = 'h'; else if (ph === 2 && k === (i + 1) % NN) st = 'h'; else st = k <= i || k === 0 ? 'p' : 'f';
          a.setAttribute('class', 'sa-n ' + st);
        });
        arcs.forEach(function (p, k) { var on = !bil && k === i && ph >= 1; p.setAttribute('class', 'sa-arc sa-arcz' + (on ? ' on' : '')); grays[k].forEach(function (e) { e.style.opacity = on ? 0 : 1; }); });
        cofs.forEach(function (o, k) { o.set(bil || k < i ? 'p' : k === i ? 'h' : 'f', ph); });
        tags.forEach(function (g, k) { g.setAttribute('class', 'sa-e ' + (!bil && k === i && ph >= 1 ? 'on' : 'hid')); });
        if (bil) pop.hide(); else if (i === 0 && ph === 0) pop.set('Calvin-Zyklus', '', true); else if (ph < 2) pop.set(CNF[i], CC[i], false); else pop.set(CNF[(i + 1) % NN], CC[(i + 1) % NN], true);
      }
    });
  };

  /* ================= Citratzyklus ================= */
  var TN = [_('Oxalacetat', 'Oxaloacetate'), _('Citrat', 'Citrate'), _('Isocitrat', 'Isocitrate'), _('α-Ketoglutarat', 'α-Ketoglutarate'), _('Succinyl-CoA', 'Succinyl-CoA'), _('Succinat', 'Succinate'), _('Fumarat', 'Fumarate'), _('Malat', 'Malate')];
  var TC = ['C₄', 'C₆', 'C₆', 'C₅', 'C₄', 'C₄', 'C₄', 'C₄'];
  var TCOMP = ['dddd', 'ddddbb', 'ddddbb', 'dddbb', 'ddbb', 'ddbb', 'ddbb', 'ddbb'];
  var TENZ = [_('Citrat-Synthase', 'Citrate synthase'), _('Aconitase', 'Aconitase'), _('Isocitrat-Dehydrogenase', 'Isocitrate dehydrogenase'), _('α-Ketoglutarat-Dehydrogenase', 'α-Ketoglutarate dehydrogenase'),
    _('Succinyl-CoA-Synthetase', 'Succinyl-CoA synthetase'), _('Succinat-Dehydrogenase', 'Succinate dehydrogenase'), _('Fumarase', 'Fumarase'), _('Malat-Dehydrogenase', 'Malate dehydrogenase')];
  var TCH = [[[['Acetyl-CoA', 'ac', 'bb'], ['H₂O', 'h2o']], [['CoA-SH', 'coa']]], [[], []], [[['NAD⁺', 'nad']], [['NADH', 'nadh'], ['CO₂', 'co2', 'd']]], [[['NAD⁺', 'nad'], ['CoA-SH', 'coa']], [['NADH', 'nadh'], ['CO₂', 'co2', 'd']]],
    [[['GDP + Pᵢ', 'adp']], [['GTP', 'atp'], ['CoA-SH', 'coa']]], [[['FAD', 'fad']], [['FADH₂', 'fadh']]], [[['H₂O', 'h2o']], []], [[['NAD⁺', 'nad']], [['NADH', 'nadh']]]];
  var TT = { co2: [0, 0, 1, 2, 2, 2, 2, 2], nadh: [0, 0, 1, 2, 2, 2, 2, 3], fad: [0, 0, 0, 0, 0, 1, 1, 1], gtp: [0, 0, 0, 0, 1, 1, 1, 1] };
  _('Citratzyklus in der Matrix', 'Citric acid cycle in the matrix'); _('Enzym', 'Enzyme');
  _('<b>Acetyl</b> (blaue C) + <b>Oxalacetat</b> (dunkle C) → <b>Citrat</b> (C₆), CoA wird frei.', '<b>Acetyl</b> (blue C) + <b>oxaloacetate</b> (dark C) → <b>citrate</b> (C₆), CoA is released.');
  PA.mountTca = function (box) {
    /* Querformat (nur für das Langvideo, window.__LS): Schleife liegt waagerecht, oben links → rechts, unten rechts → links */
    var LS = false, LSOV = null, ROT = function (p) { return p; };
    var flow, sch, nodes, arcs, pop, cd, ho, mn, cofs, fx, tags = [], grays = [], anims = [], H = function (full) { return full ? (window.__LS ? 484 : 640) : 580; };
    /* Geschlossene Schleife in zwei Spalten (wie die Glykolyse): rechts abwärts Citrat … Succinyl-CoA,
       links aufwärts Succinat … Oxalacetat; oben und unten verbinden Bögen die Spalten */
    var AXL, AXR, TOP, S, YT, YB, RC, LOOP = [], NI = [];
    function NP(k) { return ROT(k === 0 ? [AXL, TOP] : k <= 4 ? [AXR, TOP + (k - 1) * S] : [AXL, TOP + (8 - k) * S]); }
    function buildLoop() {
      LOOP = []; var j, a, add = function (x, y) { LOOP.push([x, y]); };
      for (j = 0; j <= 12; j++) { a = Math.PI + j / 12 * Math.PI / 2; add(AXL + RC + RC * Math.cos(a), YT + RC + RC * Math.sin(a)); }
      for (j = 1; j < 40; j++) add(AXL + RC + (AXR - AXL - 2 * RC) * j / 40, YT);
      for (j = 0; j <= 12; j++) { a = -Math.PI / 2 + j / 12 * Math.PI / 2; add(AXR - RC + RC * Math.cos(a), YT + RC + RC * Math.sin(a)); }
      for (j = 1; j < 90; j++) add(AXR, YT + RC + (YB - YT - 2 * RC) * j / 90);
      for (j = 0; j <= 12; j++) { a = j / 12 * Math.PI / 2; add(AXR - RC + RC * Math.cos(a), YB - RC + RC * Math.sin(a)); }
      for (j = 1; j < 40; j++) add(AXR - RC - (AXR - AXL - 2 * RC) * j / 40, YB);
      for (j = 0; j <= 12; j++) { a = Math.PI / 2 + j / 12 * Math.PI / 2; add(AXL + RC + RC * Math.cos(a), YB - RC + RC * Math.sin(a)); }
      for (j = 1; j < 90; j++) add(AXL, YB - RC - (YB - YT - 2 * RC) * j / 90);
      LOOP = LOOP.map(ROT);
      NI = []; for (var k = 0; k < 8; k++) { var p = NP(k), bi = 0, bd = 1e9; LOOP.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; bi = i; } }); NI.push(bi); }
    }
    /* Punkte der Schleife zwischen Zwischenprodukt k und k+1 (mit Abstand an den Enden) */
    function seg(k, cut) {
      var i0 = NI[k], i1 = k === 7 ? NI[0] + LOOP.length : NI[k + 1], out = [], i;
      for (i = i0; i <= i1; i++) out.push(LOOP[i % LOOP.length]);
      if (!cut) return out;
      var L = 0, acc = [0]; for (i = 1; i < out.length; i++) { L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); acc.push(L); }
      return out.filter(function (q, i) { return acc[i] >= cut && acc[i] <= L - cut; });
    }
    function along(pts, f) {
      var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      var d = f * L[L.length - 1]; for (i = 1; i < pts.length; i++) if (L[i] >= d) { var q = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q]; }
      return pts[pts.length - 1];
    }
    function nodeChip(p, k, comp) {
      var a = mk('g', {}, p), s = T(TN[k]), w = Math.round(Math.max(s.length * 6.3 + 18, 50)), dots = [], j;
      mk('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 12, fill: '#F8FAFC', stroke: '#64748B', 'stroke-width': 1.6 }, a);
      var tt = tx(a, 0, -2, '', 'ov3c'), li = s.indexOf('α-') === 0 ? 2 : 0; tt.setAttribute('fill', '#1E293B');
      [s.slice(0, li), s.charAt(li), s.slice(li + 1)].forEach(function (q, n) { if (!q) return; var sp = mk('tspan', n === 1 ? { class: 'sa-l1' } : {}, tt); sp.textContent = q; });
      for (j = 0; j < 6; j++) dots.push(mk('circle', { cy: 9, r: 2.6, stroke: '#fff', 'stroke-width': 0.8 }, a));
      a.dots = dots; a.w = w; if (comp != null) setDots(a, comp); return a;
    }
    function setDots(a, comp) {
      a.dots.forEach(function (d, j) {
        if (j >= comp.length) { d.setAttribute('opacity', 0); return; }
        d.setAttribute('opacity', 1); d.setAttribute('fill', DOT[comp[j]]); d.setAttribute('cx', ((j - (comp.length - 1) / 2) * 6.5).toFixed(1));
      });
    }
    function compOf(k, first) { return k === 0 ? (first ? 'dddd' : 'ddbb') : TCOMP[k]; }
    /* Kofaktor-Bogen mit freien Punkten: A (Start), C (Kontrollpunkt am Ring), B (Ende) */
    function edge(c, w, h, to) { var dx = to[0] - c[0], dy = to[1] - c[1], s = Math.min(Math.abs((w / 2 + 2) / (dx || 1e-6)), Math.abs((h / 2 + 2) / (dy || 1e-6))); return [c[0] + dx * s, c[1] + dy * s]; }
    /* Kofaktor-Bogen, überall gleich gebaut: von der Edukt-Kapsel zum Reaktionspfeil (berührt ihn bei Cp)
       und weiter zur Produkt-Kapsel; die Spitze endet mit Abstand vor der Kapsel. ax: 'v' senkrechter, 'h' waagerechter Pfeil */
    function gcof(p, A, Cp, B, inp, out, ax) {
      var g = mk('g', { class: 'sa-cf f' }, p), o = { g: g, i: null, o: null, pi: A || Cp, po: B || Cp }, GAP = 5;
      var wi = inp ? Math.round(T(inp[0]).length * 6 + 14) : 0, wo = out ? Math.round(T(out[0]).length * 6 + 14) : 0;
      function face(c, w, gap) { /* Kante der Kapsel, die zum Pfeil zeigt */
        if (ax === 'v') return [c[0] + (Cp[0] > c[0] ? 1 : -1) * (w / 2 + gap), c[1]];
        return [c[0], c[1] + (Cp[1] > c[1] ? 1 : -1) * (8.5 + gap)];
      }
      function ctl(e) { return ax === 'v' ? [Cp[0], e[1]] : [e[0], Cp[1]]; }
      var s0 = inp ? face(A, wi, 2) : null, s1 = out ? face(B, wo, GAP) : null, d, k2, tip;
      function f(q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
      if (s0 && s1) { k2 = ctl(s1); d = 'M' + f(s0) + ' Q' + f(ctl(s0)) + ' ' + f(Cp) + ' Q' + f(k2) + ' ' + f(s1); tip = s1; }
      else if (s1) { k2 = ctl(s1); d = 'M' + f(Cp) + ' Q' + f(k2) + ' ' + f(s1); tip = s1; }
      else { k2 = [(s0[0] + Cp[0]) / 2, (s0[1] + Cp[1]) / 2]; d = 'M' + f(s0) + ' Q' + f(k2) + ' ' + f(Cp); tip = Cp; }
      o.path = mk('path', { d: d, class: 'sa-cfp', pathLength: 1 }, g);
      var vx = tip[0] - k2[0], vy = tip[1] - k2[1], vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
      function barb(sg) { var an = sg * 2.62, c = Math.cos(an), sn = Math.sin(an); return [tip[0] + 8 * (vx * c - vy * sn), tip[1] + 8 * (vx * sn + vy * c)]; }
      var b1 = barb(1), b2 = barb(-1), ref = s1 ? Cp : (s0 || Cp), dd = function (b) { return Math.hypot(b[0] - ref[0], b[1] - ref[1]); }, bb = (s1 ? dd(b1) > dd(b2) : dd(b1) < dd(b2)) ? b1 : b2;
      o.head = mk('path', { d: 'M' + f(bb) + ' L' + f(tip), class: 'sa-cfh' }, g);
      if (inp) { var gi = mk('g', { transform: 'translate(' + f(A) + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
      if (out) { var go = mk('g', { transform: 'translate(' + f(B) + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
      o.set = function (st, ph) {
        g.setAttribute('class', 'sa-cf ' + st);
        var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
        if (o.i) o.i.style.opacity = showI ? 1 : 0;
        if (o.o) o.o.style.opacity = showO ? 1 : 0;
        var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
      };
      return o;
    }
    function pill(p, pos, lab) { var g = mk('g', { class: 'sa-cf f' }, p), gi = mk('g', { transform: 'translate(' + pos[0].toFixed(1) + ' ' + pos[1].toFixed(1) + ')' }, g), a = mk('g', { class: 'sa-ci' }, gi); mini(a, T(lab[0]), lab[1]); return { g: g, i: a, pi: pos, set: function (st, ph) { g.setAttribute('class', 'sa-cf ' + st); a.style.opacity = st !== 'f' && (st !== 'h' || ph >= 1) ? 1 : 0; } }; }
    /* Kofaktoren je Schritt: rein, raus, gerade abgehend (CO₂) */
    var CF = [{ i: [['Acetyl-CoA', 'ac'], ['H₂O', 'h2o']], o: [['CoA-SH', 'coa']] }, null,
      { i: [['NAD⁺', 'nad']], o: [['NADH', 'nadh']], x: ['CO₂', 'co2'] }, { i: [['NAD⁺ + CoA', 'nad']], o: [['NADH', 'nadh']], x: ['CO₂', 'co2'] },
      { i: [['GDP + Pᵢ', 'adp']], o: [['GTP', 'atp'], ['CoA-SH', 'coa']] }, { i: [['FAD', 'fad']], o: [['FADH₂', 'fadh']] }, { i: [['H₂O', 'h2o']], o: [] }, { i: [['NAD⁺', 'nad']], o: [['NADH', 'nadh']] }];
    var EN = !!(window.I18N && I18N.lang === 'en');
    if (PA.voice) box._vo = EN ? PA.voice('tca-en', [22.16, 8.05, 3.17, 7.20, 9.10, 6.31, 7.84, 3.04, 7.60, 10.56, 18.17]) : PA.voice('tca-de', [21.34, 7.24, 3.39, 7.13, 8.59, 6.03, 8.24, 3.28, 7.73, 9.76, 18.53]);
    function von() { return !!(box._vo && box._vo.on()); }
    /* Zeitpunkte im Schema (s nach Ende des Zooms), passend zur Einleitung */
    var SCHT = EN ? { w0: 5.29, wd: [0, 0.25, 0.43, 0.72, 1.0, 1.3, 1.5, 1.75], rows: [8.15, 9.00, 10.10, 11.54, 13.09, 14.10, 14.99, 15.99], brk: 1400 } : { brk: 1000, out: [5.68, 7.08, 8.48, 10.08], oaa: 3.38, w0: 4.78, wd: [0, 0.45, 0.8, 1.26, 1.46, 1.8, 2.01, 2.3], p1: 0, rows: [7.80, 8.67, 9.74, 11.25, 12.47, 13.55, 14.34, 15.20] };
    var HTT = EN ? [3200, 8870, 11380, 15790] : [3200, 8300, 10870, 15360];
    function DT(k) { var b = k === 0 || k === 4 ? 4200 : 3600; return von() ? Math.max(b, Math.min(6000, box._vo.d[k + 1] * 700)) : b; }
    var OFF0 = 1700; /* Schema aus (0,5 s), Zyklus ein (0,7 s), dann 0,5 s Ruhe vor dem ersten Schritt */
    function T2(i) { return i >= 8 ? 1500 : 450 + DT(i) + 50 + (i === 0 ? OFF0 : 0); }
    function stopFx() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; if (fx) while (fx.firstChild) fx.removeChild(fx.firstChild); }
    var aOff = 0;
    function an(el, kf, o) { if (!el.animate) return; if (aOff) { o = Object.assign({}, o); o.delay = (o.delay || 0) + aOff; if (!o.fill) o.fill = 'both'; } anims.push(el.animate(kf, o)); }
    function trp(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function fly(from, to, lab, cl, t0, dur) {
      var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 11 : 8;
      mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
      tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]); g.style.opacity = 0;
      an(g, [{ transform: trp(from), opacity: 0 }, { transform: trp(from), opacity: 1, offset: 0.15 }, { transform: trp(to), opacity: 1, offset: 0.85 }, { transform: trp(to), opacity: 0 }], { duration: dur, delay: t0, easing: 'ease-in-out', fill: 'both' });
    }
    var BE = ['#2563EB', '#1E40AF', '#fff'], BC = ['#E8590C', '#B3440A', '#fff'], BW = ['#BAE6FD', '#0284C7', '#0C4A6E'], BA = ['#A68AEE', '#6B46C1', '#fff'], BP = ['#FCE7A6', '#B7791F', '#4A3300'];
    /* Kurzes Schema vorweg: Acetyl-CoA geht in den Zyklus, heraus kommen 2 CO₂, 3 NADH, FADH₂ und GTP; Oxalacetat ist danach wieder da */
    /* Merkspruch-Zeile oben: erscheint im Schema Wort für Wort, im Zyklus leuchtet jeweils das passende Wort mit dem Anfangsbuchstaben der Kapsel auf */
    var mnw = [], mnG;
    function drawMn(root, full) {
      var EN = window.I18N && I18N.lang === 'en', W2 = EN ? ['Can', 'I', 'Keep', 'Selling', 'Substances', 'For', 'Money,', 'Officer?'] : ['Citronen', 'im', 'Koma', 'sind', 'super', 'für', 'meine', 'Oma'];
      mnG = mk('g', { class: 'sa-mnl' }, root); mnw = [];
      var fs = EN ? 12 : 13.5, y = full ? 122 : 104, sp = 5, ws = W2.map(function (w) { var t = mk('text', { y: y }, mnG); t.style.fontSize = fs + 'px'; var a = mk('tspan', { class: 'sa-l1' }, t); a.textContent = w.charAt(0); var b = mk('tspan', {}, t); b.textContent = w.slice(1); return t; });
      ws.forEach(function (t) { t.style.textAnchor = 'start'; });
      function meas() { return ws.map(function (t) { return t.getComputedTextLength ? t.getComputedTextLength() : 40; }); }
      var lens = meas(), tot = lens.reduce(function (a, b) { return a + b; }, 0) + sp * (ws.length - 1);
      if (tot > 324) { var f2 = (fs * 324 / tot).toFixed(2); ws.forEach(function (t) { t.style.fontSize = f2 + 'px'; }); lens = meas(); tot = lens.reduce(function (a, b) { return a + b; }, 0) + sp * (ws.length - 1); }
      var x = 180 - tot / 2;
      ws.forEach(function (t, k) { t.style.textAnchor = 'start'; t.setAttribute('x', x.toFixed(1)); x += lens[k] + sp; t.style.transformBox = 'fill-box'; t.style.transformOrigin = 'center'; });
      mnw = ws;
    }
    function drawSch(root, full) {
      sch = mk('g', { class: 'sa-fd' }, root); sch.an = [];
      var cx = 150, cy = full ? 330 : 300, r = full ? 62 : 54, sg1 = mk('g', { style: 'display:none' }, sch), g = mk('g', {}, sg1); sch.p1 = sg1; sch.cyc = g;
      sch.ring = mk('path', { d: 'M' + (cx + r * Math.sin(0.35)).toFixed(1) + ' ' + (cy - r * Math.cos(0.35)).toFixed(1) + ' A' + r + ' ' + r + ' 0 1 1 ' + (cx - r * Math.sin(0.35)).toFixed(1) + ' ' + (cy - r * Math.cos(0.35)).toFixed(1), fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.4, 'stroke-linecap': 'round', pathLength: 1 }, g);
      /* Spitze am Ende des Bogens (oben links), zeigt im Uhrzeigersinn weiter */
      var th = -0.35, hx = cx + r * Math.sin(th), hy = cy - r * Math.cos(th), tvx = Math.cos(th), tvy = Math.sin(th);
      function bp(q) { var c = Math.cos(q), sn = Math.sin(q), bx = -tvx * c + tvy * sn, by = -tvx * sn - tvy * c; return (hx + 9 * bx).toFixed(1) + ' ' + (hy + 9 * by).toFixed(1); }
      sch.rh = mk('path', { d: 'M' + bp(0.5) + ' L' + hx.toFixed(1) + ' ' + hy.toFixed(1) + ' L' + bp(-0.5), fill: 'none', stroke: '#94A3B8', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      var lab = tx(g, cx, cy + 5, T('Citratzyklus'), 'sa-schl'); sch.lab = lab;
      var ga0 = mk('g', { transform: 'translate(' + cx + ' ' + (cy - r - (full ? 74 : 62)) + ')' }, sg1), ga = mk('g', {}, ga0); chip(ga, T('Acetyl-CoA'), 'ac', 'bb'); sch.a = ga;
      sch.ain = mk('path', { d: 'M' + cx + ' ' + (cy - r - (full ? 60 : 48)) + 'V' + (cy - r - 6) + 'm-5 -7 5 7 5 -7', fill: 'none', class: 'sa-ar' }, sg1);
      var go = mk('g', { transform: 'translate(' + cx + ' ' + (cy + r + 30) + ')' }, sg1); nodeChip(go, 0, 'dddd'); sch.o = go;
      var outs = [['2 CO₂', 'co2'], ['3 NADH', 'nadh'], ['FADH₂', 'fadh'], ['GTP', 'atp']], x0 = cx + r + 22, xp = cx + r + 78, sp = full ? 38 : 32;
      sch.outs = outs.map(function (o, k) {
        var y = cy + (k - 1.5) * sp, q = mk('g', {}, sg1);
        mk('path', { d: 'M' + x0 + ' ' + y + 'H' + (xp - 30) + 'm-7 -5 7 5 -7 5', fill: 'none', class: 'sa-ar' }, q);
        var m = mk('g', { transform: 'translate(' + (xp + 4) + ' ' + y + ')' }, q); mini(m, T(o[0]), o[1]); return q;
      });
      /* Zum Satz „Acetyl-CoA wird vollständig abgebaut“: Acetyl-CoA erscheint und zerfällt in 2 CO₂ */
      sch.p0 = mk('g', {}, sch);
      var a0 = mk('g', { transform: 'translate(180 ' + cy + ') scale(1.6)' }, sch.p0), a1 = mk('g', {}, a0); chip(a1, T('Acetyl-CoA'), 'ac', 'bb'); sch.a0 = a1;
      sch.co = [-1, 1].map(function (d) { var m0 = mk('g', { transform: 'translate(' + (180 + d * 70) + ' ' + (cy + 56) + ') scale(1.6)' }, sch.p0), m = mk('g', {}, m0); mini(m, T('CO₂'), 'co2'); return m; });
      /* Zweite Phase: jedes Merkwort neben seinem Zwischenprodukt (Citronen → Citrat …) */
      var EN = window.I18N && I18N.lang === 'en', W2 = EN ? ['Can', 'I', 'Keep', 'Selling', 'Substances', 'For', 'Money,', 'Officer?'] : ['Citronen', 'im', 'Koma', 'sind', 'super', 'für', 'meine', 'Oma'];
      sch.p2 = mk('g', {}, sch); sch.rows = [];
      var ry0 = full ? 196 : 170, rsp = full ? 34 : 30;
      W2.forEach(function (w, k) {
        var node = (k + 1) % 8, nm = T(TN[node]), li = nm.indexOf('α-') === 0 ? 2 : 0, y = ry0 + k * rsp, row = mk('g', { class: 'sa-prow' }, sch.p2);
        var a = mk('text', { x: 168, y: y, class: 'sa-pw' }, row); a.style.textAnchor = 'end';
        var a1 = mk('tspan', { class: 'sa-l1' }, a); a1.textContent = w.charAt(0); var a2 = mk('tspan', {}, a); a2.textContent = w.slice(1).replace(/[,?]$/, '');
        var ar = mk('path', { d: 'M174 ' + (y - 4.5) + 'H190m-5 -4 5 4 -5 4', fill: 'none', class: 'sa-ar' }, row);
        var b = mk('text', { x: 196, y: y, class: 'sa-pw' }, row); b.style.textAnchor = 'start';
        [nm.slice(0, li), nm.charAt(li), nm.slice(li + 1)].forEach(function (q, n) { if (!q) return; var sp2 = mk('tspan', n === 1 ? { class: 'sa-l1' } : {}, b); sp2.textContent = q; });
        sch.rows.push(row);
      });
    }
    var schDone = false, schT0 = 0, popT = 0;
    function schSet(on, ph) {
      if (on && ph === 0) schT0 = performance.now();
      var pb = document.getElementById('pa-play'); if (on && ph >= 1 && pb && pb.textContent === T('Pause') && performance.now() - schT0 > 150) schDone = true; /* nur beim echten Abspielen */
      var show = on && (ph === 0 || !schDone);
      /* erst das Schema ausblenden, dann den Zyklus einblenden */
      flow.style.transitionDelay = show ? '0s' : '.5s'; sch.style.transition = 'opacity .5s ease';
      mnw.forEach(function (w) { w.style.opacity = ''; }); sch.style.opacity = show ? 1 : 0; flow.style.opacity = show ? 0 : 1;
      if (!show) { (sch.wan || []).forEach(function (a) { try { a.cancel(); } catch (e) {} }); sch.wan = []; return; } /* Schema behält beim Ausblenden seinen Stand, die Merkwörter folgen wieder ihrem Zustand */
      sch.an.forEach(function (a) { try { a.cancel(); } catch (e) {} }); sch.an = [];
      if (!sch.animate || ph !== 0) return;
      function A2(el, kf, d, t) { sch.an.push(el.animate(kf, { delay: d, duration: t, fill: 'both', easing: 'ease-in-out' })); }
      (sch.wan || []).forEach(function (a) { try { a.cancel(); } catch (e) {} }); sch.wan = [];
      function A2w(el, kf, d, t) { var x = el.animate(kf, { delay: d, duration: t, fill: 'both', easing: 'ease-in-out' }); sch.wan.push(x); sch.an.push(x); }
      var V0 = von(), t0 = V0 ? 150 : 100;
      var bk = V0 ? SCHT.brk : 1000, Da = bk + 700;
      A2(sch.a0, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.1)', offset: 270 / Da }, { opacity: 1, transform: 'scale(1)', offset: 450 / Da }, { opacity: 1, transform: 'scale(1)', offset: bk / Da }, { opacity: 1, transform: 'scale(1.06) rotate(-3deg)', offset: (bk + 170) / Da }, { opacity: 1, transform: 'scale(1.06) rotate(3deg)', offset: (bk + 340) / Da }, { opacity: 0, transform: 'scale(.3)' }], t0, Da);
      var tc = t0 + (V0 ? SCHT.brk : 1000) + 350, te = V0 ? SCHT.w0 * 1000 - 100 : 2800, Dc = Math.max(1200, te - tc), f1 = 600 / Dc, f2 = 1 - 400 / Dc;
      sch.co.forEach(function (q, k) { var d = k ? 1 : -1; A2(q, [{ opacity: 0, transform: 'translate(' + (-d * 44) + 'px,-35px) scale(.4)' }, { opacity: 1, transform: 'none', offset: f1 }, { opacity: 1, transform: 'none', offset: f2 }, { opacity: 0, transform: 'none' }], tc, Dc); });
      mnw.forEach(function (w, k) { A2w(w, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], von() ? (SCHT.w0 + SCHT.wd[k]) * 1000 - 60 : 300 + k * 260, 340); });
      var V = von();
      /* nach dem Merkspruch: Übersicht ausblenden, Zuordnung Wort für Wort einblenden */
      sch.rows.forEach(function (q, k) { A2(q, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], V ? SCHT.rows[k] * 1000 - 80 : 2800 + k * 380, 400); });
      if (box._zooming) sch.an.forEach(function (a) { a.pause(); a.currentTime = 0; });
    }
    function onArc(o, f0, f1, lab, cl, t0, dur) {
      var P = o.path, L = P && P.getTotalLength ? P.getTotalLength() : 0, kf = [], n = 14, j2;
      if (!L) return;
      for (j2 = 0; j2 <= n; j2++) { var q = P.getPointAtLength(L * (f0 + (f1 - f0) * j2 / n)); kf.push({ transform: trp([q.x, q.y]), offset: j2 / n }); }
      var g = mk('g', { class: 'sa-fl' }, fx), r = lab.length > 2 ? 11 : 8;
      mk('circle', { r: r, fill: cl[0], stroke: cl[1], 'stroke-width': 1.3 }, g);
      tx(g, 0, 3, lab, 'sa-flt').setAttribute('fill', cl[2]); g.style.opacity = 0;
      an(g, kf, { duration: dur, delay: t0, easing: 'ease-in-out', fill: 'both' });
      an(g, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: dur, delay: t0, fill: 'both' });
    }
    function draw(o, t0, t1) {
      an(o.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t0, duration: t1 - t0, easing: 'ease-in-out', fill: 'both' });
      an(o.head, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 150, duration: 250, fill: 'both' });
      if (o.o) an(o.o, [{ opacity: 0 }, { opacity: 1 }], { delay: t1 - 250, duration: 400, fill: 'both' });
    }
    function travel(k) {
      stopFx();
      if (!fx || !fx.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      aOff = k === 0 ? OFF0 : 0;
      var D = DT(k), pts = seg(k), kf = [], n = 16, j;
      for (j = 0; j <= n; j++) kf.push({ transform: trp(along(pts, j / n)), offset: j / n });
      var tv = mk('g', {}, fx), ga = nodeChip(tv, k, compOf(k, true)), gb = nodeChip(tv, (k + 1) % 8, compOf((k + 1) % 8, false));
      an(tv, kf, { duration: D, easing: 'ease-in-out', fill: 'both' });
      an(ga, [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.58 }, { opacity: 0 }], { duration: D, fill: 'both' });
      an(gb, [{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: D, fill: 'both' });
      if (k === 1 || k === 6) [ga, gb].forEach(function (g) { g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center'; an(g, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.3 }, { transform: 'rotate(-8deg)', offset: 0.42 }, { transform: 'rotate(8deg)', offset: 0.54 }, { transform: 'rotate(0deg)', offset: 0.66 }, { transform: 'rotate(0deg)' }], { duration: D, fill: 'both' }); });
      var mid = along(pts, 0.5), c = cofs[k];
      if (!c) return;
      var a0 = 0.02 * D, a1 = 0.32 * D, b0 = 0.66 * D, b1 = 0.28 * D;
      if (k === 0) { onArc(c.c, 0, 0.38, 'C₂', BA, a0, a1); if (c.e[0]) fly(c.e[0].pi, [mid[0] - 30, mid[1] - 18], 'H₂O', BW, a0 + 120, a1); onArc(c.c, 0.62, 1, 'CoA', ['#fff', '#64748B', '#334155'], b0, b1); draw(c.c, a0, b0 + b1); }
      if (k === 2 || k === 3 || k === 7) { onArc(c.c, 0.62, 1, 'e⁻', BE, b0, b1); onArc(c.c, 0.62, 1, 'e⁻', BE, b0 + 0.05 * D, b1); draw(c.c, a0, b0 + b1 + 0.05 * D); }
      if ((k === 2 || k === 3) && c.e[0]) fly([c.c.po[0] - 34, c.c.po[1] - 6], c.e[0].pi, 'CO₂', BC, b0 + 0.04 * D, b1);
      if (k === 3) fly([c.c.pi[0] - 30, c.c.pi[1] - 20], [mid[0] + 26, mid[1] - 22], 'CoA', ['#fff', '#64748B', '#334155'], a0, a1);
      if (k === 4) { onArc(c.c, 0.62, 1, 'P', BP, b0, b1); draw(c.c, a0, b0 + b1); }
      if (k === 5) { onArc(c.c, 0.62, 1, 'e⁻', BE, b0, b1); onArc(c.c, 0.62, 1, 'e⁻', BE, b0 + 0.05 * D, b1); draw(c.c, a0, b0 + b1 + 0.05 * D); }
      if (k === 6) onArc(c.c, 0, 0.72, 'H₂O', BW, a0, a1);
    }
    box._rest = 7000; box._zd = function () { return von() ? (EN ? 2960 : 2650) : 500; };
    box._cap = function () { return !von() ? null : EN ? { w: ['What', 'actually', 'happens', 'in', 'the', 'citric', 'acid', 'cycle?'], t: [0.02, 0.46, 1.06, 1.56, 1.66, 1.76, 2.02, 2.18], hi: 5 } : { w: ['Was', 'passiert', 'eigentlich', 'im', 'Citratzyklus?'], t: [0.02, 0.25, 0.62, 1.18, 1.36], hi: 4 }; };
    engine(box, {
      H: H, W: function (full) { return full && window.__LS ? 860 : 360; }, label: 'Animation des Citratzyklus in der Matrix',
      steps: [['Citrat-Synthase: C₂ + C₄ → C₆', '<b>Acetyl</b> (blaue C) + <b>Oxalacetat</b> (dunkle C) → <b>Citrat</b> (C₆), CoA wird frei.'],
        ['Aconitase: Umlagerung', 'Citrat → cis-Aconitat → <b>Isocitrat</b>: Die OH-Gruppe wandert.'],
        ['Isocitrat-Dehydrogenase: 1. CO₂', 'Isocitrat wird oxidiert (<b>NAD⁺ → NADH</b>) und decarboxyliert: <b>CO₂</b> geht ab (C₆ → C₅). Es stammt aus dem Oxalacetat.'],
        ['α-Ketoglutarat-Dehydrogenase: 2. CO₂', '<b>NAD⁺ → NADH</b>, <b>CoA</b> bindet, <b>CO₂</b> geht ab (C₅ → C₄): <b>Succinyl-CoA</b>.'],
        ['Succinyl-CoA-Synthetase: GTP', 'Die Thioesterbindung treibt <b>GDP + Pᵢ → GTP</b> an. CoA wird frei, <b>Succinat</b> entsteht.'],
        ['Succinat-Dehydrogenase: FADH₂', 'Succinat → <b>Fumarat</b> (Doppelbindung), <b>FAD → FADH₂</b>. Zugleich Komplex II der Atmungskette.'],
        ['Fumarase: Wasseranlagerung', 'Wasser wird angelagert: Fumarat → <b>Malat</b>.'],
        ['Malat-Dehydrogenase: Zyklus geschlossen', 'Malat → <b>Oxalacetat</b> (<b>NAD⁺ → NADH</b>). Zyklus geschlossen. Die blauen C sitzen jetzt im Oxalacetat.'],
        ['Bilanz pro Acetyl-CoA', '<b>2 CO₂</b>, <b>3 NADH</b>, <b>1 FADH₂</b>, <b>1 GTP</b>. Pro Glucose das Doppelte.'],
        ['Wie geht es weiter?', '<b>NADH</b> und <b>FADH₂</b> geben ihre Elektronen an die Atmungskette in der inneren Membran. <b>CO₂</b> verlässt Mitochondrium und Zelle und wird ausgeatmet. <b>CoA-SH</b> wird bei der oxidativen Decarboxylierung wieder gebraucht, <b>GTP</b> wird zu ATP.']],
      marks: { 8: '✓', 9: '→' },
      leg: function () { return '<i class="sa-dot"></i>' + T('C aus Oxalacetat') + ' <i class="sa-dot b"></i>' + T('C aus Acetyl-CoA') + '<br>' + T('Im ersten Umlauf gehen die zwei CO₂ aus dem Oxalacetat ab. Die blauen C bleiben im Zyklus und werden erst in späteren Umläufen zu CO₂.'); },
      dur: function (i) { return i === 9 ? 11500 : i >= 8 ? 5500 : T2(i) + 1500; },
      voDur: function (i, a) { return i === 9 ? Math.max(11500, a + 800) : i === 8 ? Math.max(5500, a + 600) : Math.max(T2(i) + 450, a + 450 + (i === 0 ? OFF0 : 0)); },
      t2: function (i) { return T2(i); },
      build: function (svg, full) {
        stopFx(); nodes = []; arcs = []; cofs = []; tags = []; grays = [];
        LS = !!(full && window.__LS);
        var HH = H(full); AXL = LS ? 92 : 102; AXR = LS ? 262 : 240; var MX = (AXL + AXR) / 2; S = LS ? 168 : full ? 110 : 100; TOP = full ? 208 : 184; RC = 40; YT = TOP - RC; YB = TOP + 3 * S + RC;
        /* Drehung um 90° im Uhrzeigersinn: rechte Spalte → obere Reihe, linke Spalte → untere Reihe */
        var LCX = (YT + YB) / 2; ROT = LS ? function (p) { return [p[1] - LCX + 430, MX - p[0] + 256]; } : function (p) { return p; };
        buildLoop();
        var root = svg; mk('rect', LS ? { x: -20, y: -20, width: 920, height: 560, fill: '#FFF4E4' } : { x: -20, y: -20, width: 400, height: 2000, fill: '#FFF4E4' }, root);
        pop = popup(LS ? mk('g', { transform: 'translate(250 0)' }, root) : root, LS ? 30 : full ? 74 : 64);
        flow = mk('g', { class: 'sa-fd' }, root); svg = flow;
        var k, j, MG = 12;
        /* Pfeile zwischen den Zwischenprodukten */
        for (k = 0; k < 8; k++) {
          var pp = seg(k, 21);
          if (LS) { /* Querformat: Pfeile enden vor der (breiten) Kapsel, nicht darin */
            var nb = [k, (k + 1) % 8].map(function (q) { var c0 = NP(q), w0 = Math.round(Math.max(T(TN[q]).length * 6.3 + 18, 50)); return [c0[0], c0[1], w0 / 2 + 7, 17 + 7]; });
            pp = seg(k).filter(function (q) { return !nb.some(function (b) { return Math.abs(q[0] - b[0]) < b[2] && Math.abs(q[1] - b[1]) < b[3]; }); });
          }
          var d0 = 'M' + pp.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
          var gl = mk('path', { d: d0, fill: 'none', class: 'sa-ar sa-tg' }, svg);
          var e1 = pp[pp.length - 1], e0 = pp[pp.length - 3], an2 = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) * 180 / Math.PI;
          grays.push([gl, mk('path', { d: 'M-7 -5 L0 0 L-7 5', transform: 'translate(' + e1[0].toFixed(1) + ' ' + e1[1].toFixed(1) + ') rotate(' + an2.toFixed(1) + ')', fill: 'none', class: 'sa-ar sa-tg' }, svg)]);
          arcs.push(mk('path', { d: d0, class: 'sa-arc' }, svg));
        }
        /* Nebenprodukte genau an der Stelle, an der sie entstehen */
        function wd(l) { return Math.round(T(l[0]).length * 6 + 14); }
        /* Kofaktor-Bögen exakt wie in der Glykolyse: Kapseln mit festem Abstand (40) zum Reaktionspfeil, Höhenversatz dy,
           ein quadratischer Bogen mit Kontrollpunkt am Pfeil, einseitige Spitze nach außen. So sind alle Bögen gleich lang und gleich gebogen. */
        var DY = full ? 17 : 13, GAPX = 40;
        function tcof(side, ax, my, dir, inp, out) {
          var g = mk('g', { class: 'sa-cf f' }, svg), o = { g: g, i: null, o: null }, wi = inp ? wd(inp) : 0, wo = out ? wd(out) : 0, pi, po, s0, s1, C, d;
          function f(q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
          if (side === 'L' || side === 'R') {
            var sg = side === 'L' ? -1 : 1, edge = ax + sg * GAPX;
            pi = [edge + sg * wi / 2, my - dir * DY]; po = [edge + sg * wo / 2, my + dir * DY]; C = [ax + sg * 2, my];
            if (LS) {
              pi = [ax + sg * (48 + wi / 2), my - dir * 50]; po = [ax + sg * (48 + wo / 2), my + dir * 50]; C = [ax + sg * 4, my]; /* Abstand: die wandernde Kapsel passt dazwischen */
              s0 = [pi[0] - sg * (wi / 2 + 3), pi[1]]; s1 = [po[0] - sg * (wo / 2 + 4), po[1]]; d = 'M' + f(s0) + ' Q' + f(C) + ' ' + f(s1);
            }
            else if (!out) { pi = [edge + sg * wi / 2, my]; s0 = [edge - sg * 2, my]; s1 = [ax + sg * 5, my]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else { s0 = [edge - sg * 2, pi[1]]; s1 = [edge - sg * 4, po[1]]; d = 'M' + f(s0) + ' Q' + f(C) + ' ' + f(s1); }
          } else {
            var sv = side === 'T' ? -1 : 1, yy = my + sv * 34, OF = LS ? 50 : 72;
            pi = [ax - dir * OF, yy]; po = [ax + dir * OF, yy]; C = [ax, my + sv * 2];
            if (!out) { pi = [ax, yy]; s0 = [ax, yy - sv * 11]; s1 = [ax, my + sv * 5]; d = 'M' + f(s0) + ' L' + f(s1); C = s0; }
            else {
              s0 = [pi[0] + dir * (wi / 2 + 3), yy]; s1 = [po[0] - dir * (wo / 2 + 4), yy];
              /* Querformat: alle Bögen gleich lang (wie NAD⁺ → NADH); bei breiterer Edukt-Kapsel rückt das Produkt nach außen */
              if (LS) { s1 = [s0[0] + dir * 51, yy]; po = [s1[0] + dir * (wo / 2 + 4), yy]; C = [(s0[0] + s1[0]) / 2, my + sv * 2]; }
              d = 'M' + f(s0) + ' Q' + f(C) + ' ' + f(s1);
            }
          }
          o.pi = pi; o.po = po;
          o.path = mk('path', { d: d, class: 'sa-cfp', pathLength: 1 }, g);
          var vx = s1[0] - C[0], vy = s1[1] - C[1], vl = Math.sqrt(vx * vx + vy * vy) || 1; vx /= vl; vy /= vl;
          function barb(q) { var an = q * 2.62, c = Math.cos(an), sn = Math.sin(an); return [s1[0] + 8 * (vx * c - vy * sn), s1[1] + 8 * (vx * sn + vy * c)]; }
          var b1 = barb(1), b2 = barb(-1), bb;
          if (side === 'L') bb = b1[0] < b2[0] ? b1 : b2; else if (side === 'R') bb = b1[0] > b2[0] ? b1 : b2;
          else if (side === 'T') bb = b1[1] < b2[1] ? b1 : b2; else bb = b1[1] > b2[1] ? b1 : b2;
          if (!out) bb = b1[1] < b2[1] ? b1 : b2;
          o.head = mk('path', { d: 'M' + f(bb) + ' L' + f(s1), class: 'sa-cfh' }, g);
          if (inp) { var gi = mk('g', { transform: 'translate(' + f(pi) + ')' }, g); o.i = mk('g', { class: 'sa-ci' }, gi); mini(o.i, T(inp[0]), inp[1]); }
          if (out) { var go = mk('g', { transform: 'translate(' + f(po) + ')' }, g); o.o = mk('g', { class: 'sa-co' }, go); mini(o.o, T(out[0]), out[1]); }
          o.set = function (st, ph) {
            g.setAttribute('class', 'sa-cf ' + st);
            var showI = st !== 'f' && (st !== 'h' || ph >= 1), showO = st !== 'f' && (st !== 'h' || ph >= 2);
            if (o.i) o.i.style.opacity = showI ? 1 : 0;
            if (o.o) o.o.style.opacity = showO ? 1 : 0;
            var showP = o.o ? showO : showI; o.path.style.strokeDashoffset = showP ? 0 : 1; o.head.style.opacity = showP ? 1 : 0;
          };
          return o;
        }
        /* zusätzliche Kapsel direkt neben einer anderen (ohne eigenen Pfeil): nach außen gereiht */
        function beside(ref, wref, lab, sgn, isOut) { var p = pill(svg, [ref[0] + sgn * (wref / 2 + 6 + wd(lab) / 2), ref[1]], lab); p.out = isOut; return p; }
        CF.forEach(function (c, k) {
          if (!c) { cofs.push(null); return; }
          var o = { e: [], x: null }, my; tcof.k = k;
          if (LS) { /* Querformat: Bögen über der oberen, unter der unteren Reihe, links und rechts an den Enden */
            var q;
            if (k >= 2 && k <= 3) { q = ROT([AXR, TOP + (k - 0.5) * S]); o.c = tcof('T', q[0], q[1], 1, c.i[0], c.o[0]); if (c.x) { var px = pill(svg, [o.c.po[0], o.c.po[1] - 24], c.x); px.out = true; o.e.push(px); } }
            else if (k >= 5) { q = ROT([AXL, TOP + (7.5 - k) * S]); o.c = tcof('B', q[0], q[1], -1, c.i[0] || null, c.o[0] || null); }
            else if (k === 0) { q = ROT([MX, YT]); o.c = tcof('L', q[0], q[1], -1, c.i[0], c.o[0]); if (c.i[1]) { var pw = pill(svg, [o.c.pi[0], o.c.pi[1] + 24], c.i[1]); pw.out = false; o.e.push(pw); } }
            else { q = ROT([MX, YB]); o.c = tcof('R', q[0], q[1], 1, c.i[0], c.o[0]); if (c.o[1]) { var pc = pill(svg, [o.c.po[0], o.c.po[1] + 24], c.o[1]); pc.out = true; o.e.push(pc); } }
          }
          else if (k >= 2 && k <= 3) { my = TOP + (k - 0.5) * S; o.c = tcof('R', AXR, my, 1, c.i[0], c.o[0]); if (c.x) o.e.push(beside(o.c.po, wd(c.o[0]), c.x, 1, true)); }
          else if (k >= 5) { my = TOP + (7.5 - k) * S; o.c = tcof('L', AXL, my, -1, c.i[0] || null, c.o[0] || null); }
          else if (k === 0) { o.c = tcof('T', MX, YT, 1, c.i[0], c.o[0]); if (c.i[1]) o.e.push(beside(o.c.pi, wd(c.i[0]), c.i[1], -1, false)); }
          else { o.c = tcof('B', MX, YB, -1, c.i[0], c.o[0]); if (c.o[1]) o.e.push(beside(o.c.po, wd(c.o[0]), c.o[1], -1, true)); }
          o.set = function (st, ph) { o.c.set(st, ph); o.e.forEach(function (p) { p.set(st, p.out ? (ph >= 2 ? 1 : 0) : ph); }); };
          cofs.push(o);
        });
        TN.forEach(function (nm, k) { var p = NP(k), o = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' }, svg), a = mk('g', { class: 'sa-n' }, o); nodeChip(a, k); nodes.push(a); });
        /* Enzyme (lila) neben dem jeweiligen Pfeil, innen in der Schleife */
        TENZ.forEach(function (en, k) {
          var s2 = T(en), l1 = s2, l2 = '', c = -1;
          if (s2.length > 15) { c = s2.lastIndexOf('-', 16); if (c < 5) c = s2.lastIndexOf(' ', 16); if (c > 4) { l1 = s2.slice(0, c + 1); l2 = s2.slice(c + 1); if (l1.slice(-1) === ' ') l1 = l1.slice(0, -1); } }
          var lines = l2 ? [l1, l2] : [l1], w = Math.round(Math.max.apply(null, lines.map(function (l) { return l.length; })) * 5.6 + 14), hh = lines.length > 1 ? 26 : 19, x, y, rx;
          if (LS) { var q2 = ROT(k === 0 ? [MX, TOP + 92] : k === 4 ? [MX, TOP + 3 * S - 92] : k < 4 ? [AXR - 36, TOP + (k - 0.5) * S] : [AXL + 36, TOP + (7.5 - k) * S]); x = q2[0]; y = q2[1]; rx = x - w / 2; }
          else if (k === 0) { x = MX; y = TOP + 40; rx = x - w / 2; }
          else if (k === 4) { x = MX; y = TOP + 3 * S - 44; rx = x - w / 2; }
          else if (k < 4) { x = AXR - 9; y = TOP + (k - 0.5) * S; rx = x - w; }
          else { x = AXL + 9; y = TOP + (7.5 - k) * S; rx = x; }
          var g = mk('g', { class: 'sa-e hid' }, svg);
          mk('rect', { x: rx, y: y - hh / 2, width: w, height: hh, rx: 9.5 }, g);
          lines.forEach(function (l, j) { tx(g, rx + w / 2, y + (lines.length > 1 ? (j ? 9 : -2) : 3.8), l); });
          tags.push(g);
        });
        fx = mk('g', { class: 'sa-fx' }, svg);
        svg = root; drawSch(LS ? mk('g', { transform: 'translate(250 -50)' }, root) : root, full); drawMn(LS ? mk('g', { transform: 'translate(250 -46)' }, root) : root, full); schDone = false; schT0 = performance.now();
        if (LS) { /* Bilanz- und Übergangskarte wie im Hochformat auf eigener Ebene, mittig über dem Querformat */
          var stg = root.parentNode, oo = stg && stg.querySelector('.etc-ov'); if (oo) oo.parentNode.removeChild(oo);
          var ov = mk('svg', { class: 'etc-ov', viewBox: '0 0 900 506', preserveAspectRatio: 'xMidYMid meet' }); ov.style.overflow = 'visible'; stg.appendChild(ov);
          /* links die Bilanz, rechts daneben „Wie geht es weiter?“ */
          ov.bg = mk('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: '#FFF4E4' }, ov); ov.bg.style.transition = 'opacity .5s ease'; ov.bg.style.opacity = 0; LSOV = ov;
          var gL = mk('g', { transform: 'translate(70 0)' }, ov); mk('rect', { width: 0, height: 0, fill: '#FFF4E4' }, gL); gL._wide = true; svg = gL;
        }
        cd = card(svg, LS ? 60 : full ? 110 : 90, LS ? 494 : HH - 14, 'Bilanz pro Acetyl-CoA', [['Acetyl-CoA', 'ac', 'bb'], ['3 NAD⁺', 'nad'], ['FAD', 'fad'], ['GDP + Pᵢ', 'adp'], ['2 H₂O', 'h2o']],
          [['2 CO₂', 'co2', 'd'], ['3 NADH', 'nadh'], ['FADH₂', 'fadh'], ['GTP', 'atp'], ['CoA-SH', 'coa']], 'pro Glucose läuft der Zyklus 2-mal');
        if (LS) {
          var gR = mk('g', { transform: 'translate(470 0)' }, ov), cdp = { y0: cd.y0, y1: cd.y1, bgc: cd.bgc, outs: cd.outs.map(function (o) { return { a: o.a, x: o.x - 400, y: o.y }; }) };
          ho = handoff(gR, cdp, full, 'tca', von() ? HTT : null);
        } else ho = handoff(svg, cd, full, 'tca', von() ? HTT : null);
      },
      apply: function (i, ph) {
        var bil = i >= 8;
        if (LS && LSOV && LSOV.bg) LSOV.bg.style.opacity = i >= 9 || (i === 8 && ph >= 1) ? 1 : 0;
        schSet(i === 0, ph);
        if (LS) ho.pre(i === 8 && ph >= 1 || i >= 9);
        ho.set(i >= 9, ph);
        cd.set(bil, i >= 9 ? 2 : ph);
        if (i >= 9 && ph >= 1) { if (LS) { cd.undim(); cd.style.transition = 'opacity .4s .9s'; cd.style.opacity = 0.4; } else cd.dim(); } else cd.undim();
        /* bis die Bilanzkarte deckt, bleibt der Zyklus im Endzustand stehen */
        var keep = i === 8 && ph < 2; if (keep) { bil = false; i = 7; ph = 2; }
        if (!bil && ph === 1) travel(i); else stopFx();
        function reached(k) { return bil || (k >= 1 ? (i > k - 1 || (i === k - 1 && ph >= 2)) : (i === 7 && ph >= 2)); }
        var curK = bil ? -1 : ph >= 2 ? (i + 1) % 8 : -1;
        mnw.forEach(function (w, j) { var k = (j + 1) % 8; w.setAttribute('class', i === 0 && ph === 0 ? 'sch' : reached(k) ? (k === curK ? 'on cur' : 'on') : 'f'); });
        if (!keep && curK >= 0 && mnw[(curK + 7) % 8] && mnw[(curK + 7) % 8].animate) mnw[(curK + 7) % 8].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
        nodes.forEach(function (a, k) {
          var st;
          if (bil) st = 'p';
          else if (ph < 2 && k === i) st = 'h';
          else if (ph === 2 && k === (i + 1) % 8) st = 'h';
          else st = k <= i || k === 0 ? 'p' : 'f';
          a.setAttribute('class', 'sa-n ' + st + (reached(k) && !(k === 0 && !bil && !(i === 7 && ph >= 2)) ? ' mk' : ''));
          setDots(a.firstChild, k === 0 ? ((bil || (i === 7 && ph === 2)) ? 'ddbb' : 'dddd') : (st !== 'f' ? TCOMP[k] : ''));
        });
        arcs.forEach(function (p, k) { var on = !bil && k === i && ph >= 1; p.setAttribute('class', 'sa-arc sa-arcz' + (on ? ' on' : '')); grays[k].forEach(function (e) { e.style.opacity = on ? 0 : 1; }); });
        cofs.forEach(function (o, k) { if (o) o.set(bil || k < i ? 'p' : k === i ? 'h' : 'f', ph); });
        tags.forEach(function (g, k) { g.setAttribute('class', 'sa-e ' + (!bil && k === i && ph >= 1 ? 'on' : 'hid')); });
        if (tags[i] && !bil && ph === 1 && tags[i].animate) { var rr = tags[i].querySelector('rect'); rr.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 7px #7C4DFF)' }, { filter: 'none' }], { duration: 1100, delay: 250, iterations: 3, easing: 'ease-in-out' }); }
        clearTimeout(popT);
        if (bil) pop.hide(); else if (i === 0 && ph === 0) pop.set('Citratzyklus', '', true);
        else if (i === 0 && ph === 1) { pop.hide(); popT = setTimeout(function () { pop.set(TN[0], TC[0], false); }, OFF0 - 250); } /* Oxalacetat ploppt erst mit dem Start der Reaktion */
        else if (ph < 2) pop.set(TN[i], TC[i], false); else pop.set(TN[(i + 1) % 8], TC[(i + 1) % 8], true);
      }
    });
  };

  [['Animation der Glykolyse im Cytosol', 'Animation of glycolysis in the cytosol'], ['Animation des Pyruvat-Dehydrogenase-Komplexes in der Matrix', 'Animation of the pyruvate dehydrogenase complex in the matrix'],
    ['Animation des Citratzyklus in der Matrix', 'Animation of the citric acid cycle in the matrix'], ['Glykolyse im Cytosol', 'Glycolysis in the cytosol'], ['pro Glucose', 'per glucose'], ['pro Pyruvat', 'per pyruvate'], ['pro Acetyl-CoA', 'per acetyl-CoA'],
    ['ATP netto:', 'ATP net:'], ['NADH:', 'NADH:'], ['CO₂:', 'CO₂:'], ['Bilanz pro Glucose', 'Balance per glucose'], ['Bilanz pro Pyruvat', 'Balance per pyruvate'], ['Bilanz pro Acetyl-CoA', 'Balance per acetyl-CoA'],
    ['investiert: 2 ATP · gewonnen: 4 ATP', 'invested: 2 ATP · gained: 4 ATP'], ['pro Glucose läuft das 2-mal ab', 'this runs twice per glucose'], ['pro Glucose läuft der Zyklus 2-mal', 'the cycle runs twice per glucose'],
    ['2 Pyruvat', '2 pyruvate'], ['2 × Pyruvat', '2 × pyruvate'], ['Wie geht es weiter?', 'What happens next?'], ['Mitochondrium', 'Mitochondrion'], ['→ Pyruvat-Dehydrogenase → Citratzyklus', '→ pyruvate dehydrogenase → TCA cycle'], ['→ Atmungskette', '→ respiratory chain'], ['→ Energie für die Zelle', '→ energy for the cell'], ['bleibt im Cytosol', 'stays in the cytosol'], ['Energie für die Zelle', 'energy for the cell'], ['Merkspruch', 'Mnemonic'], ['→ wird zu ATP', '→ becomes ATP'], ['→ wird ausgeatmet', '→ is exhaled'], ['→ Energie für die Zelle', '→ energy for the cell'], ['Oxidative Decarboxylierung', 'Oxidative decarboxylation'], ['Glykolyse', 'Glycolysis'], ['Pyruvat-Dehydrogenase', 'Pyruvate dehydrogenase'], ['→ Citratzyklus', '→ citric acid cycle'], ['Atmungskette', 'Respiratory chain'], ['Cytosol', 'Cytosol'], ['Pyruvat', 'Pyruvate'], ['2 ATP (netto)', '2 ATP (net)'], ['rein (Edukte)', 'in (substrates)'], ['10 × 2,5 + 2 × 1,5 = 28 ATP', '10 × 2.5 + 2 × 1.5 = 28 ATP'], ['28 ADP + Pᵢ', '28 ADP + Pᵢ'], ['raus (Produkte)', 'out (products)'],
    ['Punkte = C-Atome pro Molekül · ab der Spaltung läuft alles doppelt (2 ×)', 'Dots = carbon atoms per molecule · after the split everything happens twice (2 ×)'], ['Punkte = C-Atome aus dem Pyruvat', 'Dots = carbon atoms from pyruvate'],
    ['C aus Oxalacetat', 'C from oxaloacetate'], ['C aus Acetyl-CoA', 'C from acetyl-CoA'],
    ['Im ersten Umlauf gehen die zwei CO₂ aus dem Oxalacetat ab. Die blauen C bleiben im Zyklus und werden erst in späteren Umläufen zu CO₂.', 'In the first turn the two CO₂ come from oxaloacetate. The blue C stay in the cycle and only become CO₂ in later turns.'],
    ['Rotationsmotor wie bei der Photosynthese: H⁺ drehen den c-Ring in F₀ (im Mitochondrium 8 Untereinheiten). F₁ hat 3 β-Zentren (offen → lose → fest), pro 120° entsteht 1 ATP. Mit dem Phosphat-Transport braucht man ca. 4 H⁺ pro ATP; die Animation dreht vereinfacht 30° pro H⁺.', 'Rotary motor as in photosynthesis: H⁺ turn the c-ring in F₀ (8 subunits in mitochondria). F₁ has 3 β sites (open → loose → tight); every 120° yields 1 ATP. Including phosphate transport about 4 H⁺ are needed per ATP; the animation simplifies this to 30° per H⁺.'],
    ['Elektron (e⁻)', 'Electron (e⁻)'], ['Wird von NADH bzw. FADH₂ über die Komplexe und die beweglichen Träger Q und Cytochrom c bis zum Sauerstoff weitergereicht.', 'Passed from NADH or FADH₂ through the complexes and the mobile carriers Q and cytochrome c to oxygen.'],
    ['Investitionsphase', 'Investment phase'], ['Ertragsphase', 'Payoff phase'], ['Phosphoglucose-', 'Phosphoglucose'], ['Isomerase', 'isomerase'], ['Phosphofructo-', 'Phosphofructo-'], ['kinase-1', 'kinase-1'], ['Aldolase + TPI', 'Aldolase + TPI'], ['Phosphoglycerat-', 'Phosphoglycerate'], ['Kinase', 'kinase'], ['Mutase', 'mutase'], ['GAP-Dehydrogenase', 'GAP dehydrogenase'], ['Pyruvatkinase', 'Pyruvate kinase'], 
    ['Hydroxyethyl-TPP', 'Hydroxyethyl-TPP'], ['Acetyl-Liponamid', 'Acetyl-lipoamide'], ['Liponamid', 'Lipoamide'], ['Liponamid-(SH)₂', 'Lipoamide-(SH)₂'],
    ['Pyruvat bindet an <b>TPP</b> (E1). Die Carboxygruppe geht als <b>CO₂</b> ab. Es bleibt <b>Hydroxyethyl-TPP</b> (C₂).', 'Pyruvate binds to <b>TPP</b> (E1). The carboxyl group leaves as <b>CO₂</b>. <b>Hydroxyethyl-TPP</b> (C₂) remains.']].forEach(function (p) { tr[p[0]] = p[1]; });
  if (window.I18N && I18N.add) I18N.add(tr);
})();
