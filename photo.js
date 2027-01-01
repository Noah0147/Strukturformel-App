/* Stoffwechsel-Eintrag „Lichtreaktion der Fotosynthese“: Animation der linearen Elektronentransportkette.
   Der Zustand der Zeichnung ist eine reine Funktion der Zeit t (0..T je Modus), dadurch funktionieren Regler und Schrittsprünge. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', TL = 44, TC = 36.5, W = 720, Y0 = 20, H = 556;
  var C = { lumen: '#E6F0FB', lumenH: '#F3B7AE', stroma: '#E7F3E1', mem: '#E9D6A4', memLine: '#C9AE6A', ps: '#3F8A4E', b6f: '#8A5FB5', atp: '#E08A2C',
    e: '#1B3A8A', h: '#D0402F', ph: '#F2B600', water: '#4E9AD6', ink: '#1E2B33', mute: '#4D5B63', pq: '#B97B2E', pc: '#3D7BD6', fd: '#C75B7A', fnr: '#7A6A3A', nadp: '#8E989E', nadph: '#1F9D55' };
  var FONT = 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif';

  /* Die App hat globale CSS-Regeln für svg text/line (Schrift, Strich). Diese Eigenschaften setzen wir inline, damit sie gewinnen. */
  var STY = { text: ['font-family', 'font-size', 'font-weight'], line: ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-dasharray', 'fill'] };
  function el(tag, a, parent, txt) {
    var n = document.createElementNS(NS, tag), k, st = '', L = STY[tag] || [];
    for (k in a) { if (L.indexOf(k) >= 0) st += k + ':' + (k === 'font-size' ? a[k] + 'px' : a[k]) + ';'; else n.setAttribute(k, a[k]); }
    if (st) n.setAttribute('style', st);
    if (txt != null) n.textContent = txt;
    if (parent) parent.appendChild(n);
    return n;
  }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function ez(x) { return x * x * (3 - 2 * x); }
  function track(t, kf) {
    var i, a, b, u, o0, o1;
    if (t <= kf[0][0]) return [kf[0][1], kf[0][2], kf[0][3] == null ? 1 : kf[0][3]];
    for (i = 0; i < kf.length - 1; i++) {
      a = kf[i]; b = kf[i + 1];
      if (t <= b[0]) {
        u = b[0] === a[0] ? 1 : ez((t - a[0]) / (b[0] - a[0]));
        o0 = a[3] == null ? 1 : a[3]; o1 = b[3] == null ? 1 : b[3];
        return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, o0 + (o1 - o0) * u];
      }
    }
    var l = kf[kf.length - 1]; return [l[1], l[2], l[3] == null ? 1 : l[3]];
  }
  function put(g, p, sc) {
    g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' + (sc != null && sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : ''));
    g.setAttribute('opacity', Math.max(0, Math.min(1, p[2])).toFixed(2));
  }
  function pop(tt, t0) { var u = seg(tt, t0, t0 + 0.35); return 0.25 + 0.75 * u + 0.2 * Math.sin(Math.PI * u); }
  /* Mini-Markup: ^x hochgestellt, _x tiefgestellt (je ein Zeichen) */
  function rich(t, s, size) {
    var parts = [], re = /([\^_])(.)|([^\^_]+)/g, m, shift = 0, tg, k;
    while ((m = re.exec(s))) parts.push(m[3] != null ? { t: m[3], k: 0 } : { t: m[2], k: m[1] === '^' ? 1 : -1 });
    t.textContent = '';
    parts.forEach(function (p) {
      tg = p.k === 1 ? -0.3 : p.k === -1 ? 0.18 : 0;
      k = el('tspan', { dy: ((tg - shift) * size).toFixed(2) }, t, p.t);
      if (p.k) k.setAttribute('font-size', (size * 0.84).toFixed(1));
      shift = tg;
    });
  }
  var cv = document.createElement('canvas').getContext('2d');
  function parts(s) {
    var out = [], re = /([\^_])(.)|([^\^_]+)/g, m;
    while ((m = re.exec(s))) out.push(m[3] != null ? { t: m[3], k: 0 } : { t: m[2], k: m[1] === '^' ? 1 : -1 });
    return out;
  }
  /* Tintenbereich (sichtbare Glyphen) eines Textes, damit er exakt mittig sitzt */
  function ink(s, size, weight) {
    var x = 0, L = 1e9, R = -1e9, Tp = 1e9, B = -1e9, m, ok = true;
    parts(s).forEach(function (p) {
      var sz = p.k ? size * 0.84 : size, sh = (p.k === 1 ? -0.3 : p.k === -1 ? 0.18 : 0) * size;
      cv.font = weight + ' ' + sz + 'px ' + FONT; m = cv.measureText(p.t);
      if (m.actualBoundingBoxAscent == null) { ok = false; m = { actualBoundingBoxLeft: 0, actualBoundingBoxRight: m.width, actualBoundingBoxAscent: size * 0.72, actualBoundingBoxDescent: 0, width: m.width }; }
      L = Math.min(L, x - m.actualBoundingBoxLeft); R = Math.max(R, x + m.actualBoundingBoxRight);
      Tp = Math.min(Tp, sh - m.actualBoundingBoxAscent); B = Math.max(B, sh + m.actualBoundingBoxDescent);
      x += m.width;
    });
    return { x: -(L + R) / 2, y: -(Tp + B) / 2, w: R - L, h: B - Tp };
  }
  function width(s, size, weight) { cv.font = weight + ' ' + size + 'px ' + FONT; return cv.measureText(s.replace(/[\^_]/g, '')).width; }
  function text(parent, x, y, s, size, fill, weight, anchor) {
    var t = el('text', { x: x, y: y, 'font-size': size, fill: fill, 'font-weight': weight || 500, 'text-anchor': anchor || 'start', 'font-family': FONT }, parent);
    rich(t, T(s), size); return t;
  }
  /* Mittig gesetzter Text (Mittelpunkt der sichtbaren Glyphen = cx, cy) */
  function ctext(parent, cx, cy, s, size, fill, weight) {
    var t = el('text', { 'font-size': size, fill: fill, 'font-weight': weight || 700, 'font-family': FONT }, parent);
    t._p = { cx: cx, cy: cy, size: size, weight: weight || 700 }; setC(t, s); return t;
  }
  /* Kopfzeile wie in der Übersichts-Animation: Überschrift als Kapsel, Bezugsgröße rechts */
  function headPill(svg, title, right, bg) {
    el('rect', { x: 0, y: Y0, width: W, height: 36, fill: bg }, svg);
    var tw = width(T(title), 16, 800) + 34;
    el('rect', { x: 14, y: 23, width: tw, height: 30, rx: 15, fill: '#FFFFFF', stroke: '#0F6E64', 'stroke-width': 2.5 }, svg);
    ctext(svg, 14 + tw / 2, 38, title, 16, '#0F6E64', 800);
    text(svg, W - 14, 43, right, 14, '#4D5B63', 700, 'end');
  }
  function setC(t, s) {
    if (t._s === s) return; t._s = s; s = T(s);
    var p = t._p, m = ink(s, p.size, p.weight);
    rich(t, s, p.size); t.setAttribute('x', (p.cx + m.x).toFixed(2)); t.setAttribute('y', (p.cy + m.y).toFixed(2)); t._ink = [m.w, m.h];
  }
  function ball(parent, r, fill, label, lsz) {
    var g = el('g', { opacity: 0 }, parent);
    el('circle', { r: r, fill: fill }, g);
    if (label) g._t = ctext(g, 0, 0, label, lsz, '#fff', 700);
    g._rad = r; g._reg = 'ball'; return g;
  }
  function pill(parent, w, h, fill, label, lsz) {
    var g = el('g', { opacity: 0 }, parent);
    g._r = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: fill }, g);
    g._t = ctext(g, 0, 0, label, lsz, '#fff', 700);
    g._reg = 'pill'; g._lsz = lsz; return g;
  }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, u) { var x = hex(a), y = hex(b); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * u); }).join(',') + ')'; }
  var SBASE = [2, 1, 0];
  function pac(cx, cy, r, a, h) {
    var a1 = (a + h) * Math.PI / 180, a2 = (a - h) * Math.PI / 180;
    return 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) + ' A' + r + ' ' + r + ' 0 1 1 ' + (cx + r * Math.cos(a2)).toFixed(1) + ' ' + (cy + r * Math.sin(a2)).toFixed(1) + ' Z';
  }
  function html(s) { return s.replace(/\^(.)/g, '<sup>$1</sup>').replace(/_(.)/g, '<sub>$1</sub>'); }

  var WAVE = [[0.4, 1.7, 150, 78, 92, 236], [1.2, 2.5, 150, 78, 92, 236], [14.6, 15.8, 505, 78, 452, 234], [19.0, 20.2, 505, 78, 452, 234]];
  var SLOT = [[128, 138], [168, 176], [235, 146], [360, 110], [205, 200], [400, 112]];
  var HREST = [[703, 340], [703, 372], [703, 404], [560, 330], [530, 330], [500, 330]];
  var HSPAWN = [[95, 192, 5.0], [95, 192, 5.3], [232, 244, 12.6], [346, 244, 12.5], [232, 244, 13.4], [346, 244, 13.6]];
  var HFLOW = [26.8, 27.7, 28.6, 29.5, 30.4, 31.3];
  var STEP_DEG = 360 / 14, BETA = ['#F3D9AE', '#F0A650', '#D2691E'];
  var OFF = [0, -31];
  var PQK = [[0, 182, 302], [8.4, 182, 302], [11.4, 218, 302], [12.6, 218, 302], [14.8, 182, 302]];
  var PCK = [[0, 305, 210], [13.8, 305, 210], [15.4, 432, 210], [16.0, 432, 210], [17.2, 305, 210], [17.6, 305, 210], [19.2, 432, 210], [19.9, 432, 210], [21.4, 305, 210]];
  var FDK = [[0, 452, 356], [18.6, 452, 356], [19.8, 468, 396], [20.3, 468, 396], [21.3, 452, 356], [21.8, 452, 356], [23.0, 468, 396], [24.6, 468, 396], [25.6, 452, 356]];

  /* Schritte: [Start, Ende, Titel, Text, Hervorhebung x, y, w, h] (Zeiten in Animationszeit, nicht Echtzeit) */
  var STEPS = [
    [0, 3.4, 'Licht trifft Photosystem II', '2 <b>Photonen</b> regen <b>P680</b> an. Jedes gibt ein <b>e⁻</b> ab.', 34, 224, 122, 102],
    [3.4, 7.6, 'Wasserspaltung im Lumen', '<b>H₂O → ½ O₂ + 2 H⁺ + 2 e⁻</b>. Die e⁻ füllen P680⁺ auf, die H⁺ bleiben im Lumen.', 34, 224, 122, 102],
    [7.6, 11.6, 'Plastochinon (PQ) lädt auf', 'PQ nimmt <b>2 e⁻</b> und <b>2 H⁺</b> aus dem Stroma auf und wandert zum Cytochrom b₆f.', 150, 256, 112, 66],
    [11.6, 15.0, 'Cytochrom b₆f: Q-Zyklus', 'Netto <b>4 H⁺ ins Lumen</b>. Die e⁻ gehen auf <b>Plastocyanin</b> (PC).', 239, 224, 102, 102],
    [15.0, 20.4, 'Plastocyanin zu Photosystem I', 'PC bringt die e⁻ zu P700⁺. Ein <b>Photon</b> regt P700 an, das e⁻ geht auf Ferredoxin.', 394, 224, 117, 102],
    [20.4, 26.4, 'NADPH-Bildung im Stroma', 'Fd bringt je <b>1 e⁻</b> zur FNR: <b>NADP⁺ + 2 e⁻ + H⁺ → NADPH</b>.', 428, 326, 142, 122],
    [26.4, 35.4, 'ATP-Synthese', 'H⁺ drehen den <b>c-Ring</b>. Pro 120° bildet F₁ <b>1 ATP</b>.', 572, 226, 146, 210],
    [35.4, 44, 'Bilanz pro Elektronenpaar', '<b>4 Photonen</b> → <b>½ O₂</b>, <b>1 NADPH</b>, ca. <b>1,3 ATP</b>.', 0, 0, 0, 0]
  ];

  function stepOf(t, st) { for (var i = st.length - 1; i >= 0; i--) if (t >= st[i][0]) return i; return 0; }

  /* ---- Zyklischer Elektronenfluss (nur PS I, Fd → PQ → Cyt b6f → PC → PS I) ---- */
  var HFLOWC = [19.4, 20.3, 21.2, 22.1];
  var WAVEC = [[0.4, 1.7, 505, 78, 452, 234], [1.2, 2.5, 505, 78, 452, 234]];
  var FDKC = [[0, 452, 356], [3.4, 452, 356], [4.9, 372, 352], [5.3, 372, 352], [6.4, 452, 356], [7.4, 452, 356], [8.9, 372, 352], [9.3, 372, 352], [10.3, 452, 356]];
  var PCKC = [[0, 305, 210], [12.6, 305, 210], [14.2, 432, 210], [14.8, 432, 210], [16.2, 305, 210], [16.6, 305, 210], [18.0, 432, 210], [18.6, 432, 210], [19.8, 305, 210]];
  var PQC = [368, 302];
  var STEPS_C = [
    [0, 4.8, 'Licht trifft Photosystem I', 'Zwei <b>Photonen</b> regen <b>P700</b> an, die e⁻ gehen auf Ferredoxin. PS II und Wasserspaltung ruhen.'],
    [4.8, 10.6, 'Ferredoxin gibt an PQ ab', 'Fd gibt die e⁻ an <b>PQ</b> zurück statt an die FNR: <b>kein NADPH</b>. PQ nimmt <b>2 H⁺</b> aus dem Stroma auf.'],
    [10.6, 14.0, 'Cytochrom b₆f: Q-Zyklus', 'Wie im linearen Weg: <b>4 H⁺</b> ins Lumen, die e⁻ gehen auf <b>Plastocyanin</b>.'],
    [14.0, 19.2, 'Zurück zu Photosystem I', 'PC bringt die e⁻ zu P700⁺. Kreis geschlossen: <b>kein O₂</b>, kein NADPH.'],
    [19.2, 28.4, 'ATP-Synthese', '<b>4 H⁺</b> drehen den c-Ring: ca. <b>0,9 ATP</b>, kein NADPH.'],
    [28.4, 36.5, 'Bilanz: zyklisch', '<b>2 Photonen</b> → ca. <b>0,9 ATP</b>. Das Zusatz-ATP gleicht das ATP : NADPH-Verhältnis für den Calvin-Zyklus aus.']
  ];

  var LEG = [
    ['e', 'c', C.e, '#fff', 'e^−', 'Elektron (e⁻)', 'Wandert durch die Kette. Die Energie dafür stammt aus dem Licht.'],
    ['h', 'c', C.h, '#fff', 'H^+', 'Proton (H⁺)', 'Sammelt sich im Lumen an und treibt die ATP-Synthase an.'],
    ['ph', 'c', C.ph, '#3A2A00', 'hν', 'Photon (Lichtteilchen)', 'Regt P680 in PS II und P700 in PS I an.'],
    ['ps2', 'r', C.ps, '#fff', 'PS II', 'Photosystem II (P680)', 'Spaltet Wasser und gibt angeregte Elektronen an Plastochinon ab.'],
    ['b6f', 'r', C.b6f, '#fff', 'Cyt b_6f', 'Cytochrom b₆f', 'Überträgt Elektronen von PQH₂ auf Plastocyanin und bringt H⁺ ins Lumen (Q-Zyklus).'],
    ['ps1', 'r', C.ps, '#fff', 'PS I', 'Photosystem I (P700)', 'Gibt angeregte Elektronen an Ferredoxin ab.'],
    ['atp', 'r', C.atp, '#fff', 'F_0F_1', 'ATP-Synthase', 'F₀ (c-Ring und a-Untereinheit) steckt in der Membran und dreht sich durch den H⁺-Fluss. F₁ ist der Kopf mit 3 β-Zentren und bildet ATP.'],
    ['beta', 'c', '#F0A650', '#3A1E06', 'β', 'β-Zentrum (katalytische Stelle)', 'Drei Stellen in F₁. Jede wechselt ihre Form (offen → lose → fest), bindet ADP + Pᵢ und setzt ATP frei.'],
    ['pq', 'p', C.pq, '#fff', 'PQ', 'Plastochinon (PQ)', 'Beweglicher Träger in der Membran. Nimmt 2 e⁻ und 2 H⁺ aus dem Stroma auf (PQH₂).'],
    ['pc', 'c', C.pc, '#fff', 'PC', 'Plastocyanin (PC)', 'Kupferprotein im Lumen. Trägt je 1 e⁻ vom Cytochrom b₆f zu PS I.'],
    ['fd', 'c', C.fd, '#fff', 'Fd', 'Ferredoxin (Fd)', 'Eisen-Schwefel-Protein im Stroma. Trägt je 1 e⁻ von PS I zur FNR.'],
    ['fnr', 'r', C.fnr, '#fff', 'FNR', 'FNR (Ferredoxin-NADP⁺-Reduktase)', 'Überträgt 2 e⁻ und 1 H⁺ auf NADP⁺, dabei entsteht NADPH.'],
    ['h2o', 'p', C.water, '#fff', 'H_2O', 'Wasser (H₂O)', 'Elektronenquelle für P680⁺. Liefert außerdem O₂ und H⁺.'],
    ['o2', 'c', '#D65A4A', '#fff', '½O_2', 'Sauerstoff (O₂)', 'Entsteht bei der Wasserspaltung (ein O₂ erst nach 4 Photonen).'],
    ['nadp', 'p', C.nadph, '#fff', 'NADPH', 'NADP⁺ / NADPH', 'Elektronenüberträger. NADP⁺ wird zu NADPH reduziert und geht in den Calvin-Zyklus.'],
    ['atpm', 'p', '#C0561F', '#fff', 'ATP', 'ATP (aus ADP + Pᵢ)', 'Energiewährung der Zelle. Entsteht in F₁ der ATP-Synthase.']
  ];
  /* Namens-Blitze: [Start, Ende, Name, Farbe, Ankerx, Ankery] (Anker 'pq' | 'pc' | 'fd' folgt dem Träger) */
  var FLASH = [
    [0.2, 3.2, 'Photosystem II', C.ps, 'ps2'], [4.0, 6.6, 'Wasserspaltungs-Komplex', C.water, 'water'], [8.0, 10.9, 'Plastochinon (PQ)', C.pq, 'pq'],
    [11.7, 13.7, 'Cytochrom b₆f', C.b6f, 'b6f'], [14.0, 15.4, 'Plastocyanin (PC)', C.pc, 'pc'], [15.6, 17.4, 'Photosystem I', C.ps, 'ps1'],
    [17.5, 18.5, 'Plastocyanin (PC)', C.pc, 'pc'], [18.6, 19.9, 'Ferredoxin (Fd)', C.fd, 'fd'], [20.0, 21.4, 'Photosystem I', C.ps, 'ps1'],
    [21.9, 23.0, 'Ferredoxin (Fd)', C.fd, 'fd'], [23.1, 24.8, 'FNR (Ferredoxin-NADP⁺-Reduktase)', C.fnr, 'fnr'],
    [26.8, 29.0, 'ATP-Synthase', C.atp, 'atp'], [29.2, 30.8, 'c-Ring dreht sich', '#B5651D', 'cring'], [30.9, 33.4, 'F₁: katalytischer Kopf', '#B5651D', 'f1']
  ];
  var FLASH_C = [
    [0.2, 3.4, 'Photosystem I', C.ps, 'ps1'], [3.6, 5.0, 'Ferredoxin (Fd)', C.fd, 'fd'], [5.0, 6.4, 'Plastochinon (PQ)', C.pq, 'pq'], [7.0, 9.0, 'Ferredoxin (Fd)', C.fd, 'fd'], [9.1, 10.8, 'Plastochinon (PQ)', C.pq, 'pq'],
    [10.9, 12.5, 'Cytochrom b₆f', C.b6f, 'b6f'], [12.6, 14.6, 'Plastocyanin (PC)', C.pc, 'pc'], [14.7, 15.8, 'Photosystem I', C.ps, 'ps1'], [16.2, 18.2, 'Plastocyanin (PC)', C.pc, 'pc'], [18.3, 19.2, 'Photosystem I', C.ps, 'ps1'],
    [19.4, 22.0, 'ATP-Synthase', C.atp, 'atp'], [22.1, 24.0, 'c-Ring dreht sich', '#B5651D', 'cring'], [24.1, 26.4, 'F₁: katalytischer Kopf', '#B5651D', 'f1']
  ];
  /* Hervorhebungsrahmen [x, y, w, h, rx]; Träger (pq, pc, fd) folgen ihrer Position */
  var RING = { ps2: [34, 224, 122, 102, 22], water: [34, 224, 122, 44, 22], b6f: [239, 224, 102, 102, 22], ps1: [394, 224, 117, 102, 22], fnr: [484, 374, 72, 44, 14], atp: [580, 228, 124, 208, 24], cring: [584, 230, 74, 90, 18], f1: [565, 316, 112, 112, 56] };
  RING.beta = RING.f1;
  function ringBox(key, PQ, PC, FD) {
    if (key === 'pq') return [PQ[0] - 46, PQ[1] - 24, 92, 48, 24];
    if (key === 'pc') return [PC[0] - 28, PC[1] - 28, 56, 56, 28];
    if (key === 'fd') return [FD[0] - 28, FD[1] - 28, 56, 56, 28];
    return RING[key] || null;
  }


  function Anim(box, onMode) {
    var S = {}, svg, dyn, t = 0, play = true, speed = 0.35, lastTs = null, lastStep = -1, drag = false, mode = 0, Tm = TL, CTX = {};
    box.innerHTML =
      '<div class="pa">' +
      '<div class="pa-modes" role="tablist" aria-label="Elektronenfluss"><button type="button" role="tab" data-m="0" aria-selected="true">Nicht-zyklisch</button><button type="button" role="tab" data-m="1" aria-selected="false">Zyklisch</button></div>' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="pa-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animation der Lichtreaktion: Elektronentransportkette in der Thylakoidmembran"></svg></div>' +
      '<div class="pa-steps" id="pa-steps" role="group" aria-label="Schritte"></div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="Voriger Schritt">‹</button><button type="button" class="tbtn pa-play" id="pa-play">Pause</button><button type="button" class="tbtn" id="pa-next" aria-label="Nächster Schritt">›</button>' +
      '<select class="sel" id="pa-speed" aria-label="Tempo (Geschwindigkeit)"><option value="0.35" selected>1×</option><option value="0.525">1,5×</option><option value="0.7">2×</option><option value="1.05">3×</option></select></div>' +
      '<input type="range" id="pa-r" min="0" max="' + TL + '" step="0.01" value="0" aria-label="Zeitleiste">' +
      '<div class="pa-leg" id="pa-leg" role="group" aria-label="Legende">' + LEG.map(function (l, i) { return '<button type="button" class="pa-lb" data-l="' + i + '" aria-pressed="false" aria-label="' + l[5] + '"><span class="pa-sym pa-' + l[1] + '" style="background:' + l[2] + ';color:' + l[3] + '">' + html(l[4]) + '</span></button>'; }).join('') + '</div>' +
      '<p class="pa-leg-info" id="pa-leg-info" aria-live="polite">Tippe auf ein Symbol, um den Namen zu sehen.</p>' +
      '<p class="pa-tip">Die Zeichnung zeigt einen Querschnitt durch die Thylakoidmembran. Tipp: Handy quer halten, dann sind die Beschriftungen in der Zeichnung größer. Vereinfacht: PS II und PS I liegen nicht nebeneinander (PS II überwiegend in den Grana, PS I und ATP-Synthase in den Stromalamellen), Elektronenpaare laufen gemeinsam durch die Kette, und jedes H⁺ wird in der ATP-Synthase vom c-Ring fast eine ganze Umdrehung mitgenommen.</p>' +
      '</div>';
    if (window.I18N) I18N.dom(box);
    svg = box.querySelector('#pa-svg');
    var $ = function (id) { return box.querySelector('#' + id); };

    function chipRow(parent, items, cy, size) {
      var ws = items.map(function (it) { return width(it[0], size, 800) + 30; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + 34 * (items.length - 1), x = (W - tot) / 2;
      items.forEach(function (it, i) {
        el('rect', { x: x, y: cy - 17, width: ws[i], height: 34, rx: 17, fill: it[1] }, parent);
        ctext(parent, x + ws[i] / 2, cy, it[0], size, it[2] || '#fff', 800);
        x += ws[i];
        if (i < items.length - 1) { ctext(parent, x + 17, cy, '+', 24, C.mute, 700); x += 34; }
      });
    }

    function build() {
      svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + H);
      el('rect', { y: Y0, width: W, height: H, fill: '#FBFCFB' }, svg);
      el('rect', { x: 0, y: 56, width: W, height: 194, fill: C.lumen }, svg);
      S.grad = el('rect', { x: 0, y: 56, width: W, height: 194, fill: C.lumenH, opacity: 0 }, svg);
      el('rect', { x: 0, y: 300, width: W, height: 188, fill: C.stroma }, svg);
      el('rect', { x: 0, y: 250, width: W, height: 50, fill: C.mem }, svg);
      el('line', { x1: 0, y1: 250, x2: W, y2: 250, stroke: C.memLine, 'stroke-width': 2 }, svg);
      el('line', { x1: 0, y1: 300, x2: W, y2: 300, stroke: C.memLine, 'stroke-width': 2 }, svg);
      el('rect', { x: 0, y: Y0, width: W, height: 56 - Y0, fill: '#FFFFFF' }, svg);
      el('line', { x1: 0, y1: 56, x2: W, y2: 56, stroke: '#DDE3E0' }, svg);
      S.modeLab = text(svg, 12, 43, 'Nicht-zyklischer Fluss', 14, C.mute, 700);
      text(svg, W - 12, 43, 'Thylakoidmembran', 14, C.mute, 700, 'end');
      S.labels = [];
      function lab(x, y, s, size, fill, w, anc) { var q = text(svg, x, y, s, size, fill, w, anc); S.labels.push(q); return q; }
      function clab(cx, cy, s, size, fill, w) { var q = ctext(svg, cx, cy, s, size, fill, w); S.labels.push(q); return q; }
      lab(10, 82, 'Lumen (innen)', 15, C.mute, 700);
      lab(10, 476, 'Stroma (außen)', 15, C.mute, 700);

      S.hl = el('rect', { rx: 16, fill: 'none', stroke: '#F2B600', 'stroke-width': 5, opacity: 0 }, svg);
      S.glow = el('rect', { fill: 'none', 'stroke-width': 11, opacity: 0 }, svg);
      S.ring = el('rect', { fill: 'none', 'stroke-width': 4, opacity: 0 }, svg);
      function cplx(x, w, fill, l1, l2, s1, s2) {
        el('rect', { x: x, y: 230, width: w, height: 90, rx: 18, fill: fill, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
        if (!l2) return clab(x + w / 2, 275, l1, 23, '#fff', 800);
        clab(x + w / 2, 259, l1, s1, '#fff', 800);
        return clab(x + w / 2, 288, l2, s2, '#fff', 700);
      }
      S.p680 = cplx(40, 110, C.ps, 'PS II', 'P680', 25, 18);
      cplx(245, 90, C.b6f, 'Cyt b_6f');
      S.p700 = cplx(400, 105, C.ps, 'PS I', 'P700', 25, 18);

      /* ATP-Synthase: F0 = c-Ring (14 Untereinheiten) + a-Untereinheit; F1 = Kopf mit 3 β-Zentren, γ-Welle, Stator b */
      var AT = '#B5651D';
      el('rect', { x: 658, y: 236, width: 38, height: 78, rx: 10, fill: AT, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      el('rect', { x: 661, y: 238, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
      el('rect', { x: 661, y: 282, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
      clab(683, 275, 'a', 17, '#fff', 800);
      el('polyline', { points: '677,314 677,346 656,362', fill: 'none', stroke: AT, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      el('rect', { x: 590, y: 236, width: 62, height: 78, rx: 12, fill: C.atp, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      clab(621, 270, 'F_0', 19, '#fff', 800);
      S.cs = []; for (var k = 0; k < 14; k++) S.cs.push(el('circle', { cy: 302, r: 5, fill: '#7A3E08' }, svg));
      el('rect', { x: 617, y: 314, width: 8, height: 14, fill: '#7A3E08' }, svg);
      el('circle', { cx: 621, cy: 372, r: 52, fill: '#F7E6CC', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      el('circle', { cx: 621, cy: 372, r: 7, fill: '#7A3E08' }, svg);
      /* drei β-Zentren als „Mäuler“: Öffnungswinkel und Farbe zeigen offen → lose → fest */
      S.site = [[643.5, 385, 30], [621, 346, -90], [598.5, 385, 150]].map(function (p) {
        var g = { c: p, body: el('path', { fill: BETA[0], stroke: 'rgba(0,0,0,.28)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg) };
        g.adp = el('g', { opacity: 0 }, svg); el('circle', { cx: 0, cy: 0, r: 5.5, fill: '#7F8E95', stroke: '#fff', 'stroke-width': 1 }, g.adp); el('circle', { cx: 8.5, cy: 0, r: 4, fill: '#C9D2D6', stroke: '#fff', 'stroke-width': 1 }, g.adp);
        g.atp = el('circle', { r: 7.5, fill: '#C0561F', stroke: '#fff', 'stroke-width': 1.2, opacity: 0 }, svg);
        return g;
      });
      clab(621, 438, 'F_1', 17, '#7A400A', 800);
      S.fnrG = el('g', {}, svg);
      el('rect', { x: 490, y: 380, width: 60, height: 32, rx: 8, fill: C.fnr }, S.fnrG);
      S.fnrT = ctext(S.fnrG, 520, 396, 'FNR', 16, '#fff', 800); S.labels.push(S.fnrT);

      /* Leiste unten: Symbole mit gleichem Abstand */
      el('rect', { x: 0, y: 488, width: W, height: 88, fill: '#FFFFFF' }, svg);
      el('line', { x1: 0, y1: 488, x2: W, y2: 488, stroke: '#DDE3E0' }, svg);
      S.leg = [];
      var items = [['Elektron', 14, C.e, 'e^−', 14], ['Proton', 15, C.h, 'H^+', 14], ['Photon', 9, C.ph, '', 0]], tw = items.map(function (it) { return width(it[0], 14.5, 600); }), sum = 0, x0;
      items.forEach(function (it, i) { sum += it[1] * 2 + 10 + tw[i]; });
      var gap = (W - 56 - sum) / (items.length - 1); x0 = 28;
      items.forEach(function (it, i) {
        var g = el('g', { transform: 'translate(' + (x0 + it[1]) + ' 508)' }, svg);
        el('circle', { r: it[1], fill: it[2] }, g);
        if (it[3]) { g._t = ctext(g, 0, 0, it[3], it[4], '#fff', 700); g._rad = it[1]; g._reg = 'ball'; S.leg.push(g); }
        text(svg, x0 + it[1] * 2 + 10, 513, it[0], 14.5, C.ink, 600);
        x0 += it[1] * 2 + 10 + tw[i] + gap;
      });

      S.sunL = el('circle', { cx: 150, cy: 78, r: 9, fill: C.ph, opacity: .9 }, svg);
      el('circle', { cx: 505, cy: 78, r: 9, fill: C.ph, opacity: .9 }, svg);

      dyn = el('g', {}, svg);
      S.flash = el('circle', { r: 10, fill: 'none', stroke: C.ph, 'stroke-width': 5, opacity: 0 }, dyn);
      S.ph = WAVE.map(function () { var q = el('g', { opacity: 0 }, dyn); el('circle', { r: 14, fill: C.ph, opacity: .3 }, q); el('circle', { r: 7.5, fill: C.ph }, q); return q; });
      S.hp = SLOT.map(function () { return ball(dyn, 15, C.h, 'H^+', 14); });
      S.sp = [0, 1, 2, 3, 4].map(function () { return ball(dyn, 15, C.h, 'H^+', 14); });
      S.water = pill(dyn, 56, 28, C.water, 'H_2O', 15);
      S.o2 = ball(dyn, 26, '#D65A4A', '½O_2', 15);
      S.we = [0, 1].map(function () { return ball(dyn, 14, C.e, 'e^−', 14); });
      S.pq = pill(dyn, 54, 28, C.pq, 'PQ', 16);
      S.pc = ball(dyn, 20, C.pc, 'PC', 16);
      S.fd = ball(dyn, 20, C.fd, 'Fd', 16);
      S.e = [0, 1].map(function () { return ball(dyn, 14, C.e, 'e^−', 14); });
      S.nadp = pill(dyn, 84, 28, C.nadp, 'NADP^+', 15);
      S.adp = pill(dyn, 90, 28, '#7F8E95', 'ADP+P_i', 15);
      S.atpP = pill(dyn, 58, 28, '#C0561F', 'ATP', 16);
      /* Ergebnis-Chips (gleichmäßig verteilt) */
      function chipSet(cd) {
        var cw = cd.map(function (c) { return width(c[0], 15, 800) + 30; }), cs = cw.reduce(function (a, b) { return a + b; }, 0), cg = (W - 56 - cs) / 2, cx = 28;
        return cd.map(function (c, i) {
          var q = el('g', { opacity: 0 }, dyn);
          el('rect', { x: cx, y: 536, width: cw[i], height: 30, rx: 15, fill: c[1] }, q);
          ctext(q, cx + cw[i] / 2, 551, c[0], 15, '#fff', 800); cx += cw[i] + cg; return q;
        });
      }
      S.chips = chipSet([['½ O_2', C.water], ['1 NADPH', C.nadph], ['ca. 1,3 ATP', C.atp]]);
      S.chipsC = chipSet([['0 O_2', '#8E989E'], ['0 NADPH', '#8E989E'], ['ca. 0,9 ATP', C.atp]]);

      /* Bilanz-Karten am Ende (linear und zyklisch) */
      function bilCard(title, hgt) {
        var g = el('g', { opacity: 0 }, svg);
        el('rect', { x: 30, y: 84, width: 660, height: hgt, rx: 22, fill: '#FFFFFF', 'fill-opacity': 0.97, stroke: '#CBD5D1', 'stroke-width': 2 }, g);
        ctext(g, 360, 118, title, 22, C.ink, 800); return g;
      }
      S.bil = bilCard('Bilanz pro Elektronenpaar', 252);
      chipRow(S.bil, [['4 Photonen', C.ph, '#3A2A00'], ['1 H_2O', C.water], ['1 NADP^+', C.nadph], ['1 H^+', C.h]], 164, 17);
      chipRow(S.bil, [['ca. 1,3 ADP', C.atp], ['ca. 1,3 P_i', C.atp]], 206, 17);
      el('path', { d: 'M360 230 L360 258 M348 248 L360 260 L372 248', fill: 'none', stroke: C.mute, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.bil);
      chipRow(S.bil, [['½ O_2', C.water], ['1 NADPH', C.nadph], ['ca. 1,3 ATP', C.atp]], 298, 17);
      S.bilC = bilCard('Bilanz zyklisch (pro Elektronenpaar)', 214);
      chipRow(S.bilC, [['2 Photonen', C.ph, '#3A2A00'], ['ca. 0,9 ADP', C.atp], ['ca. 0,9 P_i', C.atp]], 164, 17);
      el('path', { d: 'M360 190 L360 218 M348 208 L360 220 L372 208', fill: 'none', stroke: C.mute, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.bilC);
      chipRow(S.bilC, [['ca. 0,9 ATP', C.atp], ['0 NADPH', '#8E989E'], ['0 O_2', '#8E989E']], 258, 17);

      /* Namens-Blitz */
      S.tag = el('g', { opacity: 0 }, svg);
      S.tagRect = el('rect', { y: 24, height: 28, rx: 14 }, S.tag);
      S.tagText = ctext(S.tag, 0, 38, 'x', 16, '#fff', 800);
    }

    function riding(tt, kf, off) { var p = track(tt, kf); return [p[0] + off[0], p[1] + off[1], 1]; }
    function setLabel(g, s, w) {
      if (g._cur === s && g._w === w) return; g._cur = s; g._w = w; setC(g._t, s);
      if (w) { g._r.setAttribute('width', w); g._r.setAttribute('x', -w / 2); }
    }

    var MODES = [
      { T: TL, steps: STEPS, flash: FLASH, name: 'Nicht-zyklischer Fluss' },
      { T: TC, steps: STEPS_C, flash: FLASH_C, name: 'Zyklischer Fluss um PS I' }
    ];
    function hideDyn() {
      [].concat(S.ph, S.hp, S.sp, S.we, S.e, S.chips, S.chipsC, [S.water, S.o2, S.pq, S.pc, S.fd, S.nadp, S.adp, S.atpP]).forEach(function (g) { g.setAttribute('opacity', 0); });
      S.fnrG.setAttribute('opacity', 1);
    }
    /* Lumen-Protonen: sammeln sich, strömen später durch die a-Untereinheit auf den c-Ring */
    function protons(tt, idx, flow, t0s) {
      var phi = 0, n = 0;
      idx.forEach(function (j, k) {
        var s0 = SLOT[j], sp = HSPAWN[j], t0 = t0s[k], bx = s0[0] + 3 * Math.sin(tt * 1.9 + j * 2), by = s0[1] + 3 * Math.cos(tt * 1.6 + j), pp, f0 = flow[k], sc = 1;
        phi += STEP_DEG * ez(seg(tt, f0 + 2.2, f0 + 2.9));
        if (tt < t0) pp = [sp[0], sp[1], 0];
        else if (tt < f0) {
          var u = ez(seg(tt, t0, t0 + (j < 2 ? 0.7 : 1.6)));
          pp = [sp[0] + (bx - sp[0]) * u, sp[1] + (by - sp[1]) * u, tt < t0 + 0.1 ? (tt - t0) / 0.1 : 1];
          sc = pop(tt, t0);
          if (u >= 1) n++;
        } else {
          var rs = HREST[k % HREST.length]; /* nach der ATP-Synthase bleiben die H⁺ im Stroma: sie werden nicht verbraucht */
          pp = track(tt, [[f0, bx, by, 1], [f0 + 1.4, 664, 226, 1], [f0 + 1.8, 664, 262, 1], [f0 + 2.2, 648, 300, 1], [f0 + 2.9, 648, 300, 1], [f0 + 3.3, 690, 318, 1], [f0 + 3.9, rs[0], rs[1], 1]]);
          if (tt < f0 + 1.4) n += 0.5;
        }
        put(S.hp[j], pp, sc);
      });
      return { phi: phi, n: n };
    }
    /* c-Ring und die drei β-Zentren; phi = Drehwinkel in Grad. Jedes β-Zentrum durchläuft offen → lose → fest (u = 0..3) */
    function motor(phi) {
      S.cs.forEach(function (c, k) {
        var th = (k * STEP_DEG + phi) * Math.PI / 180, cs = Math.cos(th);
        c.setAttribute('cx', (621 + 24 * Math.sin(th)).toFixed(1));
        c.setAttribute('r', (5.2 * (0.7 + 0.3 * cs)).toFixed(2));
        c.setAttribute('opacity', cs > 0 ? (0.4 + 0.6 * cs).toFixed(2) : 0);
      });
      S.site.forEach(function (g, k) {
        var u = (((SBASE[k] + phi / 120) % 3) + 3) % 3, h, col, w, a = g.c[2] * Math.PI / 180, ix = g.c[0] - 6 * Math.cos(a), iy = g.c[1] - 6 * Math.sin(a);
        if (u < 1) { h = 40 - 18 * ez(u); col = mix(BETA[0], BETA[1], ez(u)); }
        else if (u < 2) { h = 22 - 18 * ez(u - 1); col = mix(BETA[1], BETA[2], ez(u - 1)); }
        else if (u < 2.7) { h = 4; col = BETA[2]; }
        else { w = ez((u - 2.7) / 0.3); h = 4 + 36 * w; col = mix(BETA[2], BETA[0], w); }
        g.body.setAttribute('d', pac(g.c[0], g.c[1], 17, g.c[2], h)); g.body.setAttribute('fill', col);
        g.adp.setAttribute('transform', 'translate(' + (ix - 4).toFixed(1) + ' ' + iy.toFixed(1) + ')');
        g.adp.setAttribute('opacity', (seg(u, 0.3, 0.45) * (1 - seg(u, 1.55, 1.75))).toFixed(2));
        g.atp.setAttribute('cx', ix.toFixed(1)); g.atp.setAttribute('cy', iy.toFixed(1));
        g.atp.setAttribute('opacity', (seg(u, 1.6, 1.8) * (1 - seg(u, 2.8, 3.0))).toFixed(2));
      });
    }

    function drawL(tt) {
      var i, n = 0, q, fl = null, PQ, PC, FD;
      hideDyn();
      var bo = seg(tt, 36.2, 36.8) * (1 - seg(tt, TL - 0.9, TL - 0.3));
      S.bil.setAttribute('opacity', bo.toFixed(2)); S.bilC.setAttribute('opacity', 0);
      dyn.setAttribute('opacity', ((1 - 0.88 * bo) * (1 - seg(tt, TL - 0.7, TL))).toFixed(2));
      WAVE.forEach(function (w, j) {
        var u = seg(tt, w[0], w[1]), x = w[2] + (w[4] - w[2]) * u + 5 * Math.sin(tt * 15 + j), y = w[3] + (w[5] - w[3]) * u;
        put(S.ph[j], [x, y, tt >= w[0] && tt < w[1] + 0.1 ? (u < 0.05 ? u * 20 : (tt > w[1] ? 0 : 1)) : 0]);
        if (tt >= w[1] && tt < w[1] + 0.8) fl = [w[4], w[5], (tt - w[1]) / 0.8];
      });
      if (fl) { S.flash.setAttribute('cx', fl[0]); S.flash.setAttribute('cy', fl[1]); S.flash.setAttribute('r', 12 + 34 * fl[2]); S.flash.setAttribute('opacity', (0.85 * (1 - fl[2])).toFixed(2)); } else S.flash.setAttribute('opacity', 0);
      setC(S.p680, (tt >= 1.7 && tt < 1.95) || (tt >= 2.5 && tt < 2.75) ? 'P680*' : (tt >= 1.95 && tt < 6.4 ? 'P680^+' : 'P680'));
      setC(S.p700, (tt >= 15.8 && tt < 16.3) || (tt >= 20.2 && tt < 20.7) ? 'P700*' : 'P700');

      /* Wasserspaltung: H2O wackelt kurz, zerplatzt, die Produkte poppen in verschiedene Richtungen heraus */
      var wob = tt >= 4.7 && tt < 5.0 ? 2.5 * Math.sin(tt * 60) : 0;
      put(S.water, track(tt, [[3.4, 60, 108, 0], [3.7, 60, 108, 1], [4.7, 95, 192, 1], [5.0, 95, 192, 1], [5.06, 95, 192, 0]]).map(function (v, k) { return k === 0 ? v + wob : v; }));
      put(S.o2, track(tt, [[5.0, 95, 192, 0], [5.05, 95, 192, 1], [5.3, 72, 170, 1], [5.8, 42, 150, 1], [6.6, 42, 150, 1], [7.4, 26, 104, 0]]), pop(tt, 5.0));
      put(S.we[0], track(tt, [[5.0, 95, 192, 0], [5.05, 95, 192, 1], [5.35, 80, 214, 1], [5.9, 62, 236, 1], [6.2, 62, 236, 1], [6.35, 62, 236, 0]]), pop(tt, 5.0));
      put(S.we[1], track(tt, [[5.3, 95, 192, 0], [5.35, 95, 192, 1], [5.65, 110, 214, 1], [6.1, 124, 234, 1], [6.25, 124, 234, 1], [6.38, 124, 234, 0]]), pop(tt, 5.3));

      /* Träger */
      PQ = track(tt, PQK); var red = tt >= 8.2 && tt < 12.5;
      put(S.pq, [PQ[0], PQ[1], 1]);
      setLabel(S.pq, red ? 'PQH_2' : 'PQ', red ? 70 : 54);
      PC = track(tt, PCK); FD = track(tt, FDK);
      put(S.pc, [PC[0], PC[1], 1]); put(S.fd, [FD[0], FD[1], 1]);

      /* Elektronen (Mitfahrt auf einem Träger oder eigener Weg) */
      var e0, e1, K = function (a) { return track(tt, a); };
      if (tt < 8.4) e0 = K([[1.6, 132, 240, 0], [1.75, 132, 240, 1], [2.9, 167, 275, 1], [8.4, 167, 275, 1]]);
      else if (tt < 11.9) e0 = riding(tt, PQK, [-15, -27]);
      else if (tt < 13.5) e0 = K([[11.9, 203, 275, 1], [12.7, 206, 274, 1], [13.3, 252, 250, 1], [13.5, 262, 242, 1]]);
      else if (tt < 13.8) e0 = K([[13.5, 262, 242, 1], [13.65, 262, 200, 1], [13.8, 305, 179, 1]]);
      else if (tt < 15.4) e0 = riding(tt, PCK, OFF);
      else if (tt < 17.0) e0 = K([[15.4, 432, 179, 1], [15.6, 470, 190, 1], [15.75, 470, 225, 1], [15.9, 447, 236, 1], [17.0, 447, 236, 1]]);
      else if (tt < 18.4) e0 = K([[17.0, 447, 236, 1], [17.3, 500, 230, 1], [17.6, 520, 262, 1], [18.0, 520, 326, 1], [18.4, 452, 325, 1]]);
      else if (tt < 19.8) e0 = riding(tt, FDK, OFF);
      else if (tt < 24.0) e0 = K([[19.8, 468, 365, 1], [20.3, 540, 368, 1], [23.4, 540, 368, 1], [24.0, 540, 372, 1]]);
      else e0 = [540, 372, 1 - seg(tt, 24.0, 24.2)];
      if (tt < 8.4) e1 = K([[2.4, 132, 240, 0], [2.55, 132, 240, 1], [3.2, 190, 244, 1], [3.8, 197, 275, 1], [8.4, 197, 275, 1]]);
      else if (tt < 11.9) e1 = riding(tt, PQK, [15, -27]);
      else if (tt < 13.3) e1 = K([[11.9, 233, 275, 1], [12.4, 240, 246, 1], [13.0, 302, 242, 1], [13.3, 302, 242, 1]]);
      else if (tt < 17.2) { /* zweites e⁻ wartet im Cyt-b₆f-Komplex auf das zurückkehrende PC: kreist dort langsam, statt stillzustehen */
        var ow = Math.min(seg(tt, 13.3, 13.7), 1 - seg(tt, 16.8, 17.2)), oa = (tt - 13.3) * 2.6 - Math.PI / 2;
        e1 = [302 + ow * (-12 + 14 * Math.cos(oa)) , 242 + ow * (26 + 12 * Math.sin(oa)), 1];
      }
      else if (tt < 17.6) e1 = K([[17.2, 302, 242, 1], [17.4, 350, 210, 1], [17.6, 305, 179, 1]]);
      else if (tt < 19.2) e1 = riding(tt, PCK, OFF);
      else if (tt < 20.4) e1 = K([[19.2, 432, 179, 1], [19.4, 470, 190, 1], [19.6, 470, 225, 1], [19.9, 447, 236, 1], [20.4, 447, 236, 1]]);
      else if (tt < 21.6) e1 = K([[20.4, 447, 236, 1], [20.7, 500, 230, 1], [21.0, 520, 262, 1], [21.3, 520, 326, 1], [21.6, 452, 325, 1]]);
      else if (tt < 23.0) e1 = riding(tt, FDK, OFF);
      else if (tt < 24.0) e1 = K([[23.0, 468, 365, 1], [23.3, 505, 368, 1], [23.4, 505, 368, 1], [24.0, 505, 372, 1]]);
      else e1 = [505, 372, 1 - seg(tt, 24.0, 24.2)];
      put(S.e[0], e0); put(S.e[1], e1);

      /* Protonen aus dem Stroma: 2 am PQ, 2 am b6f (Qn-Stelle), 1 bei der NADPH-Bildung */
      put(S.sp[0], K([[7.0, 178, 400, 0], [7.2, 178, 395, 1], [8.2, 176, 318, 1], [8.4, 176, 312, 0]]));
      put(S.sp[1], K([[7.0, 214, 400, 0], [7.2, 214, 395, 1], [8.2, 202, 318, 1], [8.4, 200, 312, 0]]));
      put(S.sp[2], K([[22.9, 572, 380, 0], [23.1, 572, 380, 1], [23.8, 560, 408, 1], [24.0, 556, 410, 0]]));
      put(S.sp[3], K([[11.6, 266, 400, 0], [11.8, 266, 395, 1], [12.6, 274, 336, 1], [12.8, 276, 330, 0]]));
      put(S.sp[4], K([[11.9, 316, 400, 0], [12.1, 316, 395, 1], [12.9, 308, 336, 1], [13.1, 306, 330, 0]]));


      var pr = protons(tt, [0, 1, 2, 3, 4, 5], HFLOW, HSPAWN.map(function (h) { return h[2]; }));
      S.grad.setAttribute('opacity', (0.42 * Math.min(1, pr.n / 6)).toFixed(2));
      motor(pr.phi);
      put(S.adp, K([[28.7, 560, 432, 0], [28.9, 560, 432, 1], [29.9, 592, 392, 1], [30.2, 598.5, 385, 0]]), 1 - 0.7 * seg(tt, 29.9, 30.2));
      put(S.atpP, K([[33.0, 644, 385, 0], [33.05, 644, 385, 1], [33.8, 690, 430, 1], [34.6, 690, 462, 1]]), pop(tt, 33.0));

      q = K([[20.8, 612, 440, 0], [21.0, 612, 440, 1], [22.4, 532, 428, 1], [25.8, 532, 428, 1], [27.0, 470, 462, 1]]);
      put(S.nadp, q);
      var done = tt >= 24.1;
      setLabel(S.nadp, done ? 'NADPH' : 'NADP^+', done ? 90 : 84);
      S.nadp._r.setAttribute('fill', done ? C.nadph : C.nadp);
      var starts = [7.0, 25.8, 33.6];
      S.chips.forEach(function (c, j) { c.setAttribute('opacity', seg(tt, starts[j], starts[j] + 0.5).toFixed(2)); });

      CTX = { PQ: PQ, PC: PC, FD: FD };
    }

    function drawC(tt) {
      var K = function (a) { return track(tt, a); }, fl = null, e0, e1, q;
      hideDyn();
      var bo = seg(tt, 29.0, 29.6) * (1 - seg(tt, TC - 0.9, TC - 0.3));
      S.bil.setAttribute('opacity', 0); S.bilC.setAttribute('opacity', bo.toFixed(2));
      dyn.setAttribute('opacity', ((1 - 0.88 * bo) * (1 - seg(tt, TC - 0.7, TC))).toFixed(2));
      S.fnrG.setAttribute('opacity', 0.35);
      WAVEC.forEach(function (w, j) {
        var u = seg(tt, w[0], w[1]), x = w[2] + (w[4] - w[2]) * u + 5 * Math.sin(tt * 15 + j), y = w[3] + (w[5] - w[3]) * u;
        put(S.ph[j], [x, y, tt >= w[0] && tt < w[1] + 0.1 ? (u < 0.05 ? u * 20 : (tt > w[1] ? 0 : 1)) : 0]);
        if (tt >= w[1] && tt < w[1] + 0.8) fl = [w[4], w[5], (tt - w[1]) / 0.8];
      });
      if (fl) { S.flash.setAttribute('cx', fl[0]); S.flash.setAttribute('cy', fl[1]); S.flash.setAttribute('r', 12 + 34 * fl[2]); S.flash.setAttribute('opacity', (0.85 * (1 - fl[2])).toFixed(2)); } else S.flash.setAttribute('opacity', 0);
      setC(S.p680, 'P680');
      setC(S.p700, (tt >= 1.7 && tt < 1.95) || (tt >= 2.5 && tt < 2.75) ? 'P700*' : (tt >= 1.95 && tt < 18.7 ? 'P700^+' : 'P700'));

      var PQ = [PQC[0], PQC[1], 1], PC = track(tt, PCKC), FD = track(tt, FDKC), red = tt >= 9.5 && tt < 13.0;
      put(S.pq, PQ); setLabel(S.pq, red ? 'PQH_2' : 'PQ', red ? 66 : 54);
      put(S.pc, [PC[0], PC[1], 1]); put(S.fd, [FD[0], FD[1], 1]);

      if (tt < 3.4) e0 = K([[1.6, 447, 233, 0], [1.75, 447, 233, 1], [2.3, 500, 230, 1], [2.8, 520, 262, 1], [3.2, 520, 326, 1], [3.4, 452, 325, 1]]);
      else if (tt < 4.9) e0 = riding(tt, FDKC, OFF);
      else if (tt < 10.8) e0 = K([[4.9, 372, 321, 1], [5.3, 355, 277, 1], [10.8, 355, 277, 1]]);
      else if (tt < 12.6) e0 = K([[10.8, 355, 277, 1], [11.4, 350, 246, 1], [12.0, 350, 205, 1], [12.6, 305, 179, 1]]);
      else if (tt < 14.2) e0 = riding(tt, PCKC, OFF);
      else if (tt < 15.2) e0 = K([[14.2, 432, 179, 1], [14.4, 470, 190, 1], [14.55, 470, 225, 1], [14.7, 447, 233, 1], [14.9, 447, 233, 1], [15.2, 447, 233, 0]]);
      else e0 = [447, 233, 0];
      if (tt < 7.4) e1 = K([[2.4, 447, 233, 0], [2.55, 447, 233, 1], [6.0, 447, 233, 1], [6.3, 500, 230, 1], [6.8, 520, 262, 1], [7.2, 520, 326, 1], [7.4, 452, 325, 1]]);
      else if (tt < 8.9) e1 = riding(tt, FDKC, OFF);
      else if (tt < 12.4) e1 = K([[8.9, 372, 321, 1], [9.3, 381, 277, 1], [12.4, 381, 277, 1]]);
      else if (tt < 16.2) e1 = K([[12.4, 381, 277, 1], [13.0, 340, 246, 1], [13.4, 302, 242, 1], [16.2, 302, 242, 1]]);
      else if (tt < 16.6) e1 = K([[16.2, 302, 242, 1], [16.4, 350, 210, 1], [16.6, 305, 179, 1]]);
      else if (tt < 18.0) e1 = riding(tt, PCKC, OFF);
      else if (tt < 19.0) e1 = K([[18.0, 432, 179, 1], [18.2, 470, 190, 1], [18.35, 470, 225, 1], [18.5, 447, 233, 1], [18.7, 447, 233, 1], [19.0, 447, 233, 0]]);
      else e1 = [447, 233, 0];
      put(S.e[0], e0); put(S.e[1], e1);

      put(S.sp[0], K([[9.2, 350, 400, 0], [9.4, 350, 395, 1], [10.2, 358, 326, 1], [10.4, 360, 320, 0]]));
      put(S.sp[1], K([[9.2, 390, 400, 0], [9.4, 390, 395, 1], [10.2, 380, 326, 1], [10.4, 378, 320, 0]]));
      put(S.sp[3], K([[11.6, 266, 400, 0], [11.8, 266, 395, 1], [12.6, 274, 336, 1], [12.8, 276, 330, 0]]));
      put(S.sp[4], K([[11.9, 316, 400, 0], [12.1, 316, 395, 1], [12.9, 308, 336, 1], [13.1, 306, 330, 0]]));

      var pr = protons(tt, [2, 3, 4, 5], HFLOWC, [12.6, 13.6, 13.4, 14.0]);
      S.grad.setAttribute('opacity', (0.42 * Math.min(1, pr.n / 4)).toFixed(2));
      motor(30 + pr.phi);
      put(S.adp, K([[21.0, 560, 432, 0], [21.2, 560, 432, 1], [21.55, 592, 392, 1], [21.85, 598.5, 385, 0]]), 1 - 0.7 * seg(tt, 21.55, 21.85));
      put(S.atpP, K([[24.65, 644, 385, 0], [24.7, 644, 385, 1], [25.45, 690, 430, 1], [26.25, 690, 462, 1]]), pop(tt, 24.65));
      S.chipsC[0].setAttribute('opacity', seg(tt, 4.8, 5.3).toFixed(2)); S.chipsC[1].setAttribute('opacity', seg(tt, 4.8, 5.3).toFixed(2));
      S.chipsC[2].setAttribute('opacity', seg(tt, 25.4, 25.9).toFixed(2));
      CTX = { PQ: PQ, PC: PC, FD: FD };
    }

    function decor(tt, M) {
      var i, s = stepOf(tt, M.steps), PQ = CTX.PQ, PC = CTX.PC, FD = CTX.FD;
      if (s !== lastStep) {
        lastStep = s;
        $('pa-n').textContent = s === M.steps.length - 1 ? '✓' : s + 1;
        $('pa-t').textContent = T(M.steps[s][2]);
        $('pa-d').innerHTML = T(M.steps[s][3]);
        var bs = box.querySelectorAll('#pa-steps button');
        for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-current', i === s ? 'step' : 'false');
      }
      var fo = 0, fi = null;
      M.flash.forEach(function (f) { if (tt >= f[0] && tt < f[1]) { fi = f; fo = Math.min(seg(tt, f[0], f[0] + 0.25), 1 - seg(tt, f[1] - 0.35, f[1])); } });
      S.tag.setAttribute('opacity', 0);
      var rk = S.legKey || (fi && fi[4]), rc = S.legKey ? S.legCol : (fi && fi[3]), rb = rk && ringBox(rk, PQ, PC, FD), ro = S.legKey ? 1 : fo;
      if (rb) {
        [S.glow, S.ring].forEach(function (q, k) { q.setAttribute('x', rb[0].toFixed(1)); q.setAttribute('y', rb[1].toFixed(1)); q.setAttribute('width', rb[2]); q.setAttribute('height', rb[3]); q.setAttribute('rx', rb[4]); q.style.stroke = rc; q.setAttribute('opacity', (k ? ro : ro * (0.18 + 0.12 * Math.sin(tt * 6))).toFixed(2)); });
      } else { S.glow.setAttribute('opacity', 0); S.ring.setAttribute('opacity', 0); }
      if (fi) {
        var tw2 = width(fi[2], 16, 800) + 28, cx2 = W / 2;
        S.tagRect.setAttribute('x', (cx2 - tw2 / 2).toFixed(1)); S.tagRect.setAttribute('width', tw2.toFixed(1)); S.tagRect.setAttribute('fill', fi[3]);
        S.tagText._p.cx = cx2; S.tagText._s = null; setC(S.tagText, fi[2]);
      }
      if (!drag) $('pa-r').value = tt;
    }
    function setT(tt) {
      var M = MODES[mode];
      tt = ((tt % Tm) + Tm) % Tm; t = tt;
      if (mode) drawC(tt); else drawL(tt);
      decor(tt, M);
    }
    function buildSteps() {
      var st = MODES[mode].steps;
      $('pa-steps').innerHTML = st.map(function (x, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(x[2]) + '">' + (i === st.length - 1 ? '✓' : i + 1) + '</button>'; }).join('');
    }
    function setMode(m) {
      mode = m; Tm = MODES[m].T; lastStep = -1;
      S.modeLab.textContent = MODES[m].name;
      var tabs = box.querySelectorAll('.pa-modes button'), i;
      for (i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', i === m ? 'true' : 'false');
      $('pa-r').max = Tm; buildSteps(); setT(0);
      if (onMode) onMode(m);
    }

    function setPlay(p) { play = p; $('pa-play').textContent = p ? T('Pause') : T('Weiter'); lastTs = null; }
    function jump(i) { var st = MODES[mode].steps; i = Math.max(0, Math.min(st.length - 1, i)); setT(st[i][0] + 0.01); }
    box._tlCh = function () { return MODES[mode].steps.slice(1).map(function (x) { return x[0]; }); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!play);
      else if (b.id === 'pa-next') { var st0 = MODES[mode].steps, c0 = stepOf(t, st0); jump(c0 + 1 >= st0.length ? 0 : c0 + 1); }
      else if (b.id === 'pa-prev') { var st1 = MODES[mode].steps, s = stepOf(t, st1); jump(t - st1[s][0] > 1.5 ? s : s - 1); }
      else if (b.hasAttribute('data-m')) { if (parseInt(b.getAttribute('data-m'), 10) !== mode) setMode(parseInt(b.getAttribute('data-m'), 10)); }
      else if (b.hasAttribute('data-s')) jump(parseInt(b.getAttribute('data-s'), 10));
      else if (b.hasAttribute('data-l')) {
        var l = LEG[parseInt(b.getAttribute('data-l'), 10)], on = b.getAttribute('aria-pressed') !== 'true', all = box.querySelectorAll('.pa-lb'), j;
        for (j = 0; j < all.length; j++) all[j].setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        S.legKey = on && (RING[l[0]] || l[0] === 'pq' || l[0] === 'pc' || l[0] === 'fd') ? l[0] : null; S.legCol = l[2]; if (!play) setT(t);
        $('pa-leg-info').innerHTML = on ? '<b>' + T(l[5]) + '</b>: ' + T(l[6]) : T('Tippe auf ein Symbol, um den Namen zu sehen.');
      }
    });
    $('pa-speed').addEventListener('change', function () { speed = parseFloat(this.value); });
    var r = $('pa-r');
    r.addEventListener('input', function () { drag = true; setT(parseFloat(r.value)); });
    r.addEventListener('change', function () { drag = false; });
    r.addEventListener('pointerup', function () { drag = false; });

    function frame(ts) {
      if (!box.isConnected) return;
      var vis = box.offsetParent !== null && !document.hidden;
      if (play && vis && lastTs != null) setT(t + Math.min(0.1, (ts - lastTs) / 1000) * speed);
      lastTs = vis ? ts : null;
      requestAnimationFrame(frame);
    }
    build(); buildSteps(); setT(0);
    box._pa = { S: S, setT: setT, svg: svg, setMode: setMode, getMode: function () { return mode; } };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false);
    requestAnimationFrame(frame);
  }

  /* ================= Dunkelreaktion: Calvin-Zyklus (pro 3 CO₂) ================= */
  var TCV = 38.5;
  var CP = { ru: [360, 160], pga: [536, 246], bpg: [469, 386], g3p: [251, 386], ru5: [184, 246], m1: [469, 184], m2: [536, 324], m3: [360, 410], m4: [184, 324], m5: [251, 184], src: [360, 285] };
  var OLIVE = '#2A8A47', PH = ['#D93025', '#D93025', '#D93025'], GRAY = '#8A959C', CC = { c: '#334155', r: '#E8590C', p: '#E08A2C', atp: '#B7791F', gr: '#8E989E' };
  var CENZ = { rubisco: [360, 72, 104, 28, 'RubisCO'], pgk: [652, 322, 100, 30, 'PGK'], gapdh: [360, 462, 100, 30, 'GAPDH'], regen: [88, 322, 112, 30, 'Regeneration'], prk: [190, 150, 90, 30, 'PRK'], src: [360, 285, 150, 56, ''] };
  var CFLASH = [[1.6, 2.9, 'RubisCO', OLIVE, 'rubisco']];
  var CSTEPS = [
    [0, 6.9, 'CO₂-Fixierung', '<b>RubisCO</b> bindet <b>3 CO₂</b> an <b>3 RuBP</b> (C₅). Es entstehen <b>6 × 3-PGA</b> (C₃).'],
    [6.9, 10.9, 'Reduktion, Teil 1: ATP', '<b>6 ATP</b> phosphorylieren 6 × 3-PGA zu 1,3-Bisphosphoglycerat.'],
    [10.9, 16.5, 'Reduktion, Teil 2: NADPH', '<b>6 NADPH</b> reduzieren 6 × 1,3-BPG zu <b>G3P</b>. 6 Pᵢ werden frei.'],
    [16.5, 23.9, 'Ausgang und Regeneration', '<b>1 G3P</b> verlässt den Zyklus. Aus <b>5 G3P</b> (C₃) entstehen <b>3 Ru5P</b> (C₅).'],
    [23.9, 30.9, 'RuBP wird zurückgebildet', '<b>3 ATP</b> phosphorylieren 3 Ru5P zu 3 RuBP. Zyklus geschlossen.'],
    [30.9, TCV, 'Bilanz pro 3 CO₂', '<b>9 ATP</b> + <b>6 NADPH</b> → <b>1 G3P</b> (pro CO₂: 3 ATP, 2 NADPH).']
  ];
  var CLEG = [
    ['c', 'c', CC.c, '#fff', 'C', 'Kohlenstoff-Atom', 'Jede Perle ist ein C-Atom. So lässt sich zählen: RuBP hat 5, 3-PGA hat 3.', null],
    ['r', 'c', CC.r, '#fff', 'C', 'Neues C aus CO₂', 'Rot markiert: das C-Atom, das die RubisCO aus CO₂ gebunden hat.', null],
    ['p', 'c', CC.p, '#fff', 'P', 'Phosphat (P)', 'Phosphatgruppe, zum Beispiel an beiden Enden von RuBP.', null],
    ['n', 'p', '#1E2B33', '#fff', '×3', 'Anzahl der Moleküle', 'Pro Durchlauf mit 3 CO₂ gibt es 3 RuBP, 6 × 3-PGA usw.', null],
    ['co2', 'p', CC.gr, '#fff', 'CO_2', 'Kohlenstoffdioxid', 'Wird von der RubisCO an RuBP gebunden.', null],
    ['atp', 'p', CC.atp, '#fff', 'ATP', 'ATP und ADP', 'Liefert Energie: ATP wird zu ADP + Pᵢ. Stammt aus der Lichtreaktion.', null],
    ['nadph', 'p', C.nadph, '#fff', 'NADPH', 'NADPH und NADP⁺', 'Liefert Elektronen für die Reduktion und wird zu NADP⁺. Stammt aus der Lichtreaktion.', null],
    ['rubisco', 'r', OLIVE, '#fff', 'RubisCO', 'RubisCO', 'Ribulose-1,5-bisphosphat-Carboxylase/Oxygenase: bindet CO₂ an RuBP. Häufigstes Enzym der Erde.', 'rubisco']
  ];
  function lin(t, kf) {
    var i, a, b, u;
    if (t <= kf[0][0]) return [kf[0][1], kf[0][2], kf[0][3] == null ? 1 : kf[0][3]];
    for (i = 0; i < kf.length - 1; i++) { a = kf[i]; b = kf[i + 1]; if (t <= b[0]) { u = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, (a[3] == null ? 1 : a[3]) + ((b[3] == null ? 1 : b[3]) - (a[3] == null ? 1 : a[3])) * u]; } }
    var l = kf[kf.length - 1]; return [l[1], l[2], l[3] == null ? 1 : l[3]];
  }
  var CD = 36;
  var RR = 172, CY = 285;
  function ringPt(ph, d) { var r = ph * Math.PI / 180; return [360 + (RR + d) * Math.sin(r), CY - (RR + d) * Math.cos(r)]; }
  function chPt(ph) { return ringPt(ph, 0); }
  function onRing(tt, kf, dr) { var v = lin(tt, kf.map(function (k) { return [k[0], k[1], 0, k[2]]; })), p = ringPt(v[0], dr || 0); return [p[0], p[1], v[2], v[0]]; }
  function pillPos(ph, w, g) {
    var r = ph * Math.PI / 180, hw = w / 2, hh = 15, rho, cx, cy, m;
    for (rho = RR; rho < 400; rho += 0.25) { cx = rho * Math.sin(r); cy = -rho * Math.cos(r); m = Math.min(Math.hypot(Math.abs(cx) - hw, Math.abs(cy) - hh), Math.hypot(Math.abs(cx) + hw, Math.abs(cy) - hh), Math.hypot(Math.abs(cx) - hw, Math.abs(cy) + hh)); if (Math.abs(cx) - hw < 0 && Math.abs(cy) - hh < 0) m = 0; if (m >= RR + g) break; }
    return [360 + cx, CY + cy];
  }
  function labelPos(ph, str, g) {
    var hw = width(str, 16, 800) / 2 + 3, hh = 11, r = ph * Math.PI / 180, rho, cx, cy, m;
    for (rho = 0; rho < RR; rho += 0.25) { cx = rho * Math.sin(r); cy = -rho * Math.cos(r); m = Math.max(Math.hypot(Math.abs(cx) + hw, Math.abs(cy) + hh)); if (m >= RR - g) break; }
    return [360 + cx, CY + cy];
  }
  function shiftY(kf, dy) { return kf.map(function (k) { return [k[0], k[1], k[2] + dy, k[3]]; }); }
  function mkChain(parent) { var g = el('g', { opacity: 0 }, parent); g._k = ''; return g; }
  /* Kohlenstoff-Kette: n C-Atome (Perlen), Phosphat links/rechts, Zähler-Plakette, red = Index des neuen C-Atoms */
  function setChain(g, n, pl, pr, badge, red) {
    var key = [n, pl, pr, badge, red].join('|'); if (g._k === key) return; g._k = key; g.textContent = ''; g._sub = [];
    var gap = 15, w = (n - 1) * gap, x0 = -w / 2, k, xl = x0 - 21, xr = x0 + w + 21, xm = pr ? xr + 8.5 : x0 + w + 6.5, sg;
    el('line', { x1: pl ? xl : x0, y1: 0, x2: pr ? xr : x0 + w, y2: 0, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    for (k = 0; k < n; k++) el('circle', { cx: x0 + k * gap, cy: 0, r: 6.5, fill: k === red ? CC.r : CC.c }, g);
    [[pl, xl], [pr, xr]].forEach(function (q) { if (q[0]) { sg = el('g', {}, g); el('circle', { r: 8.5, fill: CC.p }, sg); ctext(sg, 0, 0, 'P', 10.5, '#fff', 800); g._sub.push([sg, q[1], 0]); } });
    if (badge) { sg = el('g', {}, g); el('rect', { x: -15, y: -9, width: 30, height: 18, rx: 9, fill: '#1E2B33' }, sg); ctext(sg, 0, 0, badge, 12, '#fff', 800); g._sub.push([sg, xm + 19, 0]); }
  }
  /* Kette auf der Kreisbahn: Drehung = Tangente, Beschriftungen bleiben aufrecht */
  function putR(g, p, ang, sc) {
    g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' + (sc != null && sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : ''));
    g.setAttribute('opacity', Math.max(0, Math.min(1, p[2])).toFixed(2));
    (g._sub || []).forEach(function (q) { q[0].setAttribute('transform', 'translate(' + q[1] + ' ' + q[2] + ') rotate(' + (-ang).toFixed(1) + ')'); });
  }
  function setTok(g, s, w, fill) {
    var k = s + '|' + w + '|' + fill; if (g._cur === k) return; g._cur = k; setC(g._t, s);
    g._r.setAttribute('width', w); g._r.setAttribute('x', -w / 2); if (fill) g._r.setAttribute('fill', fill);
  }
  function cRing(key) { var e = CENZ[key]; return e ? [e[0] - e[2] / 2 - 7, e[1] - e[3] / 2 - 7, e[2] + 14, e[3] + 14, 20] : null; }

  function CalvinAnim(box) {
    var S = {}, svg, dyn, t = 0, play = true, speed = 0.35, lastTs = null, lastStep = -1, drag = false;
    box.innerHTML =
      '<div class="pa">' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="pa-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animation des Calvin-Zyklus im Stroma"></svg></div>' +
      '<div class="pa-steps" id="pa-steps" role="group" aria-label="Schritte">' + CSTEPS.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[2]) + '">' + (i === CSTEPS.length - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="Voriger Schritt">‹</button><button type="button" class="tbtn pa-play" id="pa-play">Pause</button><button type="button" class="tbtn" id="pa-next" aria-label="Nächster Schritt">›</button>' +
      '<select class="sel" id="pa-speed" aria-label="Tempo (Geschwindigkeit)"><option value="0.35" selected>1×</option><option value="0.525">1,5×</option><option value="0.7">2×</option><option value="1.05">3×</option></select></div>' +
      '<input type="range" id="pa-r" min="0" max="' + TCV + '" step="0.01" value="0" aria-label="Zeitleiste">' +
      '<div class="pa-leg" id="pa-leg" role="group" aria-label="Legende">' + CLEG.map(function (l, i) { return '<button type="button" class="pa-lb" data-l="' + i + '" aria-pressed="false" aria-label="' + l[5] + '"><span class="pa-sym pa-' + l[1] + '" style="background:' + l[2] + ';color:' + l[3] + '">' + html(l[4]) + '</span></button>'; }).join('') + '</div>' +
      '<p class="pa-leg-info" id="pa-leg-info" aria-live="polite">Tippe auf ein Symbol, um den Namen zu sehen.</p>' +
      '<p class="pa-tip">Vereinfacht: Die Regenerationsphase ist in einem Schritt zusammengefasst, und alle Moleküle sind pro 3 CO₂ gezählt (×3, ×6). Die Zahlen an den Plaketten geben an, wie oft das Molekül vorkommt.</p>' +
      '</div>';
    if (window.I18N) I18N.dom(box);
    svg = box.querySelector('#pa-svg');
    var $ = function (id) { return box.querySelector('#' + id); };

    function chipRow(parent, items, cy, size) {
      var ws = items.map(function (it) { return width(it[0], size, 800) + 30; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + 34 * (items.length - 1), x = (W - tot) / 2;
      items.forEach(function (it, i) {
        el('rect', { x: x, y: cy - 17, width: ws[i], height: 34, rx: 17, fill: it[1] }, parent);
        ctext(parent, x + ws[i] / 2, cy, it[0], size, it[2] || '#fff', 800);
        x += ws[i];
        if (i < items.length - 1) { ctext(parent, x + 17, cy, i === items.length - 1 ? '' : (parent._arrowAt === i ? '→' : '+'), 24, C.mute, 700); x += 34; }
      });
    }

    function build() {
      svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36));
      el('rect', { y: Y0, width: W, height: H + 36, fill: '#FBFCFB' }, svg);
      el('rect', { x: 0, y: 56, width: W, height: 468, fill: C.stroma }, svg);
      el('rect', { x: 0, y: 20, width: W, height: 36, fill: '#FFFFFF' }, svg);
      el('line', { x1: 0, y1: 56, x2: W, y2: 56, stroke: '#DDE3E0' }, svg);
      text(svg, 12, 43, 'Calvin-Zyklus im Stroma', 14, C.mute, 700);
      text(svg, W - 12, 43, 'pro 3 CO_2', 14, C.mute, 700, 'end');
      /* Ring mit Pfeilen */
      el('circle', { cx: 360, cy: CY, r: RR, fill: 'none', stroke: GRAY, 'stroke-width': 3, 'stroke-dasharray': '3 8', 'stroke-linecap': 'round' }, svg);
      [36, 108, 180, 252, 324].forEach(function (ph) {
        var p = ringPt(ph, 0);
        el('path', { d: 'M-9 -8 L9 0 L-9 8 Z', fill: GRAY, transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + ph + ')' }, svg);
      });
      S.arcs = [[0, 72], [72, 216], [216, 360]].map(function (a) {
        var p1 = ringPt(a[0], 0), p2 = ringPt(a[1], 0);
        return el('path', { d: 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + RR + ' ' + RR + ' 0 ' + (a[1] - a[0] > 180 ? 1 : 0) + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1), fill: 'none', stroke: PH[0], 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, svg);
      });
      S.pillR = []; S.pillP = [];
      [['1. Fixierung', 56], ['2. Reduktion', 112], ['3. Regeneration', 266]].forEach(function (l, i) {
        var w = width(l[0], 15, 800) + 26, pt = pillPos(l[1], w, 36);
        S.pillR.push(el('rect', { x: pt[0] - w / 2, y: pt[1] - 15, width: w, height: 30, rx: 15, fill: PH[i], stroke: '#6E0F0A', 'stroke-width': 0 }, svg));
        ctext(svg, pt[0], pt[1], l[0], 15, '#fff', 800); S.pillP.push(pt);
      });
      /* Lichtreaktion als Quelle in der Mitte */
      el('rect', { x: 318, y: 263, width: 84, height: 40, rx: 13, fill: '#E9D6A4', stroke: '#C9AE6A', 'stroke-width': 2 }, svg);
      ctext(svg, 360, 276, 'Lichtreaktion', 12, C.ink, 800);
      ctext(svg, 360, 291, 'ATP + NADPH', 11, C.ink, 700);
      /* Enzyme */
      S.enz = {};
      ['rubisco'].forEach(function (k) {
        var e = CENZ[k];
        el('rect', { x: e[0] - e[2] / 2, y: e[1] - e[3] / 2, width: e[2], height: e[3], rx: 9, fill: OLIVE }, svg);
        ctext(svg, e[0], e[1], e[4], 16, '#fff', 800);
      });
      /* Zustände und Beschriftungen */
      [[0, 'RuBP (C_5)'], [72, '3-PGA (C_3)'], [144, '1,3-BPG (C_3)'], [216, 'G3P (C_3)'], [288, 'Ru5P (C_5)']].forEach(function (l) { var p = labelPos(l[0], l[1], 27); ctext(svg, p[0], p[1], l[1], 16, C.ink, 800); });
      el('rect', { x: 13, y: 482, width: 150, height: 30, rx: 15, fill: '#FFFFFF', stroke: '#CBD5D1', 'stroke-width': 1.5 }, svg);
      ctext(svg, 88, 497, 'Stärke, Saccharose', 13.5, C.ink, 700);
      S.glow = el('rect', { fill: 'none', 'stroke-width': 11, opacity: 0 }, svg);
      S.ring = el('rect', { fill: 'none', 'stroke-width': 4, opacity: 0 }, svg);

      /* Bodenleiste */
      el('rect', { x: 0, y: 524, width: W, height: 88, fill: '#FFFFFF' }, svg);
      el('line', { x1: 0, y1: 524, x2: W, y2: 524, stroke: '#DDE3E0' }, svg);
      var items = [['C-Atom', 8, CC.c, ''], ['neues C aus CO_2', 8, CC.r, ''], ['Phosphat', 10, CC.p, 'P']], tw = items.map(function (it) { return width(it[0], 14.5, 600); }), sum = 0, x0, gap;
      items.forEach(function (it, i) { sum += it[1] * 2 + 10 + tw[i]; });
      gap = (W - 56 - sum) / (items.length - 1); x0 = 28;
      items.forEach(function (it, i) {
        var g = el('g', { transform: 'translate(' + (x0 + it[1]) + ' 544)' }, svg);
        el('circle', { r: it[1], fill: it[2] }, g);
        if (it[3]) ctext(g, 0, 0, it[3], 11, '#fff', 800);
        text(svg, x0 + it[1] * 2 + 10, 549, it[0], 14.5, C.ink, 600);
        x0 += it[1] * 2 + 10 + tw[i] + gap;
      });

      dyn = el('g', {}, svg);
      S.act = el('g', { opacity: 0 }, dyn); S.actC = el("circle", { r: 66, fill: '#F5B93A', 'fill-opacity': 0.28, stroke: '#E39A1B', 'stroke-width': 3, 'stroke-dasharray': '5 5' }, S.act);
      S.ru = mkChain(dyn); S.c6 = mkChain(dyn); S.pa = mkChain(dyn); S.pb = mkChain(dyn); S.ex = mkChain(dyn); S.rn = mkChain(dyn);
      S.co = pill(dyn, 70, 28, CC.gr, '3 CO_2', 15);
      S.atp = pill(dyn, 66, 28, CC.atp, '6 ATP', 15);
      S.nadph = pill(dyn, 90, 28, C.nadph, '6 NADPH', 15);
      S.pi = pill(dyn, 58, 28, CC.gr, '6 P_i', 15);
      S.atp2 = pill(dyn, 66, 28, CC.atp, '3 ATP', 15);
      /* Ergebnis-Chips */
      function chip(cx, w, txt, fill) { var q = el('g', { opacity: 0 }, dyn); el('rect', { x: cx - w / 2, y: 572, width: w, height: 30, rx: 15, fill: fill }, q); q._t = ctext(q, cx, 587, txt, 15, '#fff', 800); return q; }
      S.gchip = chip(360, 210, 'G3P gewonnen: 1', C.ps);
      function mkTag(pi, dy, txt, w, fill, ln) {
        var p = S.pillP[pi], g = el('g', { opacity: 0 }, svg);
        el('line', { x1: p[0], y1: p[1] + dy - ln - 12, x2: p[0], y2: p[1] + dy - 12, stroke: PH[0], 'stroke-width': 3 }, g);
        el('rect', { x: p[0] - w / 2, y: p[1] + dy - 12, width: w, height: 24, rx: 12, fill: fill }, g);
        ctext(g, p[0], p[1] + dy, txt, 13.5, '#fff', 800); return g;
      }
      S.tAtp = mkTag(1, 38, '−6 ATP', 74, CC.atp, 11); S.tNad = mkTag(1, 68, '−6 NADPH', 100, C.nadph, 6); S.tAtp2 = mkTag(2, 38, '−3 ATP', 74, CC.atp, 11);
      S.rcon = el('line', { x1: 360, y1: 87, x2: 360, y2: 101, stroke: OLIVE, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, svg);

      /* Bilanz */
      S.bil = el('g', { opacity: 0 }, svg);
      el('rect', { x: 30, y: 120, width: 660, height: 236, rx: 22, fill: '#FFFFFF', 'fill-opacity': 0.97, stroke: '#CBD5D1', 'stroke-width': 2 }, S.bil);
      ctext(S.bil, 360, 154, 'Bilanz pro 3 CO_2', 22, C.ink, 800);
      chipRow(S.bil, [['3 CO_2', CC.gr], ['9 ATP', CC.atp], ['6 NADPH', C.nadph]], 204, 17);
      el('path', { d: 'M360 232 L360 260 M348 250 L360 262 L372 250', fill: 'none', stroke: C.mute, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.bil);
      chipRow(S.bil, [['1 G3P', C.ps], ['9 ADP', CC.atp], ['6 NADP^+', C.nadph]], 304, 17);

      /* Name-Pille oben */
      S.tag = el('g', { opacity: 0 }, svg);
      S.tagRect = el('rect', { y: 24, height: 28, rx: 14 }, S.tag);
      S.tagText = ctext(S.tag, 0, 38, 'x', 16, '#fff', 800);
    }

    function setT(tt) {
      tt = ((tt % TCV) + TCV) % TCV; t = tt;
      var i, s = 0, K = function (a) { return lin(tt, a); };
      for (i = CSTEPS.length - 1; i >= 0; i--) if (tt >= CSTEPS[i][0]) { s = i; break; }
      if (s !== lastStep) {
        lastStep = s;
        $('pa-n').textContent = s === CSTEPS.length - 1 ? '✓' : s + 1;
        $('pa-t').textContent = T(CSTEPS[s][2]); $('pa-d').innerHTML = T(CSTEPS[s][3]);
        var bs = box.querySelectorAll('#pa-steps button');
        for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-current', i === s ? 'step' : 'false');
      }
      var bo = seg(tt, 31.7, 32.3) * (1 - seg(tt, TCV - 0.9, TCV - 0.3));
      S.bil.setAttribute('opacity', bo.toFixed(2));
      dyn.setAttribute('opacity', ((1 - 0.9 * bo) * (1 - seg(tt, TCV - 0.7, TCV))).toFixed(2));

      /* 1 Fixierung: RubisCO sitzt direkt über der RuBP-Kette, CO2 fliegt von links hinein */
      var tL = tt + 2.5, K2 = function (a) { return lin(tL, a); }, q;
      var SH = 0, rp = ringPt(SH, 0), cp = ringPt(0, 0);
      setChain(S.ru, 5, 1, 1, '×3', -1);
      putR(S.ru, [rp[0], rp[1] + (tt > 1.9 && tt < 2.3 ? 2 * Math.sin(tt * 40) : 0), seg(tt, 0, 0.5) * (1 - seg(tt, 2.2, 2.4))], SH);
      put(S.co, K([[0.6, 190, 90, 0], [0.8, 190, 90, 1], [1.8, 261, 112, 1], [2.3, 275, 113, 0]]));
      setChain(S.c6, 6, 1, 1, '×3', 5);
      putR(S.c6, [cp[0] + (tt > 2.4 && tt < 3.0 ? 2 * Math.sin(tt * 40) : 0), cp[1], seg(tt, 2.3, 2.45) * (1 - seg(tt, 3.3, 3.5))], 0, pop(tt, 2.3));
      S.rcon.setAttribute('opacity', (Math.min(seg(tt, 1.6, 1.9), 1 - seg(tt, 2.6, 2.9)) * (0.6 + 0.4 * Math.sin(tt * 14))).toFixed(2));

      /* Zwei 3-C-Ketten (PA, PB) laufen durch die Reduktion; bei ATP bzw. NADPH bleiben sie stehen */
      var base = [[5.9, 0, 0], [6.1, 0, 1], [9.4, 72, 1], [11.9, 72, 1], [13.2, 144, 1], [15.9, 144, 1], [17.0, 180, 1], [18.2, 216, 1], [20.4, 216, 1], [22.0, 252, 1], [22.7, 252, 1]];
      var vis = seg(tL, 5.9, 6.1) * (1 - seg(tL, 22.6, 22.9)), bp = (tL >= 11.3 && tL < 15.4);
      setChain(S.pa, 3, bp ? 1 : 0, 1, '×3', -1);
      setChain(S.pb, 3, bp ? 1 : 0, 1, tL >= 19.0 ? '×2' : '×3', 2);
      var pa = onRing(tL, base, -16), pb = onRing(tL, base, 16);
      putR(S.pa, [pa[0], pa[1], vis], pa[3]); putR(S.pb, [pb[0], pb[1], vis], pb[3]);

      /* Energieträger: erst zur Kette fliegen, dann reagieren */
      var P0 = [360, CY - 2], act = 0, ac = null, acol = null;
      function path(t0, t1, t2, t3, t4, a, tg) { var A = ringPt(a[0], 0), B = ringPt(a[1], a[2]), T = ringPt(tg[0], tg[1]); return [[t0, P0[0], P0[1], 0], [t0 + 0.2, P0[0], P0[1], 1], [t1, A[0], A[1], 1], [t2, B[0], B[1], 1], [t3, T[0], T[1], 1], [t4, T[0], T[1], 1], [t4 + 0.5, B[0], B[1], 1], [t4 + 1.1, A[0], A[1], 0]]; }
      var AC = ['#F5B93A', '#E39A1B'], GC = ['#8ADBA8', C.nadph];
      q = K2(path(9.6, 10.2, 10.5, 10.9, 11.9, [105, 100, 46], [72, 42]));
      setTok(S.atp, tL < 11.3 ? '6 ATP' : '6 ADP', 66, tL < 11.3 ? CC.atp : CC.gr);
      put(S.atp, q);
      if (tL >= 10.9 && tL < 11.9) { act = Math.min(seg(tL, 10.9, 11.1), 1 - seg(tL, 11.7, 11.9)); ac = [72, 26]; acol = AC; }
      q = K2(path(13.4, 14.0, 14.4, 14.9, 15.9, [180, 172, 46], [144, 42]));
      setTok(S.nadph, tL < 15.4 ? '6 NADPH' : '6 NADP^+', 90, tL < 15.4 ? C.nadph : CC.gr);
      put(S.nadph, q);
      if (tL >= 14.9 && tL < 15.9) { act = Math.min(seg(tL, 14.9, 15.1), 1 - seg(tL, 15.7, 15.9)); ac = [144, 26]; acol = GC; }
      put(S.pi, K2([[15.4, 555, 492, 0], [15.6, 560, 496, 1], [16.8, 600, 505, 1], [17.4, 622, 508, 0]]));

      /* Ausgang: 1 G3P */
      var ep0 = ringPt(216, 0), ea = lin(tL, [[19.0, 216, 0, 0], [20.6, 190, 0, 0], [21.6, 180, 0, 0]])[0];
      setChain(S.ex, 3, 0, 1, '×1', 2);
      putR(S.ex, K2([[19.0, ep0[0], ep0[1] + 16, 0], [19.15, ep0[0], ep0[1] + 16, 1], [20.6, 150, 462, 1], [21.6, 105, 462, 1], [24.5, 105, 462, 1], [25.0, 105, 462, 0]]), ea);

      /* Regeneration: 5 G3P → 3 Ru5P → 3 RuBP; Kette wartet auf das ATP */
      setChain(S.rn, 5, tL >= 27.6 ? 1 : 0, 1, '×3', -1);
      var rq = onRing(tL, [[22.9, 252, 0], [23.1, 252, 1], [24.6, 288, 1], [28.0, 288, 1], [30.6, 324, 1], [32.2, 360, 1], [TCV + 2.5, 360, 1]], 0);
      putR(S.rn, [rq[0], rq[1], rq[2]], rq[3], pop(tL, 22.9));
      q = K2(path(26.0, 26.5, 26.8, 27.1, 28.0, [320, 315, 46], [288, 42]));
      setTok(S.atp2, tL < 27.6 ? '3 ATP' : '3 ADP', 66, tL < 27.6 ? CC.atp : CC.gr);
      put(S.atp2, q);
      if (tL >= 27.1 && tL < 28.0) { act = Math.min(seg(tL, 27.1, 27.3), 1 - seg(tL, 27.8, 28.0)); ac = [288, 26]; acol = AC; }
      if (ac) { var ap = ringPt(ac[0], ac[1]); S.act.setAttribute('transform', 'translate(' + ap[0].toFixed(1) + ' ' + ap[1].toFixed(1) + ')'); S.actC.setAttribute('r', (65 + 3 * Math.sin(tt * 9)).toFixed(1)); S.actC.setAttribute('fill', acol[0]); S.actC.setAttribute('stroke', acol[1]); S.act.setAttribute('opacity', act.toFixed(2)); } else S.act.setAttribute('opacity', 0);

      /* Phasen: aktive Phase hervorheben, Verbrauch an der Reduktionspille zeigen */
      var pw = [[2.5, 9.6], [9.6, 18.4], [18.4, 32.6]];
      pw.forEach(function (w, i) {
        var o = seg(tL, w[0], w[0] + 0.4) * (1 - seg(tL, w[1] - 0.4, w[1]));
        S.arcs[i].setAttribute('opacity', (0.85 * o).toFixed(2));
        S.pillR[i].setAttribute('stroke-width', (4 * o).toFixed(1));
      });
      S.tAtp.setAttribute('opacity', seg(tL, 11.9, 12.4).toFixed(2));
      S.tNad.setAttribute('opacity', seg(tL, 15.9, 16.4).toFixed(2));
      S.tAtp2.setAttribute('opacity', seg(tL, 28.0, 28.5).toFixed(2));
      S.gchip.setAttribute('opacity', seg(tL, 21.0, 21.5).toFixed(2));

      /* Namens-Pille und Rahmen */
      var fo = 0, fi = null;
      CFLASH.forEach(function (f) { if (tt >= f[0] && tt < f[1]) { fi = f; fo = Math.min(seg(tt, f[0], f[0] + 0.25), 1 - seg(tt, f[1] - 0.35, f[1])); } });
      S.tag.setAttribute('opacity', 0);
      var rk = S.legKey || (fi && fi[4]), rc = S.legKey ? S.legCol : (fi && fi[3]), rb = rk && cRing(rk), ro = S.legKey ? 1 : fo;
      if (rb) {
        [S.glow, S.ring].forEach(function (g, k) { g.setAttribute('x', rb[0].toFixed(1)); g.setAttribute('y', rb[1].toFixed(1)); g.setAttribute('width', rb[2]); g.setAttribute('height', rb[3]); g.setAttribute('rx', rb[4]); g.style.stroke = rc; g.setAttribute('opacity', (k ? ro : ro * (0.18 + 0.12 * Math.sin(tt * 6))).toFixed(2)); });
      } else { S.glow.setAttribute('opacity', 0); S.ring.setAttribute('opacity', 0); }
      if (fi) {
        var tw2 = width(fi[2], 16, 800) + 28;
        S.tagRect.setAttribute('x', (W / 2 - tw2 / 2).toFixed(1)); S.tagRect.setAttribute('width', tw2.toFixed(1)); S.tagRect.setAttribute('fill', fi[3]);
        S.tagText._p.cx = W / 2; S.tagText._s = null; setC(S.tagText, fi[2]);
      }
      if (!drag) $('pa-r').value = tt;
    }

    function stepOfC(x) { var i; for (i = CSTEPS.length - 1; i >= 0; i--) if (x >= CSTEPS[i][0]) return i; return 0; }
    function setPlay(p) { play = p; $('pa-play').textContent = p ? T('Pause') : T('Weiter'); lastTs = null; }
    function jump(i) { i = Math.max(0, Math.min(CSTEPS.length - 1, i)); setT(CSTEPS[i][0] + 0.01); }
    box._tlCh = function () { return CSTEPS.slice(1).map(function (x) { return x[0]; }); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!play);
      else if (b.id === 'pa-next') { var c0 = stepOfC(t); jump(c0 + 1 >= CSTEPS.length ? 0 : c0 + 1); }
      else if (b.id === 'pa-prev') { var s1 = stepOfC(t); jump(t - CSTEPS[s1][0] > 1.5 ? s1 : s1 - 1); }
      else if (b.hasAttribute('data-s')) jump(parseInt(b.getAttribute('data-s'), 10));
      else if (b.hasAttribute('data-l')) {
        var l = CLEG[parseInt(b.getAttribute('data-l'), 10)], on = b.getAttribute('aria-pressed') !== 'true', all = box.querySelectorAll('.pa-lb'), j;
        for (j = 0; j < all.length; j++) all[j].setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        S.legKey = on && l[7] ? l[7] : null; S.legCol = l[2]; if (!play) setT(t);
        $('pa-leg-info').innerHTML = on ? '<b>' + T(l[5]) + '</b>: ' + T(l[6]) : T('Tippe auf ein Symbol, um den Namen zu sehen.');
      }
    });
    $('pa-speed').addEventListener('change', function () { speed = parseFloat(this.value); });
    var r = $('pa-r');
    r.addEventListener('input', function () { drag = true; setT(parseFloat(r.value)); });
    r.addEventListener('change', function () { drag = false; });
    r.addEventListener('pointerup', function () { drag = false; });
    function frame(ts) {
      if (!box.isConnected) return;
      var vis = box.offsetParent !== null && !document.hidden;
      if (play && vis && lastTs != null) setT(t + Math.min(0.1, (ts - lastTs) / 1000) * speed);
      lastTs = vis ? ts : null;
      requestAnimationFrame(frame);
    }
    build(); setT(0);
    box._pa = { S: S, setT: setT, svg: svg };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false);
    requestAnimationFrame(frame);
  }

  /* ================= Glykolyse (pro Glucose) ================= */
  var GX = 340, GP = 46.5, GSP = 510;
  function GY(k) { return 86 + GP * (k - 1); }
  function GR(k) { return (GY(k) + GY(k + 1)) / 2; }
  var GLAB = ['Glucose (C_6)', 'G6P (C_6)', 'F6P (C_6)', 'FBP (C_6)', 'DHAP + GAP (C_3)', '1,3-BPG (C_3)', '3-PG (C_3)', '2-PG (C_3)', 'PEP (C_3)', 'Pyruvat (C_3)'];
  var GLAB5 = '2 GAP (C_3)';
  /* Zeitplan: reine Funktion der Konstanten, daher bleibt setT(t) eine reine Funktion der Zeit */
  var G = (function () {
    var t = 0.3, ky = [[0, 0, GY(1), 0], [0.3, 0, GY(1), 1]], lab = [0.3], ev = {}, tk = {}, gs = [0], o = {};
    function go(y, d) { ky.push([t + d, 0, y, 1]); t += d; }
    function hold(d) { t += d; ky.push([t, 0, ky[ky.length - 1][2], 1]); }
    function arrive(k) { go(GY(k), 0.5); lab[k - 1] = t; hold(0.5); }
    function mid(k) { go(GR(k), 0.5); }
    function simple(i) { ev[i] = t + 0.5; hold(1.1); }
    function token(i) { tk[i] = t; ev[i] = t + 1.3; hold(1.9); }
    mid(1); token(1);
    arrive(2); mid(2); simple(2);
    gs[1] = t; arrive(3); mid(3); token(3);
    gs[2] = t; arrive(4); mid(4); simple(4);
    arrive(5); o.tpi = t + 0.1; ev[5] = t + 0.4; hold(1.2);
    gs[3] = t; o.m0 = t; go(GR(5), 0.8); o.m1 = t; token(6);
    gs[4] = t; arrive(6); mid(6); token(7);
    arrive(7); mid(7); simple(8);
    gs[5] = t; arrive(8); mid(8); simple(9);
    arrive(9); mid(9); token(10);
    arrive(10); o.end = t; gs[6] = t + 0.7;
    return { ky: ky, lab: lab, ev: ev, tk: tk, gs: gs, o: o, T: t + 0.7 + 4.6 };
  })();
  var GST = [
    ['Aktivierung der Glucose', '<b>Hexokinase</b>: Glucose + <b>ATP</b> → Glucose-6-phosphat. <b>Isomerase</b>: Aldose → Ketose (das rote <b>O</b> wandert von C1 nach C2).'],
    ['Zweite Phosphorylierung', '<b>PFK-1</b> (Schlüsselenzym) verbraucht <b>1 weiteres ATP</b>: Fructose-1,6-bisphosphat. Bisher <b>2 ATP</b> investiert.'],
    ['Spaltung in zwei C₃-Moleküle', '<b>Aldolase</b>: C₆ → <b>DHAP</b> + <b>GAP</b>. DHAP wird zu GAP umgewandelt: ab jetzt alles <b>2-mal</b>.'],
    ['Oxidation: NADH entsteht', '<b>GAP-Dehydrogenase</b>: GAP wird oxidiert, <b>Pᵢ</b> eingebaut, <b>NAD⁺ → NADH</b> (2 NADH pro Glucose).'],
    ['ATP-Gewinn: Substratkettenphosphorylierung', '<b>Phosphoglycerat-Kinase</b>: Phosphat auf ADP → <b>2 ATP</b>. Die Mutase verschiebt das Phosphat von C3 nach C2.'],
    ['Enolase und Pyruvatkinase', '<b>Enolase</b> spaltet H₂O ab (→ PEP). <b>Pyruvatkinase</b>: Phosphat auf ADP → <b>2 ATP</b> + Pyruvat.'],
    ['Bilanz pro Glucose', '<b>4 ATP</b> − <b>2 ATP</b> = <b>netto 2 ATP</b>, dazu <b>2 NADH</b> und <b>2 Pyruvat</b>.']
  ];
  var GLEG = [
    ['c', 'c', CC.c, '#fff', 'C', 'Kohlenstoff-Atom', 'Jede Perle ist ein C-Atom: Glucose hat 6, die Triosen und Pyruvat haben 3.', null],
    ['p', 'c', CC.p, '#fff', 'P', 'Phosphat (P)', 'Phosphatgruppe: G6P und F6P haben eine, FBP und 1,3-BPG zwei, 3-PG, 2-PG und PEP eine.', null],
    ['n', 'p', '#1E2B33', '#fff', '×2', 'Anzahl der Moleküle', 'Nach der Spaltung entstehen aus 1 Glucose zwei C₃-Moleküle, daher läuft der Rest 2-mal ab.', null],
    ['atp', 'p', CC.atp, '#fff', 'ATP', 'ATP und ADP', 'ATP gibt ein Phosphat ab (→ ADP) oder wird aus ADP und Pᵢ neu gebildet.', null],
    ['nadh', 'p', C.nadph, '#fff', 'NADH', 'NADH und NAD⁺', 'NAD⁺ nimmt Elektronen auf und wird zu NADH.', null],
    ['pi', 'p', CC.gr, '#fff', 'P_i', 'Anorganisches Phosphat', 'Freies Phosphat (Pᵢ) wird von der GAP-Dehydrogenase eingebaut.', null]
  ];
  /* Chain ohne Drehung: Phosphat links/rechts/mittig (unten), Doppelbindung, Zähler-Plakette */
  function setCh(g, n, pl, pr, pm, dbl, badge) {
    var key = [n, pl, pr, pm, dbl, badge].join('|'); if (g._k === key) return; g._k = key; g.textContent = ''; g._sub = [];
    var gap = 15, w = (n - 1) * gap, x0 = -w / 2, k, xl = x0 - 21, xr = x0 + w + 21, xm = pr ? xr + 8.5 : x0 + w + 6.5, sg;
    el('line', { x1: pl ? xl : x0, y1: 0, x2: pr ? xr : x0 + w, y2: 0, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    if (dbl) el('line', { x1: x0 + gap, y1: 0, x2: x0 + 2 * gap, y2: 0, stroke: '#EEF3F6', 'stroke-width': 1.2 }, g);
    if (pm) el('line', { x1: x0 + gap, y1: 0, x2: x0 + gap, y2: 20, stroke: '#7B8A94', 'stroke-width': 3 }, g);
    for (k = 0; k < n; k++) el('circle', { cx: x0 + k * gap, cy: 0, r: 6.5, fill: CC.c }, g);
    [[pl, xl, 0], [pr, xr, 0], [pm, x0 + gap, 24]].forEach(function (q) { if (q[0]) { sg = el('g', {}, g); el('circle', { r: 8.5, fill: CC.p }, sg); ctext(sg, 0, 0, 'P', 10.5, '#fff', 800); g._sub.push([sg, q[1], q[2]]); } });
    if (badge) { sg = el('g', {}, g); el('rect', { x: -15, y: -9, width: 30, height: 18, rx: 9, fill: '#1E2B33' }, sg); ctext(sg, 0, 0, badge, 12, '#fff', 800); g._sub.push([sg, xm + 19, 0]); }
  }
  function putG(g, x, y, op, sx, sc) {
    g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (sx * sc).toFixed(3) + ' ' + sc.toFixed(3) + ')');
    g.setAttribute('opacity', Math.max(0, Math.min(1, op)).toFixed(2));
    (g._sub || []).forEach(function (q) { q[0].setAttribute('transform', 'translate(' + q[1] + ' ' + q[2] + ') scale(' + (sx < 0 ? -1 : 1) + ' 1)'); });
  }
  /* Energieträger: Schritt, Zielzeile (Mitte zwischen Zeilen), Chips [Text vorher, nachher, Farbe vorher, nachher, Breite, Rand rechts, Versatz y] */
  var GTK = {
    1: { r: 1, e: 44, L: [['ATP', 'ADP', CC.atp, CC.gr, 66, 0]], col: 'a' },
    3: { r: 3, e: 67, L: [['ATP', 'ADP', CC.atp, CC.gr, 66, 0]], col: 'a' },
    6: { r: 5, e: 78.5, L: [['2 NAD^+', '2 NADH', CC.gr, C.nadph, 78, -18], ['2 P_i', '', CC.gr, CC.gr, 58, 18]], col: 'g' },
    7: { r: 6, e: 78.5, L: [['2 ADP', '2 ATP', CC.gr, CC.atp, 74, 0]], col: 'a' },
    10: { r: 9, e: 55.5, L: [['2 ADP', '2 ATP', CC.gr, CC.atp, 74, 0]], col: 'a' }
  };

  function GlyAnim(box) {
    var S = {}, svg, dyn, t = 0, play = true, speed = 0.35, lastTs = null, lastStep = -1, drag = false, TG = G.T, ev = G.ev, o = G.o;
    box.innerHTML =
      '<div class="pa">' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg id="pa-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animation der Glykolyse im Cytosol"></svg></div>' +
      '<div class="pa-steps" id="pa-steps" role="group" aria-label="Schritte">' + GST.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + T(s[0]) + '">' + (i === GST.length - 1 ? '✓' : i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="Voriger Schritt">‹</button><button type="button" class="tbtn pa-play" id="pa-play">Pause</button><button type="button" class="tbtn" id="pa-next" aria-label="Nächster Schritt">›</button>' +
      '<select class="sel" id="pa-speed" aria-label="Tempo (Geschwindigkeit)"><option value="0.35" selected>1×</option><option value="0.525">1,5×</option><option value="0.7">2×</option><option value="1.05">3×</option></select></div>' +
      '<input type="range" id="pa-r" min="0" max="' + TG.toFixed(2) + '" step="0.01" value="0" aria-label="Zeitleiste">' +
      '<div class="pa-leg" id="pa-leg" role="group" aria-label="Legende">' + GLEG.map(function (l, i) { return '<button type="button" class="pa-lb" data-l="' + i + '" aria-pressed="false" aria-label="' + l[5] + '"><span class="pa-sym pa-' + l[1] + '" style="background:' + l[2] + ';color:' + l[3] + '">' + html(l[4]) + '</span></button>'; }).join('') + '</div>' +
      '<p class="pa-leg-info" id="pa-leg-info" aria-live="polite">Tippe auf ein Symbol, um den Namen zu sehen.</p>' +
      '<p class="pa-tip">Vereinfacht: Gezeigt wird ein Molekül pro Weg, nach der Spaltung steht ×2 für beide C₃-Moleküle. G6P/F6P = Glucose-/Fructose-6-phosphat, FBP = Fructose-1,6-bisphosphat, DHAP = Dihydroxyacetonphosphat, GAP = Glycerinaldehyd-3-phosphat, BPG = Bisphosphoglycerat, PG = Phosphoglycerat, PEP = Phosphoenolpyruvat. Die Enzyme stehen in der Beschreibung oben.</p>' +
      '</div>';
    if (window.I18N) I18N.dom(box);
    svg = box.querySelector('#pa-svg');
    var $ = function (id) { return box.querySelector('#' + id); };
    function chipRow(parent, items, cy, size) {
      var ws = items.map(function (it) { return width(it[0], size, 800) + 30; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + 34 * (items.length - 1), x = (W - tot) / 2;
      items.forEach(function (it, i) {
        el('rect', { x: x, y: cy - 17, width: ws[i], height: 34, rx: 17, fill: it[1] }, parent);
        ctext(parent, x + ws[i] / 2, cy, it[0], size, '#fff', 800);
        x += ws[i];
        if (i < items.length - 1) { ctext(parent, x + 17, cy, '+', 24, C.mute, 700); x += 34; }
      });
    }
    function build() {
      var k, y1 = GY(1), y5 = GY(5), y10 = GY(10);
      svg.setAttribute('viewBox', '0 ' + Y0 + ' ' + W + ' ' + (H + 36));
      el('rect', { y: Y0, width: W, height: H + 36, fill: '#EAF2F7' }, svg);
      headPill(svg, 'Glykolyse im Cytosol', 'pro Glucose', '#EAF2F7');
      el('line', { x1: GX, y1: y1, x2: GX, y2: y10, stroke: GRAY, 'stroke-width': 3, 'stroke-dasharray': '3 8', 'stroke-linecap': 'round' }, svg);
      S.arcs = [[y1, y5], [y5, y10]].map(function (a) { return el('line', { x1: GX, y1: a[0], x2: GX, y2: a[1], stroke: PH[0], 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, svg); });
      [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (s) { el('path', { d: 'M-8 -6 L8 -6 L0 7 Z', fill: GRAY, transform: 'translate(' + GX + ' ' + GR(s).toFixed(1) + ')' }, svg); });
      /* Phasen rechts, gleiche linke Kante = gleicher Abstand zum Weg */
      S.pillR = []; S.pillX = 560;
      [['1. Vorbereitung', GY(3)], ['2. Ertrag', GY(8)]].forEach(function (l, i) {
        var w = width(l[0], 15, 800) + 26;
        S.pillR.push(el('rect', { x: S.pillX, y: l[1] - 15, width: w, height: 30, rx: 15, fill: PH[0], stroke: '#6E0F0A', 'stroke-width': 0 }, svg));
        ctext(svg, S.pillX + w / 2, l[1], l[0], 15, '#fff', 800);
      });
      S.lab = GLAB.map(function (s, i) { var tx = ctext(svg, 0, GY(i + 1), s, 16, C.ink, 800); tx._p.cx = 232 - width(s, 16, 800) / 2; tx._s = null; setC(tx, s); return tx; });
      S.lab5 = ctext(svg, 232 - width(GLAB5, 16, 800) / 2, GY(5), GLAB5, 16, C.ink, 800);
      el('rect', { x: 0, y: 548, width: W, height: 64, fill: '#FFFFFF' }, svg);
      el('line', { x1: 0, y1: 548, x2: W, y2: 548, stroke: '#DDE3E0' }, svg);
      var items = [['C-Atom', 8, CC.c, ''], ['Phosphat', 10, CC.p, 'P'], ['ATP / ADP', 0, CC.atp, ''], ['NADH', 0, C.nadph, '']], tw = items.map(function (it) { return width(it[0], 14.5, 600); }), sum = 0, x0, gap;
      items.forEach(function (it, i) { it[1] = it[1] || 8; sum += it[1] * 2 + 10 + tw[i]; });
      gap = (W - 56 - sum) / (items.length - 1); x0 = 28;
      items.forEach(function (it, i) {
        var g = el('g', { transform: 'translate(' + (x0 + it[1]) + ' 580)' }, svg);
        el('circle', { r: it[1], fill: it[2] }, g);
        if (it[3]) ctext(g, 0, 0, it[3], 11, '#fff', 800);
        text(svg, x0 + it[1] * 2 + 10, 585, it[0], 14.5, C.ink, 600);
        x0 += it[1] * 2 + 10 + tw[i] + gap;
      });
      /* Zähler unter den Phasen */
      function tag(py, dy, w, fill) { var g = el('g', { opacity: 0 }, svg); el('rect', { x: S.pillX, y: py + dy - 12, width: w, height: 24, rx: 12, fill: fill }, g); g._t = ctext(g, S.pillX + w / 2, py + dy, 'x', 13.5, '#fff', 800); g._w = w; return g; }
      S.tAtp = tag(GY(3), 40, 84, CC.atp); S.tNad = tag(GY(8), 40, 100, C.nadph); S.tAt2 = tag(GY(8), 70, 84, CC.atp);
      dyn = el('g', {}, svg);
      S.act = el('g', { opacity: 0 }, dyn); S.actC = el('circle', { r: 60, 'fill-opacity': 0.28, 'stroke-width': 3, 'stroke-dasharray': '5 5' }, S.act);
      S.m = el('g', { opacity: 0 }, dyn); S.m2 = el('g', { opacity: 0 }, dyn);
      /* C=O-Markierung: wandert bei der Isomerisierung (G6P → F6P) von C1 nach C2 */
      S.co = el('g', { opacity: 0 }, dyn); S.coL = el('line', { stroke: '#D65A4A', 'stroke-width': 3, 'stroke-linecap': 'round' }, S.co); S.coC = el('circle', { r: 7, fill: '#D65A4A' }, S.co); ctext(S.co, 0, 0, 'O', 9.5, '#fff', 800);
      S.tok = {};
      [1, 3, 6, 7, 10].forEach(function (i) { S.tok[i] = GTK[i].L.map(function (q) { return pill(dyn, q[4], 28, q[2], q[0], 15); }); });
      S.h2o = pill(dyn, 74, 28, CC.gr, '2 H_2O', 15);
      /* Bilanz */
      S.bil = el('g', { opacity: 0 }, svg);
      el('rect', { x: 30, y: 120, width: 660, height: 268, rx: 22, fill: '#FFFFFF', 'fill-opacity': 1, stroke: '#CBD5D1', 'stroke-width': 2 }, S.bil);
      ctext(S.bil, 360, 154, 'Bilanz pro Glucose', 22, C.ink, 800);
      chipRow(S.bil, [['1 Glucose', CC.c], ['2 NAD^+', CC.gr], ['2 ADP + 2 P_i', CC.atp]], 204, 17);
      el('path', { d: 'M360 232 L360 260 M348 250 L360 262 L372 250', fill: 'none', stroke: C.mute, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.bil);
      chipRow(S.bil, [['2 Pyruvat', CC.c], ['2 NADH', C.nadph], ['2 ATP', CC.atp]], 304, 17);
      ctext(S.bil, 360, 358, 'Netto: 4 ATP gebildet − 2 ATP investiert', 15, C.mute, 700);
    }
    function setT(tt) {
      tt = ((tt % TG) + TG) % TG; t = tt;
      var i, s = 0, f, y, a, b;
      for (i = GST.length - 1; i >= 0; i--) if (tt >= G.gs[i]) { s = i; break; }
      if (s !== lastStep) {
        lastStep = s;
        $('pa-n').textContent = s === GST.length - 1 ? '✓' : s + 1;
        $('pa-t').textContent = T(GST[s][0]); $('pa-d').innerHTML = T(GST[s][1]);
        var bs = box.querySelectorAll('#pa-steps button');
        for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-current', i === s ? 'step' : 'false');
      }
      var bo = seg(tt, G.gs[6], G.gs[6] + 0.6) * (1 - seg(tt, TG - 0.9, TG - 0.3));
      S.bil.setAttribute('opacity', bo.toFixed(2));
      dyn.setAttribute('opacity', ((1 - 0.9 * bo) * (1 - seg(tt, TG - 0.7, TG))).toFixed(2));
      /* Beschriftungen erscheinen, sobald das Molekül den Zustand erreicht */
      for (i = 0; i < 10; i++) S.lab[i].setAttribute('opacity', (0.45 + 0.55 * seg(tt, G.lab[i] - 0.3, G.lab[i])).toFixed(2));
      S.lab[4].setAttribute('opacity', (tt < ev[5] ? 0.45 + 0.55 * seg(tt, G.lab[4] - 0.3, G.lab[4]) : 0).toFixed(2));
      S.lab5.setAttribute('opacity', seg(tt, ev[5], ev[5] + 0.3).toFixed(2));
      /* Hauptkette: Form nach Ereigniszeit */
      var fm = tt < ev[1] ? [6, 0, 0, 0, 0, ''] : tt < ev[3] ? [6, 0, 1, 0, 0, ''] : tt < ev[4] ? [6, 1, 1, 0, 0, ''] : [3, 0, 1, 0, 0, ''];
      var bd = tt >= o.m0 + 0.4 ? '×2' : '';
      if (tt >= ev[4]) {
        if (tt >= ev[6]) fm = [3, 1, 1, 0, 0, '×2'];
        if (tt >= ev[7]) fm = [3, 0, 1, 0, 0, '×2'];
        if (tt >= ev[8]) fm = [3, 0, 0, 1, 0, '×2'];
        if (tt >= ev[9]) fm = [3, 0, 0, 1, 1, '×2'];
        if (tt >= ev[10]) fm = [3, 0, 0, 0, 0, '×2'];
        if (tt < ev[6]) fm[5] = bd;
      }
      setCh(S.m, fm[0], fm[1], fm[2], fm[3], fm[4], fm[5]);
      y = lin(tt, G.ky);
      var sp = ez(seg(tt, ev[4], ev[4] + 0.6)), mg = ez(seg(tt, o.m0, o.m1)), mx = tt < ev[4] ? 0 : (22.5 + 15.5 * sp) * (1 - mg);
      var pp = ev[1] ? 0 : 0, pops = 0, k;
      [1, 2, 3, 4, 6, 7, 8, 9, 10].forEach(function (e) { var u = seg(tt, ev[e], ev[e] + 0.4); if (u > 0 && u < 1) pops = Math.max(pops, 0.14 * Math.sin(Math.PI * u)); });
      putG(S.m, GX + mx, y[1], y[2], 1, 1 + pops);
      setCh(S.m2, 3, 1, 0, 0, 0, '');
      var fl = 1 - 2 * ez(seg(tt, o.tpi, o.tpi + 0.6)), m2x = -(22.5 + 15.5 * sp) * (1 - mg);
      putG(S.m2, GX + m2x, y[1], (tt >= ev[4] ? 1 : 0) * (1 - seg(tt, o.m1 - 0.25, o.m1)) * y[2], fl === 0 ? 0.01 : fl, 1);
      var cu = ez(seg(tt, ev[2] - 0.45, ev[2] + 0.55)), cx = -37.5 + 15 * cu, cy = -17 - 7 * Math.sin(Math.PI * cu), cl = 0;
      S.coL.setAttribute('x1', cx); S.coL.setAttribute('x2', cx); S.coL.setAttribute('y1', -5); S.coL.setAttribute('y2', cy + 4);
      S.coC.setAttribute('cx', cx); S.coC.setAttribute('cy', cy);
      S.co.lastChild.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')');
      S.co.setAttribute('transform', 'translate(' + (GX + mx).toFixed(1) + ' ' + y[1].toFixed(1) + ') scale(' + (1 + pops).toFixed(3) + ')');
      S.co.setAttribute('opacity', (Math.max(0, Math.min(1, y[2])) * (1 - seg(tt, ev[4] - 0.35, ev[4]))).toFixed(2));
      /* Energieträger */
      var act = 0, ac = null, acol = null;
      Object.keys(GTK).forEach(function (key) {
        var d = GTK[key], a0 = G.tk[key], e = ev[key], ry = GR(d.r), fin = ez(seg(tt, a0 + 0.2, a0 + 0.9)), fout = ez(seg(tt, a0 + 1.7, a0 + 2.4)), op = seg(tt, a0 + 0.2, a0 + 0.5) * (1 - seg(tt, a0 + 2.1, a0 + 2.4)), after = tt >= e;
        d.L.forEach(function (q, j) {
          var g = S.tok[key][j], dock = GX + d.e + 4 + q[4] / 2, x = GSP + (dock - GSP) * (fin - fout);
          setTok(g, after ? (q[1] || q[0]) : q[0], q[4], after ? q[3] : q[2]);
          put(g, [x, ry + q[5], (after && !q[1]) ? 0 : op]);
        });
        if (tt >= a0 + 0.9 && tt < a0 + 1.7) {
          act = Math.min(seg(tt, a0 + 0.9, a0 + 1.1), 1 - seg(tt, a0 + 1.5, a0 + 1.7)); ac = [GX + d.e + 2, ry]; acol = d.col === 'g' ? ['#8ADBA8', C.nadph] : ['#F5B93A', '#E39A1B'];
        }
      });
      if (ac) { S.act.setAttribute('transform', 'translate(' + ac[0].toFixed(1) + ' ' + ac[1].toFixed(1) + ')'); S.actC.setAttribute('r', (57 + 3 * Math.sin(tt * 9)).toFixed(1)); S.actC.setAttribute('fill', acol[0]); S.actC.setAttribute('stroke', acol[1]); S.act.setAttribute('opacity', act.toFixed(2)); }
      else S.act.setAttribute('opacity', 0);
      var wu = seg(tt, ev[9], ev[9] + 0.9);
      put(S.h2o, [GX + 55.5 + 4 + 37 + (GSP - (GX + 96.5)) * ez(wu), GR(8), seg(tt, ev[9], ev[9] + 0.2) * (1 - seg(tt, ev[9] + 0.6, ev[9] + 0.9))]);
      /* Phasen */
      [[0.3, o.m0], [o.m0, o.end + 0.2]].forEach(function (w, i) {
        var op = seg(tt, w[0], w[0] + 0.4) * (1 - seg(tt, w[1] - 0.4, w[1]));
        S.arcs[i].setAttribute('opacity', (0.85 * op).toFixed(2));
        S.pillR[i].setAttribute('stroke-width', (4 * op).toFixed(1));
      });
      function ctr(g, txt, on) { g.setAttribute('opacity', on.toFixed(2)); if (txt) setC(g._t, txt); }
      ctr(S.tAtp, tt >= ev[3] ? '−2 ATP' : '−1 ATP', seg(tt, ev[1], ev[1] + 0.4));
      ctr(S.tNad, '+2 NADH', seg(tt, ev[6], ev[6] + 0.4));
      ctr(S.tAt2, tt >= ev[10] ? '+4 ATP' : '+2 ATP', seg(tt, ev[7], ev[7] + 0.4));
      if (!drag) $('pa-r').value = tt;
    }
    function stepOfG(x) { var i; for (i = GST.length - 1; i >= 0; i--) if (x >= G.gs[i]) return i; return 0; }
    function setPlay(p) { play = p; $('pa-play').textContent = p ? T('Pause') : T('Weiter'); lastTs = null; }
    function jump(i) { i = Math.max(0, Math.min(GST.length - 1, i)); setT(G.gs[i] + 0.01); }
    box._tlCh = function () { return G.gs.slice(1); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!play);
      else if (b.id === 'pa-next') { var c0 = stepOfG(t); jump(c0 + 1 >= GST.length ? 0 : c0 + 1); }
      else if (b.id === 'pa-prev') { var s1 = stepOfG(t); jump(t - G.gs[s1] > 1.5 ? s1 : s1 - 1); }
      else if (b.hasAttribute('data-s')) jump(parseInt(b.getAttribute('data-s'), 10));
      else if (b.hasAttribute('data-l')) {
        var l = GLEG[parseInt(b.getAttribute('data-l'), 10)], on = b.getAttribute('aria-pressed') !== 'true', all = box.querySelectorAll('.pa-lb'), j;
        for (j = 0; j < all.length; j++) all[j].setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        $('pa-leg-info').innerHTML = on ? '<b>' + T(l[5]) + '</b>: ' + T(l[6]) : T('Tippe auf ein Symbol, um den Namen zu sehen.');
      }
    });
    $('pa-speed').addEventListener('change', function () { speed = parseFloat(this.value); });
    var r = $('pa-r');
    r.addEventListener('input', function () { drag = true; setT(parseFloat(r.value)); });
    r.addEventListener('change', function () { drag = false; });
    r.addEventListener('pointerup', function () { drag = false; });
    function frame(ts) {
      if (!box.isConnected) return;
      var vis = box.offsetParent !== null && !document.hidden;
      if (play && vis && lastTs != null) setT(t + Math.min(0.1, (ts - lastTs) / 1000) * speed);
      lastTs = vis ? ts : null;
      requestAnimationFrame(frame);
    }
    build(); setT(0);
    box._pa = { S: S, setT: setT, svg: svg, G: G };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false);
    requestAnimationFrame(frame);
  }

  function mc(q, opts, a, why) { return { q: q, o: opts, a: a, why: why }; }
  var ps = {
    id: 'photosynthese', type: 'anim', name: 'Lichtreaktion der Fotosynthese', sub: 'Elektronentransportkette in der Thylakoidmembran',
    intro: 'Die Lichtreaktion wandelt Lichtenergie in chemische Energie um. Die Zahlen gelten pro Elektronenpaar.',
    bil: { basis: 'pro Elektronenpaar (nicht-zyklischer Fluss)', rein: ['4 Photonen', '1 H₂O|1', '1 NADP⁺|2', '1 H⁺', 'ca. 1,3 ADP|3', 'ca. 1,3 Pᵢ|3'], raus: ['½ O₂|1', '1 NADPH|2', 'ca. 1,3 ATP|3'] },
    bilC: { basis: 'pro Elektronenpaar (zyklischer Fluss)', rein: ['2 Photonen', 'ca. 0,9 ADP|3', 'ca. 0,9 Pᵢ|3'], raus: ['ca. 0,9 ATP|3', '0 NADPH', '0 O₂'] },
    facts: [
      'Pro Elektron arbeiten zwei Photosysteme nacheinander (Z-Schema): PS II (P680) und PS I (P700). Jedes absorbiert pro Elektron ein Photon, für ein Elektronenpaar sind es also 4 Photonen.',
      'Der Mn₄CaO₅-Cluster von PS II spaltet Wasser auf der Lumenseite. Ein O₂ entsteht erst nach 4 Photonen (Kok-Zyklus): 2 H₂O → O₂ + 4 H⁺ + 4 e⁻.',
      'Plastochinon (PQ) ist ein beweglicher Träger in der Membran und nimmt 2 e⁻ und 2 H⁺ auf. Plastocyanin (Lumen) und Ferredoxin (Stroma) tragen nur je 1 Elektron.',
      'Der Q-Zyklus des Cytochrom b₆f bringt pro Elektronenpaar netto 4 H⁺ ins Lumen. Zusammen mit der Wasserspaltung sind es 6 H⁺ pro Elektronenpaar.',
      'Die ATP-Synthase ist ein Rotationsmotor: H⁺ strömen durch die a-Untereinheit, jedes H⁺ dreht den c-Ring um 1/14 Umdrehung. Der c-Ring dreht die γ-Welle, die in F₁ gegen α₃β₃ läuft. Pro 120° wechseln die drei β-Zentren (offen → lose → fest, Bindungswechsel-Mechanismus) und es entsteht 1 ATP.',
      'Im Chloroplasten hat der c-Ring 14 Untereinheiten: 14 H⁺ pro Umdrehung für 3 ATP, also ca. 4,7 H⁺ pro ATP. 6 H⁺ drehen den Ring um 154°, das ergibt ca. 1,3 ATP pro Elektronenpaar.',
      'Im Licht beträgt der pH im Lumen ca. 5 bis 6, im Stroma ca. 8. Beim Chloroplasten besteht die protonenmotorische Kraft fast nur aus dem pH-Gradienten.',
      'Der Calvin-Zyklus braucht ATP : NADPH = 3 : 2 (1,5). Die lineare Kette liefert ca. 1,3 ATP pro NADPH (6 H⁺ ÷ ca. 4,7 H⁺ pro ATP). Die Lücke füllt der zyklische Elektronenfluss um PS I, der nur ATP bildet, ohne NADPH und ohne O₂.',
      'Zyklischer Fluss: P700* → Fd → PQ → Cyt b₆f → PC → P700. Pro Elektronenpaar gelangen 4 H⁺ ins Lumen (ca. 0,9 ATP). PS II und die Wasserspaltung sind nicht beteiligt, NADP⁺ wird nicht reduziert.'
    ],
    qs: [
      mc('Wo entsteht der Sauerstoff der Fotosynthese?', ['Bei der Wasserspaltung an Photosystem II', 'An Photosystem I', 'Im Calvin-Zyklus', 'An der ATP-Synthase'], 0, 'Der Mn₄CaO₅-Cluster von PS II oxidiert Wasser auf der Lumenseite.'),
      mc('Wie viele Photonen sind für ein O₂-Molekül nötig?', ['2', '4', '8', '12'], 2, 'Vier Elektronen, jedes durchläuft zwei Photosysteme: 4 × 2 = 8 Photonen.'),
      mc('Welcher Träger bringt die Elektronen vom Cytochrom b₆f zu Photosystem I?', ['Plastochinon', 'Plastocyanin', 'Ferredoxin', 'Cytochrom c'], 1, 'Plastocyanin ist ein kupferhaltiges Protein im Lumen und trägt je 1 Elektron.'),
      mc('Wohin gibt Photosystem I seine Elektronen zuerst ab?', ['An Plastochinon', 'An Plastocyanin', 'An Ferredoxin', 'An Wasser'], 2, 'Ferredoxin (Stroma) übergibt sie dann an die Ferredoxin-NADP⁺-Reduktase (FNR).'),
      mc('Welches Enzym bildet NADPH?', ['ATP-Synthase', 'Ferredoxin-NADP⁺-Reduktase (FNR)', 'Cytochrom b₆f', 'RubisCO'], 1, 'FNR überträgt 2 e⁻ von Ferredoxin und 1 H⁺ auf NADP⁺.'),
      mc('Was nimmt Plastochinon bei der Reduktion zu PQH₂ auf?', ['1 e⁻ und 1 H⁺', '2 e⁻ und 2 H⁺ aus dem Stroma', '2 e⁻ und 2 H⁺ aus dem Lumen', '4 e⁻'], 1, 'PQ + 2 e⁻ + 2 H⁺ (Stroma) → PQH₂.'),
      mc('Wo sammeln sich die Protonen an?', ['Im Stroma', 'Im Thylakoidlumen', 'Im Intermembranraum', 'Im Cytosol'], 1, 'Wasserspaltung und Cytochrom b₆f geben H⁺ ins Lumen ab, das dadurch sauer wird.'),
      mc('Auf welcher Seite der Membran sitzt F₁ der ATP-Synthase?', ['Lumenseite', 'Stromaseite', 'Mitten in der Membran', 'Im Zellkern'], 1, 'F₁ ragt ins Stroma und bildet dort ATP.'),
      mc('Wie viele ATP entstehen bei einer vollen Drehung (360°) der γ-Welle in F₁?', ['1', '2', '3', '14'], 2, 'Pro 120° durchlaufen die drei β-Zentren einen Zustandswechsel und setzen je ein ATP frei: 3 ATP pro Umdrehung.'),
      mc('Wie viele H⁺ gelangen pro Elektronenpaar insgesamt ins Lumen?', ['2', '4', '6', '12'], 2, '2 H⁺ aus der Wasserspaltung und 4 H⁺ vom Q-Zyklus des Cytochrom b₆f.'),
      mc('Warum reicht die lineare Elektronentransportkette allein nicht für den Calvin-Zyklus?', ['Es entsteht kein NADPH', 'Das ATP : NADPH-Verhältnis ist mit ca. 1,3 zu niedrig', 'Es entsteht zu viel O₂', 'Photosystem II fehlt'], 1, 'Der Calvin-Zyklus braucht 3 ATP pro 2 NADPH (1,5). Der zyklische Elektronenfluss um PS I liefert zusätzliches ATP.'),
      mc('Was unterscheidet den zyklischen vom linearen Elektronenfluss?', ['Es entsteht mehr NADPH', 'Es entsteht nur ATP, kein NADPH und kein O₂', 'Photosystem II ist beteiligt', 'Es wird kein Licht benötigt'], 1, 'Beim zyklischen Fluss kehren die Elektronen von PS I über Fd, PQ und Cyt b₆f zu PS I zurück. Es gibt keine Wasserspaltung und kein NADPH.'),
      mc('Was geschieht mit P680, nachdem es durch ein Photon angeregt wurde und ein Elektron abgegeben hat?', ['Es wird durch Elektronen aus der Wasserspaltung wieder reduziert', 'Es bleibt als P680⁺ dauerhaft oxidiert', 'Es nimmt Elektronen von Plastocyanin auf', 'Es wird zu P700'], 0, 'P680⁺ ist stark oxidierend und entzieht dem Wasserspaltungskomplex Elektronen.')
    ],
    pairs: [
      { title: 'Bauteile und Aufgaben', hint: 'Welche Aufgabe hat das Bauteil?', rows: [['Photosystem II', 'spaltet Wasser'], ['Cytochrom b₆f', 'bringt H⁺ ins Lumen'], ['Photosystem I', 'reduziert Ferredoxin'], ['FNR', 'bildet NADPH'], ['ATP-Synthase', 'bildet ATP']] },
      { title: 'Elektronenträger', hint: 'Zwischen welchen Bauteilen pendelt der Träger?', rows: [['Plastochinon', 'PS II → Cyt b₆f'], ['Plastocyanin', 'Cyt b₆f → PS I'], ['Ferredoxin', 'PS I → FNR']] },
      { title: 'Zahlen', hint: 'Welcher Wert passt?', rows: [['Photonen pro Elektronenpaar', '4'], ['H⁺ ins Lumen pro Elektronenpaar', '6 H⁺'], ['H⁺ pro ATP (Chloroplast)', 'ca. 4,7 H⁺'], ['ATP pro Elektronenpaar', 'ca. 1,3 ATP'], ['Photonen pro O₂', '8']] }
    ],
    modes: ['pairs0', 'pairs1', 'pairs2']
  };
  window.PATHWAYS = (window.PATHWAYS || []).concat([ps]);

  /* ================= Lichtreaktion neu: gleiche Hülle wie die Atmungskette (Sprecher, Zoom, Bilanzkarte, „Wie geht es weiter?“) ================= */
  var LVO = [10.16, 7.05, 5.25, 6.50, 5.59, 6.61, 6.84, 6.09, 6.87, 6.53], LZD = 3590, LCAP = [0.03, 0.25, 0.59, 0.99, 1.08, 1.24, 1.89, 1.98];
  var LRATE = [1.31, 2.12, 1.66, 1.62, 2.21, 2.37, 3.97, 1.18, 2.0];
  var LRATE_EN = [1.38, 2.17, 1.75, 1.57, 2.19, 2.3, 4.08, 1.17, 2.0];
  var LVO_EN = [11.00, 6.71, 5.20, 6.16, 5.83, 6.71, 7.11, 5.96, 6.95, 6.77];
  var LPAN = [[0, 0, 0], [11.0, 0, 0], [12.2, 60, 0], [14.4, 60, 0], [15.6, 170, 0], [19.8, 170, 0], [21.0, 260, 0], [25.6, 260, 0], [26.8, 300, 0]];
  var LGS = [0, 3.4, 7.6, 11.6, 15.0, 20.4, 26.4, 35.4, 38.4], LTT = 47;
  var LSTEPS = STEPS.slice(0, 7).map(function (s) { return [s[2], s[3]]; }).concat([
    ['Bilanz pro Elektronenpaar', '<b>4 Photonen</b>, <b>H₂O</b> und <b>NADP⁺</b> ergeben <b>½ O₂</b>, <b>1 NADPH</b> und ca. <b>1,3 ATP</b>.'],
    ['Wie geht es weiter?', '<b>ATP</b> und <b>NADPH</b> gehen ins Stroma zum <b>Calvin-Zyklus</b>. Der <b>Sauerstoff</b> verlässt das Blatt.']]);
  /* O₂ bleibt in seiner Kapsel und steht am Ende mittig über dem Chloroplasten */
  var LRHO = { lab: [['Stroma', [236, 362], 600], ['Thylakoid', [180, 236], 600], ['raus aus dem Blatt', [180, 146], 5600, 'sa-hl2']],
    tag: [['Calvin-Zyklus', [190, 336], 3000]], fl: [[2, [150, 326], 1300], [1, [230, 326], 1500], [0, [180, 172], 4200, 1]] };
  /* Rahmen der Lichtreaktion: immer um das ganze Teil mit etwas Abstand; die ATP-Synthase wird als Ganzes markiert (nicht c-Ring oder F₁ einzeln) */
  var LRING = { ps2: [32, 194, 126, 134, 24], water: [60, 162, 70, 80, 22], b6f: [237, 222, 106, 106, 24], ps1: [392, 222, 121, 106, 24], fnr: [482, 372, 76, 48, 16], atp: [559, 226, 146, 224, 32] };
  LRING.cring = LRING.f1 = LRING.beta = LRING.atp;
  function lrBox(key, PQ, PC, FD) {
    if (key === 'pq') return [PQ[0] - 41, PQ[1] - 21, 82, 42, 21];
    if (key === 'pc' || key === 'fd') { var q = key === 'pc' ? PC : FD; return [q[0] - 27, q[1] - 27, 54, 54, 27]; }
    return LRING[key] || ringBox(key, PQ, PC, FD);
  }
  function LAnim2(box) {
    var S, svg, dyn, CTX = {}, DE = !(window.I18N && I18N.lang === 'en'), PA = window.PhotoAnim;
    if (PA.voice) {
      var LV = DE ? { vo: LVO, zd: LZD, cap: LCAP, w: ['Was', 'passiert', 'eigentlich', 'in', 'der', 'Lichtreaktion', 'der', 'Photosynthese?'], atp: [7.06, 7.27, 7.48], atpO: 9.73, nad: [8.53, 8.74], nadO: 9.82 }
        : { vo: LVO_EN, zd: 3650, cap: [0.03, 0.16, 0.67, 1.08, 1.18, 1.31, 1.5, 1.98, 2.08], w: ['What', 'actually', 'happens', 'in', 'the', 'light', 'reactions', 'of', 'photosynthesis?'], atp: [8.86, 9.07, 9.28], atpO: 10.6, nad: [9.9, 10.11], nadO: 10.7 };
      box._vo = PA.voice(DE ? 'lr-de' : 'lr-en', LV.vo);
      box._zd = function () { return box._vo.on() ? LV.zd : 500; };
      box._pops = function () { return !box._vo.on() ? null : [{ label: 'ATP', fill: '#F2B01E', stroke: '#B7791F', ink: '#3A2900', w: 50, h: 24, fs: 13, k: window.__LS ? 0.55 : 1, t: LV.atp, out: LV.atpO, pos: window.__LS ? [[0.2, 0.72], [0.32, 0.76], [0.44, 0.72]] : [[0.3, 0.62], [0.5, 0.68], [0.7, 0.62]] },
        { label: 'NADPH', fill: '#1F9D55', stroke: '#157A41', ink: '#fff', w: 66, h: 24, fs: 13, k: window.__LS ? 0.55 : 1, t: LV.nad, out: LV.nadO, pos: window.__LS ? [[0.26, 0.87], [0.42, 0.87]] : [[0.42, 0.84], [0.66, 0.84]] }]; };
      box._cap = function () { return !box._vo.on() ? null : { w: LV.w, t: LV.cap, hi: 5 }; };
      box._lead = 1100;
    }
    box._rest = 800;
    box._onFull = function (f) { if (!S) return; S.full = f; if (box._pa) box._pa.setT(box._pa.cfg ? parseFloat(box.querySelector('#pa-r').value) || 0 : 0); };
    function riding(tt, kf, off) { var p = track(tt, kf); return [p[0] + off[0], p[1] + off[1], 1]; }
    function setLabel(g, s, w) {
      if (g._cur === s && g._w === w) return; g._cur = s; g._w = w; setC(g._t, s);
      if (w) { g._r.setAttribute('width', w); g._r.setAttribute('x', -w / 2); }
    }

    function hideDyn() {
      [].concat(S.ph, S.hp, S.sp, S.we, S.e, [S.water, S.o2, S.pq, S.pc, S.fd, S.nadp, S.adp, S.atpP]).forEach(function (g) { g.setAttribute('opacity', 0); });
      S.fnrG.setAttribute('opacity', 1);
    }
    /* Lumen-Protonen: sammeln sich, strömen später durch die a-Untereinheit auf den c-Ring */
    function protons(tt, idx, flow, t0s) {
      var phi = 0, n = 0;
      idx.forEach(function (j, k) {
        var s0 = SLOT[j], sp = HSPAWN[j], t0 = t0s[k], bx = s0[0] + 3 * Math.sin(tt * 1.9 + j * 2), by = s0[1] + 3 * Math.cos(tt * 1.6 + j), pp, f0 = flow[k], sc = 1;
        phi += STEP_DEG * ez(seg(tt, f0 + 2.2, f0 + 2.9));
        if (tt < t0) pp = [sp[0], sp[1], 0];
        else if (tt < f0) {
          var u = ez(seg(tt, t0, t0 + (j < 2 ? 0.7 : 1.6)));
          pp = [sp[0] + (bx - sp[0]) * u, sp[1] + (by - sp[1]) * u, tt < t0 + 0.1 ? (tt - t0) / 0.1 : 1];
          sc = pop(tt, t0);
          if (u >= 1) n++;
        } else {
          var rs = HREST[k % HREST.length]; /* nach der ATP-Synthase bleiben die H⁺ im Stroma: sie werden nicht verbraucht */
          pp = track(tt, [[f0, bx, by, 1], [f0 + 1.4, 664, 226, 1], [f0 + 1.8, 664, 262, 1], [f0 + 2.2, 648, 300, 1], [f0 + 2.9, 648, 300, 1], [f0 + 3.3, 690, 318, 1], [f0 + 3.9, rs[0], rs[1], 1]]);
          if (tt < f0 + 1.4) n += 0.5;
        }
        put(S.hp[j], pp, sc);
      });
      return { phi: phi, n: n };
    }
    /* c-Ring und die drei β-Zentren; phi = Drehwinkel in Grad. Jedes β-Zentrum durchläuft offen → lose → fest (u = 0..3) */
    function motor(phi) {
      S.cs.forEach(function (c, k) {
        var th = (k * STEP_DEG + phi) * Math.PI / 180, cs = Math.cos(th);
        c.setAttribute('cx', (621 + 24 * Math.sin(th)).toFixed(1));
        c.setAttribute('r', (5.2 * (0.7 + 0.3 * cs)).toFixed(2));
        c.setAttribute('opacity', cs > 0 ? (0.4 + 0.6 * cs).toFixed(2) : 0);
      });
      S.site.forEach(function (g, k) {
        var u = (((SBASE[k] + phi / 120) % 3) + 3) % 3, h, col, w, a = g.c[2] * Math.PI / 180, ix = g.c[0] - 6 * Math.cos(a), iy = g.c[1] - 6 * Math.sin(a);
        if (u < 1) { h = 40 - 18 * ez(u); col = mix(BETA[0], BETA[1], ez(u)); }
        else if (u < 2) { h = 22 - 18 * ez(u - 1); col = mix(BETA[1], BETA[2], ez(u - 1)); }
        else if (u < 2.7) { h = 4; col = BETA[2]; }
        else { w = ez((u - 2.7) / 0.3); h = 4 + 36 * w; col = mix(BETA[2], BETA[0], w); }
        g.body.setAttribute('d', pac(g.c[0], g.c[1], 17, g.c[2], h)); g.body.setAttribute('fill', col);
        g.adp.setAttribute('transform', 'translate(' + (ix - 4).toFixed(1) + ' ' + iy.toFixed(1) + ')');
        g.adp.setAttribute('opacity', (seg(u, 0.3, 0.45) * (1 - seg(u, 1.55, 1.75))).toFixed(2));
        g.atp.setAttribute('cx', ix.toFixed(1)); g.atp.setAttribute('cy', iy.toFixed(1));
        g.atp.setAttribute('opacity', (seg(u, 1.6, 1.8) * (1 - seg(u, 2.8, 3.0))).toFixed(2));
      });
    }

    function buildL() {
      el('rect', { x: -400, y: -1400, width: W + 800, height: 1650, fill: C.lumen }, svg);
      S.grad = el('rect', { x: -400, y: -1400, width: W + 800, height: 1650, fill: C.lumenH, opacity: 0 }, svg);
      el('rect', { x: -400, y: 300, width: W + 800, height: 1500, fill: C.stroma }, svg);
      el('rect', { x: -400, y: 250, width: W + 800, height: 50, fill: C.mem }, svg);
      el('line', { x1: -400, y1: 250, x2: W + 400, y2: 250, stroke: C.memLine, 'stroke-width': 2 }, svg);
      el('line', { x1: -400, y1: 300, x2: W + 400, y2: 300, stroke: C.memLine, 'stroke-width': 2 }, svg);
      S.labels = [];
      function lab(x, y, s, size, fill, w, anc) { var q = text(svg, x, y, s, size, fill, w, anc); S.labels.push(q); return q; }
      function clab(cx, cy, s, size, fill, w) { var q = ctext(svg, cx, cy, s, size, fill, w); S.labels.push(q); return q; }
      lab(10, 82, 'Lumen (innen)', 15, C.mute, 700);
      lab(10, 476, 'Stroma (außen)', 15, C.mute, 700);

      S.hl = el('rect', { rx: 16, fill: 'none', stroke: '#F2B600', 'stroke-width': 5, opacity: 0 }, svg);
      S.glow = el('rect', { fill: 'none', 'stroke-width': 11, opacity: 0 }, svg);
      S.ring = el('rect', { fill: 'none', 'stroke-width': 4, opacity: 0 }, svg);
      function cplx(x, w, fill, l1, l2, s1, s2) {
        el('rect', { x: x, y: 230, width: w, height: 90, rx: 18, fill: fill, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
        if (!l2) return clab(x + w / 2, 275, l1, 23, '#fff', 800);
        clab(x + w / 2, 259, l1, s1, '#fff', 800);
        return clab(x + w / 2, 288, l2, s2, '#fff', 700);
      }
      S.p680 = cplx(40, 110, C.ps, 'PS II', 'P680', 25, 18);
      /* Wasserspaltungs-Komplex: kleiner Proteinteil auf der Lumenseite von PS II mit dem Mn₄Ca-Cluster (4 Mangan, 1 Calcium) */
      S.oec = el('g', {}, svg);
      el('rect', { x: 68, y: 202, width: 54, height: 32, rx: 12, fill: '#CFE3F5', stroke: '#4E9AD6', 'stroke-width': 2 }, S.oec);
      S.mn = [[86, 212], [100, 211], [87, 225], [101, 224]].map(function (q) { return el('circle', { cx: q[0], cy: q[1], r: 4.6, fill: '#7B4FA8', stroke: '#fff', 'stroke-width': 1 }, S.oec); });
      S.ca = el('circle', { cx: 111, cy: 218, r: 3.6, fill: '#3FA06A', stroke: '#fff', 'stroke-width': 1 }, S.oec);
      S.oecF = el('circle', { cx: 95, cy: 210, r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 4, opacity: 0 }, svg);
      cplx(245, 90, C.b6f, 'Cyt b_6f');
      S.p700 = cplx(400, 105, C.ps, 'PS I', 'P700', 25, 18);

      /* ATP-Synthase: F0 = c-Ring (14 Untereinheiten) + a-Untereinheit; F1 = Kopf mit 3 β-Zentren, γ-Welle, Stator b */
      var AT = '#B5651D';
      el('rect', { x: 658, y: 236, width: 38, height: 78, rx: 10, fill: AT, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      el('rect', { x: 661, y: 238, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
      el('rect', { x: 661, y: 282, width: 6, height: 30, rx: 3, fill: 'rgba(255,255,255,.4)' }, svg);
      clab(683, 275, 'a', 17, '#fff', 800);
      el('polyline', { points: '677,314 677,346 656,362', fill: 'none', stroke: AT, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      el('rect', { x: 590, y: 236, width: 62, height: 78, rx: 12, fill: C.atp, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      clab(621, 270, 'F_0', 19, '#fff', 800);
      S.cs = []; for (var k = 0; k < 14; k++) S.cs.push(el('circle', { cy: 302, r: 5, fill: '#7A3E08' }, svg));
      el('rect', { x: 617, y: 314, width: 8, height: 14, fill: '#7A3E08' }, svg);
      el('circle', { cx: 621, cy: 372, r: 52, fill: '#F7E6CC', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }, svg);
      el('circle', { cx: 621, cy: 372, r: 7, fill: '#7A3E08' }, svg);
      /* drei β-Zentren als „Mäuler“: Öffnungswinkel und Farbe zeigen offen → lose → fest */
      S.site = [[643.5, 385, 30], [621, 346, -90], [598.5, 385, 150]].map(function (p) {
        var g = { c: p, body: el('path', { fill: BETA[0], stroke: 'rgba(0,0,0,.28)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg) };
        g.adp = el('g', { opacity: 0 }, svg); el('circle', { cx: 0, cy: 0, r: 5.5, fill: '#7F8E95', stroke: '#fff', 'stroke-width': 1 }, g.adp); el('circle', { cx: 8.5, cy: 0, r: 4, fill: '#C9D2D6', stroke: '#fff', 'stroke-width': 1 }, g.adp);
        g.atp = el('circle', { r: 7.5, fill: '#C0561F', stroke: '#fff', 'stroke-width': 1.2, opacity: 0 }, svg);
        return g;
      });
      clab(621, 438, 'F_1', 17, '#7A400A', 800);
      S.fnrG = el('g', {}, svg);
      el('rect', { x: 490, y: 380, width: 60, height: 32, rx: 8, fill: C.fnr }, S.fnrG);
      S.fnrT = ctext(S.fnrG, 520, 396, 'FNR', 16, '#fff', 800); S.labels.push(S.fnrT);

      S.sunL = el('circle', { cx: 150, cy: 78, r: 9, fill: C.ph, opacity: .9 }, svg);
      el('circle', { cx: 505, cy: 78, r: 9, fill: C.ph, opacity: .9 }, svg);

      dyn = el('g', {}, svg);
      S.flash = el('circle', { r: 10, fill: 'none', stroke: C.ph, 'stroke-width': 5, opacity: 0 }, dyn);
      S.ph = WAVE.map(function () { var q = el('g', { opacity: 0 }, dyn); el('circle', { r: 14, fill: C.ph, opacity: .3 }, q); el('circle', { r: 7.5, fill: C.ph }, q); return q; });
      S.hp = SLOT.map(function () { return ball(dyn, 15, C.h, 'H^+', 14); });
      S.sp = [0, 1, 2, 3, 4].map(function () { return ball(dyn, 15, C.h, 'H^+', 14); });
      S.water = pill(dyn, 56, 28, C.water, 'H_2O', 15);
      S.o2 = ball(dyn, 26, '#D65A4A', '½O_2', 15);
      S.we = [0, 1].map(function () { return ball(dyn, 14, C.e, 'e^−', 14); });
      S.pq = pill(dyn, 54, 28, C.pq, 'PQ', 16);
      S.pc = ball(dyn, 20, C.pc, 'PC', 16);
      S.fd = ball(dyn, 20, C.fd, 'Fd', 16);
      S.e = [0, 1].map(function () { return ball(dyn, 14, C.e, 'e^−', 14); });
      S.nadp = pill(dyn, 84, 28, C.nadp, 'NADP^+', 15);
      S.adp = pill(dyn, 90, 28, '#7F8E95', 'ADP+P_i', 15);
      S.atpP = pill(dyn, 58, 28, '#C0561F', 'ATP', 16);
      /* Namens-Blitz */
      S.tag = el('g', { opacity: 0 }, svg);
      S.tagRect = el('rect', { y: 24, height: 28, rx: 14 }, S.tag);
      S.tagText = ctext(S.tag, 0, 38, 'x', 16, '#fff', 800);

      S.svgEl = svg; S.ov = null; S.cd = null; S.cdPh = -1; S.hoOn = null;
    }
    function drawL(tt) {
      var i, n = 0, q, fl = null, PQ, PC, FD;
      hideDyn();
      dyn.setAttribute('opacity', 1);
      WAVE.forEach(function (w, j) {
        var u = seg(tt, w[0], w[1]), x = w[2] + (w[4] - w[2]) * u + 5 * Math.sin(tt * 15 + j), y = w[3] + (w[5] - w[3]) * u;
        put(S.ph[j], [x, y, tt >= w[0] && tt < w[1] + 0.1 ? (u < 0.05 ? u * 20 : (tt > w[1] ? 0 : 1)) : 0]);
        if (tt >= w[1] && tt < w[1] + 0.8) fl = [w[4], w[5], (tt - w[1]) / 0.8];
      });
      if (fl) { S.flash.setAttribute('cx', fl[0]); S.flash.setAttribute('cy', fl[1]); S.flash.setAttribute('r', 12 + 34 * fl[2]); S.flash.setAttribute('opacity', (0.85 * (1 - fl[2])).toFixed(2)); } else S.flash.setAttribute('opacity', 0);
      setC(S.p680, (tt >= 1.7 && tt < 1.95) || (tt >= 2.5 && tt < 2.75) ? 'P680*' : (tt >= 1.95 && tt < 6.4 ? 'P680^+' : 'P680'));
      setC(S.p700, (tt >= 15.8 && tt < 16.3) || (tt >= 20.2 && tt < 20.7) ? 'P700*' : 'P700');

      /* Wasserspaltung: H2O wackelt kurz, zerplatzt, die Produkte poppen in verschiedene Richtungen heraus */
      var wob = tt >= 4.7 && tt < 5.0 ? 2.5 * Math.sin(tt * 60) : 0;
      /* H₂O dockt am Mn₄Ca-Cluster an, der Cluster arbeitet (zittert), dann zerfällt das Wasser: O₂ nach oben, e⁻ in PS II */
      put(S.water, track(tt, [[3.4, 60, 108, 0], [3.7, 60, 108, 1], [4.5, 95, 186, 1], [5.0, 95, 186, 1], [5.06, 95, 190, 0]]).map(function (v, k) { return k === 0 ? v + wob : v; }));
      var jit = tt >= 4.55 && tt < 5.0 ? 1.6 : 0, gl = Math.max(0, 1 - Math.abs(tt - 4.85) / 0.45);
      S.mn.forEach(function (m, k) { m.setAttribute('transform', 'translate(' + (jit * Math.sin(tt * 70 + k * 1.7)).toFixed(2) + ' ' + (jit * Math.cos(tt * 63 + k)).toFixed(2) + ')'); m.setAttribute('fill', gl > 0.05 ? mix('#7B4FA8', '#C79BFF', gl) : '#7B4FA8'); });
      var fb = seg(tt, 5.0, 5.45); S.oecF.setAttribute('r', (10 + 26 * fb).toFixed(1)); S.oecF.setAttribute('opacity', (tt >= 5.0 && tt < 5.45 ? 0.9 * (1 - fb) : 0).toFixed(2));
      S.oec.setAttribute('transform', 'translate(95 218) scale(' + (1 + 0.06 * gl).toFixed(3) + ') translate(-95 -218)');
      put(S.o2, track(tt, [[5.0, 95, 192, 0], [5.05, 95, 192, 1], [5.3, 72, 170, 1], [5.8, 42, 150, 1], [6.6, 42, 150, 1], [7.4, 26, 104, 0]]), pop(tt, 5.0));
      put(S.we[0], track(tt, [[5.0, 92, 214, 0], [5.05, 92, 214, 1], [5.35, 80, 226, 1], [5.8, 72, 244, 1], [6.15, 90, 256, 1], [6.38, 90, 256, 0]]), pop(tt, 5.0));
      put(S.we[1], track(tt, [[5.3, 98, 214, 0], [5.35, 98, 214, 1], [5.65, 110, 226, 1], [5.9, 118, 244, 1], [6.15, 100, 256, 1], [6.38, 100, 256, 0]]), pop(tt, 5.3));

      /* Träger */
      PQ = track(tt, PQK); var red = tt >= 8.2 && tt < 12.5;
      put(S.pq, [PQ[0], PQ[1], 1]);
      setLabel(S.pq, red ? 'PQH_2' : 'PQ', red ? 70 : 54);
      PC = track(tt, PCK); FD = track(tt, FDK);
      put(S.pc, [PC[0], PC[1], 1]); put(S.fd, [FD[0], FD[1], 1]);

      /* Elektronen (Mitfahrt auf einem Träger oder eigener Weg) */
      var e0, e1, K = function (a) { return track(tt, a); };
      if (tt < 8.4) e0 = K([[1.6, 132, 240, 0], [1.75, 132, 240, 1], [2.9, 167, 275, 1], [8.4, 167, 275, 1]]);
      else if (tt < 11.9) e0 = riding(tt, PQK, [-15, -27]);
      else if (tt < 13.5) e0 = K([[11.9, 203, 275, 1], [12.5, 236, 260, 1], [13.3, 258, 247, 1], [13.5, 262, 242, 1]]); /* gleich weiter in Cyt b₆f, nicht am PQ warten */
      else if (tt < 13.8) e0 = K([[13.5, 262, 242, 1], [13.65, 262, 200, 1], [13.8, 305, 179, 1]]);
      else if (tt < 15.4) e0 = riding(tt, PCK, OFF);
      else if (tt < 17.0) e0 = K([[15.4, 432, 179, 1], [15.6, 470, 190, 1], [15.75, 470, 225, 1], [15.9, 447, 236, 1], [17.0, 447, 236, 1]]);
      else if (tt < 18.4) e0 = K([[17.0, 447, 236, 1], [17.3, 500, 230, 1], [17.6, 520, 262, 1], [18.0, 520, 326, 1], [18.4, 452, 325, 1]]);
      else if (tt < 19.8) e0 = riding(tt, FDK, OFF);
      else if (tt < 24.0) e0 = K([[19.8, 468, 365, 1], [20.3, 540, 368, 1], [23.4, 540, 368, 1], [24.0, 540, 372, 1]]);
      else e0 = [540, 372, 1 - seg(tt, 24.0, 24.2)];
      if (tt < 8.4) e1 = K([[2.4, 132, 240, 0], [2.55, 132, 240, 1], [3.2, 190, 244, 1], [3.8, 197, 275, 1], [8.4, 197, 275, 1]]);
      else if (tt < 11.9) e1 = riding(tt, PQK, [15, -27]);
      else if (tt < 17.2) e1 = K([[11.9, 233, 275, 1], [12.4, 240, 246, 1], [13.0, 302, 242, 1], [13.3, 302, 242, 1], [17.2, 302, 242, 1]]);
      else if (tt < 17.6) e1 = K([[17.2, 302, 242, 1], [17.4, 350, 210, 1], [17.6, 305, 179, 1]]);
      else if (tt < 19.2) e1 = riding(tt, PCK, OFF);
      else if (tt < 20.4) e1 = K([[19.2, 432, 179, 1], [19.4, 470, 190, 1], [19.6, 470, 225, 1], [19.9, 447, 236, 1], [20.4, 447, 236, 1]]);
      else if (tt < 21.6) e1 = K([[20.4, 447, 236, 1], [20.7, 500, 230, 1], [21.0, 520, 262, 1], [21.3, 520, 326, 1], [21.6, 452, 325, 1]]);
      else if (tt < 23.0) e1 = riding(tt, FDK, OFF);
      else if (tt < 24.0) e1 = K([[23.0, 468, 365, 1], [23.3, 505, 368, 1], [23.4, 505, 368, 1], [24.0, 505, 372, 1]]);
      else e1 = [505, 372, 1 - seg(tt, 24.0, 24.2)];
      put(S.e[0], e0); put(S.e[1], e1);

      /* Protonen aus dem Stroma: 2 am PQ, 2 am b6f (Qn-Stelle), 1 bei der NADPH-Bildung */
      put(S.sp[0], K([[7.0, 178, 400, 0], [7.2, 178, 395, 1], [8.2, 176, 318, 1], [8.4, 176, 312, 0]]));
      put(S.sp[1], K([[7.0, 214, 400, 0], [7.2, 214, 395, 1], [8.2, 202, 318, 1], [8.4, 200, 312, 0]]));
      put(S.sp[2], K([[22.9, 572, 380, 0], [23.1, 572, 380, 1], [23.8, 560, 408, 1], [24.0, 556, 410, 0]]));
      put(S.sp[3], K([[11.6, 266, 400, 0], [11.8, 266, 395, 1], [12.6, 274, 336, 1], [12.8, 276, 330, 0]]));
      put(S.sp[4], K([[11.9, 316, 400, 0], [12.1, 316, 395, 1], [12.9, 308, 336, 1], [13.1, 306, 330, 0]]));


      var pr = protons(tt, [0, 1, 2, 3, 4, 5], HFLOW, HSPAWN.map(function (h) { return h[2]; }));
      S.grad.setAttribute('opacity', (0.42 * Math.min(1, pr.n / 6)).toFixed(2));
      motor(pr.phi);
      put(S.adp, K([[28.7, 560, 432, 0], [28.9, 560, 432, 1], [29.9, 592, 392, 1], [30.2, 598.5, 385, 0]]), 1 - 0.7 * seg(tt, 29.9, 30.2));
      put(S.atpP, K([[33.0, 644, 385, 0], [33.05, 644, 385, 1], [33.8, 690, 430, 1], [34.6, 690, 462, 1]]), pop(tt, 33.0));

      q = K([[20.8, 612, 440, 0], [21.0, 612, 440, 1], [22.4, 532, 428, 1], [25.8, 532, 428, 1], [27.0, 470, 462, 1]]);
      put(S.nadp, q);
      var done = tt >= 24.1;
      setLabel(S.nadp, done ? 'NADPH' : 'NADP^+', done ? 90 : 84);
      S.nadp._r.setAttribute('fill', done ? C.nadph : C.nadp);


      CTX = { PQ: PQ, PC: PC, FD: FD };
    }
    function decorL(tt) {
      var fo = 0, fi = null, PQ = CTX.PQ, PC = CTX.PC, FD = CTX.FD;
      FLASH.forEach(function (f) { if (tt >= f[0] && tt < f[1]) { fi = f; fo = Math.min(seg(tt, f[0], f[0] + 0.25), 1 - seg(tt, f[1] - 0.35, f[1])); } });
      var rk = S.legKey || (fi && fi[4]), rc = S.legKey ? S.legCol : (fi && fi[3]), rb = rk && lrBox(rk, PQ, PC, FD), ro = S.legKey ? 1 : fo;
      if (rb) {
        /* Rahmen blinkt nur einmal kurz auf, danach bleibt ein weicher Farbschein hinter dem Teil (verdeckt nichts) */
        var bl = S.legKey ? 1 : (fi ? Math.min(seg(tt, fi[0], fi[0] + 0.15), 1 - seg(tt, fi[0] + 0.5, fi[0] + 0.95)) : 0);
        [S.glow, S.ring].forEach(function (q, k) { q.setAttribute('x', rb[0].toFixed(1)); q.setAttribute('y', rb[1].toFixed(1)); q.setAttribute('width', rb[2]); q.setAttribute('height', rb[3]); q.setAttribute('rx', rb[4]); q.style.stroke = k ? rc : 'none'; q.style.fill = k ? 'none' : rc; q.setAttribute('opacity', (k ? Math.min(ro, bl) : ro * 0.16).toFixed(2)); });
      } else { S.glow.setAttribute('opacity', 0); S.ring.setAttribute('opacity', 0); }
      if (fi && S.full) {
        var tw2 = width(T(fi[2]), 16, 800) + 28, cx2 = W / 2;
        S.tagRect.setAttribute('x', (cx2 - tw2 / 2).toFixed(1)); S.tagRect.setAttribute('width', tw2.toFixed(1)); S.tagRect.setAttribute('fill', fi[3]);
        S.tagText._p.cx = cx2; S.tagText._s = null; setC(S.tagText, fi[2]); S.tag.setAttribute('opacity', fo.toFixed(2));
      } else S.tag.setAttribute('opacity', 0);
    }
    /* Kamera: normal das ganze Querformat; im 9:16-Vollbild erst links (PS II bis PS I), dann gleitet sie zu FNR und ATP-Synthase */
    function cam(tt) {
      if (S.full && window.__LS) { svg.setAttribute('viewBox', '-24 52 768 432'); return; } /* Querformat (Langvideo): ganze Kette ruhig im Bild */
      if (!S.full) { svg.setAttribute('viewBox', '0 52 ' + W + ' 436'); return; }
      var VW = 420, vh = VW * 16 / 9, vx = track(tt, LPAN)[0], vy = 262 - vh / 2;
      svg.setAttribute('viewBox', vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + VW + ' ' + vh.toFixed(1));
      S.tag.setAttribute('transform', 'translate(' + (vx + VW / 2 - W / 2).toFixed(1) + ' ' + (vy + 0.1 * vh - 38).toFixed(1) + ') scale(1)');
    }
    function card(tt) {
      var cph = tt < LGS[7] ? 0 : tt < LGS[7] + 0.9 ? 1 : 2;
      if (cph && !S.cd && PA._card && S.svgEl.parentNode) {
        var vb = (S.svgEl.getAttribute('viewBox') || '0 0 720 592').split(/[ ,]+/).map(Number), ar = vb[2] / vb[3], HH = ar < 0.75 ? 360 / ar : 560, WW = Math.max(360, HH * ar);
        S.ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); S.ov.setAttribute('class', 'etc-ov'); S.ov.setAttribute('viewBox', (-(WW - 360) / 2) + ' 0 ' + WW + ' ' + HH); S.ov.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        var bgR = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); bgR.setAttribute('fill', '#EEF5E6'); bgR.setAttribute('x', -3000); bgR.setAttribute('y', -3000); bgR.setAttribute('width', 7000); bgR.setAttribute('height', 7000); S.ov.appendChild(bgR);
        S.svgEl.parentNode.appendChild(S.ov);
        var LSx = !!(window.__LS && S.full), host = S.ov, gR = null;
        if (LSx) { S.ov.setAttribute('viewBox', '0 0 900 506'); S.ov.setAttribute('preserveAspectRatio', 'xMidYMid meet'); host = el('g', { transform: 'translate(70 0)' }, S.ov); el('rect', { width: 0, height: 0, fill: '#EEF5E6' }, host); host._wide = true; gR = el('g', { transform: 'translate(470 0)' }, S.ov); }
        S.cd = PA._card(host, LSx ? 60 : ar < 0.75 ? 110 : 30, LSx ? 494 : HH - 14, 'Bilanz pro Elektronenpaar', [['4 Photonen', 'ph'], ['H₂O', 'h2o'], ['NADP⁺ + H⁺', 'nad'], ['ADP + Pᵢ', 'adp']], [['½ O₂', 'o2'], ['NADPH', 'nadh'], ['≈ 1,3 ATP', 'atp']], 'für 1 O₂ läuft alles 2-mal');
        S.cd.insertBefore(el('rect', { x: -2000, y: -2000, width: 5000, height: 5000, fill: S.cd.bgc }, null), S.cd.firstChild);
        if (LSx) { var cdp = { y0: S.cd.y0, y1: S.cd.y1, bgc: S.cd.bgc, outs: S.cd.outs.map(function (o) { return { a: o.a, x: o.x - 400, y: o.y }; }) }; S.ho = PA._chlHo ? PA._chlHo(gR, cdp, LRHO) : null; S.cdLS = true; }
        else S.ho = PA._chlHo ? PA._chlHo(S.ov, S.cd, LRHO) : null;
        void S.ov.getBoundingClientRect();
      }
      if (S.cd && cph !== S.cdPh) { S.cdPh = cph; S.cd.set(cph > 0, cph); }
      var hon = tt >= LGS[8];
      if (S.ho && hon !== S.hoOn) { S.hoOn = hon; S.ho.set(hon); if (S.cdLS) { S.cd.undim(); S.cd.style.transition = 'opacity .4s .9s'; S.cd.style.opacity = hon ? 0.4 : 1; } else if (hon) S.cd.dim(); else S.cd.undim(); }
      if (S.ov) S.ov.style.display = cph ? '' : 'none';
    }
    var LEG2 = LEG.map(function (l) { var c = l.slice(); if (RING[l[0]] || l[0] === 'pq' || l[0] === 'pc' || l[0] === 'fd') c[7] = l[0]; return c; });
    PA.shell(box, {
      label: 'Animation der Lichtreaktion: Elektronentransportkette in der Thylakoidmembran', steps: LSTEPS, gs: LGS, T: LTT, leg: LEG2, idle: true,
      tail: function () { return 1.7; },
      /* mit Sprecher: Schritte, deren Bewegung kürzer ist als ihr Satz, laufen langsamer, damit nichts stehen bleibt */
      rate: function (tt) { if (!(box._vo && box._vo.on())) return tt >= 26.4 && tt < 35.4 ? 2.6 : 1.6; for (var i = LGS.length - 1; i > 0 && tt < LGS[i]; i--); return (DE ? LRATE : LRATE_EN)[i]; },
      tip: 'Vereinfacht: PS II und PS I liegen nicht nebeneinander (PS II überwiegend in den Grana, PS I in den Stroma-Thylakoiden). Die ATP-Zahl ist ein gerundeter Lehrbuchwert.',
      build: function (svgEl, SS) { S = SS; svg = svgEl; buildL(); cam(0); },
      update: function (tt, SS) { if (tt > LGS[7] + 0.05) { drawL(Math.min(tt, LGS[7])); } else drawL(tt); decorL(tt); cam(tt); card(tt); }
    });
  }
  window.PhotoAnim = { mount: function (box, cb) { new Anim(box, cb); }, mountLr: function (box) { LAnim2(box); }, mountCalvin: function (box) { new CalvinAnim(box); }, mountGly: function (box) { new GlyAnim(box); },
    /* Hilfsfunktionen für photo2.js (weitere Animationen im gleichen Stil) */
    K: { el: el, seg: seg, ez: ez, lin: lin, put: put, pop: pop, text: text, ctext: ctext, setC: setC, width: width, pill: pill, setTok: setTok, html: html, mix: mix, head: headPill, ball: ball, pac: pac, BETA: BETA, SBASE: SBASE, C: C, CC: CC, PH: PH, GRAY: GRAY, OLIVE: OLIVE, W: W, Y0: Y0, H: H } };
})();
