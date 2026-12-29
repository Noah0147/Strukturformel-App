/* Weitere Animationen im gleichen Stil wie die Glykolyse (photo.js): Pyruvat-Dehydrogenase, Citratzyklus, Atmungskette.
   Der Zustand jeder Zeichnung ist eine reine Funktion der Zeit t, dadurch funktionieren Regler und Schrittsprünge. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA || !PA.K) return;
  var K = PA.K, el = K.el, seg = K.seg, ez = K.ez, lin = K.lin, put = K.put, ctext = K.ctext, text = K.text, setC = K.setC, width = K.width, pill = K.pill, setTok = K.setTok, html = K.html,
    C = K.C, CC = K.CC, PH = K.PH, GRAY = K.GRAY, OLIVE = K.OLIVE, W = K.W, Y0 = K.Y0, H = K.H;
  var SL = '#5E7B94'; /* Cofaktoren / Träger */
  var LEGTXT = 'Tippe auf ein Symbol, um den Namen zu sehen.';

  /* ---------- gemeinsame Hülle: Beschreibung, Schritte, Steuerung, Regler, Legende ---------- */
  function shell(box, cfg) {
    cfg = Object.assign({}, cfg, {
      label: T(cfg.label), tip: T(cfg.tip),
      steps: cfg.steps.map(function (s) { return [T(s[0]), T(s[1])]; }),
      leg: cfg.leg.map(function (l) { var c = l.slice(); c[5] = T(l[5]); c[6] = T(l[6]); return c; })
    });
    var S = {}, svg, t = 0, play = true, speed = 0.35, lastTs = null, lastStep = -1, drag = false, TG = cfg.T, gs = cfg.gs, n = cfg.steps.length;
    box.innerHTML =
      '<div class="pa">' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="pa-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + cfg.label + '"></svg></div>' +
      '<div class="pa-steps" id="pa-steps" role="group" aria-label="Schritte">' + cfg.steps.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + s[0] + '">' + (i === n - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="Voriger Schritt">‹</button><button type="button" class="tbtn pa-play" id="pa-play">Pause</button><button type="button" class="tbtn" id="pa-next" aria-label="Nächster Schritt">›</button>' +
      '<select class="sel" id="pa-speed" aria-label="Tempo (Geschwindigkeit)"><option value="0.35" selected>1×</option><option value="0.525">1,5×</option><option value="0.7">2×</option><option value="1.05">3×</option></select></div>' +
      '<input type="range" id="pa-r" min="0" max="' + TG.toFixed(2) + '" step="0.01" value="0" aria-label="Zeitleiste">' +
      '<div class="pa-leg" id="pa-leg" role="group" aria-label="Legende">' + cfg.leg.map(function (l, i) { return '<button type="button" class="pa-lb" data-l="' + i + '" aria-pressed="false" aria-label="' + l[5] + '"><span class="pa-sym pa-' + l[1] + '" style="background:' + l[2] + ';color:' + l[3] + '">' + html(l[4]) + '</span></button>'; }).join('') + '</div>' +
      '<p class="pa-leg-info" id="pa-leg-info" aria-live="polite">' + T(LEGTXT) + '</p>' +
      '<p class="pa-tip">' + cfg.tip + '</p>' +
      '</div>';
    if (window.I18N) I18N.dom(box);
    svg = box.querySelector('#pa-svg');
    var $ = function (id) { return box.querySelector('#' + id); };
    function stepOf(x) { var i; for (i = n - 1; i >= 0; i--) if (x >= gs[i]) return i; return 0; }
    function setT(tt) {
      tt = ((tt % TG) + TG) % TG; t = tt;
      var s = stepOf(tt), i;
      if (s !== lastStep) {
        lastStep = s;
        $('pa-n').textContent = s === n - 1 ? '✓' : s + 1;
        $('pa-t').textContent = cfg.steps[s][0]; $('pa-d').innerHTML = cfg.steps[s][1];
        var bs = box.querySelectorAll('#pa-steps button');
        for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-current', i === s ? 'step' : 'false');
      }
      cfg.update(tt, S);
      if (!drag) $('pa-r').value = tt;
    }
    function setPlay(p) { play = p; $('pa-play').textContent = p ? T('Pause') : T('Weiter'); lastTs = null; if (!p) { voS = -1; if (box._vo) box._vo.stop(); } }
    function jump(i) { i = Math.max(0, Math.min(n - 1, i)); voS = -1; if (box._vo) box._vo.stop(); setT(gs[i] + 0.01); }
    box._tlCh = function () { return gs.slice(1); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!play);
      else if (b.id === 'pa-next') { var c0 = stepOf(t); jump(c0 + 1 >= n ? 0 : c0 + 1); }
      else if (b.id === 'pa-prev') { var s1 = stepOf(t); jump(t - gs[s1] > 1.5 ? s1 : s1 - 1); }
      else if (b.hasAttribute('data-s')) jump(parseInt(b.getAttribute('data-s'), 10));
      else if (b.hasAttribute('data-l')) {
        var l = cfg.leg[parseInt(b.getAttribute('data-l'), 10)], on = b.getAttribute('aria-pressed') !== 'true', all = box.querySelectorAll('.pa-lb'), j;
        for (j = 0; j < all.length; j++) all[j].setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        S.legKey = on && l[7] ? l[7] : null; S.legCol = l[2]; if (!play) setT(t);
        $('pa-leg-info').innerHTML = on ? '<b>' + l[5] + '</b>: ' + l[6] : T(LEGTXT);
      }
    });
    $('pa-speed').addEventListener('change', function () { speed = parseFloat(this.value); });
    var r = $('pa-r');
    r.addEventListener('input', function () { drag = true; voS = -1; if (box._vo) box._vo.stop(); setT(parseFloat(r.value)); });
    r.addEventListener('change', function () { drag = false; });
    r.addEventListener('pointerup', function () { drag = false; });
    var voS = -1, sdT = null;
    function vo() { return box._vo && box._vo.on() ? box._vo : null; }
    var lead = 0;
    /* Start nach dem Zoom: der Einleitungssatz läuft weiter (nicht stoppen); mit box._lead beginnt die Bewegung etwas vor dem ersten Satz */
    box._startDelayed = function (w) {
      play = false; $('pa-play').textContent = T('Weiter'); lastTs = null; voS = -1; clearTimeout(sdT);
      var L = box._lead && vo() && t < 0.05 ? Math.min(box._lead, w) : 0;
      sdT = setTimeout(function () { if (box.isConnected) { setPlay(true); lead = L; } }, w - L);
    };
    function frame(ts) {
      if (!box.isConnected) return;
      var vis = box.offsetParent !== null && !document.hidden;
      if (play && vis && lastTs != null) {
        var s0 = stepOf(t), V = vo(), rr = cfg.rate ? cfg.rate(t) : 1;
        /* Ist der Satz des Schritts schon gesprochen, läuft der Rest des Schritts etwas schneller (keine langen stillen Phasen) */
        if (V && voS === s0 && cfg.tail && V.ago(s0 + 1) > 300) rr *= cfg.tail(s0);
        var nt = t + Math.min(0.1, (ts - lastTs) / 1000) * speed * rr;
        if (V) {
          if (voS !== s0) { voS = s0; V.play(s0 + 1, lead); lead = 0; }
          var end = s0 < n - 1 ? gs[s0 + 1] : TG;
          /* Satz zu Ende sprechen lassen, danach kurze Atempause vor dem nächsten Satz */
          if (nt >= end && V.ago(s0 + 1) < 350) nt = end - 0.0005;
          /* mit Sprecher: am Ende stehen bleiben (kein Sprung zurück an den Anfang) */
          else if (nt >= TG && s0 === n - 1) { nt = TG - 0.0005; setPlay(false); }
        }
        setT(nt);
      } else if (!play && vis && cfg.idle) cfg.update(t, S); /* leichte Bewegung auch im Stand */
      lastTs = vis ? ts : null;
      requestAnimationFrame(frame);
    }
    cfg.build(svg, S); setT(0);
    box._pa = { S: S, setT: setT, svg: svg, cfg: cfg };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false);
    requestAnimationFrame(frame);
  }

  /* Gemeinsame Zeichenteile */
  function frameBg(svg, title, right, bodyFill, bodyH) {
    el('rect', { y: Y0, width: W, height: H + 36, fill: bodyFill }, svg);
    K.head(svg, title, right, bodyFill);
  }
  function bottomBar(svg, y0, items) {
    el('rect', { x: 0, y: y0, width: W, height: 612 - y0, fill: '#FFFFFF' }, svg);
    el('line', { x1: 0, y1: y0, x2: W, y2: y0, stroke: '#DDE3E0' }, svg);
    var tw = items.map(function (it) { return width(it[0], 14.5, 600); }), sum = 0, x0 = 28, gap, cy = y0 + 32;
    items.forEach(function (it, i) { it[1] = it[1] || 8; sum += it[1] * 2 + 10 + tw[i]; });
    gap = (W - 56 - sum) / (items.length - 1);
    items.forEach(function (it, i) {
      var g = el('g', { transform: 'translate(' + (x0 + it[1]) + ' ' + cy + ')' }, svg);
      el('circle', { r: it[1], fill: it[2] }, g);
      if (it[3]) ctext(g, 0, 0, it[3], 11, '#fff', 800);
      text(svg, x0 + it[1] * 2 + 10, cy + 5, it[0], 14.5, C.ink, 600);
      x0 += it[1] * 2 + 10 + tw[i] + gap;
    });
  }
  function chipRow(parent, items, cy, size, sep) {
    var ws = items.map(function (it) { return width(it[0], size, 800) + 30; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + 34 * (items.length - 1), x = (W - tot) / 2;
    items.forEach(function (it, i) {
      el('rect', { x: x, y: cy - 17, width: ws[i], height: 34, rx: 17, fill: it[1] }, parent);
      ctext(parent, x + ws[i] / 2, cy, it[0], size, '#fff', 800);
      x += ws[i];
      if (i < items.length - 1) { ctext(parent, x + 17, cy, sep || '+', 24, C.mute, 700); x += 34; }
    });
  }
  function bilanzCard(svg, y, h, title, rows, note) {
    var g = el('g', { opacity: 0 }, svg);
    el('rect', { x: 30, y: y, width: 660, height: h, rx: 22, fill: '#FFFFFF', stroke: '#CBD5D1', 'stroke-width': 2 }, g);
    ctext(g, 360, y + 34, title, 22, C.ink, 800);
    chipRow(g, rows[0], y + 84, 17);
    el('path', { d: 'M360 ' + (y + 112) + ' L360 ' + (y + 140) + ' M348 ' + (y + 130) + ' L360 ' + (y + 142) + ' L372 ' + (y + 130), fill: 'none', stroke: C.mute, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    chipRow(g, rows[1], y + 184, 17);
    ctext(g, 360, y + 238, note, 15, C.mute, 700);
    return g;
  }
  function glow(S, parent) { S.act = el('g', { opacity: 0 }, parent); S.actC = el('circle', { r: 57, 'fill-opacity': 0.28, 'stroke-width': 3, 'stroke-dasharray': '5 5' }, S.act); }
  function setGlow(S, tt, win, pos, col) {
    var o = win ? Math.min(seg(tt, win[0], win[0] + 0.2), 1 - seg(tt, win[1] - 0.2, win[1])) : 0;
    if (win && o > 0) {
      S.act.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ' ' + pos[1].toFixed(1) + ')'); S.actC.setAttribute('r', (57 + 3 * Math.sin(tt * 9)).toFixed(1));
      S.actC.setAttribute('fill', col[0]); S.actC.setAttribute('stroke', col[1]); S.act.setAttribute('opacity', o.toFixed(2));
    } else S.act.setAttribute('opacity', 0);
  }
  var AC = ['#F5B93A', '#E39A1B'], GC = ['#8ADBA8', C.nadph];
  /* Kette aus Perlen (ohne Drehung); cols = Farbe je Perle */
  function beads(g, cols, key) {
    var k = cols.join('|') + key; if (g._k === k) return; g._k = k; g.textContent = '';
    var gap = 15, w = (cols.length - 1) * gap, x0 = -w / 2, i;
    el('line', { x1: x0, y1: 0, x2: x0 + w, y2: 0, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    for (i = 0; i < cols.length; i++) el('circle', { cx: x0 + i * gap, cy: 0, r: 6.5, fill: cols[i] }, g);
  }
  function tag(parent, w, fill) { var g = el('g', { opacity: 0 }, parent); el('rect', { x: -w / 2, y: -12, width: w, height: 24, rx: 12, fill: fill }, g); g._t = ctext(g, 0, 0, 'x', 13.5, '#fff', 800); return g; }

  /* ================= Pyruvat-Dehydrogenase-Komplex (pro Pyruvat) ================= */
  var PX = 360, LX = PX + 110;
  function PYk(k) { return 100 + 106 * (k - 1); }
  function PRk(k) { return (PYk(k) + PYk(k + 1)) / 2; }
  var PLAB = ['Pyruvat (C_3)', 'Hydroxyethyl-TPP (C_2)', 'Acetyl-Lipoamid (C_2)', 'Acetyl-CoA (C_2)'];
  var P = (function () {
    var t = 0.3, ky = [[0, 0, PYk(1), 0], [0.3, 0, PYk(1), 1]], lab = [0.3], ev = {}, tk = {}, gs = [0];
    function go(y, d) { ky.push([t + d, 0, y, 1]); t += d; }
    function hold(d) { t += d; ky.push([t, 0, ky[ky.length - 1][2], 1]); }
    function arrive(k) { go(PYk(k), 0.5); lab[k - 1] = t; hold(0.5); }
    function mid(k) { go(PRk(k), 0.5); }
    function token(i) { tk[i] = t; ev[i] = t + 1.3; hold(1.9); }
    mid(1); token(1); gs[1] = t;
    arrive(2); mid(2); token(2); gs[2] = t;
    arrive(3); mid(3); token(3); gs[3] = t;
    arrive(4); token(4); gs[4] = t + 0.3;
    return { ky: ky, lab: lab, ev: ev, tk: tk, gs: gs, T: t + 0.3 + 0.7 + 4.6 };
  })();
  function pyAt(t) { return lin(t, P.ky)[1]; }
  var PST = [
    ['Decarboxylierung (E1)', 'Pyruvat bindet an <b>TPP</b> (E1). Die Carboxygruppe geht als <b>CO₂</b> ab (rotes C). Es bleibt <b>Hydroxyethyl-TPP</b> (C₂).'],
    ['Oxidation und Übertragung (E2)', 'Die C₂-Einheit wird oxidiert und als Acetylgruppe auf <b>Liponamid</b> (E2) übertragen. Dessen Disulfid wird reduziert.'],
    ['Übertragung auf CoA (E2)', 'Die Acetylgruppe geht auf <b>Coenzym A</b>: <b>Acetyl-CoA</b> entsteht. Liponamid bleibt voll reduziert (2 SH).'],
    ['Regeneration (E3)', '<b>E3</b> oxidiert Liponamid wieder. Die e⁻ gehen über FAD auf <b>NAD⁺</b>: <b>NADH</b>.'],
    ['Bilanz pro Pyruvat', '<b>1 Acetyl-CoA</b>, <b>1 CO₂</b>, <b>1 NADH</b>. Pro Glucose 2-mal, irreversibel.']
  ];
  var PLEG = [
    ['c', 'c', CC.c, '#fff', 'C', 'Kohlenstoff-Atom', 'Jede Perle ist ein C-Atom: Pyruvat hat 3, die Acetylgruppe nur 2.', null],
    ['r', 'c', CC.r, '#fff', 'C', 'C-Atom, das als CO₂ verloren geht', 'Rot markiert: die Carboxygruppe (C1) des Pyruvats. Sie verlässt das Molekül als CO₂.', null],
    ['cof', 'p', SL, '#fff', 'TPP', 'Cofaktoren (Träger)', 'TPP (im E1-Enzym), Liponamid und Coenzym A (beide im E2-Enzym) nehmen die C₂-Einheit nacheinander auf.', null],
    ['nadh', 'p', NADC, '#fff', 'NADH', 'NAD⁺ und NADH', 'NAD⁺ nimmt die Elektronen auf und wird zu NADH.', null],
    ['co2', 'p', CC.gr, '#fff', 'CO_2', 'Kohlenstoffdioxid', 'Das abgespaltene CO₂ verlässt den Komplex.', null]
  ];
  /* Bahnen der Träger: Einflug von rechts, dann an der Kette, dann wieder weg */
  var P1 = P.tk[1], P2 = P.tk[2], P3 = P.tk[3], P4 = P.tk[4], E1 = P.ev[1], E2 = P.ev[2], E3 = P.ev[3], E4 = P.ev[4], SP = 560, LY = PRk(3);
  function inK(t0, y) { return [[t0 + 0.2, SP, y, 0], [t0 + 0.5, SP, y, 1], [t0 + 0.9, PX, y, 1]]; }
  var K_TPP_IN = inK(P1, PRk(1) + 32), K_TPP_OUT = [[E2, PX, PRk(2) + 32, 1], [E2 + 0.8, SP, PRk(2) + 32, 0]];
  var K_LIP_IN = inK(P2, PRk(2) + 62), K_LIP_UP = [[E2 + 0.25, PX, PRk(2) + 62, 1], [E2 + 0.75, PX, PRk(2) + 32, 1]], K_LIP_OUT = [[E3, PX, PRk(3) + 32, 1], [E3 + 0.7, LX, LY, 1]];
  var K_COA_IN = inK(P3, PRk(3) + 62), K_COA_UP = [[E3 + 0.25, PX, PRk(3) + 62, 1], [E3 + 0.6, PX, PRk(3) + 32, 1]];
  var K_NAD = [[P4 + 0.2, 640, LY, 0], [P4 + 0.5, 640, LY, 1], [P4 + 0.9, LX + 44 + 12 + 35, LY, 1], [E4 + 0.4, LX + 91, LY, 1], [E4 + 1.1, 640, LY, 0]];
  var K_CO2 = [[E1, PX - 15, PRk(1), 0], [E1 + 0.1, PX - 15, PRk(1), 1], [E1 + 0.55, PX - 15, PRk(1) - 34, 1], [E1 + 1.8, PX + 80, PRk(1) - 48, 1], [E1 + 2.4, PX + 120, PRk(1) - 50, 0]];
  function slotA(tt, off) { return [PX, pyAt(tt) + off, 1]; }

  function mountPdh(box) {
    var dur = P.T;
    shell(box, {
      label: 'Animation der Pyruvat-Dehydrogenase-Reaktion in der Mitochondrienmatrix', steps: PST, gs: P.gs, T: dur, leg: PLEG,
      tip: 'Vereinfacht: Gezeigt wird ein Pyruvat (pro Glucose läuft alles 2-mal ab). TPP, Liponamid und CoA sind als Träger unter dem Molekül gezeichnet, im Komplex sind TPP und Liponamid fest an die Enzyme gebunden. FAD (E3) ist nicht eingezeichnet. TPP = Thiaminpyrophosphat.',
      build: function (svg, S) {
        var k;
        svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36));
        frameBg(svg, 'Pyruvat-Dehydrogenase-Komplex in der Matrix', 'pro Pyruvat', '#FFF4E4', 492);
        el('line', { x1: PX, y1: PYk(1), x2: PX, y2: PYk(4), stroke: GRAY, 'stroke-width': 3, 'stroke-dasharray': '3 8', 'stroke-linecap': 'round' }, svg);
        [1, 2, 3].forEach(function (s) { el('path', { d: 'M-8 -6 L8 -6 L0 7 Z', fill: GRAY, transform: 'translate(' + PX + ' ' + PRk(s).toFixed(1) + ')' }, svg); });
        S.lab = PLAB.map(function (s, i) { var w = width(s, 16, 800), tx = ctext(svg, 300 - w / 2, PYk(i + 1), s, 16, C.ink, 800); return tx; });
        bottomBar(svg, 548, [['C-Atom', 8, CC.c, ''], ['C → CO_2', 8, CC.r, ''], ['Cofaktor', 10, SL, ''], ['NADH', 8, C.nadph, '']]);
        S.tCO2 = tag(svg, 100, CC.gr); S.tCO2.setAttribute('transform', 'translate(610 ' + PYk(2) + ')');
        S.tNAD = tag(svg, 100, C.nadph); S.tNAD.setAttribute('transform', 'translate(610 ' + PYk(4) + ')');
        var dyn = el('g', {}, svg); S.dyn = dyn; glow(S, dyn);
        S.m = el('g', { opacity: 0 }, dyn);
        S.tpp = pill(dyn, 50, 24, SL, 'TPP', 13); S.lip = pill(dyn, 66, 24, SL, 'Lip-S_2', 13); S.coa = pill(dyn, 50, 24, SL, 'CoA', 13);
        S.nad = pill(dyn, 70, 24, CC.gr, 'NAD^+', 13); S.co2 = pill(dyn, 56, 24, CC.gr, 'CO_2', 13);
        S.bil = bilanzCard(svg, 120, 268, 'Bilanz pro Pyruvat', [[['1 Pyruvat', CC.c], ['1 CoA', SL], ['1 NAD^+', CC.gr]], [['1 Acetyl-CoA', CC.c], ['1 CO_2', CC.gr], ['1 NADH', C.nadph]]], 'Pro Glucose: 2 Acetyl-CoA, 2 CO₂ und 2 NADH');
      },
      update: function (tt, S) {
        var i, y = lin(tt, P.ky), E = P.ev, k, pops = 0;
        var bo = seg(tt, P.gs[4], P.gs[4] + 0.6) * (1 - seg(tt, dur - 0.9, dur - 0.3));
        S.bil.setAttribute('opacity', bo.toFixed(2));
        S.dyn.setAttribute('opacity', ((1 - bo) * (1 - seg(tt, dur - 0.7, dur))).toFixed(2));
        for (i = 0; i < 4; i++) S.lab[i].setAttribute('opacity', (0.45 + 0.55 * seg(tt, P.lab[i] - 0.3, P.lab[i])).toFixed(2));
        /* Kette: drei Perlen (erste rot = Carboxy-C), nach der Decarboxylierung zwei */
        var after1 = tt >= E1;
        beads(S.m, after1 ? [CC.c, CC.c] : [CC.r, CC.c, CC.c], '');
        [1, 2, 3].forEach(function (e) { var u = seg(tt, E[e], E[e] + 0.4); if (u > 0 && u < 1) pops = Math.max(pops, 0.14 * Math.sin(Math.PI * u)); });
        var pu = seg(tt, E1, E1 + 0.4); if (pu > 0 && pu < 1) pops = Math.max(pops, 0.14 * Math.sin(Math.PI * pu));
        S.m.setAttribute('transform', 'translate(' + (PX + (after1 ? 7.5 : 0)) + ' ' + y[1].toFixed(1) + ') scale(' + (1 + pops).toFixed(3) + ')');
        S.m.setAttribute('opacity', Math.max(0, Math.min(1, y[2])).toFixed(2));
        /* Träger */
        var p;
        p = tt < P1 + 0.9 ? lin(tt, K_TPP_IN) : tt < E2 ? slotA(tt, 32) : lin(tt, K_TPP_OUT); put(S.tpp, p);
        if (tt < E2 + 0.25) p = tt < P2 + 0.9 ? lin(tt, K_LIP_IN) : lin(tt, [[P2 + 0.9, PX, PRk(2) + 62, 1], [E2 + 0.25, PX, PRk(2) + 62, 1]]);
        else if (tt < E2 + 0.75) p = lin(tt, K_LIP_UP);
        else if (tt < E3) p = slotA(tt, 32);
        else if (tt < E3 + 0.7) p = lin(tt, K_LIP_OUT);
        else p = [LX, LY, 1 - seg(tt, E4 + 0.4, E4 + 1.1)];
        if (tt < P2 + 0.2) p = [PX, PRk(2) + 62, 0];
        var lf = tt < E2 || tt >= E4 ? 0 : tt < E3 + 0.7 ? 1 : 2;
        setTok(S.lip, ['Lip-S_2', 'Lip-SH', 'Lip-(SH)_2'][lf], [66, 62, 88][lf], SL); put(S.lip, p);
        if (tt < E3 + 0.25) p = tt < P3 + 0.9 ? lin(tt, K_COA_IN) : [PX, PRk(3) + 62, 1];
        else if (tt < E3 + 0.6) p = lin(tt, K_COA_UP);
        else p = slotA(tt, 32);
        put(S.coa, p);
        var nb = tt >= E4;
        setTok(S.nad, nb ? 'NADH' : 'NAD^+', nb ? 62 : 70, nb ? C.nadph : CC.gr); put(S.nad, lin(tt, K_NAD));
        put(S.co2, lin(tt, K_CO2));
        /* Reaktionsleuchten */
        var gw = null, gp = null, gc = AC;
        if (tt >= P1 + 0.9 && tt < P1 + 1.7) { gw = [P1 + 0.9, P1 + 1.7]; gp = [PX, PRk(1) + 22]; }
        else if (tt >= P2 + 0.9 && tt < P2 + 1.7) { gw = [P2 + 0.9, P2 + 1.7]; gp = [PX, PRk(2) + 30]; }
        else if (tt >= P3 + 0.9 && tt < P3 + 1.7) { gw = [P3 + 0.9, P3 + 1.7]; gp = [PX, PRk(3) + 30]; }
        else if (tt >= P4 + 0.9 && tt < P4 + 1.7) { gw = [P4 + 0.9, P4 + 1.7]; gp = [LX + 22, LY]; gc = GC; }
        setGlow(S, tt, gw, gp, gc);
        /* Zähler */
        S.tCO2.setAttribute('opacity', seg(tt, E1, E1 + 0.4).toFixed(2)); setC(S.tCO2._t, '−1 CO_2');
        S.tNAD.setAttribute('opacity', seg(tt, E4, E4 + 0.4).toFixed(2)); setC(S.tNAD._t, '+1 NADH');
      }
    });
  }


  /* ================= Citratzyklus (pro Acetyl-CoA, erster Umlauf) ================= */
  var TX = 360, TY = 300, TR = 190, BLUE = '#2F7FB0', FADC = '#6B5CA5';
  function rp(ph, d) { var r = ph * Math.PI / 180; return [TX + (TR + d) * Math.sin(r), TY - (TR + d) * Math.cos(r)]; }
  function loc(ph, lx, ly) { var c = rp(ph, 0), r = ph * Math.PI / 180, co = Math.cos(r), si = Math.sin(r); return [c[0] + lx * co - ly * si, c[1] + lx * si + ly * co]; }
  var TLAB = ['Oxalacetat (C_4)', 'Citrat (C_6)', 'Isocitrat (C_6)', 'α-Ketoglutarat (C_5)', 'Succinyl-CoA (C_4)', 'Succinat (C_4)', 'Fumarat (C_4)', 'Malat (C_4)'];
  var TM = (function () {
    var t = 0.3, kf = [[0, 0, 0], [0.3, 0, 1]], lab = [0.3], ev = [], tk = [], gs = [0], k;
    function go(ph, d) { t += d; kf.push([t, ph, 1]); }
    function hold(d) { t += d; kf.push([t, kf[kf.length - 1][1], 1]); }
    for (k = 0; k < 8; k++) {
      if (k > 0) gs[k] = t - 0.6;
      go(45 * k + 22.5, 0.6); tk[k] = t; ev[k] = t + (k === 1 ? 0.7 : 1.3); hold(k === 1 ? 1.4 : 1.9);
      go(45 * (k + 1), 0.6); lab[k + 1] = t; hold(0.4);
    }
    gs[8] = t + 0.2;
    return { kf: kf, lab: lab, ev: ev, tk: tk, gs: gs, T: t + 0.2 + 0.7 + 4.6 };
  })();
  var TST = [
    ['Citrat-Synthase: C₂ + C₄ → C₆', '<b>Acetyl</b> (blau) + <b>Oxalacetat</b> → <b>Citrat</b> (C₆), CoA wird frei. Rot: C-Atome, die später als CO₂ gehen.'],
    ['Aconitase: Umlagerung', 'Citrat → cis-Aconitat → <b>Isocitrat</b>: Die OH-Gruppe wandert.'],
    ['Isocitrat-Dehydrogenase: 1. CO₂', 'Isocitrat wird oxidiert (<b>NAD⁺ → NADH</b>) und decarboxyliert: <b>CO₂</b> geht ab (C₆ → C₅). Es stammt aus dem Oxalacetat.'],
    ['α-Ketoglutarat-Dehydrogenase: 2. CO₂', '<b>NAD⁺ → NADH</b>, <b>CoA</b> bindet, <b>CO₂</b> geht ab (C₅ → C₄): <b>Succinyl-CoA</b>.'],
    ['Succinyl-CoA-Synthetase: GTP', 'Die Thioesterbindung treibt <b>GDP + Pᵢ → GTP</b> an. CoA wird frei, <b>Succinat</b> entsteht.'],
    ['Succinat-Dehydrogenase: FADH₂', 'Succinat → <b>Fumarat</b> (Doppelbindung), <b>FAD → FADH₂</b>. Zugleich Komplex II der Atmungskette.'],
    ['Fumarase: Wasseranlagerung', 'Wasser wird angelagert: Fumarat → <b>Malat</b>.'],
    ['Malat-Dehydrogenase: Zyklus geschlossen', 'Malat → <b>Oxalacetat</b> (<b>NAD⁺ → NADH</b>). Zyklus geschlossen. Die blauen C sitzen jetzt im Oxalacetat.'],
    ['Bilanz pro Acetyl-CoA', '<b>2 CO₂</b>, <b>3 NADH</b>, <b>1 FADH₂</b>, <b>1 GTP</b>. Pro Glucose das Doppelte.']
  ];
  var TLEG = [
    ['c', 'c', CC.c, '#fff', 'C', 'Kohlenstoff-Atom (Oxalacetat)', 'Jede Perle ist ein C-Atom. Grau: die C-Atome, die aus dem Oxalacetat stammen.', null],
    ['r', 'c', CC.r, '#fff', 'C', 'C-Atom, das als CO₂ geht', 'Rot markiert: die zwei C-Atome des Oxalacetats (die Carboxygruppen an den Enden), die in diesem Umlauf als CO₂ abgegeben werden.', null],
    ['b', 'c', BLUE, '#fff', 'C', 'C-Atom aus der Acetylgruppe', 'Die zwei C-Atome des Acetyl-CoA. Sie bleiben im ersten Umlauf im Zyklus und werden erst in späteren Umläufen zu CO₂.', null],
    ['coa', 'p', SL, '#fff', 'CoA', 'Coenzym A', 'Überträger der Acetylgruppe. Wird bei der Citrat-Synthase frei, in Schritt 4 wieder gebunden und in Schritt 5 wieder abgegeben.', null],
    ['nadh', 'p', NADC, '#fff', 'NADH', 'NAD⁺ und NADH', 'NAD⁺ nimmt Elektronen auf und wird zu NADH. Das passiert 3-mal pro Umlauf.', null],
    ['fadh', 'p', FADC, '#fff', 'FADH_2', 'FAD und FADH₂', 'FAD wird bei der Succinat-Dehydrogenase zu FADH₂ reduziert.', null],
    ['gtp', 'p', CC.atp, '#fff', 'GTP', 'GTP', 'Energiereiches Nucleotid, das bei der Succinyl-CoA-Synthetase entsteht (in manchen Geweben ATP).', null],
    ['co2', 'p', CC.gr, '#fff', 'CO_2', 'Kohlenstoffdioxid', 'Zwei CO₂ pro Umlauf: bei der Isocitrat-DH und der α-Ketoglutarat-DH.', null]
  ];
  /* Zustand des Moleküls: m = Perlenfarben der Hauptkette, br = Zweig (Acetyl) nach außen am Index bi, tag = CoA am linken Ende, d = Doppelbindung zwischen Perle d und d+1 */
  var R_ = CC.r, G_ = CC.c, B_ = BLUE;
  var TS = {
    oaa: { m: [R_, G_, G_, R_], br: [], bi: 1, tag: 0, d: -1 },
    cit: { m: [R_, G_, G_, R_], br: [B_, B_], bi: 1, tag: 0, d: -1 },
    akg: { m: [G_, G_, R_], br: [B_, B_], bi: 0, tag: 0, d: -1 },
    scoa: { m: [G_, G_, B_, B_], br: [], bi: 0, tag: 1, d: -1 },
    suc: { m: [G_, G_, B_, B_], br: [], bi: 0, tag: 0, d: -1 },
    fum: { m: [G_, G_, B_, B_], br: [], bi: 0, tag: 0, d: 1 },
    oaa2: { m: [G_, G_, B_, B_], br: [], bi: 0, tag: 0, d: -1 }
  };
  function tmol(g, sp, k) {
    var key = k; if (g._k === key) return; g._k = key; g.textContent = ''; g._sub = [];
    var gap = 15, n = sp.m.length, w = (n - 1) * gap, x0 = -w / 2, i, sg;
    el('line', { x1: x0, y1: 0, x2: x0 + w, y2: 0, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    if (sp.br.length) el('line', { x1: x0 + sp.bi * gap, y1: 0, x2: x0 + sp.bi * gap, y2: -gap * sp.br.length, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    if (sp.d >= 0) el('line', { x1: x0 + sp.d * gap, y1: 0, x2: x0 + (sp.d + 1) * gap, y2: 0, stroke: '#EEF3F6', 'stroke-width': 1.2 }, g);
    if (sp.tag) el('line', { x1: x0 - 22, y1: 0, x2: x0, y2: 0, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    for (i = 0; i < n; i++) el('circle', { cx: x0 + i * gap, cy: 0, r: 6.5, fill: sp.m[i] }, g);
    for (i = 0; i < sp.br.length; i++) el('circle', { cx: x0 + sp.bi * gap, cy: -gap * (i + 1), r: 6.5, fill: sp.br[i] }, g);
    if (sp.tag) { sg = el('g', {}, g); el('rect', { x: -21, y: -11, width: 42, height: 22, rx: 11, fill: SL }, sg); ctext(sg, 0, 0, 'CoA', 13, '#fff', 800); g._sub.push([sg, x0 - 33, 0]); }
  }
  function putT(g, p, ph, sc) {
    g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + ph.toFixed(1) + ')' + (sc && sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : ''));
    g.setAttribute('opacity', Math.max(0, Math.min(1, p[2])).toFixed(2));
    (g._sub || []).forEach(function (q) { q[0].setAttribute('transform', 'translate(' + q[1] + ' ' + q[2] + ') rotate(' + (-ph).toFixed(1) + ')'); });
  }
  /* Energieträger je Schritt: Text vorher/nachher, Breite, Farbe, Andockpunkt (x, y), Seite des Einflugs */
  var TTK = {
    0: [{ s: ['Acetyl-CoA', 'CoA'], w: [98, 44], f: [SL, SL], p: [510, 66] }],
    2: [{ s: ['NAD^+', 'NADH'], w: [70, 62], f: [CC.gr, C.nadph], p: [630, 404] }],
    3: [{ s: ['NAD^+', 'NADH'], w: [70, 62], f: [CC.gr, C.nadph], p: [612, 470] }, { s: ['CoA', ''], w: [44, 44], f: [SL, SL], p: [520, 520], merge: loc(157.5, -55.5, 0) }],
    4: [{ s: ['GDP + P_i', 'GTP'], w: [96, 56], f: [CC.gr, CC.atp], p: [200, 524] }],
    5: [{ s: ['FAD', 'FADH_2'], w: [56, 74], f: [CC.gr, FADC], p: [112, 404] }],
    6: [{ s: ['H_2O', ''], w: [58, 58], f: [CC.gr, CC.gr], p: [112, 218], merge: loc(292.5, 0, -34) }],
    7: [{ s: ['NAD^+', 'NADH'], w: [70, 62], f: [CC.gr, C.nadph], p: [232, 88] }]
  };
  function tmount(box) {
    var dur = TM.T, ev = TM.ev, tk = TM.tk;
    shell(box, {
      label: 'Animation des Citratzyklus in der Mitochondrienmatrix', steps: TST, gs: TM.gs, T: dur, leg: TLEG,
      tip: 'Vereinfacht: Gezeigt wird der erste Umlauf für ein Acetyl-CoA. Succinat ist symmetrisch, deshalb ist offen, an welchem Ende die blauen C-Atome im Oxalacetat sitzen. Die Beteiligung von Wasser bei der Citrat-Synthase (Hydrolyse des Citryl-CoA) und das Zwischenprodukt cis-Aconitat sind nicht eingezeichnet.',
      build: function (svg, S) {
        var i;
        svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36));
        frameBg(svg, 'Citratzyklus in der Matrix', 'pro Acetyl-CoA', '#FFF4E4', 492);
        el('circle', { cx: TX, cy: TY, r: TR, fill: 'none', stroke: GRAY, 'stroke-width': 3, 'stroke-dasharray': '3 8', 'stroke-linecap': 'round' }, svg);
        for (i = 0; i < 8; i++) { var q = rp(45 * i + 22.5, 0); el('path', { d: 'M-9 -8 L9 0 L-9 8 Z', fill: GRAY, transform: 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + (45 * i + 22.5 + 0) + ')' }, svg); }
        var LP = [[345, 168], [440, 205], [462, 300], [430, 352], [350, 418], [278, 378], [245, 300], [290, 205]];
        S.lab = TLAB.map(function (s, k) { return ctext(svg, LP[k][0], LP[k][1], s, 16, C.ink, 800); });
        /* Ergebnis-Chips unten */
        el('rect', { x: 0, y: 548, width: W, height: 64, fill: '#FFFFFF' }, svg);
        el('line', { x1: 0, y1: 548, x2: W, y2: 548, stroke: '#DDE3E0' }, svg);
        S.res = [['CO_2', CC.gr], ['NADH', C.nadph], ['FADH_2', FADC], ['GTP', CC.atp]].map(function (r, i) {
          var g = el('g', { opacity: 0.35, transform: 'translate(' + (90 + 180 * i) + ' 580)' }, svg);
          el('rect', { x: -75, y: -17, width: 150, height: 34, rx: 17, fill: r[1] }, g); g._t = ctext(g, 0, 0, r[0] + ' 0', 16, '#fff', 800); g._n = r[0]; return g;
        });
        var dyn = el('g', {}, svg); S.dyn = dyn; glow(S, dyn);
        S.m = el('g', { opacity: 0 }, dyn); S.m._k = '';
        S.tk = {}; Object.keys(TTK).forEach(function (k) { S.tk[k] = TTK[k].map(function (q) { return pill(dyn, q.w[0], 24, q.f[0], q.s[0], 13); }); });
        S.co2 = [pill(dyn, 56, 24, CC.gr, 'CO_2', 13), pill(dyn, 56, 24, CC.gr, 'CO_2', 13)]; S.coa1 = pill(dyn, 44, 24, SL, 'CoA', 13); S.coa4 = pill(dyn, 44, 24, SL, 'CoA', 13);
        S.bil = bilanzCard(svg, 120, 268, 'Bilanz pro Acetyl-CoA', [[['1 Acetyl-CoA (C_2)', CC.c], ['3 NAD^+', CC.gr], ['1 FAD', CC.gr]], [['2 CO_2', CC.gr], ['3 NADH', C.nadph], ['1 FADH_2', FADC]]], '+ 1 GTP · pro Glucose das Doppelte');
      },
      update: function (tt, S) {
        var i, v = lin(tt, TM.kf.map(function (a) { return [a[0], a[1], 0, a[2]]; })), ph = v[0], op = v[2], c = rp(ph, 0), pops = 0, k;
        var bo = seg(tt, TM.gs[8], TM.gs[8] + 0.6) * (1 - seg(tt, dur - 0.9, dur - 0.3));
        S.bil.setAttribute('opacity', bo.toFixed(2));
        S.dyn.setAttribute('opacity', ((1 - bo) * (1 - seg(tt, dur - 0.7, dur))).toFixed(2));
        for (i = 0; i < 8; i++) S.lab[i].setAttribute('opacity', (0.45 + 0.55 * seg(tt, TM.lab[i] - 0.3, TM.lab[i])).toFixed(2));
        /* Zustand */
        var st = tt < ev[0] ? 'oaa' : tt < ev[2] ? 'cit' : tt < ev[3] ? 'akg' : tt < ev[4] ? 'scoa' : tt < ev[5] ? 'suc' : tt < ev[6] ? 'fum' : tt < ev[7] ? 'suc' : 'oaa2';
        if (st === 'suc' && tt >= ev[6]) st = 'suc'; if (tt >= ev[6] && tt < ev[7]) st = 'suc';
        tmol(S.m, TS[st], st);
        for (k = 0; k < 8; k++) { var u = seg(tt, ev[k], ev[k] + 0.4); if (u > 0 && u < 1) pops = Math.max(pops, 0.14 * Math.sin(Math.PI * u)); }
        putT(S.m, [c[0], c[1], op], ph, 1 + pops);
        /* Träger */
        var gw = null, gp = null, gc = AC;
        Object.keys(TTK).forEach(function (kk) {
          var a0 = tk[kk], e = ev[kk], fin = ez(seg(tt, a0 + 0.2, a0 + 0.9)), fout = ez(seg(tt, a0 + 1.7, a0 + 2.4));
          var opn = seg(tt, a0 + 0.2, a0 + 0.5) * (1 - seg(tt, a0 + 2.1, a0 + 2.4));
          TTK[kk].forEach(function (q, j) {
            var g = S.tk[kk][j], after = tt >= e, side = q.p[0] > 360 ? 676 : 44, x, y = q.p[1], o = opn;
            if (q.merge) { var mu = ez(seg(tt, e - 0.55, e - 0.1)); x = side + (q.p[0] - side) * fin + (q.merge[0] - q.p[0]) * mu; y = q.p[1] + (q.merge[1] - q.p[1]) * mu; o = seg(tt, a0 + 0.2, a0 + 0.5) * (1 - seg(tt, e - 0.12, e - 0.02)); }
            else x = side + (q.p[0] - side) * (fin - fout);
            setTok(g, after && !q.merge ? q.s[1] : q.s[0], after && !q.merge ? q.w[1] : q.w[0], after && !q.merge ? q.f[1] : q.f[0]);
            put(g, [x, y, o]);
          });
          if (tt >= a0 + 0.9 && tt < a0 + 1.7) { var cc = loc(45 * kk + 22.5, 0, 0), dd = TTK[kk][0].p; gw = [a0 + 0.9, a0 + 1.7]; gp = [(cc[0] + dd[0]) / 2, (cc[1] + dd[1]) / 2]; gc = (kk === '2' || kk === '3' || kk === '7') ? GC : AC; }
        });
        var s2 = loc(112.5, -57, 0), s3 = loc(157.5, 64, 0), s4 = loc(202.5, -55.5, 0);
        put(S.co2[0], lin(tt, [[ev[2], s2[0], s2[1], 0], [ev[2] + 0.1, s2[0], s2[1], 1], [ev[2] + 0.9, 596, 330, 1], [ev[2] + 1.6, 660, 312, 0]]));
        put(S.co2[1], lin(tt, [[ev[3], s3[0], s3[1], 0], [ev[3] + 0.1, s3[0], s3[1], 1], [ev[3] + 0.7, 410, 520, 1], [ev[3] + 1.5, 330, 526, 0]]));
        put(S.coa4, lin(tt, [[ev[4], s4[0], s4[1], 0], [ev[4] + 0.1, s4[0], s4[1], 1], [ev[4] + 0.7, 372, 524, 1], [ev[4] + 1.5, 440, 526, 0]]));
        S.coa1.setAttribute('opacity', 0);
        if (!gw) Object.keys(tk).forEach(function (kk) { if (!TTK[kk] && tt >= tk[kk] + 0.2 && tt < tk[kk] + 1.0) { gw = [tk[kk] + 0.2, tk[kk] + 1.0]; gp = loc(45 * kk + 22.5, 0, 0); } });
        if (gw && !gp) gw = null;
        setGlow(S, tt, gw, gp, gc);
        /* Zähler unten */
        var cnt = [(tt >= ev[2]) + (tt >= ev[3]), (tt >= ev[2]) + (tt >= ev[3]) + (tt >= ev[7]), (tt >= ev[5]) ? 1 : 0, (tt >= ev[4]) ? 1 : 0], mx = [2, 3, 1, 1];
        S.res.forEach(function (g, i) { setC(g._t, g._n + ' ' + cnt[i] + '/' + mx[i]); g.setAttribute('opacity', (cnt[i] ? 1 : 0.35)); });
      }
    });
  }

  /* ================= Atmungskette (pro Elektronenpaar: erst NADH, dann FADH2) ================= */
  var BLUEE = '#2F6FDE', FADE = '#7C4DFF', HC = '#DC2626', CXF = '#4B7BE5', CXS = '#4B7BE5', VF = '#C2410C', VS = '#C2410C', NADC = '#1F9D55', OXC = '#2F6FDE', WC = '#14A5C8', ATPC = '#B7791F', QC = '#D9A100', CCC = '#E8590C';
  var EQ = 154, EQ2 = 190, EQ3 = 222, QY = 226, CY0 = 336, CY1 = 396, CYY = 168;
  var ES = {
    gs: [0, 3.6, 7.4, 12.0, 22.2, 24.9, 36.6],
    e0: 1.8, e1: 5.1, e2: 9.2, eS: 24.0, e5: 25.8, e6: 28.0,
    w1: 9.25, w2: 28.45,
    g1: [15.6, 18.6, 20.7], g2: [33.0, 35.1], T: 36.6 + 0.2 + 0.7 + 4.4
  };
  var EST = [
    ['Komplex I: NADH gibt Elektronen ab', '<b>NADH</b> → NAD⁺: Zwei e⁻ gehen an <b>Komplex I</b> (pumpt <b>4 H⁺</b>) und weiter auf <b>Ubichinon</b> (QH₂).'],
    ['Komplex III: weitere 4 H⁺', 'QH₂ gibt die e⁻ an <b>Komplex III</b> (pumpt <b>4 H⁺</b>), weiter auf <b>Cytochrom c</b>.'],
    ['Komplex IV: O₂ wird zu H₂O', 'Cyt c bringt die e⁻ zu <b>Komplex IV</b>: <b>O₂ → H₂O</b>, pumpt <b>2 H⁺</b>. Zusammen <b>10 H⁺</b>.'],
    ['ATP-Synthase: ≈ 2,5 ATP pro NADH', 'H⁺ fließen durch die <b>ATP-Synthase</b> zurück: <b>ADP + Pᵢ → ATP</b>. 10 H⁺ ≈ <b>2,5 ATP</b> (ca. 4 H⁺ pro ATP).'],
    ['Komplex II: Einstieg von FADH₂', '<b>Komplex II</b> (Succinat → Fumarat, FAD → FADH₂) gibt e⁻ direkt an Q und pumpt <b>kein</b> H⁺. Nur III + IV: <b>6 H⁺</b>.'],
    ['ATP-Synthase: ≈ 1,5 ATP pro FADH₂', '6 H⁺ fließen zurück: ≈ <b>1,5 ATP</b>, weniger als bei NADH (Komplex I übersprungen).'],
    ['Bilanz pro Glucose', 'Pro Glucose liefern <b>10 NADH</b> und <b>2 FADH₂</b> ihre Elektronen: 10 × 2,5 + 2 × 1,5 ≈ <b>28 ATP</b> aus der Atmungskette (nach Transportkosten ca. 26–28).']
  ];
  var ELEG = [
    ['e', 'c', C.e, '#fff', 'e^−', 'Elektron (e⁻)', 'Wird von NADH bzw. FADH₂ über die Komplexe und die beweglichen Träger Q und Cytochrom c bis zum Sauerstoff weitergereicht.', null],
    ['h', 'c', HC, '#fff', 'H^+', 'Proton (H⁺)', 'Wird von Komplex I, III und IV aus der Matrix in den Intermembranraum gepumpt und fließt über die ATP-Synthase zurück.', null],
    ['q', 'p', QC, '#fff', 'Q', 'Ubichinon (Q)', 'Beweglicher Elektronenüberträger in der Membran. Mit Elektronen beladen (QH₂) ist er blau.', null],
    ['cc', 'p', CCC, '#fff', 'cyt c', 'Cytochrom c', 'Beweglicher Elektronenüberträger im Intermembranraum. Er trägt immer nur ein Elektron, gezeigt ist vereinfacht das Elektronenpaar. Beladen ist er blau.', null],
    ['nadh', 'p', NADC, '#fff', 'NADH', 'NADH und NAD⁺', 'NADH liefert zwei Elektronen an Komplex I und wird zu NAD⁺.', null],
    ['cx', 'p', CXF, '#fff', 'I–IV', 'Komplexe I bis IV', 'I: NADH-Dehydrogenase, II: Succinat-Dehydrogenase, III: Cytochrom-bc₁-Komplex, IV: Cytochrom-c-Oxidase. I, III und IV pumpen H⁺, II pumpt nicht.', null],
    ['v', 'p', VF, '#fff', 'V', 'ATP-Synthase', 'Rotationsmotor wie bei der Photosynthese: H⁺ drehen den c-Ring in F₀ (im Mitochondrium 8 Untereinheiten). F₁ hat 3 β-Zentren (offen → lose → fest), pro 120° entsteht 1 ATP. Mit dem Phosphat-Transport braucht man ca. 4 H⁺ pro ATP; die Animation dreht vereinfacht 30° pro H⁺.', null],
    ['atp', 'p', '#F2B01E', '#3A2900', 'ATP', 'ATP', 'Energiewährung der Zelle. Hier gerundete Lehrbuchwerte: 2,5 pro NADH, 1,5 pro FADH₂.', null],
    ['o2', 'p', OXC, '#fff', 'O_2', 'Sauerstoff', 'Letzter Elektronenakzeptor: Er wird mit Elektronen und H⁺ zu Wasser reduziert.', null]
  ];
  var EDOT = (function () {
    /* H⁺ werden aus der Matrix gepumpt und fließen über die ATP-Synthase zurück in die Matrix: sie werden nicht verbraucht.
       Nach dem Rückfluss bleiben sie in der Matrix (REST) und werden beim nächsten Durchlauf von dort erneut gepumpt. */
    var xs = [44, 68, 92, 116, 264, 288, 312, 336, 408, 432], ky = [322, 322, 322, 322, 298, 298, 298, 298, 298, 298], i, out = [], pe = [[], []], fl = [];
    var REST = [[456, 310], [480, 310], [504, 310], [528, 310], [456, 334], [480, 334], [504, 334], [528, 334], [480, 358], [504, 358]];
    var at = [];
    function pump(k, p, a) {
      var x = xs[k];
      if (at[k]) a.push([p - 0.8, at[k][0], at[k][1], 1], [p, x, ky[k], 1]);
      else a.push([p, x, ky[k], 0], [p + 0.12, x, ky[k], 1]);
      a.push([p + 0.95, x, 118, 1]);
    }
    function flow(k, f, a) {
      fl.push(f); var x = xs[k], r = REST[k];
      a.push([f, x, 118, 1], [f + 0.3, x, 96, 1], [f + 1.5, 576, 96, 1], [f + 1.8, 576, 190, 1], [f + 2.3, 576, 268, 1], [f + 2.7, 548, 286, 1], [f + 3.2, r[0], r[1], 1]);
      at[k] = r;
    }
    var t1p = [ES.e0 + 0.1, ES.e1 + 0.1, ES.e2 + 0.1], t1f = [12.2, 15.2, 18.2], t2p = [ES.e5 + 0.1, ES.e6 + 0.1], t2f = [29.6, 32.6];
    var groups1 = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]], groups2 = [[4, 5, 6, 7], [8, 9]];
    for (i = 0; i < 10; i++) out[i] = [[0, xs[i], ky[i], 0]];
    var ev = [];
    groups1.forEach(function (g, gi) { g.forEach(function (k, j) { ev.push([t1p[gi] + 0.18 * j, 'p', k]); pe[0].push(t1p[gi] + 0.18 * j + 0.95); }); });
    groups1.forEach(function (g, gi) { g.forEach(function (k, j) { ev.push([t1f[gi] + 0.45 * j, 'f', k]); }); });
    groups2.forEach(function (g, gi) { g.forEach(function (k, j) { ev.push([t2p[gi] + 0.18 * j, 'p', k]); pe[1].push(t2p[gi] + 0.18 * j + 0.95); }); });
    groups2.forEach(function (g, gi) { g.forEach(function (k, j) { ev.push([t2f[gi] + 0.45 * j, 'f', k]); }); });
    ev.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) { (e[1] === 'p' ? pump : flow)(e[2], e[0], out[e[2]]); });
    return { kf: out, pe: pe[0].concat(pe[1]), fl: fl };
  })();
  /* Träger: Flug von 'from' nach 'to', Reaktion bei ev, danach Abgang nach 'out' */
  /* Kapseln wie in Glykolyse, PDH und Citratzyklus (Füllung, Rand, Schrift) */
  var CHIP = { 'NADH': ['#1F9D55', '#157A41', '#fff'], 'NAD^+': ['#fff', '#1F9D55', '#157A41'], '½ O_2': ['#2F6FDE', '#1E4FB0', '#fff'], 'H_2O': ['#14A5C8', '#0E7F9B', '#fff'],
    'Succinat': ['#F8FAFC', '#64748B', '#1E293B'], 'Fumarat': ['#F8FAFC', '#64748B', '#1E293B'], 'ADP + P_i': ['#fff', '#D19A0F', '#7A5600'], 'ATP': ['#F2B01E', '#B7791F', '#3A2900'] };
  function chipSt(g, lab) { var c = CHIP[lab]; if (!c || g._chip === lab) return; g._chip = lab; g._r.setAttribute('fill', c[0]); g._r.style.fill = c[0]; g._r.setAttribute('stroke', c[1]); g._r.setAttribute('stroke-width', 1.6); g._t.style.fill = c[2]; [].forEach.call(g._t.querySelectorAll('tspan'), function (e) { e.style.fill = c[2]; }); }
  var ETK = [
    { from: [80, 470], to: [80, 356], a: 0.4, b: 1.3, ev: ES.e0, o0: 2.3, o1: 3.2, out: [80, 470], keep: true, s: ['NADH', 'NAD^+'], w: [62, 70], f: [NADC, '#7CB894'] },
    { from: [420, 470], to: [420, 352], a: 7.4, b: 8.5, ev: ES.w1, o0: 9.9, o1: 10.8, out: [372, 505], keep: true, s: ['½ O_2', 'H_2O'], w: [66, 58], f: [OXC, WC] },
    { from: [190, 470], to: [190, 358], a: 22.5, b: 23.5, ev: ES.eS, o0: 24.5, o1: 25.4, out: [190, 470], keep: true, s: ['Succinat', 'Fumarat'], w: [84, 84], f: [CC.c, CC.c] },
    { from: [420, 470], to: [420, 352], a: 26.4, b: 27.5, ev: ES.w2, o0: 29.0, o1: 29.9, out: [440, 505], keep: true, s: ['½ O_2', 'H_2O'], w: [66, 58], f: [OXC, WC] }
  ];
  ES.g1.forEach(function (ev, i) { ETK.push({ from: [505, 470], to: [566, 344], a: ev - 1.6, b: ev - 0.45, ev: ev, to2: [611, 332.5], o0: ev + 0.1, o1: ev + 1.3, out: [662, 408 + 30 * i], absorb: true, stay: true, s: ['ADP + P_i', 'ATP'], w: [96, 50], f: ['#7F8E95', ATPC] }); });
  ES.g2.forEach(function (ev, i) { ETK.push({ from: [505, 470], to: [566, 344], a: ev - 1.6, b: ev - 0.45, ev: ev, to2: [611, 332.5], o0: ev + 0.1, o1: ev + 1.3, out: [662, 498 + 30 * i], absorb: true, stay: true, s: ['ADP + P_i', 'ATP'], w: [96, 50], f: ['#7F8E95', ATPC] }); });
  var EGL = [[1.5, 2.6, [80, 253]], [4.8, 5.9, [300, 241]], [8.9, 10.0, [420, 241]], [23.7, 24.8, [190, 286]], [25.5, 26.6, [300, 241]], [27.7, 28.8, [420, 241]]];
  ES.g1.concat(ES.g2).forEach(function (ev) { EGL.push([ev - 0.5, ev + 0.5, [593, 322]]); });
  var EQK = [[0, EQ, QY, 1], [3.8, EQ, QY, 1], [5.0, EQ3, QY, 1], [6.0, EQ3, QY, 1], [7.1, EQ, QY, 1], [22.8, EQ, QY, 1], [23.6, EQ2, QY, 1], [24.4, EQ2, QY, 1], [25.6, EQ3, QY, 1], [26.5, EQ3, QY, 1], [27.6, EQ, QY, 1]];
  var ECK = [[0, CY0, CYY, 1], [7.6, CY0, CYY, 1], [8.8, CY1, CYY, 1], [10.2, CY1, CYY, 1], [11.4, CY0, CYY, 1], [26.5, CY0, CYY, 1], [27.7, CY1, CYY, 1], [29.0, CY1, CYY, 1], [30.2, CY0, CYY, 1]];
  /* Elektronen: [t0, t1, von, nach]; 'Q' und 'C' stehen für die beweglichen Träger */
  var EEL = [
    [1.8, 2.3, [80, 356], [80, 253]], [2.3, 2.9, [80, 253], 'Q'], [2.9, 5.1, 'Q', 'Q'], [5.1, 5.6, 'Q', [300, 241]], [5.6, 6.1, [300, 241], 'C'], [6.1, 8.8, 'C', 'C'], [8.8, 9.0, 'C', [420, 241]], [9.0, 9.25, [420, 241], [420, 352]],
    [24.0, 24.4, [190, 358], [190, 286]], [24.4, 24.9, [190, 286], 'Q'], [24.9, 25.8, 'Q', 'Q'], [25.8, 26.2, 'Q', [300, 241]], [26.2, 26.6, [300, 241], 'C'], [26.6, 28.0, 'C', 'C'], [28.0, 28.2, 'C', [420, 241]], [28.2, 28.45, [420, 241], [420, 352]]
  ];
  var ERUN = [[1.8, 9.25], [24.0, 28.45]];
  function fmtN(x) { return String(x).replace('.', window.I18N && I18N.lang === 'en' ? '.' : ','); }

  function emount(box) {
    var dur = ES.T, DE = !(window.I18N && I18N.lang === 'en');
    /* Sprecher (nur Deutsch): Satz 0 läuft während des Zooms, danach ein Satz pro Schritt */
    if (PA.voice) {
      box._vo = DE ? PA.voice('etc-de', [5.67, 5.68, 5.00, 6.04, 4.92, 4.98, 4.00, 4.00]) : PA.voice('etc-en', [5.93, 4.91, 4.84, 6.04, 4.16, 4.41, 4.43, 3.87]);
      box._zd = function () { return box._vo.on() ? 350 : 500; };
      box._cap = function () { return !box._vo.on() ? null : DE ? { w: ['Was', 'passiert', 'eigentlich', 'in', 'der', 'Atmungskette?'], t: [0.04, 0.3, 0.64, 0.98, 1.06, 1.12], hi: 5, end: 2.0 } : { w: ['What', 'actually', 'happens', 'in', 'the', 'respiratory', 'chain?'], t: [0.02, 0.24, 0.62, 0.98, 1.06, 1.26, 1.68], hi: 5, end: 2.25 }; };
      /* Der Zoom läuft schon während der Frage: kurze Pause, Kamerafahrt bis zum Ende der Frage, Szene blendet ab 60 % ein */
      box._zms = 2300; box._zx = 0.9; box._lead = 1300;
      /* Zu „Hier entsteht FAST jedes Adenosintriphosphat.“ ploppen kurz ATP auf und verschwinden vor dem ersten Schritt */
      box._pops = function () { var sv = box.querySelector('#pa-svg'), vw = sv ? parseFloat((sv.getAttribute('viewBox') || '0 0 470').split(/[ ,]+/)[2]) : 470; return box._vo.on() ? { label: 'ATP', fill: '#F2B01E', stroke: '#B7791F', ink: '#3A2900', w: 50, h: 24, fs: 13, k: 360 / vw, t: DE ? [3.05, 3.35, 3.65, 3.95, 4.25, 4.55] : [3.25, 3.5, 3.75, 4.0, 4.3, 4.65], out: DE ? 5.7 : 5.95, pos: [[0.36, 0.56], [0.66, 0.53], [0.84, 0.63], [0.5, 0.67], [0.74, 0.76], [0.4, 0.8]] } : null; };
    }
    box._rest = 800;
    box._onFull = function (f) {
      var S = box._S; if (!S) return; S.full = f; S.jump = true;
      if (!f) { S.svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36)); S.hdN.setAttribute('transform', ''); }
      else S.svg.setAttribute('viewBox', '0 ' + (312 - 470 * 8 / 9).toFixed(1) + ' 470 ' + (470 * 16 / 9).toFixed(1));
      S.svg.appendChild(S.hdN);
      var r = box.querySelector('#pa-r'); if (box._tlZ && box._tlZ.on()) { if (box._pa) box._pa.cfg.update(parseFloat(r.value) || 0, S); } else if (r) r.dispatchEvent(new Event('input', { bubbles: true })), r.dispatchEvent(new Event('change', { bubbles: true }));
    };
    shell(box, {
      label: 'Animation der Atmungskette an der inneren Mitochondrienmembran', steps: EST, gs: ES.gs, T: dur, leg: ELEG, idle: true,
      /* Grundtempo 1,6×, ATP-Synthase 2,4×; ab Succinat (FADH₂-Durchlauf) passiert nichts grundlegend Neues: dort 3× */
      tail: function (s) { return s === 3 ? 1.6 : 1.7; },
      /* Tempo je Abschnitt: Schritt 1–3 1,6×, ATP-Synthase 5× (Protonen sollen mit dem Satz fertig sein), Succinat → II 1,4×, Rest der Kette + 2. Synthase-Runde 4,5× */
      rate: function (tt) { var G = ES.gs; function lv(a, b) { return ez(seg(tt, a - 0.15, a + 0.15)) * (1 - ez(seg(tt, b - 0.15, b + 0.15))); } return 1.6 + 3.4 * lv(G[3], G[4]) - 0.2 * lv(G[4], G[5]) + 2.9 * lv(G[5], G[6]); },
      tip: 'Vereinfacht: Alle Zahlen gelten pro Elektronenpaar. Cytochrom c trägt immer nur ein Elektron, Komplex III arbeitet im Q-Zyklus. Die H⁺-Zahlen (4 + 4 + 2) und etwa 4 H⁺ pro ATP sind gerundete Lehrbuchwerte; die genaue ATP-Ausbeute ist nicht ganz geklärt.',
      build: function (svg, S) {
        var i;
        svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36));
        /* Querformat (Langvideo): Membran und Räume laufen über den Bildrand hinaus */
        var XL = window.__LS ? -400 : 0, WL = window.__LS ? W + 800 : W;
        if (window.__LS) el('rect', { x: XL, y: -200, width: WL, height: 1000, fill: '#FFF4E4' }, svg);
        frameBg(svg, 'Atmungskette an der inneren Membran', '', '#FFF4E4', 492);
        el('rect', { x: XL, y: window.__LS ? -200 : 20, width: WL, height: window.__LS ? 400 : 180, fill: '#F6CF9C' }, svg); S.hdN = el('g', {}, svg); K.head(S.hdN, 'Atmungskette an der inneren Membran', '', '#F6CF9C');
        el('rect', { x: XL, y: 200, width: WL, height: 62, fill: '#EFC58F' }, svg);
        el('line', { x1: XL, y1: 201.5, x2: XL + WL, y2: 201.5, stroke: '#A95A16', 'stroke-width': 3 }, svg);
        el('line', { x1: XL, y1: 260.5, x2: XL + WL, y2: 260.5, stroke: '#A95A16', 'stroke-width': 3 }, svg);
        if (window.__LS) text(svg, 712, 104, 'Intermembranraum', 13, '#7A4310', 800, 'end'); /* Querformat: links oben steht die Kapitelanzeige */
        else text(svg, 10, 74, 'Intermembranraum', 13, '#7A4310', 800);
        text(svg, 10, 540, 'Matrix', 13, '#7A4310', 800);
        function cx(x0, y0, w, h, num, nx, ny, fill) {
          el('rect', { x: x0, y: y0, width: w, height: h, rx: 12, fill: fill }, svg);
          ctext(svg, x0 + w / 2, y0 + h / 2, num, 22, '#FFFFFF', 800);
        }
        cx(38, 190, 84, 126, 'I', 106, 250, '#4B7BE5');
        cx(160, 250, 60, 72, 'II', 190, 288, '#7C4DFF');
        cx(250, 190, 100, 102, 'III', 330, 246, '#D97706');
        cx(380, 190, 80, 102, 'IV', 405, 246, '#1F9D55');
        /* ATP-Synthase im selben Aussehen wie bei der Lichtreaktion: a-Untereinheit + c-Ring (F0), γ-Welle, Stator b, Kopf F1 mit 3 β-Zentren */
        var AT = '#B5651D';
        el('rect', { x: 628, y: 190, width: 34, height: 80, rx: 10, fill: AT, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
        el('rect', { x: 631, y: 192, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
        el('rect', { x: 631, y: 238, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
        ctext(svg, 649, 230, 'a', 16, '#fff', 800);
        el('polyline', { points: '645,270 645,298 628,312', fill: 'none', stroke: AT, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
        el('rect', { x: 562, y: 190, width: 62, height: 80, rx: 12, fill: C.atp, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
        ctext(svg, 593, 222, 'F_0', 18, '#fff', 800);
        S.cs = []; for (i = 0; i < 8; i++) S.cs.push(el('circle', { cy: 254, r: 5, fill: '#7A3E08' }, svg));
        el('rect', { x: 589, y: 270, width: 8, height: 12, fill: '#7A3E08' }, svg);
        var F1g = el('g', { class: 'f1g' }, svg);
        el('circle', { cx: 593, cy: 322, r: 42, fill: '#F7E6CC', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, F1g);
        el('circle', { cx: 593, cy: 322, r: 6, fill: '#7A3E08' }, F1g);
        S.site = [[611, 332.5, 30], [593, 301, -90], [575, 332.5, 150]].map(function (p) {
          var g = { c: p, body: el('path', { fill: K.BETA[0], stroke: 'rgba(0,0,0,.28)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, F1g) };
          g.adp = el('g', { opacity: 0 }, F1g); el('circle', { cx: 0, cy: 0, r: 4.5, fill: '#7F8E95', stroke: '#fff', 'stroke-width': 1 }, g.adp); el('circle', { cx: 7, cy: 0, r: 3.3, fill: '#C9D2D6', stroke: '#fff', 'stroke-width': 1 }, g.adp);
          g.atp = el('circle', { r: 6.2, fill: ATPC, stroke: '#fff', 'stroke-width': 1.2, opacity: 0 }, F1g);
          return g;
        });
        ctext(F1g, 593, 380, 'F_1', 15, '#7A400A', 800);
        /* Umgebung für den 9:16-Vollbildmodus (Kamera zoomt am Ende heraus) */
        el('rect', { x: -400, y: -1200, width: W + 800, height: 1220, fill: '#F6CF9C' }, svg);
        el('rect', { x: -400, y: 612, width: W + 800, height: 1200, fill: '#FFF4E4' }, svg);
        el('rect', { x: -400, y: 20, width: 400, height: 180, fill: '#F6CF9C' }, svg); el('rect', { x: W, y: 20, width: 400, height: 180, fill: '#F6CF9C' }, svg);
        el('rect', { x: -400, y: 200, width: 400, height: 62, fill: '#EFC58F' }, svg); el('rect', { x: W, y: 200, width: 400, height: 62, fill: '#EFC58F' }, svg);
        el('rect', { x: -400, y: 262, width: 400, height: 350, fill: '#FFF4E4' }, svg); el('rect', { x: W, y: 262, width: 400, height: 350, fill: '#FFF4E4' }, svg);
        if (window.__LS) [[-400, 0], [W, W + 400]].forEach(function (q) { [201.5, 260.5].forEach(function (y) { el('line', { x1: q[0], y1: y, x2: q[1], y2: y, stroke: '#A95A16', 'stroke-width': 3 }, svg); }); });
        box._S = S; S.svg = svg; S.fx = 80;
        /* kurze Kopfzeile für das schmale 9:16-Bild, wandert mit der Kamera */
        S.hdF = el('g', { opacity: 0 }, svg);
        el('rect', { x: 0, y: Y0, width: 333, height: 36, fill: '#F6CF9C' }, S.hdF);
        var tw2 = width(T('Atmungskette'), 16, 800) + 34;
        el('rect', { x: 12, y: 23, width: tw2, height: 30, rx: 15, fill: '#FFFFFF', stroke: '#0F6E64', 'stroke-width': 2.5 }, S.hdF);
        ctext(S.hdF, 12 + tw2 / 2, 38, 'Atmungskette', 16, '#0F6E64', 800);
        var dyn = el('g', {}, svg); S.dyn = dyn; glow(S, dyn);
        S.dots = []; for (i = 0; i < 10; i++) S.dots.push(K.ball(dyn, 11, HC, 'H^+', 11));
        S.q = pill(dyn, 34, 22, QC, 'Q', 13); S.cc = pill(dyn, 44, 24, CCC, 'cyt c', 13);
        S.tk = ETK.map(function (q) { return pill(dyn, q.w[0], 24, q.f[0], q.s[0], 13); });
        S.fadh = pill(dyn, 64, 24, '#7C4DFF', 'FADH_2', 13); S.fadh._r.setAttribute('stroke', '#5B32D6'); S.fadh._r.setAttribute('stroke-width', 1.6);
        S.el = [0, 1].map(function () { return K.ball(dyn, 10, C.e, 'e^−', 11); });
        /* Bilanzkarte wie bei Glykolyse, PDH und Citratzyklus: eigene Ebene über der Animation */
        var stg = svg.parentNode, oldO = stg && stg.querySelector('.etc-ov'); if (oldO) oldO.parentNode.removeChild(oldO);
        S.ov = null; S.cd = null; S.cdPh = -1; S.svgEl = svg;
      },
      update: function (tt, S) {
        var i, v, bo = seg(tt, ES.gs[6], ES.gs[6] + 0.6) * (1 - seg(tt, dur - 0.9, dur - 0.3));
        var cph = tt < ES.gs[6] || tt >= dur - 0.6 ? 0 : tt < ES.gs[6] + 1.3 ? 1 : 2;
        if (cph && !S.cd && PA._card && S.svgEl.parentNode) {
          var vb = (S.svgEl.getAttribute('viewBox') || '0 0 720 592').split(/[ ,]+/).map(Number), ar = vb[2] / vb[3], HH = ar < 0.75 ? 360 / ar : window.__LS ? 506 : 560, WW = Math.max(360, HH * ar);
          S.ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); S.ov.setAttribute('class', 'etc-ov'); S.ov.setAttribute('viewBox', (-(WW - 360) / 2) + ' 0 ' + WW + ' ' + HH); S.ov.setAttribute('preserveAspectRatio', 'xMidYMid slice');
          var bgR = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); bgR.setAttribute('fill', '#FFF4E4'); bgR.setAttribute('width', 0); S.ov.appendChild(bgR);
          S.svgEl.parentNode.appendChild(S.ov);
          S.cd = PA._card(S.ov, ar < 0.75 ? 110 : window.__LS ? 60 : 30, window.__LS ? 494 : HH - 14, 'Bilanz pro Glucose', [['10 NADH', 'nadh'], ['2 FADH₂', 'fadh'], ['6 O₂', 'o2'], ['28 ADP + Pᵢ', 'adp']], [['10 NAD⁺', 'nad'], ['2 FAD', 'fad'], ['12 H₂O', 'h2o'], ['≈ 28 ATP', 'atp']], null);
          var wide = el('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: S.cd.bgc }, null); S.cd.insertBefore(wide, S.cd.firstChild);
          void S.ov.getBoundingClientRect();
        }
        if (S.cd && cph !== S.cdPh) { S.cdPh = cph; S.cd.set(cph > 0, cph); }
        S.dyn.setAttribute('opacity', ((1 - bo) * (1 - seg(tt, dur - 0.7, dur))).toFixed(2));
        for (i = 0; i < 10; i++) { var dp = lin(tt, EDOT.kf[i]), dp2 = lin(tt - 0.12, EDOT.kf[i]); if (Math.abs(dp[0] - dp2[0]) + Math.abs(dp[1] - dp2[1]) < 0.5) { dp = dp.slice(); dp[0] += 3.5 * Math.sin(tt * 0.5 + i * 1.3); dp[1] += 3 * Math.cos(tt * 0.42 + i * 2.1); } put(S.dots[i], dp); }
        var ql = (tt >= 2.9 && tt < 5.1) || (tt >= 24.9 && tt < 25.8), cl = (tt >= 6.1 && tt < 8.8) || (tt >= 26.6 && tt < 28.0);
        setTok(S.q, ql ? 'QH_2' : 'Q', ql ? 46 : 34, ql ? BLUEE : QC); if (S.fadh) { var fo = ez(seg(tt, 23.75, 24.05)) * (1 - ez(seg(tt, 24.85, 25.25))); put(S.fadh, [262, 330 - 6 * ez(seg(tt, 23.75, 24.05)), fo]); }
        var bw = performance.now() / 1000, pq = lin(tt, EQK), pc = lin(tt, ECK); put(S.q, [pq[0] + 2.2 * Math.sin(bw * 1.7), pq[1] + 1.6 * Math.cos(bw * 1.3)]);
        setTok(S.cc, 'cyt c', 44, cl ? BLUEE : CCC); put(S.cc, [pc[0] + 2.2 * Math.sin(bw * 1.5 + 2), pc[1] + 1.6 * Math.cos(bw * 1.9 + 1)]);
        ETK.forEach(function (q, k) {
          var g = S.tk[k], af = tt >= q.ev, u = ez(seg(tt, q.a, q.b)), w = ez(seg(tt, q.o0, q.o1)), x, y, o;
          var st = q.to2 || q.to;
          if (!af) { x = q.from[0] + (q.to[0] - q.from[0]) * u; y = q.from[1] + (q.to[1] - q.from[1]) * u; }
          else { x = st[0] + (q.out[0] - st[0]) * w; y = st[1] + (q.out[1] - st[1]) * w; }
          o = q.keep ? seg(tt, q.a, q.a + 0.25) :
              q.absorb ? (af ? seg(tt, q.ev, q.ev + 0.15) * (q.stay ? 1 : 1 - seg(tt, q.o1 - 0.4, q.o1)) : seg(tt, q.a, q.a + 0.25) * (1 - seg(tt, q.b - 0.25, q.b)))
                       : seg(tt, q.a, q.a + 0.25) * (1 - seg(tt, q.o1 - 0.4, q.o1));
          if (af && w >= 1) { x += 5 * Math.sin(tt * 0.45 + k * 1.7); y += 3.5 * Math.cos(tt * 0.38 + k * 2.3); } /* frei und langsam treibend */
          setTok(g, af ? q.s[1] : q.s[0], af ? q.w[1] : q.w[0], af ? q.f[1] : q.f[0]); chipSt(g, af ? q.s[1] : q.s[0]); put(g, [x, y, o]);
        });
        /* Elektronenpaar: reitet auf Q und Cytochrom c, sonst Flug zwischen den Stationen */
        var qp = lin(tt, EQK), cp = lin(tt, ECK), ep = null, eo = 0;
        function at(pt) { return pt === 'Q' ? [qp[0], qp[1] - 17] : pt === 'C' ? [cp[0], cp[1] - 18] : pt; }
        EEL.forEach(function (s) { if (!ep && tt >= s[0] && tt < s[1]) { var a = at(s[2]), b = at(s[3]), u = ez(seg(tt, s[0], s[1])); ep = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } });
        ERUN.forEach(function (r) { if (tt >= r[0] && tt < r[1] + 0.2) eo = seg(tt, r[0], r[0] + 0.15) * (1 - seg(tt, r[1] - 0.05, r[1] + 0.2)); });
        if (!ep) ERUN.forEach(function (r) { if (tt >= r[1] && tt < r[1] + 0.2) ep = [420, 352]; });
        S.el.forEach(function (g, k) { put(g, ep ? [ep[0] + (k ? 9 : -9), ep[1], eo] : [0, 0, 0]); });
        var gw = null, gp = null;
        EGL.forEach(function (e) { if (!gw && tt >= e[0] && tt < e[1]) { gw = [e[0], e[1]]; gp = e[2]; } });
        setGlow(S, tt, gw, gp, AC);
        /* c-Ring: vereinfacht 30° pro H⁺ (≈ 4 H⁺ pro ATP inkl. Phosphat-Transport), F1: pro 120° ein ATP */
        var phi = 0; EDOT.fl.forEach(function (f) { phi += 30 * ez(seg(tt, f + 1.8, f + 2.3)); });
        S.cs.forEach(function (c, k) {
          var th = (k * 45 + phi) * Math.PI / 180, cs = Math.cos(th);
          c.setAttribute('cx', (593 + 22 * Math.sin(th)).toFixed(1)); c.setAttribute('r', (5 * (0.7 + 0.3 * cs)).toFixed(2)); c.setAttribute('opacity', cs > 0 ? (0.4 + 0.6 * cs).toFixed(2) : 0);
        });
        S.site.forEach(function (g, k) {
          var u = (((K.SBASE[k] + phi / 120) % 3) + 3) % 3, h, col, w, a = g.c[2] * Math.PI / 180, ix = g.c[0] - 5 * Math.cos(a), iy = g.c[1] - 5 * Math.sin(a), B = K.BETA;
          if (u < 1) { h = 40 - 18 * ez(u); col = K.mix(B[0], B[1], ez(u)); }
          else if (u < 2) { h = 22 - 18 * ez(u - 1); col = K.mix(B[1], B[2], ez(u - 1)); }
          else if (u < 2.7) { h = 4; col = B[2]; }
          else { w = ez((u - 2.7) / 0.3); h = 4 + 36 * w; col = K.mix(B[2], B[0], w); }
          g.body.setAttribute('d', K.pac(g.c[0], g.c[1], 14, g.c[2], h)); g.body.setAttribute('fill', col);
          g.adp.setAttribute('transform', 'translate(' + (ix - 3.5).toFixed(1) + ' ' + iy.toFixed(1) + ')');
          g.adp.setAttribute('opacity', (seg(u, 0.3, 0.45) * (1 - seg(u, 1.55, 1.75))).toFixed(2));
          g.atp.setAttribute('cx', ix.toFixed(1)); g.atp.setAttribute('cy', iy.toFixed(1));
          g.atp.setAttribute('opacity', (seg(u, 1.6, 1.8) * (1 - seg(u, 2.8, 3.0))).toFixed(2));
        });
        var np = 0, nw = (tt >= ES.w1) + (tt >= ES.w2), na = (tt >= ES.g1[0]) + (tt >= ES.g1[1]) + 0.5 * (tt >= ES.g1[2]) + (tt >= ES.g2[0]) + 0.5 * (tt >= ES.g2[1]);
        EDOT.pe.forEach(function (e) { if (tt >= e) np++; });
        /* 9:16-Vollbild: Komplex I–IV ruhig und groß; nur für die ATP-Synthase gleitet das Bild einmal nach rechts und zurück,
           zur Bilanz zoomt es auf die ganze Breite heraus. Rein zeitabhängig, damit Spulen sauber funktioniert. */
        if (S.full && window.__LS) { /* Querformat: die ganze Kette samt ATP-Synthase steht ruhig im Bild */
          var LV = [-120, 52, 960, 540];
          S.svg.setAttribute('viewBox', LV.join(' '));
          S.hdN.style.display = 'none'; /* oben sammeln sich die H⁺: keine Kopfzeile */
        }
        else if (S.full) {
          var G = ES.gs, pan = Math.max(ez(seg(tt, G[3] - 0.2, G[3] + 1.2)) * (1 - ez(seg(tt, G[4] - 1.0, G[4] + 0.4))),
                                        ez(seg(tt, G[5] - 0.2, G[5] + 1.2)) * (1 - ez(seg(tt, G[6] - 0.6, G[6] + 0.8))));
          var zo = ez(seg(tt, G[6] - 0.2, G[6] + 1.0) * (1 - seg(tt, dur - 0.8, dur - 0.1)));
          var VW = 470, vw = VW + (W - VW) * zo, vh = vw * 16 / 9, vx = (W - VW) * pan * (1 - zo), vy = 312 - vh / 2, kk = vw / VW;
          S.svg.setAttribute('viewBox', vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1));
          S.hdN.setAttribute('transform', 'translate(' + vx.toFixed(1) + ' ' + (vy + 0.09 * vh).toFixed(1) + ') scale(' + kk.toFixed(4) + ') translate(0 ' + (-Y0) + ')');
        }
      }
    });
  }
  PA.mountTca = tmount;
  PA.mountEtc = emount;
  PA.mountPdh = mountPdh;
  PA.shell = shell;
})();
