/*
  Moleküldaten der Strukturformel-Karten.
  Neue Karte: Eintrag am Ende von MOLECULES anhängen, id eindeutig, cat aus CATEGORIES.
  Zeichen-Bausteine: h.add(x, y, label), h.at(atomIndex, winkelInGrad, label), h.bd(a, b, ordnung)
  Ringe: ring(h, mx, my, startwinkel, bindungsordnungen, {position: 'Label'}) liefert die Atomindizes.
*/
(function () {
  var C = window.Chem, L = C.L, mol = C.mol, ring = C.ring, KEK = C.KEK, SAT = C.SAT,
      AP = C.AP, RP = C.RP, fusedPent = C.fusedPent, aaBase = C.aaBase;

  /* Hilfsfunktionen für Fünfringe, Steroide und Nucleoside */
  function pentAt(h, cx, cy, startDeg, labels) {
    var idx = [], k, q;
    for (k = 0; k < 5; k++) { q = (startDeg + 72 * k) * Math.PI / 180; idx.push(h.add(cx + RP * Math.cos(q), cy - RP * Math.sin(q), labels && labels[k])); }
    return { idx: idx, c: [cx, cy] };
  }
  function pentFrom(h, a, theta, labels) {
    var A = h.m.atoms[a], t = theta * Math.PI / 180, cx = A.x + RP * Math.cos(t), cy = A.y - RP * Math.sin(t), idx = [a], k, q;
    for (k = 1; k < 5; k++) { q = (theta + 180 + 72 * k) * Math.PI / 180; idx.push(h.add(cx + RP * Math.cos(q), cy - RP * Math.sin(q), labels && labels[k])); }
    return { idx: idx, c: [cx, cy] };
  }
  function pbond(h, P) { var i = P.idx; for (var k = 0; k < 5; k++) h.bd(i[k], i[(k + 1) % 5]); }
  function outDir(h, P, k) { var a = h.m.atoms[P.idx[k]]; return Math.atan2(P.c[1] - a.y, a.x - P.c[0]) * 180 / Math.PI; }
  function oh(h, a, ang, ord) { var o = h.at(a, ang, Math.cos(ang * Math.PI / 180) >= -0.01 ? 'OH' : 'HO'); h.bd(a, o, ord); return o; }
  function imidazole(h, a, theta) {
    var P = pentFrom(h, a, theta, { 2: 'NH', 4: 'N' }), i = P.idx;
    h.bd(i[0], i[1], 2, P.c); h.bd(i[1], i[2]); h.bd(i[2], i[3]); h.bd(i[3], i[4], 2, P.c); h.bd(i[4], i[0]);
    h.ion(i[4], 'base', 6.0);
    return P;
  }
  function steroid(h, dbl) {
    var d = Math.PI / 180, S = Math.sqrt(3) * L, cxC = S * 1.5, cyC = -1.5 * L, a = {};
    function hx(n, cx, cy, deg) { a[n] = h.add(cx + L * Math.cos(deg * d), cy - L * Math.sin(deg * d)); }
    hx('c1', 0, 0, 90); hx('c2', 0, 0, 150); hx('c3', 0, 0, 210); hx('c4', 0, 0, 270); hx('c5', 0, 0, 330); hx('c10', 0, 0, 30);
    hx('c6', S, 0, 270); hx('c7', S, 0, 330); hx('c8', S, 0, 30); hx('c9', S, 0, 90);
    hx('c11', cxC, cyC, 150); hx('c12', cxC, cyC, 90); hx('c13', cxC, cyC, 30); hx('c14', cxC, cyC, 330);
    var pcx = cxC + L * Math.cos(30 * d) + AP;
    function px(n, deg) { a[n] = h.add(pcx + RP * Math.cos(deg * d), cyC - RP * Math.sin(deg * d)); }
    px('c15', 288); px('c16', 0); px('c17', 72);
    var rings = { A: [0, 0], B: [S, 0], C: [cxC, cyC], D: [pcx, cyC] };
    [['c1', 'c2', 'A'], ['c2', 'c3', 'A'], ['c3', 'c4', 'A'], ['c4', 'c5', 'A'], ['c5', 'c10', 'A'], ['c10', 'c1', 'A'],
     ['c5', 'c6', 'B'], ['c6', 'c7', 'B'], ['c7', 'c8', 'B'], ['c8', 'c9', 'B'], ['c9', 'c10', 'B'],
     ['c8', 'c14', 'C'], ['c14', 'c13', 'C'], ['c13', 'c12', 'C'], ['c12', 'c11', 'C'], ['c11', 'c9', 'C'],
     ['c14', 'c15', 'D'], ['c15', 'c16', 'D'], ['c16', 'c17', 'D'], ['c17', 'c13', 'D']].forEach(function (b) {
      var two = dbl && (dbl.indexOf(b[0] + '-' + b[1]) >= 0 || dbl.indexOf(b[1] + '-' + b[0]) >= 0);
      h.bd(a[b[0]], a[b[1]], two ? 2 : 1, two ? rings[b[2]] : null);
    });
    return a;
  }
  function adenosinCore(h, deoxy) {
    var r = ring(h, 0, 0, 90, [2, 1, 2, 1, 0, 1], { 1: 'N', 3: 'N' });
    var nh = h.at(r[0], 90, 'NH₂'); h.bd(r[0], nh);
    var p = fusedPent(h, r, 'N', 'N', '78');
    return haworthNuc(h, p.n9, deoxy, 0, true);
  }

  /* Haworth-Projektion: Ring in Perspektive (vorne fett), Gruppen senkrecht nach oben (+1) oder unten (-1) */
  function hring(h, cx, cy, R, angles, labels, sh) {
    var idx = [], n = angles.length, k, q, f = 0, best = -1e9, ys = [];
    for (k = 0; k < n; k++) { q = angles[k] * Math.PI / 180; idx.push(h.add(cx + R * Math.cos(q) - (sh || 0) * R * Math.sin(q), cy + 0.4 * R * Math.sin(q), labels && labels[k])); h.m.atoms[idx[k]].rc = [cx, cy]; }
    for (k = 0; k < n; k++) { ys[k] = (h.m.atoms[idx[k]].y + h.m.atoms[idx[(k + 1) % n]].y) / 2; if (ys[k] > best) { best = ys[k]; f = k; } }
    for (k = 0; k < n; k++) h.bd(idx[k], idx[(k + 1) % n], k === f ? 'b' : (k === (f + 1) % n ? 'mi' : (k === (f + n - 1) % n ? 'mj' : 1)));
    h.m.haworth = true;
    return idx;
  }
  function hpyr(h, cx, cy) { return hring(h, cx, cy, 46, [0, 60, 120, 180, 240, 300], { 5: 'O' }, 0.22); }
  function hv(h, a, dir, label, len, dx) {
    var A = h.m.atoms[a], d = len || 34;
    if (A.rc) { var off = dir > 0 ? A.y - A.rc[1] : A.rc[1] - A.y; if (off > 0) d += off + 2; } /* Gruppe vor dem Ring: länger, damit sie über/unter dem Ring endet */
    var k = h.add(A.x + (dx || 0), A.y - dir * d, label);
    h.m.bonds.push({ i: a, j: k, o: 1, ctr: null, v: dir });
    return k;
  }
  function hoh(h, a, dir, cx) { return hv(h, a, dir, h.m.atoms[a].x < cx - 2 ? 'HO' : 'OH'); }
  function hch(h, a, dir, cx) { return hv(h, a, dir, h.m.atoms[a].x < cx - 2 ? 'HOH₂C' : 'CH₂OH', 60); }
  function mirrorY(h) {
    h.m.atoms.forEach(function (a) { a.y = -a.y; });
    h.m.bonds.forEach(function (b) { if (b.ctr) b.ctr = [b.ctr[0], -b.ctr[1]]; });
  }
  function mirrorX(h, x0) {
    h.m.atoms.forEach(function (a) { a.x = 2 * x0 - a.x; });
    h.m.bonds.forEach(function (b) { if (b.ctr) b.ctr = [2 * x0 - b.ctr[0], b.ctr[1]]; });
  }
  function haworthNuc(h, n, deoxy, drop, mirror) { /* β-D-Ribofuranose unter dem Ring-Stickstoff/N9 der Base; gibt C5' zurück */
    if (mirror) mirrorX(h, h.m.atoms[n].x); /* Purine: Sechsring rechts vom Fünfring */
    var N = h.m.atoms[n], R = 40, a1 = 342 * Math.PI / 180, dr = drop || 46;
    var cx = N.x - R * Math.cos(a1), cy = N.y + dr - 0.4 * R * Math.sin(a1);
    var q = hring(h, cx, cy, R, [342, 54, 126, 198, 270], { 4: 'O' });
    h.m.bonds.push({ i: q[0], j: n, o: 1, ctr: null, v: 1 });
    var o2 = deoxy ? -1 : hoh(h, q[1], -1, cx), o3 = hoh(h, q[2], -1, cx), c5 = hv(h, q[3], 1, '', 36);
    h.st(q[0], [q[4], n, q[1]], 'R'); if (!deoxy) h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c5], 'R');
    return c5;
  }
  function phosL(h, c5, n) { /* Phosphatkette nach links */
    var prev = h.at(c5, 150, 'O'), k, pa, o1, q1, ob;
    h.bd(c5, prev);
    for (k = 0; k < n; k++) {
      pa = h.at(prev, 210, 'P'); h.bd(prev, pa);
      o1 = h.at(pa, 90, 'O'); h.bd(pa, o1, 2);
      q1 = h.at(pa, 270, 'O⁻'); h.bd(pa, q1);
      if (k < n - 1) { ob = h.at(pa, 150, 'O'); h.bd(pa, ob); prev = ob; }
      else { h.bd(pa, h.at(pa, 150, '⁻O')); }
    }
  }
  function phosC(h, c5, n) { /* Phosphat nach rechts, mit Ladungen */
    var prev = h.at(c5, 24, 'O'), k, pa, o1, q1, ob;
    h.bd(c5, prev);
    for (k = 0; k < n; k++) {
      pa = h.at(prev, -30, 'P'); h.bd(prev, pa);
      o1 = h.at(pa, 90, 'O'); h.bd(pa, o1, 2);
      q1 = h.at(pa, 270, 'O⁻'); h.bd(pa, q1);
      if (k < n - 1) { ob = h.at(pa, 30, 'O'); h.bd(pa, ob); prev = ob; }
      else { h.bd(pa, h.at(pa, 30, 'O⁻')); }
    }
  }
  function hs(h, idx, deg, ord) { /* explizites H am Steroid-Ringschluss (kurze Bindung ins Ringinnere) */
    var A = h.m.atoms[idx], r = deg * Math.PI / 180, k = h.add(A.x + 0.55 * L * Math.cos(r), A.y - 0.55 * L * Math.sin(r), 'H');
    h.bd(idx, k, ord); return k;
  }
  function indole(h, kek) {
    var r = ring(h, 0, 0, 90, KEK);
    var A = h.m.atoms, p4 = A[r[4]], p5 = A[r[5]];
    var pcx = (p4.x + p5.x) / 2 + AP, pcy = (p4.y + p5.y) / 2, ctr = [pcx, pcy];
    function pv(deg, l) { var q = deg * Math.PI / 180; return h.add(pcx + RP * Math.cos(q), pcy - RP * Math.sin(q), l); }
    var c3 = pv(72), c2 = pv(0), n1 = pv(-72, 'NH');
    h.bd(r[5], c3); h.bd(c3, c2, 2, ctr); h.bd(c2, n1); h.bd(n1, r[4]);
    return { r: r, c3: c3 };
  }

  /* Hilfsfunktionen für Ketten, Carboxygruppen, Phosphate und Nucleoside */
  function zig(h, start, n, first, orders) {
    var out = [], prev = start, a = first, k, i;
    for (k = 0; k < n; k++) { i = h.at(prev, a); h.bd(prev, i, (orders && orders[k]) || 1); out.push(i); prev = i; a = -a; }
    return out;
  }
  function cooh(h, c, s) { /* Carboxygruppe am Kettenende; s = Winkel des letzten Schritts */
    var o = h.at(c, s > 0 ? 90 : -90, 'O'), q = h.at(c, s > 0 ? -30 : 30, 'OH');
    h.bd(c, o, 2); h.bd(c, q);
  }
  function cooStart(h, c, s) { /* Carboxygruppe am Kettenanfang; s = Winkel des ersten Schritts */
    var o, q;
    if (s < 0) { o = h.at(c, 90, 'O'); q = h.at(c, 210, 'HO'); } else { o = h.at(c, 270, 'O'); q = h.at(c, 150, 'HO'); }
    h.bd(c, o, 2); h.bd(c, q);
  }
  function phos(h, c5, n) {
    var prev = h.at(c5, 24, 'O'), k, pa, o1, q1, ob;
    h.bd(c5, prev);
    for (k = 0; k < n; k++) {
      pa = h.at(prev, -30, 'P'); h.bd(prev, pa);
      o1 = h.at(pa, 90, 'O'); h.bd(pa, o1, 2);
      q1 = h.at(pa, 270, 'OH'); h.bd(pa, q1);
      if (k < n - 1) { ob = h.at(pa, 30, 'O'); h.bd(pa, ob); prev = ob; }
      else { h.bd(pa, h.at(pa, 30, 'OH')); }
    }
  }
  function nucleoside(h, nIdx) { var c5 = haworthNuc(h, nIdx); oh(h, c5, 150); }

  function quatN(h) { /* N mit drei Methylgruppen (mit positiver Ladung) */
    var n = h.add(0, 0, 'N⁺');
    h.bd(n, h.at(n, 90)); h.bd(n, h.at(n, 180)); h.bd(n, h.at(n, 270));
    return n;
  }

  window.DATA_VERSION = '2026-12-06i';
  window.CATEGORIES = ['Alkohole & Carbonyle', 'Säuren & Ester', 'Aromaten', 'Aminosäuren', 'Nucleobasen & Purine', 'Wirkstoffe & Aromastoffe', 'Stoffwechsel & Pflanzen', 'Vitamine', 'Zucker & Nucleotide', 'Steroide & Botenstoffe', 'Kleine Moleküle'];


  /* ---- Hilfsfunktionen für Vitamine ---- */
  function vp(cx, cy, deg) { var q = deg * Math.PI / 180; return [cx + L * Math.cos(q), cy - L * Math.sin(q)]; }
  function vadd(h, cx, cy, deg, label) { var p = vp(cx, cy, deg); return h.add(p[0], p[1], label); }
  /* Zickzack-Kette mit Methylzweigen: me = {Atomnummer: 'p' | 'w' | 'd'}, dbl = Liste der Doppelbindungen (Bindungsnummern, 1-basiert) */
  function chainB(h, start, first, n, dbl, me) {
    var out = [], ms = {}, prev = start, a = first, k, i, m;
    for (k = 0; k < n; k++) {
      i = h.at(prev, a); h.bd(prev, i, dbl && dbl.indexOf(k + 1) >= 0 ? 2 : 1); out.push(i);
      if (me && me[k + 1]) { m = h.at(i, a > 0 ? 90 : 270); h.bd(i, m, me[k + 1] === 'p' ? 1 : me[k + 1]); ms[k + 1] = m; }
      prev = i; a = -a;
    }
    return { a: out, m: ms };
  }
  function naphthoquinone(h) { /* Gerüst von Menadion; gibt C2 (Methyl) und C3 (Rest) zurück */
    var r = ring(h, 0, 0, 90, KEK), cx2 = L * Math.sqrt(3);
    function pt(deg) { var q = deg * Math.PI / 180; return [cx2 + L * Math.cos(q), -L * Math.sin(q)]; }
    var t = pt(90), ur = pt(30), lr = pt(-30), b = pt(-90);
    var a1 = h.add(t[0], t[1]), a2 = h.add(ur[0], ur[1]), a3 = h.add(lr[0], lr[1]), a4 = h.add(b[0], b[1]);
    h.bd(r[5], a1); h.bd(a1, a2); h.bd(a2, a3, 2, [cx2, 0]); h.bd(a3, a4); h.bd(a4, r[4]);
    var o1 = h.at(a1, 90, 'O'), o2 = h.at(a4, 270, 'O'), me = h.at(a2, 30); h.bd(a1, o1, 2); h.bd(a4, o2, 2); h.bd(a2, me);
    return { c2: a2, c3: a3 };
  }
  function vitD(h, ergo, oKind, c18Kind) { /* Vitamin D (9,10-Secosteroid); ergo = Ergocalciferol (D2) */
    var d = Math.PI / 180, cxC = 0, cyC = 0, a = {};
    function hx(n, deg) { a[n] = h.add(cxC + L * Math.cos(deg * d), cyC - L * Math.sin(deg * d)); }
    hx('c9', 210); hx('c8', 270); hx('c14', 330); hx('c13', 30); hx('c12', 90); hx('c11', 150);
    var pcx = cxC + L * Math.cos(30 * d) + AP;
    function px(n, deg) { a[n] = h.add(pcx + RP * Math.cos(deg * d), cyC - RP * Math.sin(deg * d)); }
    px('c15', 288); px('c16', 0); px('c17', 72);
    [['c9', 'c8'], ['c14', 'c13'], ['c13', 'c12'], ['c12', 'c11'], ['c11', 'c9'], ['c14', 'c15'], ['c15', 'c16'], ['c16', 'c17'], ['c17', 'c13']].forEach(function (b) { h.bd(a[b[0]], a[b[1]]); });
    h.bd(a.c8, a.c14);
    var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
    hs(h, a.c14, 270, 'd');
    var c7 = h.at(a.c8, 270); h.bd(a.c8, c7, 2);
    var c6 = h.at(c7, 210); h.bd(c7, c6);
    var A = h.m.atoms[c6], r = ring(h, A.x, A.y + 2 * L, 90, SAT);
    h.bd(c6, r[0], 2);
    var o = h.at(r[2], 210, 'HO'); h.bd(r[2], o, oKind || 'd');
    var c19 = h.at(r[5], 30); h.bd(r[5], c19, 2);
    h.st(r[2], [o, r[1], r[3]], 'S');
    var c20 = h.at(a.c17, 72); h.bd(a.c17, c20, 'w');
    var c21 = h.at(c20, 132); h.bd(c20, c21, 'd');
    var c22 = h.at(c20, 12); h.bd(c20, c22, 0 || 1);
    var c23 = h.at(c22, 72), c24 = h.at(c23, 12), c25 = h.at(c24, 72), c26, c27;
    if (ergo) {
      h.bd(c22, c23, 2); h.bd(c23, c24);
      var c28 = h.at(c24, 312); h.bd(c24, c28, 'w'); h.bd(c24, c25);
      c26 = h.at(c25, 132); c27 = h.at(c25, 12); h.bd(c25, c26); h.bd(c25, c27);
      h.st(c24, [c23, c25, c28], 'R');
    } else {
      h.bd(c22, c23); h.bd(c23, c24); h.bd(c24, c25);
      c26 = h.at(c25, 132); c27 = h.at(c25, 12); h.bd(c25, c26); h.bd(c25, c27);
    }
    h.st(c20, [a.c17, c22, c21], 'R');
  }

  window.MOLECULES = [
    { id: 'essig', cat: 'Säuren & Ester', name: 'Essigsäure', alt: 'Ethansäure', formula: 'C₂H₄O₂', groups: ['Carboxygruppe'],
      where: 'Speiseessig (etwa 5 %), Essigreiniger und Entkalker. Im Stoffwechsel steckt ihr Rest als Acetyl-Gruppe in Acetyl-CoA.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o1 = h.at(c1, 90, 'O'), o2 = h.at(c1, -30, 'OH'); h.bd(c0, c1); h.bd(c1, o1, 2); h.bd(c1, o2); }) },
    { id: 'ethanol', cat: 'Alkohole & Carbonyle', name: 'Ethanol', alt: 'Ethylalkohol', formula: 'C₂H₆O', groups: ['Hydroxygruppe (Alkohol)'],
      where: 'Alkoholische Getränke. In Desinfektionsmitteln ist er der Wirkstoff.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, -30, 'OH'); h.bd(c0, c1); h.bd(c1, o); }) },
    { id: 'aceton', cat: 'Alkohole & Carbonyle', name: 'Aceton', alt: 'Propanon', formula: 'C₃H₆O', groups: ['Carbonylgruppe (Keton)'],
      where: 'Nagellackentferner und vielseitiges Lösungsmittel.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o = h.at(c1, 90, 'O'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o, 2); }) },
    { id: 'benzol', cat: 'Aromaten', name: 'Benzol', alt: '', formula: 'C₆H₆', groups: ['Aromatischer Ring', '6 delokalisierte π-Elektronen'],
      where: 'Grundgerüst vieler Alltagsmoleküle. Selbst ist es krebserregend und kommt nur in Spuren in Benzin vor.',
      m: mol(function (h) { ring(h, 0, 0, 90, KEK); }) },
    { id: 'harnstoff', cat: 'Stoffwechsel & Pflanzen', name: 'Harnstoff', alt: 'Urea, Carbamid', formula: 'CH₄N₂O', groups: ['Amid (Carbonyl zwischen zwei Aminogruppen)'],
      where: 'Urin, Dünger und Hautcremes. Im Körper ist er das Endprodukt des Eiweißabbaus (Harnstoffzyklus in der Leber).',
      m: mol(function (h) { var c = h.add(0, 0), o = h.at(c, 90, 'O'), n1 = h.at(c, 210, 'H₂N'), n2 = h.at(c, -30, 'NH₂'); h.bd(c, o, 2); h.bd(c, n1); h.bd(c, n2); }) },
    { id: 'glycin', cat: 'Aminosäuren', name: 'Glycin', alt: 'Aminoethansäure', formula: 'C₂H₅NO₂', groups: ['Aminogruppe', 'Carboxygruppe'],
      where: 'Die kleinste Aminosäure und Proteinbaustein. Besonders viel steckt im Kollagen.',
      m: mol(function (h) { aaBase(h); }) },
    { id: 'milch', cat: 'Säuren & Ester', name: 'Milchsäure', alt: '2-Hydroxypropansäure', formula: 'C₃H₆O₃', groups: ['Hydroxygruppe', 'Carboxygruppe'],
      ster: 'L-(+)-Milchsäure, (S)',
      where: 'Joghurt und Sauerkraut. Als Lactat entsteht sie im Muskel, wenn Sauerstoff knapp wird.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, -30), oh = h.at(c1, -90, 'OH'), c2 = h.at(c1, 30), o = h.at(c2, 90, 'O'), o2 = h.at(c2, -30, 'OH'); h.bd(c0, c1); h.bd(c1, oh, 'w'); h.bd(c1, c2); h.bd(c2, o, 2); h.bd(c2, o2); h.st(c1, [oh, c2, c0], 'S'); }) },
    { id: 'phenol', cat: 'Aromaten', name: 'Phenol', alt: 'Hydroxybenzol', formula: 'C₆H₆O', groups: ['Aromatischer Ring', 'Hydroxygruppe'],
      where: 'Früher als Desinfektionsmittel genutzt. Der Phenolring steckt in der Aminosäure Tyrosin.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK); var oh = h.at(r[0], 90, 'OH'); h.bd(r[0], oh); }) },
    { id: 'glycerin', cat: 'Alkohole & Carbonyle', name: 'Glycerin', alt: 'Propan-1,2,3-triol', formula: 'C₃H₈O₃', groups: ['Drei Hydroxygruppen'],
      where: 'Rückgrat der Fette (Triglyceride). Außerdem in Kosmetik, Seife und als Feuchthaltemittel.',
      m: mol(function (h) { var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), oh = h.at(c1, 90, 'OH'), c2 = h.at(c1, -30), o1 = h.at(c2, 30, 'OH'); h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, oh); h.bd(c1, c2); h.bd(c2, o1); }) },
    { id: 'vanillin', cat: 'Wirkstoffe & Aromastoffe', name: 'Vanillin', alt: '4-Hydroxy-3-methoxybenzaldehyd', formula: 'C₈H₈O₃', groups: ['Aldehyd', 'Ether', 'Hydroxygruppe', 'Aromatischer Ring'],
      where: 'Der Hauptaromastoff der Vanille. Steckt in Backwaren, Eis und Vanillezucker.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK);
        var c = h.at(r[0], 90), o = h.at(c, 30, 'O'); h.bd(r[0], c); h.bd(c, o, 2);
        var oh = h.at(r[3], -90, 'OH'); h.bd(r[3], oh);
        var oe = h.at(r[4], -30, 'O'), me = h.at(oe, 30); h.bd(r[4], oe); h.bd(oe, me);
      }) },
    { id: 'paracetamol', cat: 'Wirkstoffe & Aromastoffe', name: 'Paracetamol', alt: 'N-(4-Hydroxyphenyl)acetamid', formula: 'C₈H₉NO₂', groups: ['Amid', 'Hydroxygruppe', 'Aromatischer Ring'],
      where: 'Verbreitetes Schmerz- und Fiebermittel. Die Amidbindung ist dieselbe wie die Peptidbindung in Proteinen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK);
        var oh = h.at(r[3], 180, 'OH'); h.bd(r[3], oh);
        var n = h.at(r[0], 0, 'NH'), c = h.at(n, -30), o = h.at(c, -90, 'O'), me = h.at(c, 30);
        h.bd(r[0], n); h.bd(n, c); h.bd(c, o, 2); h.bd(c, me);
      }) },
    { id: 'ethylacetat', cat: 'Säuren & Ester', name: 'Ethylacetat', alt: 'Essigsäureethylester', formula: 'C₄H₈O₂', groups: ['Ester'],
      where: 'Lösungsmittel in Nagellack und Klebstoff. Riecht fruchtig und kommt als Aroma in Früchten vor.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o1 = h.at(c1, 90, 'O'), o2 = h.at(c1, -30, 'O'), c3 = h.at(o2, 30), c4 = h.at(c3, -30); h.bd(c0, c1); h.bd(c1, o1, 2); h.bd(c1, o2); h.bd(o2, c3); h.bd(c3, c4); }) },
    { id: 'menthol', cat: 'Wirkstoffe & Aromastoffe', name: 'Menthol', alt: '2-Isopropyl-5-methylcyclohexanol', formula: 'C₁₀H₂₀O', groups: ['Gesättigter Ring (Cyclohexan)', 'Hydroxygruppe'],
      ster: '(1R,2S,5R)-(−)-Menthol, alle Gruppen äquatorial',
      where: 'Kühlgefühl in Zahnpasta, Kaugummi und Hustenbonbons. Es aktiviert Kälterezeptoren in der Haut.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, SAT);
        var oh = h.at(r[5], 30, 'OH'); h.bd(r[5], oh, 'w');
        var ip = h.at(r[4], -30), a = h.at(ip, 30), b = h.at(ip, -90); h.bd(r[4], ip, 'd'); h.bd(ip, a); h.bd(ip, b);
        var me = h.at(r[1], 150); h.bd(r[1], me, 'w');
        h.st(r[5], [oh, r[4], r[0]], 'R'); h.st(r[4], [r[5], ip, r[3]], 'S'); h.st(r[1], [r[0], r[2], me], 'R');
      }) },
    { id: 'aspirin', cat: 'Wirkstoffe & Aromastoffe', name: 'Acetylsalicylsäure', alt: 'ASS, Aspirin', formula: 'C₉H₈O₄', groups: ['Carboxygruppe', 'Ester', 'Aromatischer Ring'],
      where: 'Schmerzmittel, das auch das Blut verdünnt. Es hemmt das Enzym Cyclooxygenase.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK);
        var c = h.at(r[1], 60), o = h.at(c, 120, 'O'), oh = h.at(c, 0, 'OH'); h.bd(r[1], c); h.bd(c, o, 2); h.bd(c, oh);
        var oe = h.at(r[2], 120, 'O'), ce = h.at(oe, 180), o2 = h.at(ce, 120, 'O'), me = h.at(ce, 240);
        h.bd(r[2], oe); h.bd(oe, ce); h.bd(ce, o2, 2); h.bd(ce, me);
      }) },
    { id: 'koffein', cat: 'Nucleobasen & Purine', name: 'Koffein', alt: '1,3,7-Trimethylxanthin', formula: 'C₈H₁₀N₄O₂', groups: ['Purin-Gerüst (zwei verknüpfte Ringe)', 'Amid-Gruppen', 'Methylgruppen'],
      where: 'Kaffee, Tee und Cola. Es blockiert Adenosin-Rezeptoren im Gehirn. Das Purin-Gerüst teilt es mit Adenin und Guanin aus der DNA.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 0, 1], { 1: 'N', 3: 'N' });
        var p = fusedPent(h, r, 'N', 'N', '89');
        var o6 = h.at(r[0], 90, 'O'); h.bd(r[0], o6, 2);
        var me1 = h.at(r[1], 150); h.bd(r[1], me1);
        var o2 = h.at(r[2], 210, 'O'); h.bd(r[2], o2, 2);
        var me3 = h.at(r[3], 270); h.bd(r[3], me3);
        var me7 = h.at(p.n7, 72); h.bd(p.n7, me7);
      }) },

    { id: 'isopropanol', cat: 'Alkohole & Carbonyle', name: 'Isopropanol', alt: 'Propan-2-ol', formula: 'C₃H₈O', groups: ['Hydroxygruppe (sekundärer Alkohol)'],
      where: 'Desinfektionsmittel und Franzbranntwein. Auch Lösungsmittel in Reinigern.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), oh = h.at(c1, 90, 'OH'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, oh); }) },
    { id: 'glykol', cat: 'Alkohole & Carbonyle', name: 'Ethylenglykol', alt: 'Ethan-1,2-diol', formula: 'C₂H₆O₂', groups: ['Zwei Hydroxygruppen'],
      where: 'Frostschutzmittel im Kühlwasser von Autos. Es ist giftig.',
      m: mol(function (h) { var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), o1 = h.at(c1, -30, 'OH'); h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, o1); }) },
    { id: 'acetaldehyd', cat: 'Alkohole & Carbonyle', name: 'Acetaldehyd', alt: 'Ethanal', formula: 'C₂H₄O', groups: ['Aldehyd'],
      where: 'Entsteht beim Abbau von Ethanol in der Leber und ist mitverantwortlich für die Katersymptome.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, 90, 'O'); h.bd(c0, c1); h.bd(c1, o, 2); }) },
    { id: 'ameisen', cat: 'Säuren & Ester', name: 'Ameisensäure', alt: 'Methansäure', formula: 'CH₂O₂', groups: ['Carboxygruppe'],
      where: 'Im Gift von Ameisen und in Brennnesselhaaren. Wird auch zum Entkalken und Konservieren genutzt.',
      m: mol(function (h) { var c = h.add(0, 0), o = h.at(c, 90, 'O'), oh = h.at(c, -30, 'OH'); h.bd(c, o, 2); h.bd(c, oh); }) },
    { id: 'butter', cat: 'Säuren & Ester', name: 'Buttersäure', alt: 'Butansäure', formula: 'C₄H₈O₂', groups: ['Carboxygruppe'],
      where: 'Typischer Geruch von ranziger Butter und von Schweiß.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), c3 = h.at(c2, 30), o = h.at(c3, 90, 'O'), oh = h.at(c3, -30, 'OH'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, o, 2); h.bd(c3, oh); }) },
    { id: 'zitronen', cat: 'Säuren & Ester', name: 'Zitronensäure', alt: '2-Hydroxypropan-1,2,3-tricarbonsäure', formula: 'C₆H₈O₇', groups: ['Drei Carboxygruppen', 'Hydroxygruppe'],
      where: 'Zitrusfrüchte, Brausepulver und Entkalker. Als Citrat ist sie Teil des Citratzyklus.',
      m: mol(function (h) {
        var c0 = h.add(0, 0), oh = h.at(c0, 90, 'OH'); h.bd(c0, oh);
        var ca = h.at(c0, 180), cb = h.at(ca, 150), oa = h.at(cb, 90, 'O'), oa2 = h.at(cb, 210, 'HO');
        h.bd(c0, ca); h.bd(ca, cb); h.bd(cb, oa, 2); h.bd(cb, oa2);
        var cr = h.at(c0, 0), cc = h.at(cr, 30), ob = h.at(cc, 90, 'O'), ob2 = h.at(cc, -30, 'OH');
        h.bd(c0, cr); h.bd(cr, cc); h.bd(cc, ob, 2); h.bd(cc, ob2);
        var cd = h.at(c0, -90), od = h.at(cd, 210, 'O'), od2 = h.at(cd, -30, 'OH');
        h.bd(c0, cd); h.bd(cd, od, 2); h.bd(cd, od2);
      }) },
    { id: 'oxal', cat: 'Säuren & Ester', name: 'Oxalsäure', alt: 'Ethandisäure', formula: 'C₂H₂O₄', groups: ['Zwei Carboxygruppen'],
      where: 'In Rhabarber und Spinat. Ihre Salze (Oxalate) können Nierensteine bilden.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 0), a = h.at(c0, 120, 'HO'), b = h.at(c0, 240, 'O'), c = h.at(c1, 60, 'O'), d = h.at(c1, -60, 'OH'); h.bd(c0, c1); h.bd(c0, a); h.bd(c0, b, 2); h.bd(c1, c, 2); h.bd(c1, d); }) },
    { id: 'pyruvat', cat: 'Säuren & Ester', name: 'Brenztraubensäure', alt: 'Pyruvat, 2-Oxopropansäure', formula: 'C₃H₄O₃', groups: ['Carbonylgruppe (Keton)', 'Carboxygruppe'],
      where: 'Endprodukt der Glykolyse. Wird zu Acetyl-CoA oder bei Sauerstoffmangel zu Lactat umgesetzt.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, -30), o1 = h.at(c1, 270, 'O'), c2 = h.at(c1, 30), o2 = h.at(c2, 90, 'O'), o3 = h.at(c2, 330, 'OH'); h.bd(c0, c1); h.bd(c1, o1, 2); h.bd(c1, c2); h.bd(c2, o2, 2); h.bd(c2, o3); }) },

    { id: 'toluol', cat: 'Aromaten', name: 'Toluol', alt: 'Methylbenzol', formula: 'C₇H₈', groups: ['Aromatischer Ring', 'Methylgruppe'],
      where: 'Lösungsmittel in Lacken und Klebstoffen und Bestandteil von Benzin.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), me = h.at(r[0], 90); h.bd(r[0], me); }) },
    { id: 'benzoe', cat: 'Aromaten', name: 'Benzoesäure', alt: '', formula: 'C₇H₆O₂', groups: ['Aromatischer Ring', 'Carboxygruppe'],
      where: 'Konservierungsmittel E 210 in sauren Lebensmitteln. Kommt auch natürlich in Preiselbeeren vor.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c = h.at(r[0], 90), o = h.at(c, 30, 'O'), ho = h.at(c, 150, 'HO'); h.bd(r[0], c); h.bd(c, o, 2); h.bd(c, ho); }) },
    { id: 'anilin', cat: 'Aromaten', name: 'Anilin', alt: 'Aminobenzol', formula: 'C₆H₇N', groups: ['Aromatischer Ring', 'Aminogruppe'],
      where: 'Ausgangsstoff für Farbstoffe, Kunststoffe und viele Arzneistoffe.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), n = h.at(r[0], 90, 'NH₂'); h.bd(r[0], n); }) },
    { id: 'salicyl', cat: 'Aromaten', name: 'Salicylsäure', alt: '2-Hydroxybenzoesäure', formula: 'C₇H₆O₃', groups: ['Aromatischer Ring', 'Carboxygruppe', 'Hydroxygruppe'],
      where: 'In Aknemitteln und Hühneraugenpflastern. Ausgangsstoff von Aspirin, kommt in Weidenrinde vor.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK);
        var c = h.at(r[1], 60), o = h.at(c, 120, 'O'), oh = h.at(c, 0, 'OH'); h.bd(r[1], c); h.bd(c, o, 2); h.bd(c, oh);
        var ho = h.at(r[2], 120, 'HO'); h.bd(r[2], ho);
      }) },
    { id: 'naphthalin', cat: 'Aromaten', name: 'Naphthalin', alt: '', formula: 'C₁₀H₈', groups: ['Zwei kondensierte aromatische Ringe'],
      where: 'Der klassische Geruch von Mottenkugeln.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), cx2 = L * Math.sqrt(3);
        function pt(deg) { var q = deg * Math.PI / 180; return [cx2 + L * Math.cos(q), -L * Math.sin(q)]; }
        var t = pt(90), ur = pt(30), lr = pt(-30), b = pt(-90);
        var a1 = h.add(t[0], t[1]), a2 = h.add(ur[0], ur[1]), a3 = h.add(lr[0], lr[1]), a4 = h.add(b[0], b[1]);
        h.bd(r[5], a1); h.bd(a1, a2, 2, [cx2, 0]); h.bd(a2, a3); h.bd(a3, a4, 2, [cx2, 0]); h.bd(a4, r[4]);
      }) },

    { id: 'ibuprofen', cat: 'Wirkstoffe & Aromastoffe', name: 'Ibuprofen', alt: '2-(4-Isobutylphenyl)propansäure', formula: 'C₁₃H₁₈O₂', groups: ['Carboxygruppe', 'Aromatischer Ring'],
      ster: '(S)-Ibuprofen ist der wirksame Teil, verkauft wird meist das Racemat',
      where: 'Schmerz- und Entzündungshemmer. Wie ASS hemmt es die Cyclooxygenase.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK);
        var c1 = h.at(r[3], 210), c2 = h.at(c1, 150), m1 = h.at(c2, 90), m2 = h.at(c2, 210);
        h.bd(r[3], c1); h.bd(c1, c2); h.bd(c2, m1); h.bd(c2, m2);
        var c3 = h.at(r[0], 30), mA = h.at(c3, 90), c4 = h.at(c3, -30), o = h.at(c4, 30, 'O'), oh = h.at(c4, 270, 'OH');
        h.bd(r[0], c3); h.bd(c3, mA, 'd'); h.bd(c3, c4); h.bd(c4, o, 2); h.bd(c4, oh); h.st(c3, [c4, r[0], mA], 'S');
      }) },
    { id: 'nikotin', cat: 'Wirkstoffe & Aromastoffe', name: 'Nikotin', alt: '', formula: 'C₁₀H₁₄N₂', groups: ['Pyridin-Ring', 'Pyrrolidin-Ring', 'Tertiäres Amin'],
      ster: '(S)-(−)-Nikotin',
      where: 'Wirkstoff der Tabakpflanze. Er bindet an nikotinische Acetylcholin-Rezeptoren.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK, { 3: 'N' });
        var p0 = h.at(r[5], 30); h.bd(p0, r[5], 'w');
        var a = h.m.atoms[p0], cx = a.x + RP * Math.cos(Math.PI / 6), cy = a.y - RP * Math.sin(Math.PI / 6);
        var idx = [p0], k, q;
        for (k = 1; k < 5; k++) { q = (210 + 72 * k) * Math.PI / 180; idx.push(h.add(cx + RP * Math.cos(q), cy - RP * Math.sin(q), k === 4 ? 'N' : '')); }
        for (k = 0; k < 5; k++) h.bd(idx[k], idx[(k + 1) % 5]);
        var me = h.at(idx[4], 138); h.bd(idx[4], me); h.st(p0, [idx[4], r[5], idx[1]], 'S');
      }) },
    { id: 'limonen', cat: 'Wirkstoffe & Aromastoffe', name: 'Limonen', alt: '', formula: 'C₁₀H₁₆', groups: ['Ring mit Doppelbindung', 'Terpen'],
      ster: '(R)-(+)-Limonen',
      where: 'Duftstoff in Orangen- und Zitronenschalen. Steckt in vielen Reinigern.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 1, 2]);
        var me = h.at(r[0], 90); h.bd(r[0], me);
        var c = h.at(r[3], -90), a = h.at(c, -30), b = h.at(c, 210);
        h.bd(r[3], c, 'd'); h.bd(c, a, 2); h.bd(c, b); h.st(r[3], [c, r[4], r[2]], 'R');
      }) },
    { id: 'dopamin', cat: 'Wirkstoffe & Aromastoffe', name: 'Dopamin', alt: '', formula: 'C₈H₁₁NO₂', groups: ['Catechol (zwei Hydroxygruppen am Ring)', 'Aminogruppe'],
      where: 'Neurotransmitter im Belohnungssystem. Der Körper stellt ihn aus Tyrosin her.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK);
        var ho = h.at(r[2], 210, 'HO'), oh = h.at(r[3], -90, 'OH'); h.bd(r[2], ho); h.bd(r[3], oh);
        var c1 = h.at(r[0], 90), c2 = h.at(c1, 150), n = h.at(c2, 210, 'H₂N');
        h.bd(r[0], c1); h.bd(c1, c2); h.bd(c2, n);
      }) },

    { id: 'vitc', cat: 'Vitamine', name: 'Vitamin C', alt: 'Ascorbinsäure', formula: 'C₆H₈O₆', groups: ['Lacton (cyclischer Ester)', 'Enol-Hydroxygruppen', 'Diol-Seitenkette', 'wasserlöslich'],
      ster: 'L-Ascorbinsäure',
      where: 'Zitrusfrüchte und Paprika. Wirkt als Antioxidans und wird für die Kollagensynthese gebraucht.',
      m: mol(function (h) {
        var idx = [], k, q, lab = { 3: 'O' };
        for (k = 0; k < 5; k++) { q = (90 + 72 * k) * Math.PI / 180; idx.push(h.add(RP * Math.cos(q), -RP * Math.sin(q), lab[k])); }
        h.bd(idx[0], idx[1], 2, [0, 0]); h.bd(idx[1], idx[2]); h.bd(idx[2], idx[3]); h.bd(idx[3], idx[4]); h.bd(idx[4], idx[0]);
        var a = h.at(idx[0], 90, 'OH'), b = h.at(idx[1], 162, 'HO'), c = h.at(idx[4], 18, 'O');
        h.bd(idx[0], a); h.bd(idx[1], b); h.bd(idx[4], c, 2); h.ion(b, 'acid', 4.2);
        var c5 = h.at(idx[2], 240), o5 = h.at(c5, 180, 'HO'), c6 = h.at(c5, 300), o6 = h.at(c6, 0, 'OH');
        h.bd(idx[2], c5, 'd'); h.bd(c5, o5, 'd'); h.bd(c5, c6); h.bd(c6, o6);
        h.st(idx[2], [idx[3], idx[1], c5], 'R'); h.st(c5, [o5, idx[2], c6], 'S');
      }) },
    { id: 'glucose', cat: 'Stoffwechsel & Pflanzen', name: 'β-D-Glucose', alt: 'β-D-Glucopyranose, Traubenzucker', formula: 'C₆H₁₂O₆', groups: ['Fünf Hydroxygruppen', 'Ring mit Halbacetal', 'β-Anomer'],
      ster: 'β-D-Glucopyranose (häufigste Form in Lösung, etwa 64 %)',
      where: 'Zentraler Energieträger der Zellen und Baustein der Cellulose. Beim β-Anomer zeigt die OH-Gruppe am C1 nach oben, auf dieselbe Seite wie die CH₂OH-Gruppe. In Lösung wandeln sich α- und β-Form über die offene Kette ineinander um (Mutarotation).',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0);
        var o1 = hoh(h, q[0], 1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hch(h, q[4], 1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S');
        h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], q[3], c6], 'R');
      }) },

    { id: 'aglucose', cat: 'Stoffwechsel & Pflanzen', name: 'α-D-Glucose', alt: 'α-D-Glucopyranose', formula: 'C₆H₁₂O₆', groups: ['Fünf Hydroxygruppen', 'Ring mit Halbacetal', 'α-Anomer'],
      ster: 'α-D-Glucopyranose (etwa 36 % in Lösung)',
      where: 'Das α-Anomer: Die OH-Gruppe am C1 zeigt nach unten, auf die andere Seite als die CH₂OH-Gruppe. Stärke und Glykogen bestehen aus α-D-Glucose, und die Glykolyse beginnt mit dieser Form. Die Hexokinase akzeptiert beide Anomere, weil sie sich in Lösung rasch ineinander umwandeln.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0);
        var o1 = hoh(h, q[0], -1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hch(h, q[4], 1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'S'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S');
        h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], q[3], c6], 'R');
      }) },
    { id: 'glucosekette', cat: 'Stoffwechsel & Pflanzen', name: 'D-Glucose (offene Kette)', alt: 'Aldehydform, (2R,3S,4R,5R)-2,3,4,5,6-Pentahydroxyhexanal', formula: 'C₆H₁₂O₆', groups: ['Aldehyd', 'Fünf Hydroxygruppen', 'Kettenform'],
      ster: 'D-Glucose, (2R,3S,4R,5R)',
      where: 'Die offene Form liegt in Lösung nur zu etwa 0,02 % vor, sie ist aber das Zwischenstück der Mutarotation. Die Aldehydgruppe reagiert mit der OH-Gruppe am C5 zum Ring (Halbacetal). Wegen der freien Aldehydgruppe wirkt Glucose reduzierend (Fehling-Probe).',
      m: mol(function (h) {
        var c6 = h.add(0, 0), c5 = h.at(c6, 30), c4 = h.at(c5, -30), c3 = h.at(c4, 30), c2 = h.at(c3, -30), c1 = h.at(c2, 30);
        var o6 = h.at(c6, 150, 'HO'), o5 = h.at(c5, 90, 'OH'), o4 = h.at(c4, 270, 'OH'), o3 = h.at(c3, 90, 'OH'), o2 = h.at(c2, 270, 'OH'), o1 = h.at(c1, 90, 'O');
        h.bd(c6, c5); h.bd(c5, c4); h.bd(c4, c3); h.bd(c3, c2); h.bd(c2, c1); h.bd(c6, o6); h.bd(c1, o1, 2);
        h.bd(c5, o5, 'w'); h.bd(c4, o4, 'd'); h.bd(c3, o3, 'd'); h.bd(c2, o2, 'd');
        h.st(c2, [o2, c1, c3], 'R'); h.st(c3, [o3, c2, c4], 'S'); h.st(c4, [o4, c3, c5], 'R'); h.st(c5, [o5, c4, c6], 'R');
      }) },

    { id: 'alanin', cat: 'Aminosäuren', name: 'Alanin', alt: '2-Aminopropansäure', formula: 'C₃H₇NO₂', groups: ['Aminogruppe', 'Carboxygruppe', 'Methyl-Seitenkette'],
      ster: 'L-Alanin, (S)',
      where: 'Proteinbaustein. Wichtig im Glucose-Alanin-Zyklus zwischen Muskel und Leber.',
      m: mol(function (h) { var b = aaBase(h), me = h.at(b.c1, 150); h.bd(b.c1, me); }) },
    { id: 'serin', cat: 'Aminosäuren', name: 'Serin', alt: '2-Amino-3-hydroxypropansäure', formula: 'C₃H₇NO₃', groups: ['Aminogruppe', 'Carboxygruppe', 'Hydroxy-Seitenkette'],
      ster: 'L-Serin, (S)',
      where: 'Proteinbaustein. Seine OH-Gruppe wird in Proteinen oft phosphoryliert.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), oh = h.at(c3, 210, 'HO'); h.bd(b.c1, c3); h.bd(c3, oh); }) },
    { id: 'cystein', cat: 'Aminosäuren', name: 'Cystein', alt: '2-Amino-3-mercaptopropansäure', formula: 'C₃H₇NO₂S', groups: ['Aminogruppe', 'Carboxygruppe', 'Thiolgruppe (SH)'],
      ster: 'L-Cystein, (R) – der Schwefel ändert nur die Priorität, nicht die Raumform',
      where: 'Bildet Disulfidbrücken zwischen Proteinketten, zum Beispiel im Keratin der Haare.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), sh = h.at(c3, 210, 'HS'); h.m.acys = true; h.bd(b.c1, c3); h.bd(c3, sh); }) },
    { id: 'asp', cat: 'Aminosäuren', name: 'Asparaginsäure', alt: 'Aspartat', formula: 'C₄H₇NO₄', groups: ['Aminogruppe', 'Zwei Carboxygruppen'],
      ster: 'L-Aspartat, (S)',
      where: 'Saure Aminosäure und Proteinbaustein. Ausgangsstoff des Süßstoffs Aspartam.',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), o = h.at(c4, 150, 'O'), ho = h.at(c4, 270, 'OH');
        h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, o, 2); h.bd(c4, ho);
      }) },
    { id: 'glu', cat: 'Aminosäuren', name: 'Glutaminsäure', alt: 'Glutamat', formula: 'C₅H₉NO₄', groups: ['Aminogruppe', 'Zwei Carboxygruppen'],
      ster: 'L-Glutamat, (S)',
      where: 'Als Glutamat der wichtigste erregende Neurotransmitter. Als Würzmittel sorgt es für Umami.',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), o = h.at(c5, 90, 'O'), ho = h.at(c5, 210, 'HO');
        h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, o, 2); h.bd(c5, ho);
      }) },
    { id: 'phe', cat: 'Aminosäuren', name: 'Phenylalanin', alt: '', formula: 'C₉H₁₁NO₂', groups: ['Aminogruppe', 'Carboxygruppe', 'Aromatische Seitenkette'],
      ster: 'L-Phenylalanin, (S)',
      where: 'Essenzielle Aminosäure und Ausgangsstoff für Tyrosin.',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), a = h.m.atoms[c3];
        var r = ring(h, a.x - 2 * L * Math.cos(Math.PI / 6), a.y + L, 30, KEK); h.bd(b.c1, c3); h.bd(c3, r[0]);
      }) },
    { id: 'tyr', cat: 'Aminosäuren', name: 'Tyrosin', alt: '', formula: 'C₉H₁₁NO₃', groups: ['Aminogruppe', 'Carboxygruppe', 'Phenol-Seitenkette'],
      ster: 'L-Tyrosin, (S)',
      where: 'Vorstufe von Dopamin, Adrenalin und dem Pigment Melanin.',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), a = h.m.atoms[c3];
        var r = ring(h, a.x - 2 * L * Math.cos(Math.PI / 6), a.y + L, 30, KEK); h.bd(b.c1, c3); h.bd(c3, r[0]);
        var oh = h.at(r[3], 210, 'HO'); h.bd(r[3], oh);
      }) },

    { id: 'adenin', cat: 'Nucleobasen & Purine', name: 'Adenin', alt: '', formula: 'C₅H₅N₅', groups: ['Purinbase', 'Aminogruppe'],
      where: 'Base in DNA und RNA (paart mit Thymin bzw. Uracil) und Teil von ATP.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [2, 1, 2, 1, 0, 1], { 1: 'N', 3: 'N' });
        var nh = h.at(r[0], 90, 'NH₂'); h.bd(r[0], nh);
        fusedPent(h, r, 'N', 'HN', '78');
        mirrorX(h, 0);
      }) },
    { id: 'guanin', cat: 'Nucleobasen & Purine', name: 'Guanin', alt: '', formula: 'C₅H₅N₅O', groups: ['Purinbase', 'Carbonylgruppe', 'Aminogruppe'],
      where: 'Base in DNA und RNA. Es paart mit Cytosin über drei Wasserstoffbrücken.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 2, 1, 0, 1], { 1: 'NH', 3: 'N' });
        var o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2);
        var nh = h.at(r[2], 210, 'NH₂'); h.bd(r[2], nh);
        fusedPent(h, r, 'N', 'HN', '78');
        mirrorX(h, 0);
      }) },
    { id: 'cytosin', cat: 'Nucleobasen & Purine', name: 'Cytosin', alt: '', formula: 'C₄H₅N₃O', groups: ['Pyrimidinbase', 'Aminogruppe', 'Carbonylgruppe'],
      where: 'Base in DNA und RNA. Es paart mit Guanin. Durch Desaminierung entsteht daraus Uracil.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 2], { 5: 'N', 3: 'NH' });
        var nh = h.at(r[0], 90, 'NH₂'); h.bd(r[0], nh);
        var o = h.at(r[4], 330, 'O'); h.bd(r[4], o, 2);
      }) },
    { id: 'uracil', cat: 'Nucleobasen & Purine', name: 'Uracil', alt: '', formula: 'C₄H₄N₂O₂', groups: ['Pyrimidinbase', 'Zwei Carbonylgruppen'],
      where: 'Base der RNA. Sie ersetzt dort das Thymin.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 1], { 5: 'NH', 3: 'NH' });
        var o1 = h.at(r[0], 90, 'O'); h.bd(r[0], o1, 2);
        var o2 = h.at(r[4], 330, 'O'); h.bd(r[4], o2, 2);
      }) },
    { id: 'thymin', cat: 'Nucleobasen & Purine', name: 'Thymin', alt: '5-Methyluracil', formula: 'C₅H₆N₂O₂', groups: ['Pyrimidinbase', 'Zwei Carbonylgruppen', 'Methylgruppe'],
      where: 'Base der DNA. Sie paart mit Adenin über zwei Wasserstoffbrücken und ist Uracil mit zusätzlicher Methylgruppe.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 1], { 5: 'NH', 3: 'NH' });
        var o1 = h.at(r[0], 90, 'O'); h.bd(r[0], o1, 2);
        var o2 = h.at(r[4], 330, 'O'); h.bd(r[4], o2, 2);
        var me = h.at(r[1], 150); h.bd(r[1], me);
      }) },
    { id: 'harnsaeure', cat: 'Nucleobasen & Purine', name: 'Harnsäure', alt: '', formula: 'C₅H₄N₄O₃', groups: ['Purin-Gerüst', 'Drei Carbonylgruppen'],
      where: 'Endprodukt des Purinabbaus beim Menschen. Zu viel davon im Blut kann Gicht auslösen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 0, 1], { 1: 'HN', 3: 'NH' });
        var o6 = h.at(r[0], 90, 'O'); h.bd(r[0], o6, 2);
        var o2 = h.at(r[2], 210, 'O'); h.bd(r[2], o2, 2);
        var p = fusedPent(h, r, 'NH', 'NH', 'none');
        var o8 = h.at(p.c8, 0, 'O'); h.bd(p.c8, o8, 2);
      }) },

    { id: 'ethen', cat: 'Stoffwechsel & Pflanzen', name: 'Ethen', alt: 'Ethylen', formula: 'C₂H₄', groups: ['C=C-Doppelbindung'],
      where: 'Pflanzenhormon, das Früchte reifen lässt. Bananen und Äpfel geben es ab.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30); h.bd(c0, c1, 2); }) },
    { id: 'isopren', cat: 'Stoffwechsel & Pflanzen', name: 'Isopren', alt: '2-Methylbuta-1,3-dien', formula: 'C₅H₈', groups: ['Zwei Doppelbindungen (Dien)'],
      where: 'Baueinheit der Terpene und Steroide. Auch Kautschuk besteht aus Isopren-Einheiten.',
      m: mol(function (h) {
        var c0 = h.add(0, 0), c1 = h.at(c0, 30), me = h.at(c1, 90), c2 = h.at(c1, -30), c3 = h.at(c2, 30);
        h.bd(c0, c1, 2); h.bd(c1, me); h.bd(c1, c2); h.bd(c2, c3, 2);
      }) },
    { id: 'auxin', cat: 'Stoffwechsel & Pflanzen', name: 'Indol-3-essigsäure', alt: 'IAA, Auxin', formula: 'C₁₀H₉NO₂', groups: ['Indol-Gerüst', 'Carboxygruppe'],
      where: 'Das wichtigste Pflanzenwachstumshormon. Es steuert Streckungswachstum und Phototropismus.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK);
        var a = h.m.atoms, p4 = a[r[4]], p5 = a[r[5]];
        var pcx = (p4.x + p5.x) / 2 + AP, pcy = (p4.y + p5.y) / 2, ctr = [pcx, pcy];
        function pv(deg, l) { var q = deg * Math.PI / 180; return h.add(pcx + RP * Math.cos(q), pcy - RP * Math.sin(q), l); }
        var c3 = pv(72), c2 = pv(0), n1 = pv(-72, 'NH');
        h.bd(r[5], c3); h.bd(c3, c2, 2, ctr); h.bd(c2, n1); h.bd(n1, r[4]);
        var ch2 = h.at(c3, 72), cb = h.at(ch2, 12), o = h.at(cb, 72, 'O'), oh = h.at(cb, -48, 'OH');
        h.bd(c3, ch2); h.bd(ch2, cb); h.bd(cb, o, 2); h.bd(cb, oh);
      }) },

    /* ---- Aminosäuren (Rest der 20 proteinogenen) ---- */
    { id: 'valin', cat: 'Aminosäuren', name: 'Valin', alt: '2-Amino-3-methylbutansäure', formula: 'C₅H₁₁NO₂', groups: ['Aminogruppe', 'Carboxygruppe', 'Verzweigte Seitenkette'],
      ster: 'L-Valin, (S)',
      where: 'Essenzielle Aminosäure mit unpolarer, verzweigter Seitenkette. Bei der Sichelzellanämie ersetzt sie im Hämoglobin die Glutaminsäure an Position 6.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), m1 = h.at(c3, 90), m2 = h.at(c3, 210); h.bd(b.c1, c3); h.bd(c3, m1); h.bd(c3, m2); }) },
    { id: 'leucin', cat: 'Aminosäuren', name: 'Leucin', alt: '2-Amino-4-methylpentansäure', formula: 'C₆H₁₃NO₂', groups: ['Aminogruppe', 'Carboxygruppe', 'Verzweigte Seitenkette'],
      ster: 'L-Leucin, (S)',
      where: 'Essenzielle Aminosäure und besonders häufig in Proteinen. Leucin-Zipper sind Motive, mit denen sich DNA-bindende Proteine zusammenlagern.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), m1 = h.at(c4, 150), m2 = h.at(c4, 270); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, m1); h.bd(c4, m2); }) },
    { id: 'isoleucin', cat: 'Aminosäuren', name: 'Isoleucin', alt: '2-Amino-3-methylpentansäure', formula: 'C₆H₁₃NO₂', groups: ['Aminogruppe', 'Carboxygruppe', 'Verzweigte Seitenkette'],
      ster: 'L-Isoleucin, (2S,3S)',
      where: 'Essenzielle Aminosäure und Isomer des Leucins. Mit Valin und Leucin zählt sie zu den verzweigtkettigen Aminosäuren (BCAA).',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), me = h.at(c3, 90), c4 = h.at(c3, 210), c5 = h.at(c4, 150); h.bd(b.c1, c3); h.bd(c3, me, 'd'); h.bd(c3, c4); h.bd(c4, c5); h.st(c3, [b.c1, c4, me], 'S'); }) },
    { id: 'methionin', cat: 'Aminosäuren', name: 'Methionin', alt: '2-Amino-4-(methylthio)butansäure', formula: 'C₅H₁₁NO₂S', groups: ['Aminogruppe', 'Carboxygruppe', 'Thioether'],
      ster: 'L-Methionin, (S)',
      where: 'Essenzielle, schwefelhaltige Aminosäure. Sie ist die Start-Aminosäure der Proteinbiosynthese (Startcodon AUG).',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), s = h.at(c4, 150, 'S'), me = h.at(s, 210); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, s); h.bd(s, me); }) },
    { id: 'prolin', cat: 'Aminosäuren', name: 'Prolin', alt: 'Pyrrolidin-2-carbonsäure', formula: 'C₅H₉NO₂', groups: ['Sekundäres Amin im Ring', 'Carboxygruppe'],
      ster: 'L-Prolin, (S)',
      where: 'Die Aminogruppe ist Teil eines Rings. Prolin knickt Peptidketten ab und ist besonders häufig im Kollagen.',
      m: mol(function (h) {
        var P = pentAt(h, 0, 0, 0, { 1: 'NH' }); pbond(h, P);
        var cc = h.at(P.idx[0], 0), o = h.at(cc, 60, 'O'), o2 = h.at(cc, -60, 'OH');
        h.bd(P.idx[0], cc, 'd'); h.bd(cc, o, 2); h.bd(cc, o2);
        h.st(P.idx[0], [P.idx[1], cc, P.idx[4]], 'S');
      }) },
    { id: 'threonin', cat: 'Aminosäuren', name: 'Threonin', alt: '2-Amino-3-hydroxybutansäure', formula: 'C₄H₉NO₃', groups: ['Aminogruppe', 'Carboxygruppe', 'Hydroxy-Seitenkette'],
      ster: 'L-Threonin, (2S,3R)',
      where: 'Essenzielle Aminosäure. Wie Serin kann ihre OH-Gruppe in Proteinen phosphoryliert werden.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), o = h.at(c3, 90, 'OH'), me = h.at(c3, 210); h.bd(b.c1, c3); h.bd(c3, o); h.bd(c3, me, 'w'); h.st(c3, [o, b.c1, me], 'R'); }) },
    { id: 'asn', cat: 'Aminosäuren', name: 'Asparagin', alt: '2,4-Diamino-4-oxobutansäure', formula: 'C₄H₈N₂O₃', groups: ['Aminogruppe', 'Carboxygruppe', 'Amid-Seitenkette'],
      ster: 'L-Asparagin, (S)',
      where: 'Amid der Asparaginsäure. An ihrer Seitenkette werden in Proteinen Zuckerreste angehängt (N-Glykosylierung).',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), o = h.at(c4, 150, 'O'), n = h.at(c4, 270, 'NH₂'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, o, 2); h.bd(c4, n); }) },
    { id: 'gln', cat: 'Aminosäuren', name: 'Glutamin', alt: '2,5-Diamino-5-oxopentansäure', formula: 'C₅H₁₀N₂O₃', groups: ['Aminogruppe', 'Carboxygruppe', 'Amid-Seitenkette'],
      ster: 'L-Glutamin, (S)',
      where: 'Häufigste freie Aminosäure im Blut. Als Amid der Glutaminsäure dient sie im Stoffwechsel als Stickstoffspeicher.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), o = h.at(c5, 90, 'O'), n = h.at(c5, 210, 'H₂N'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, o, 2); h.bd(c5, n); }) },
    { id: 'lysin', cat: 'Aminosäuren', name: 'Lysin', alt: '2,6-Diaminohexansäure', formula: 'C₆H₁₄N₂O₂', groups: ['Zwei Aminogruppen', 'Carboxygruppe'],
      ster: 'L-Lysin, (S)',
      where: 'Essenzielle Aminosäure mit basischer Seitenkette. In Histonen wird sie acetyliert und methyliert und steuert so die Genaktivität.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), c6 = h.at(c5, 210), n = h.at(c6, 150, 'H₂N'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, n); }) },
    { id: 'arginin', cat: 'Aminosäuren', name: 'Arginin', alt: '2-Amino-5-guanidinopentansäure', formula: 'C₆H₁₄N₄O₂', groups: ['Guanidinogruppe', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-Arginin, (S)',
      where: 'Basische Aminosäure und Teil des Harnstoffzyklus. Aus ihr entsteht das Signalmolekül Stickstoffmonoxid (NO).',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), c6 = h.at(c5, 210), n1 = h.at(c6, 150, 'HN'), cg = h.at(n1, 210), n2 = h.at(cg, 150, 'H₂N'), n3 = h.at(cg, 270, 'NH');
        h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, n1); h.bd(n1, cg); h.bd(cg, n2); h.bd(cg, n3, 2);
      }) },
    { id: 'histidin', cat: 'Aminosäuren', name: 'Histidin', alt: '2-Amino-3-(imidazol-4-yl)propansäure', formula: 'C₆H₉N₃O₂', groups: ['Imidazolring', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-Histidin, (S)',
      where: 'Der Imidazolring puffert nahe dem neutralen pH und sitzt in vielen aktiven Zentren von Enzymen. Aus Histidin entsteht Histamin.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), a = h.at(c3, 210); h.bd(b.c1, c3); h.bd(c3, a); imidazole(h, a, 210); }) },
    { id: 'trp', cat: 'Aminosäuren', name: 'Tryptophan', alt: '2-Amino-3-(indol-3-yl)propansäure', formula: 'C₁₁H₁₂N₂O₂', groups: ['Indol-Ring', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-Tryptophan, (S)',
      where: 'Essenzielle Aminosäure mit der größten Seitenkette. Aus ihr entstehen Serotonin und Melatonin.',
      m: mol(function (h) {
        var b = aaBase(h), cb = h.at(b.c1, 150), start = h.m.atoms.length, x = indole(h), A = h.m.atoms, P = A[x.c3], tgt = h.m.atoms[cb];
        function rot(p, deg, qx, qy) { var r = deg * Math.PI / 180, dx = p[0] - qx, dy = -(p[1] - qy); return [qx + dx * Math.cos(r) - dy * Math.sin(r), qy - (dx * Math.sin(r) + dy * Math.cos(r))]; }
        var px = P.x, py = P.y, tx = tgt.x - L * Math.cos(Math.PI / 6), ty = tgt.y + L / 2, k, q;
        for (k = start; k < A.length; k++) { q = rot([A[k].x, A[k].y], -42, px, py); A[k].x = q[0] + tx - px; A[k].y = q[1] + ty - py; }
        h.m.bonds.forEach(function (bd) { if (bd.ctr && bd.i >= start) { q = rot(bd.ctr, -42, px, py); bd.ctr = [q[0] + tx - px, q[1] + ty - py]; } });
        h.bd(b.c1, cb); h.bd(cb, x.c3);
      }) },

    /* ---- Zucker & Nucleotide ---- */
    { id: 'ribose', cat: 'Zucker & Nucleotide', name: 'Ribose', alt: 'D-Ribose (Ringform)', formula: 'C₅H₁₀O₅', groups: ['Fünfring (Furanose)', 'Hydroxygruppen'],
      ster: 'β-D-Ribofuranose',
      where: 'Zucker im Rückgrat der RNA und in ATP.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o1 = hoh(h, q[0], 1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], -1, 0), c5 = hch(h, q[3], 1, 0);
        h.st(q[0], [q[4], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c5], 'R');
      }) },
    { id: 'desoxyribose', cat: 'Zucker & Nucleotide', name: 'Desoxyribose', alt: '2-Desoxy-D-ribose', formula: 'C₅H₁₀O₄', groups: ['Fünfring (Furanose)', 'Hydroxygruppen'],
      ster: '2-Desoxy-β-D-ribofuranose',
      where: 'Zucker im Rückgrat der DNA. Im Vergleich zur Ribose fehlt die OH-Gruppe am C2.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o1 = hoh(h, q[0], 1, 0), o3 = hoh(h, q[2], -1, 0), c5 = hch(h, q[3], 1, 0);
        h.st(q[0], [q[4], o1, q[1]], 'R'); h.st(q[2], [o3, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c5], 'R');
      }) },
    { id: 'afructose', cat: 'Zucker & Nucleotide', name: 'α-D-Fructose', alt: 'α-D-Fructofuranose', formula: 'C₆H₁₂O₆', groups: ['Fünfring (Furanose)', 'Hydroxygruppen', 'Keto-Zucker', 'α-Anomer'],
      ster: 'α-D-Fructofuranose',
      where: 'Das α-Anomer der Fructose: Die OH-Gruppe am C2 zeigt nach unten. In Lösung liegt Fructose überwiegend als Pyranose vor, im Saccharose-Molekül und in den Phosphorylierungsprodukten der Glykolyse aber als Furanose.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o2 = hv(h, q[0], -1, 'OH', 62), c1 = hch(h, q[0], 1, 0), o3 = hv(h, q[1], 1, 'HO'), o4 = hoh(h, q[2], -1, 0), c6 = hch(h, q[3], 1, 0);
        h.st(q[0], [q[4], o2, q[1], c1], 'S'); h.st(q[1], [o3, q[0], q[2]], 'S'); h.st(q[2], [o4, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c6], 'R');
      }) },
    { id: 'fructose', cat: 'Zucker & Nucleotide', name: 'β-D-Fructose', alt: 'β-D-Fructofuranose, Fruchtzucker', formula: 'C₆H₁₂O₆', groups: ['Fünfring (Furanose)', 'Hydroxygruppen', 'Keto-Zucker'],
      ster: 'β-D-Fructofuranose',
      where: 'In Obst und Honig. Mit Glucose bildet sie den Haushaltszucker Saccharose.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o2 = hv(h, q[0], 1, 'OH', 62), c1 = hch(h, q[0], -1, 0), o3 = hv(h, q[1], 1, 'HO'), o4 = hoh(h, q[2], -1, 0), c6 = hch(h, q[3], 1, 0);
        h.st(q[0], [q[4], o2, q[1], c1], 'R'); h.st(q[1], [o3, q[0], q[2]], 'S'); h.st(q[2], [o4, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c6], 'R');
      }) },
    { id: 'adenosin', cat: 'Zucker & Nucleotide', name: 'Adenosin', alt: 'Adenin + Ribose', formula: 'C₁₀H₁₃N₅O₄', groups: ['Nucleosid', 'Purinbase', 'Ribose'],
      ster: 'β-D-Ribofuranosyl, (2R,3R,4S,5R)',
      where: 'Die Base Adenin, über N9 mit Ribose verbunden. Koffein blockiert die Adenosin-Rezeptoren im Gehirn.',
      m: mol(function (h) { var c5 = adenosinCore(h); oh(h, c5, 150); }) },
    { id: 'atp', cat: 'Zucker & Nucleotide', name: 'ATP', alt: 'Adenosintriphosphat', formula: 'C₁₀H₁₆N₅O₁₃P₃', groups: ['Nucleotid', 'Drei Phosphatgruppen', 'Ribose', 'Adenin'],
      ster: 'β-D-Ribofuranose-Rest',
      where: 'Universeller Energieträger der Zelle. Beim Abspalten der letzten Phosphatgruppe wird Energie frei. Bei pH 7 sind die Phosphatgruppen deprotoniert, daher die negativen Ladungen (die Summenformel gilt für die ungeladene Säure).',
      m: mol(function (h) { var c5 = adenosinCore(h); phosL(h, c5, 3); }) },

    /* ---- Steroide & Botenstoffe ---- */
    { id: 'cholesterin', cat: 'Steroide & Botenstoffe', name: 'Cholesterin', alt: 'Cholesterol', formula: 'C₂₇H₄₆O', groups: ['Steroidgerüst (vier Ringe)', 'Hydroxygruppe', 'C=C-Doppelbindung'],
      ster: '(3S,8S,9S,10R,13R,14S,17R), 3β-OH und β-Methylgruppen',
      where: 'Baustein tierischer Zellmembranen und Ausgangsstoff der Steroidhormone, Gallensäuren und von Vitamin D.',
      m: mol(function (h) {
        var a = steroid(h, ['c5-c6']), o = h.at(a.c3, 210, 'HO'); h.bd(a.c3, o, 'w');
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); hs(h, a.c14, 270, 'd');
        var c20 = h.at(a.c17, 72); h.bd(a.c17, c20, 'w');
        var c21 = h.at(c20, 132); h.bd(c20, c21, 'd');
        var c22 = h.at(c20, 12); h.bd(c20, c22);
        var c23 = h.at(c22, 72); h.bd(c22, c23);
        var c24 = h.at(c23, 12); h.bd(c23, c24);
        var c25 = h.at(c24, 72); h.bd(c24, c25);
        var c26 = h.at(c25, 132); h.bd(c25, c26);
        var c27 = h.at(c25, 12); h.bd(c25, c27);
        h.st(a.c3, [o, a.c4, a.c2], 'S'); h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(c20, [a.c17, c22, c21], 'R');
      }) },
    { id: 'estradiol', cat: 'Steroide & Botenstoffe', name: 'Östradiol', alt: 'Estradiol', formula: 'C₁₈H₂₄O₂', groups: ['Steroidgerüst', 'Aromatischer A-Ring (Phenol)', 'Zwei Hydroxygruppen'],
      ster: '(8R,9S,13S,14S,17S)',
      where: 'Das wichtigste Östrogen und weibliches Sexualhormon. Der aromatische A-Ring unterscheidet es von Testosteron.',
      m: mol(function (h) {
        var a = steroid(h, ['c1-c2', 'c3-c4', 'c5-c10']), o = h.at(a.c3, 210, 'HO'); h.bd(a.c3, o);
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o17 = h.at(a.c17, 72, 'OH'); h.bd(a.c17, o17, 'w');
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S'); h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S'); h.st(a.c17, [o17, a.c13, a.c16], 'S');
      }) },
    { id: 'testosteron', cat: 'Steroide & Botenstoffe', name: 'Testosteron', alt: '', formula: 'C₁₉H₂₈O₂', groups: ['Steroidgerüst', 'Keton (Enon)', 'Hydroxygruppe'],
      ster: '(8R,9S,10R,13S,14S,17S)',
      where: 'Das wichtigste männliche Sexualhormon (Androgen). Es wird aus Cholesterin gebildet.',
      m: mol(function (h) {
        var a = steroid(h, ['c4-c5']), o = h.at(a.c3, 210, 'O'); h.bd(a.c3, o, 2);
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o17 = h.at(a.c17, 72, 'OH'); h.bd(a.c17, o17, 'w');
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S');
        h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S'); h.st(a.c17, [o17, a.c13, a.c16], 'S');
      }) },
    { id: 'gaba', cat: 'Steroide & Botenstoffe', name: 'GABA', alt: 'γ-Aminobuttersäure, 4-Aminobutansäure', formula: 'C₄H₉NO₂', groups: ['Aminogruppe', 'Carboxygruppe'],
      where: 'Wichtigster hemmender Neurotransmitter im Gehirn. Er entsteht aus Glutamat durch Abspaltung der Carboxygruppe.',
      m: mol(function (h) {
        var n = h.add(0, 0, 'H₂N'), ca = h.at(n, -30), cb = h.at(ca, 30), cc = h.at(cb, -30), cd = h.at(cc, 30), o = h.at(cd, 90, 'O'), o2 = h.at(cd, -30, 'OH');
        h.bd(n, ca); h.bd(ca, cb); h.bd(cb, cc); h.bd(cc, cd); h.bd(cd, o, 2); h.bd(cd, o2);
      }) },
    { id: 'serotonin', cat: 'Steroide & Botenstoffe', name: 'Serotonin', alt: '5-Hydroxytryptamin (5-HT)', formula: 'C₁₀H₁₂N₂O', groups: ['Indol-Ring', 'Hydroxygruppe', 'Aminogruppe'],
      where: 'Neurotransmitter und Gewebehormon, beeinflusst unter anderem Stimmung und Darmbewegung. Es wird aus Tryptophan gebildet.',
      m: mol(function (h) {
        var x = indole(h); oh(h, x.r[1], 150);
        var ch2 = h.at(x.c3, 72), cb = h.at(ch2, 12), nn = h.at(cb, -48, 'NH₂');
        h.bd(x.c3, ch2); h.bd(ch2, cb); h.bd(cb, nn);
      }) },
    { id: 'adrenalin', cat: 'Steroide & Botenstoffe', name: 'Adrenalin', alt: 'Epinephrin', formula: 'C₉H₁₃NO₃', groups: ['Catechol', 'Sekundäres Amin', 'Hydroxygruppe'],
      ster: '(R)-(−)-Adrenalin',
      where: 'Stresshormon aus dem Nebennierenmark. Es entsteht aus Tyrosin über Dopamin und Noradrenalin.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK);
        var ho = h.at(r[2], 210, 'HO'), o2 = h.at(r[3], -90, 'OH'); h.bd(r[2], ho); h.bd(r[3], o2);
        var c1 = h.at(r[0], 90), ohc = h.at(c1, 30, 'OH'), c2 = h.at(c1, 150), n = h.at(c2, 210, 'HN'), me = h.at(n, 150);
        h.bd(r[0], c1); h.bd(c1, ohc, 'd'); h.bd(c1, c2); h.bd(c2, n); h.bd(n, me); h.st(c1, [ohc, c2, r[0]], 'R');
      }) },
    { id: 'histamin', cat: 'Steroide & Botenstoffe', name: 'Histamin', alt: '', formula: 'C₅H₉N₃', groups: ['Imidazolring', 'Aminogruppe'],
      where: 'Gewebehormon bei Allergien und Entzündungen. Es entsteht aus Histidin durch Abspaltung von CO₂. Antihistaminika blockieren seine Rezeptoren.',
      m: mol(function (h) {
        var n = h.add(0, 0, 'H₂N'), ca = h.at(n, -30), cb = h.at(ca, 30), a = h.at(cb, -30);
        h.bd(n, ca); h.bd(ca, cb); h.bd(cb, a); imidazole(h, a, -30);
      }) },

    /* ---- Vitamin ---- */
    { id: 'nicotinamid', cat: 'Vitamine', name: 'Nicotinamid', alt: 'Niacinamid, Vitamin B3', formula: 'C₆H₆N₂O', groups: ['Pyridin-Ring', 'Amid', 'wasserlöslich'],
      where: 'Vitamin B3. Es ist Baustein der Coenzyme NAD und NADP, die in Stoffwechselreaktionen Elektronen übertragen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK, { 2: 'N' });
        var c = h.at(r[0], 90), o = h.at(c, 30, 'O'), n = h.at(c, 150, 'H₂N');
        h.bd(r[0], c); h.bd(c, o, 2); h.bd(c, n);
      }) },

    /* ---- Kleine Moleküle ---- */
    { id: 'wasser', cat: 'Kleine Moleküle', name: 'Wasser', alt: '', formula: 'H₂O', groups: ['Polares Molekül', 'Gewinkelt (104,5°)'],
      where: 'Das Lösungsmittel des Lebens. Wasserstoffbrücken zwischen den Molekülen sorgen für den hohen Siedepunkt und die Oberflächenspannung.',
      m: mol(function (h) { var o = h.add(0, 0, 'O'), a = h.at(o, 217.75, 'H'), b = h.at(o, 322.25, 'H'); h.bd(o, a); h.bd(o, b); }) },
    { id: 'co2', cat: 'Kleine Moleküle', name: 'Kohlenstoffdioxid', alt: 'CO₂', formula: 'CO₂', groups: ['Zwei C=O-Doppelbindungen', 'Linear, unpolar'],
      where: 'Entsteht bei der Zellatmung und steckt im Sprudelwasser. Pflanzen binden es bei der Fotosynthese im Calvin-Zyklus.',
      m: mol(function (h) { var o1 = h.add(0, 0, 'O'), c = h.at(o1, 0, 'C'), o2 = h.at(c, 0, 'O'); h.bd(o1, c, 2); h.bd(c, o2, 2); }) },
    { id: 'ammoniak', cat: 'Kleine Moleküle', name: 'Ammoniak', alt: '', formula: 'NH₃', groups: ['Pyramidal gebaut', 'Basisch'],
      where: 'Zellgift, das die Leber zu Harnstoff entgiftet. Im Haushalt steckt es als Salmiakgeist in manchen Reinigern.',
      m: mol(function (h) { var n = h.add(0, 0, 'N'), a = h.at(n, 270, 'H'), b = h.at(n, 30, 'H'), c = h.at(n, 150, 'H'); h.bd(n, a); h.bd(n, b); h.bd(n, c); }) },
    { id: 'methan', cat: 'Kleine Moleküle', name: 'Methan', alt: '', formula: 'CH₄', groups: ['Tetraedrisch', 'Kohlenwasserstoff'],
      where: 'Hauptbestandteil von Erdgas und ein starkes Treibhausgas. Es entsteht auch bei der Verdauung von Wiederkäuern.',
      m: mol(function (h) { var c = h.add(0, 0, 'C'), a = h.at(c, 45, 'H'), b = h.at(c, 135, 'H'), d = h.at(c, 225, 'H'), e = h.at(c, 315, 'H'); h.bd(c, a); h.bd(c, b); h.bd(c, d); h.bd(c, e); }) },
    { id: 'h2o2', cat: 'Kleine Moleküle', name: 'Wasserstoffperoxid', alt: 'H₂O₂', formula: 'H₂O₂', groups: ['Peroxidbindung (O–O)'],
      where: 'Bleich- und Desinfektionsmittel. In Zellen entsteht es als Nebenprodukt und wird von der Katalase zu Wasser und Sauerstoff abgebaut.',
      m: mol(function (h) { var a = h.add(0, 0, 'H'), o1 = h.at(a, -30, 'O'), o2 = h.at(o1, 30, 'O'), b = h.at(o2, -30, 'H'); h.bd(a, o1); h.bd(o1, o2); h.bd(o2, b); }) },
    { id: 'phosphorsaeure', cat: 'Kleine Moleküle', name: 'Phosphorsäure', alt: 'H₃PO₄', formula: 'H₃PO₄', groups: ['Phosphatgruppe', 'Drei OH-Gruppen'],
      where: 'In Cola als Säuerungsmittel. Ihre Derivate bilden das Rückgrat von DNA und RNA und stecken in ATP.',
      m: mol(function (h) { var p = h.add(0, 0, 'P'), o = h.at(p, 90, 'O'), a = h.at(p, 180, 'HO'), b = h.at(p, 0, 'OH'), c = h.at(p, 270, 'OH'); h.bd(p, o, 2); h.bd(p, a); h.bd(p, b); h.bd(p, c); }) },

    /* ================= Erweiterung auf 150 Karten (2026-11-12, zweite Runde) ================= */

    /* ---- Alkohole & Carbonyle ---- */
    { id: 'methanol', cat: 'Alkohole & Carbonyle', name: 'Methanol', alt: 'Methylalkohol', formula: 'CH₄O', groups: ['Hydroxygruppe (primärer Alkohol)'],
      where: 'Der einfachste Alkohol, zum Beispiel als Vergällungsmittel in Brennspiritus und in Scheibenreiniger. Schon kleine Mengen sind giftig, weil der Körper daraus Formaldehyd und Ameisensäure macht.',
      m: mol(function (h) { var c = h.add(0, 0), o = h.at(c, 30, 'OH'); h.bd(c, o); }) },
    { id: 'butanol', cat: 'Alkohole & Carbonyle', name: '1-Butanol', alt: 'Butan-1-ol', formula: 'C₄H₁₀O', groups: ['Hydroxygruppe (primärer Alkohol)'],
      where: 'Lösungsmittel in Lacken und Farben. In winzigen Mengen steckt es im Fuselöl, das bei der alkoholischen Gärung entsteht.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 3, 30), o = h.at(z[2], -30, 'OH'); h.bd(z[2], o); }) },
    { id: 'formaldehyd', cat: 'Alkohole & Carbonyle', name: 'Formaldehyd', alt: 'Methanal', formula: 'CH₂O', groups: ['Aldehyd'],
      where: 'In wässriger Lösung (Formalin) als Konservierungsmittel für Präparate. Es vernetzt Aminogruppen von Proteinen, deshalb "fixiert" es Gewebe. Entsteht auch beim Abbau von Methanol.',
      m: mol(function (h) { var c = h.add(0, 0), a = h.at(c, 150, 'H'), b = h.at(c, 210, 'H'), o = h.at(c, 0, 'O'); h.bd(c, a); h.bd(c, b); h.bd(c, o, 2); }) },
    { id: 'benzaldehyd', cat: 'Alkohole & Carbonyle', name: 'Benzaldehyd', alt: '', formula: 'C₇H₆O', groups: ['Aromatischer Ring', 'Aldehyd'],
      where: 'Das Bittermandelaroma. Es steckt in Marzipan, Persipan und in Bittermandeln und Aprikosenkernen.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c = h.at(r[0], 90), o = h.at(c, 30, 'O'); h.bd(r[0], c); h.bd(c, o, 2); }) },
    { id: 'diethylether', cat: 'Alkohole & Carbonyle', name: 'Diethylether', alt: 'Ethoxyethan', formula: 'C₄H₁₀O', groups: ['Ether'],
      where: 'Früher das klassische Narkosemittel. Heute vor allem Lösungsmittel im Labor und Startspray für Motoren. Er ist extrem leicht entzündlich.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, -30, 'O'), c2 = h.at(o, 30), c3 = h.at(c2, -30); h.bd(c0, c1); h.bd(c1, o); h.bd(o, c2); h.bd(c2, c3); }) },
    { id: 'dihydroxyaceton', cat: 'Alkohole & Carbonyle', name: 'Dihydroxyaceton', alt: '1,3-Dihydroxypropan-2-on', formula: 'C₃H₆O₃', groups: ['Keton', 'Zwei Hydroxygruppen'],
      where: 'Wirkstoff in Selbstbräunern, er reagiert mit Aminosäuren der obersten Hautschicht. Als Phosphat ist es ein Zwischenprodukt der Glykolyse.',
      m: mol(function (h) { var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), o1 = h.at(c1, 90, 'O'), c2 = h.at(c1, -30), o2 = h.at(c2, 30, 'OH'); h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, o1, 2); h.bd(c1, c2); h.bd(c2, o2); }) },
    { id: 'glycerinaldehyd', cat: 'Alkohole & Carbonyle', name: 'Glycerinaldehyd', alt: '2,3-Dihydroxypropanal', formula: 'C₃H₆O₃', groups: ['Aldehyd', 'Zwei Hydroxygruppen'],
      ster: 'D-(+)-Glycerinaldehyd, (R)',
      where: 'Der einfachste Zucker (eine Triose). Als Glycerinaldehyd-3-phosphat ist er ein zentrales Zwischenprodukt der Glykolyse und des Calvin-Zyklus.',
      m: mol(function (h) { var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o1 = h.at(c1, 90, 'OH'), o2 = h.at(c2, 30, 'O'); h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o1, 'w'); h.bd(c2, o2, 2); h.st(c1, [o1, c2, c0], 'R'); }) },

    /* ---- Säuren & Ester ---- */
    { id: 'propionsaeure', cat: 'Säuren & Ester', name: 'Propionsäure', alt: 'Propansäure', formula: 'C₃H₆O₂', groups: ['Carboxygruppe'],
      where: 'Konservierungsstoff E280 gegen Schimmel in Brot und Backwaren. Propionsäurebakterien geben dem Emmentaler seinen Geschmack und seine Löcher.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 2, -30); cooh(h, z[1], 30); }) },
    { id: 'bernstein', cat: 'Säuren & Ester', name: 'Bernsteinsäure', alt: 'Butandisäure (Succinat)', formula: 'C₄H₆O₄', groups: ['Zwei Carboxygruppen'],
      where: 'Zwischenprodukt des Citratzyklus (als Succinat). Ihren Namen hat sie vom Bernstein, aus dem man sie früher gewann.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, -30); var z = zig(h, c0, 3, -30); cooh(h, z[2], -30); }) },
    { id: 'fumarsaeure', cat: 'Säuren & Ester', name: 'Fumarsäure', alt: 'trans-Butendisäure (Fumarat)', formula: 'C₄H₄O₄', groups: ['Zwei Carboxygruppen', 'trans-C=C-Doppelbindung'],
      ster: 'E-Form (trans), das cis-Isomer ist Maleinsäure',
      where: 'Zwischenprodukt des Citratzyklus und Säuerungsmittel E297. Ihr cis-Isomer heißt Maleinsäure.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, 30); var z = zig(h, c0, 3, 30, [1, 2, 1]); cooh(h, z[2], 30); }) },
    { id: 'malat', cat: 'Säuren & Ester', name: 'Äpfelsäure', alt: 'Hydroxybutandisäure (Malat)', formula: 'C₄H₆O₅', groups: ['Zwei Carboxygruppen', 'Hydroxygruppe'],
      ster: 'L-Malat, (S)',
      where: 'Gibt unreifen Äpfeln und Stachelbeeren den sauren Geschmack (Säuerungsmittel E296). Als Malat Teil des Citratzyklus.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, -30); var z = zig(h, c0, 3, -30), o1 = oh(h, z[0], 270, 'd'); cooh(h, z[2], -30); h.st(z[0], [o1, c0, z[1]], 'S'); }) },
    { id: 'weinsaeure', cat: 'Säuren & Ester', name: 'Weinsäure', alt: '2,3-Dihydroxybutandisäure', formula: 'C₄H₆O₆', groups: ['Zwei Carboxygruppen', 'Zwei Hydroxygruppen'],
      ster: 'L-(+)-Weinsäure, (2R,3R)',
      where: 'In Trauben und Wein, ihr Salz fällt als Weinstein aus. Sie steckt im Weinsteinbackpulver.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, 30); var z = zig(h, c0, 3, 30), o1 = oh(h, z[0], 90, 'd'), o2 = oh(h, z[1], 270, 'd'); cooh(h, z[2], 30); h.st(z[0], [o1, c0, z[1]], 'R'); h.st(z[1], [o2, z[2], z[0]], 'R'); }) },
    { id: 'oxalacetat', cat: 'Säuren & Ester', name: 'Oxalessigsäure', alt: 'Oxobutandisäure (Oxalacetat)', formula: 'C₄H₄O₅', groups: ['Zwei Carboxygruppen', 'Ketogruppe'],
      where: 'Im Citratzyklus nimmt sie Acetyl-CoA auf und bildet Citrat. Sie ist auch Ausgangspunkt der Gluconeogenese.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, 30); var z = zig(h, c0, 3, 30), o = h.at(z[0], 90, 'O'); h.bd(z[0], o, 2); cooh(h, z[2], 30); }) },
    { id: 'ketoglutarat', cat: 'Säuren & Ester', name: 'α-Ketoglutarsäure', alt: '2-Oxopentandisäure (α-Ketoglutarat)', formula: 'C₅H₆O₅', groups: ['Zwei Carboxygruppen', 'Ketogruppe'],
      where: 'Zwischenprodukt des Citratzyklus. Durch Transaminierung wird daraus die Aminosäure Glutamat.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, -30); var z = zig(h, c0, 4, -30), o = h.at(z[0], 270, 'O'); h.bd(z[0], o, 2); cooh(h, z[3], 30); }) },
    { id: 'palmitin', cat: 'Säuren & Ester', name: 'Palmitinsäure', alt: 'Hexadecansäure', formula: 'C₁₆H₃₂O₂', groups: ['Carboxygruppe', 'Gesättigte Fettsäure (C16)'],
      where: 'Die häufigste gesättigte Fettsäure. Sie steckt in Palmöl, Butter und Fleisch, und der Körper baut sie selbst aus Acetyl-CoA auf.',
      m: mol(function (h) {
        var c = h.add(0, 0), prev = c, steps = [30, -30, 30, -30, 30, -30, 30, 90, 150, 210, 150, 210, 150, 210, 150], k, i;
        for (k = 0; k < steps.length; k++) { i = h.at(prev, steps[k]); h.bd(prev, i); prev = i; }
        var o = h.at(prev, 90, 'O'), q = h.at(prev, 210, 'HO'); h.bd(prev, o, 2); h.bd(prev, q);
      }) },
    { id: 'oelsaeure', cat: 'Säuren & Ester', name: 'Ölsäure', alt: 'cis-9-Octadecensäure', formula: 'C₁₈H₃₄O₂', groups: ['Carboxygruppe', 'cis-C=C-Doppelbindung', 'Einfach ungesättigte Fettsäure (C18)'],
      ster: 'Z-Form (cis) an der Doppelbindung C9=C10',
      where: 'Hauptfettsäure im Olivenöl. Die cis-Doppelbindung knickt die Kette, deshalb ist Olivenöl bei Zimmertemperatur flüssig.',
      m: mol(function (h) {
        var c = h.add(0, 0), prev = c, steps = [30, -30, 30, -30, 30, -30, 30, -30, 30, 90, 150, 210, 150, 210, 150, 90, 30], k, i;
        cooStart(h, c, 30);
        for (k = 0; k < steps.length; k++) { i = h.at(prev, steps[k]); h.bd(prev, i, k === 8 ? 2 : 1); prev = i; }
      }) },
    { id: 'methylsalicylat', cat: 'Säuren & Ester', name: 'Methylsalicylat', alt: 'Salicylsäuremethylester', formula: 'C₈H₈O₃', groups: ['Aromatischer Ring', 'Ester', 'Hydroxygruppe'],
      where: 'Wintergrünöl, bekannt aus Rheumasalben und Kaugummi-Aroma. Im Körper wird es zu Salicylsäure gespalten, der Muttersubstanz von Aspirin.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), ho = h.at(r[1], 150, 'HO'); h.bd(r[1], ho);
        var c = h.at(r[0], 90), o1 = h.at(c, 150, 'O'), o2 = h.at(c, 30, 'O'), me = h.at(o2, 90);
        h.bd(r[0], c); h.bd(c, o1, 2); h.bd(c, o2); h.bd(o2, me);
      }) },
    { id: 'kohlensaeure', cat: 'Säuren & Ester', name: 'Kohlensäure', alt: 'H₂CO₃', formula: 'H₂CO₃', groups: ['Carbonylgruppe', 'Zwei Hydroxygruppen'],
      where: 'Entsteht, wenn sich CO₂ in Wasser löst, etwa im Sprudelwasser. Im Blut puffert das Paar Kohlensäure und Hydrogencarbonat den pH-Wert.',
      m: mol(function (h) { var c = h.add(0, 0), o = h.at(c, 90, 'O'), a = h.at(c, 210, 'HO'), b = h.at(c, 330, 'OH'); h.bd(c, o, 2); h.bd(c, a); h.bd(c, b); }) },

    /* ---- Aromaten ---- */
    { id: 'styrol', cat: 'Aromaten', name: 'Styrol', alt: 'Vinylbenzol', formula: 'C₈H₈', groups: ['Aromatischer Ring', 'Vinylgruppe'],
      where: 'Ausgangsstoff von Polystyrol: Styropor-Verpackungen, Joghurtbecher und CD-Hüllen.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c1 = h.at(r[0], 90), c2 = h.at(c1, 30); h.bd(r[0], c1); h.bd(c1, c2, 2); }) },
    { id: 'pyridin', cat: 'Aromaten', name: 'Pyridin', alt: '', formula: 'C₅H₅N', groups: ['Aromatischer Sechsring mit Stickstoff'],
      where: 'Stechend riechendes Lösungsmittel. Sein Ringgerüst steckt in Nicotinamid (Vitamin B3), Nicotin und Vitamin B6.',
      m: mol(function (h) { ring(h, 0, 0, 90, KEK, { 0: 'N' }); }) },
    { id: 'furan', cat: 'Aromaten', name: 'Furan', alt: '', formula: 'C₄H₄O', groups: ['Aromatischer Fünfring mit Sauerstoff'],
      where: 'Entsteht beim Rösten von Kaffee und Backen von Brot. Der Fünfring ist das Grundgerüst der Furanosen, etwa von Ribose und Fructose.',
      m: mol(function (h) { var P = pentAt(h, 0, 0, 90, { 0: 'O' }), i = P.idx; h.bd(i[0], i[1]); h.bd(i[1], i[2], 2, P.c); h.bd(i[2], i[3]); h.bd(i[3], i[4], 2, P.c); h.bd(i[4], i[0]); }) },
    { id: 'pyrrol', cat: 'Aromaten', name: 'Pyrrol', alt: '', formula: 'C₄H₅N', groups: ['Aromatischer Fünfring mit Stickstoff'],
      where: 'Vier Pyrrolringe bilden das Porphyrin-Gerüst von Häm im Hämoglobin und von Chlorophyll in Pflanzen.',
      m: mol(function (h) { var P = pentAt(h, 0, 0, 90, { 0: 'NH' }), i = P.idx; h.bd(i[0], i[1]); h.bd(i[1], i[2], 2, P.c); h.bd(i[2], i[3]); h.bd(i[3], i[4], 2, P.c); h.bd(i[4], i[0]); }) },
    { id: 'hydrochinon', cat: 'Aromaten', name: 'Hydrochinon', alt: 'Benzol-1,4-diol', formula: 'C₆H₆O₂', groups: ['Aromatischer Ring', 'Zwei Hydroxygruppen (para)'],
      where: 'Entwickler in der klassischen Fotografie und früher in Aufhellungscremes für die Haut. Es lässt sich leicht zu Chinon oxidieren.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), a = h.at(r[0], 90, 'OH'), b = h.at(r[3], 270, 'OH'); h.bd(r[0], a); h.bd(r[3], b); }) },
    { id: 'brenzcatechin', cat: 'Aromaten', name: 'Brenzcatechin', alt: 'Catechol, Benzol-1,2-diol', formula: 'C₆H₆O₂', groups: ['Aromatischer Ring', 'Zwei Hydroxygruppen (ortho)'],
      where: 'Das Catechol-Gerüst steckt in Dopamin, Adrenalin und in den Gerbstoffen von Tee und Wein. Catechole färben sich an der Luft braun, wie ein angeschnittener Apfel.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), a = h.at(r[2], 210, 'HO'), b = h.at(r[3], 270, 'OH'); h.bd(r[2], a); h.bd(r[3], b); }) },
    { id: 'paba', cat: 'Aromaten', name: 'p-Aminobenzoesäure', alt: 'PABA, 4-Aminobenzoesäure', formula: 'C₇H₇NO₂', groups: ['Aromatischer Ring', 'Aminogruppe', 'Carboxygruppe'],
      where: 'Bakterien brauchen sie zur Herstellung von Folsäure. Sulfonamid-Antibiotika blockieren genau diesen Schritt. Früher war sie ein UV-Filter in Sonnencreme.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), n = h.at(r[0], 90, 'NH₂'), c = h.at(r[3], 270), o = h.at(c, 210, 'O'), q = h.at(c, 330, 'OH'); h.bd(r[0], n); h.bd(r[3], c); h.bd(c, o, 2); h.bd(c, q); }) },
    { id: 'benzylalkohol', cat: 'Aromaten', name: 'Benzylalkohol', alt: 'Phenylmethanol', formula: 'C₇H₈O', groups: ['Aromatischer Ring', 'Hydroxygruppe (primärer Alkohol)'],
      where: 'Konservierungsmittel in Kosmetika und Medikamenten, Duftstoff (Jasmin) und Lösungsmittel.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c = h.at(r[0], 90), o = h.at(c, 30, 'OH'); h.bd(r[0], c); h.bd(c, o); }) },

    /* ---- Nucleobasen & Purine ---- */
    { id: 'theobromin', cat: 'Nucleobasen & Purine', name: 'Theobromin', alt: '3,7-Dimethylxanthin', formula: 'C₇H₈N₄O₂', groups: ['Purin-Gerüst', 'Amid-Gruppen', 'Zwei Methylgruppen'],
      where: 'Der Wirkstoff in Kakao und Schokolade, milder als Koffein. Hunde bauen es sehr langsam ab, deshalb ist Schokolade für sie giftig.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 0, 1], { 1: 'HN', 3: 'N' });
        var p = fusedPent(h, r, 'N', 'N', '89');
        var o6 = h.at(r[0], 90, 'O'); h.bd(r[0], o6, 2);
        var o2 = h.at(r[2], 210, 'O'); h.bd(r[2], o2, 2);
        var me3 = h.at(r[3], 270); h.bd(r[3], me3);
        var me7 = h.at(p.n7, 72); h.bd(p.n7, me7);
      }) },
    { id: 'theophyllin', cat: 'Nucleobasen & Purine', name: 'Theophyllin', alt: '1,3-Dimethylxanthin', formula: 'C₇H₈N₄O₂', groups: ['Purin-Gerüst', 'Amid-Gruppen', 'Zwei Methylgruppen'],
      where: 'In Spuren im Tee. Als Medikament erweitert es die Bronchien und wird bei Asthma und COPD eingesetzt.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 0, 1], { 1: 'N', 3: 'N' });
        fusedPent(h, r, 'NH', 'N', '89');
        var o6 = h.at(r[0], 90, 'O'); h.bd(r[0], o6, 2);
        var me1 = h.at(r[1], 150); h.bd(r[1], me1);
        var o2 = h.at(r[2], 210, 'O'); h.bd(r[2], o2, 2);
        var me3 = h.at(r[3], 270); h.bd(r[3], me3);
      }) },
    { id: 'xanthin', cat: 'Nucleobasen & Purine', name: 'Xanthin', alt: '', formula: 'C₅H₄N₄O₂', groups: ['Purin-Gerüst', 'Zwei Carbonylgruppen'],
      where: 'Zwischenstufe beim Abbau der Purine: Hypoxanthin wird zu Xanthin und dann zu Harnsäure. Koffein, Theobromin und Theophyllin sind methylierte Xanthine.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 0, 1], { 1: 'HN', 3: 'NH' });
        fusedPent(h, r, 'NH', 'N', '89');
        var o6 = h.at(r[0], 90, 'O'); h.bd(r[0], o6, 2);
        var o2 = h.at(r[2], 210, 'O'); h.bd(r[2], o2, 2);
      }) },
    { id: 'hypoxanthin', cat: 'Nucleobasen & Purine', name: 'Hypoxanthin', alt: '', formula: 'C₅H₄N₄O', groups: ['Purin-Gerüst', 'Carbonylgruppe'],
      where: 'Entsteht beim Abbau von Adenin und kommt in tRNA-Molekülen als Nucleosid Inosin vor. Die Xanthinoxidase macht daraus Xanthin.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 2, 1, 0, 1], { 1: 'HN', 3: 'N' });
        var o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2);
        fusedPent(h, r, 'N', 'NH', '78');
      }) },

    /* ---- Wirkstoffe & Aromastoffe ---- */
    { id: 'thymol', cat: 'Wirkstoffe & Aromastoffe', name: 'Thymol', alt: '2-Isopropyl-5-methylphenol', formula: 'C₁₀H₁₄O', groups: ['Aromatischer Ring', 'Hydroxygruppe (Phenol)', 'Isopropylgruppe'],
      where: 'Der Hauptaromastoff von Thymian. Er wirkt antiseptisch und steckt in Mundwässern und Hustensäften.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), ho = h.at(r[1], 150, 'HO'); h.bd(r[1], ho);
        var c = h.at(r[0], 90), a = h.at(c, 30), b = h.at(c, 150); h.bd(r[0], c); h.bd(c, a); h.bd(c, b);
        var me = h.at(r[3], 270); h.bd(r[3], me);
      }) },
    { id: 'eugenol', cat: 'Wirkstoffe & Aromastoffe', name: 'Eugenol', alt: '4-Allyl-2-methoxyphenol', formula: 'C₁₀H₁₂O₂', groups: ['Aromatischer Ring', 'Phenol', 'Methoxygruppe', 'Allylgruppe'],
      where: 'Der typische Duft von Nelken. Er riecht nach Zahnarztpraxis, denn er steckt in Füllungsmaterialien und wirkt leicht betäubend.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), ho = h.at(r[2], 210, 'HO'); h.bd(r[2], ho);
        var o = h.at(r[1], 150, 'O'), me = h.at(o, 90); h.bd(r[1], o); h.bd(o, me);
        var c1 = h.at(r[5], 30), c2 = h.at(c1, -30), c3 = h.at(c2, 30); h.bd(r[5], c1); h.bd(c1, c2); h.bd(c2, c3, 2);
      }) },
    { id: 'zimtaldehyd', cat: 'Wirkstoffe & Aromastoffe', name: 'Zimtaldehyd', alt: '3-Phenylprop-2-enal', formula: 'C₉H₈O', groups: ['Aromatischer Ring', 'C=C-Doppelbindung', 'Aldehyd'],
      ster: '(E)-Zimtaldehyd, trans-Doppelbindung',
      where: 'Der Hauptaromastoff von Zimt, gewonnen aus der Rinde des Zimtbaums.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c1 = h.at(r[0], 90), c2 = h.at(c1, 30), c3 = h.at(c2, -30), o = h.at(c3, 30, 'O'); h.bd(r[0], c1); h.bd(c1, c2, 2); h.bd(c2, c3); h.bd(c3, o, 2); }) },
    { id: 'carvon', cat: 'Wirkstoffe & Aromastoffe', name: 'Carvon', alt: '', formula: 'C₁₀H₁₄O', groups: ['Ring mit Keton', 'Zwei C=C-Doppelbindungen', 'Terpen'],
      ster: '(R)-(−)-Carvon (Minze) gezeigt, das Spiegelbild (S) riecht nach Kümmel',
      where: 'Das eine Spiegelbild riecht nach Kümmel, das andere nach Minze. Hier ein schönes Beispiel, dass Stereochemie den Geruch bestimmt.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 330, [1, 1, 1, 1, 2, 1]);
        var o = h.at(r[0], 330, 'O'); h.bd(r[0], o, 2);
        var me = h.at(r[5], 270); h.bd(r[5], me);
        var c = h.at(r[2], 90), a = h.at(c, 30), b = h.at(c, 150); h.bd(r[2], c, 'w'); h.bd(c, a, 2); h.bd(c, b); h.st(r[2], [c, r[1], r[3]], 'R');
      }) },
    { id: 'linalool', cat: 'Wirkstoffe & Aromastoffe', name: 'Linalool', alt: '3,7-Dimethylocta-1,6-dien-3-ol', formula: 'C₁₀H₁₈O', groups: ['Hydroxygruppe (tertiärer Alkohol)', 'Zwei C=C-Doppelbindungen', 'Terpen'],
      ster: '(R)-(−)-Linalool gezeigt, das Spiegelbild (S) riecht eher nach Koriander',
      where: 'Blumiger Duft von Lavendel, Koriander und Orangenblüten. Er steckt in vielen Parfums, Seifen und Waschmitteln und muss auf Kosmetika als Allergen deklariert werden.',
      m: mol(function (h) {
        var c1 = h.add(0, 0), c2 = h.at(c1, -30), c3 = h.at(c2, 30);
        h.bd(c1, c2, 2); h.bd(c2, c3);
        var o3 = oh(h, c3, 90, 'w'); var me = h.at(c3, 270); h.bd(c3, me);
        var c4 = h.at(c3, -30), c5 = h.at(c4, 30), c6 = h.at(c5, -30), c7 = h.at(c6, 30);
        h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, c7, 2);
        var m1 = h.at(c7, 90), m2 = h.at(c7, -30); h.bd(c7, m1); h.bd(c7, m2);
        h.st(c3, [o3, c2, c4, me], 'R');
      }) },
    { id: 'geraniol', cat: 'Wirkstoffe & Aromastoffe', name: 'Geraniol', alt: '(E)-3,7-Dimethylocta-2,6-dien-1-ol', formula: 'C₁₀H₁₈O', groups: ['Hydroxygruppe (primärer Alkohol)', 'Zwei C=C-Doppelbindungen', 'Terpen'],
      ster: '(2E)-Geraniol, trans-Doppelbindung an C2',
      where: 'Der Rosenduft. Er steckt in Rosen- und Geranienöl, in Parfums und Seifen und bildet sich auch in der Duftdrüse der Honigbiene.',
      m: mol(function (h) {
        var o = h.add(0, 0, 'HO'), c1 = h.at(o, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), c6 = h.at(c5, 30), c7 = h.at(c6, -30), c8 = h.at(c7, 30);
        h.bd(o, c1); h.bd(c1, c2); h.bd(c2, c3, 2); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, c7, 2); h.bd(c7, c8);
        var m3 = h.at(c3, 270), m7 = h.at(c7, 270); h.bd(c3, m3); h.bd(c7, m7);
      }) },
    { id: 'citral', cat: 'Wirkstoffe & Aromastoffe', name: 'Citral', alt: 'Geranial', formula: 'C₁₀H₁₆O', groups: ['Aldehyd', 'Zwei C=C-Doppelbindungen', 'Terpen'],
      ster: '(2E)-Citral = Geranial',
      where: 'Der Zitronenduft in Zitronengras und Zitronenschalen. Er ist Aromastoff in Limonaden, Süßigkeiten und Putzmitteln.',
      m: mol(function (h) {
        var o = h.add(0, 0, 'O'), c1 = h.at(o, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), c6 = h.at(c5, 30), c7 = h.at(c6, -30), c8 = h.at(c7, 30);
        h.bd(o, c1, 2); h.bd(c1, c2); h.bd(c2, c3, 2); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, c7, 2); h.bd(c7, c8);
        var m3 = h.at(c3, 270), m7 = h.at(c7, 270); h.bd(c3, m3); h.bd(c7, m7);
      }) },
    { id: 'capsaicin', cat: 'Wirkstoffe & Aromastoffe', name: 'Capsaicin', alt: '', formula: 'C₁₈H₂₇NO₃', groups: ['Aromatischer Ring', 'Amid', 'Phenol und Methoxygruppe', 'C=C-Doppelbindung'],
      ster: '(6E)-Capsaicin, trans-Doppelbindung',
      where: 'Der scharfe Stoff in Chili. Er aktiviert den Hitze- und Schmerzrezeptor TRPV1, deshalb fühlt sich Schärfe heiß an. Wärmepflaster enthalten ihn ebenfalls.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), ho = h.at(r[2], 210, 'HO'); h.bd(r[2], ho);
        var o = h.at(r[1], 150, 'O'), me = h.at(o, 90); h.bd(r[1], o); h.bd(o, me);
        var c1 = h.at(r[5], 30), n = h.at(c1, -30, 'NH'), c = h.at(n, 30), oc = h.at(c, 90, 'O');
        h.bd(r[5], c1); h.bd(c1, n); h.bd(n, c); h.bd(c, oc, 2);
        var z = zig(h, c, 6, -30, [1, 1, 1, 1, 1, 2]);
        var last = z[5], c8 = h.at(last, -30);
        h.bd(last, c8);
        var m1 = h.at(c8, 30), m2 = h.at(c8, 270); h.bd(c8, m1); h.bd(c8, m2);
        mirrorY(h);
      }) },

    /* ---- Stoffwechsel & Pflanzen ---- */
    { id: 'taurin', cat: 'Stoffwechsel & Pflanzen', name: 'Taurin', alt: '2-Aminoethansulfonsäure', formula: 'C₂H₇NO₃S', groups: ['Aminogruppe', 'Sulfonsäuregruppe'],
      where: 'In Energydrinks und in der Galle, wo es mit Gallensäuren zu Taurocholsäure verbunden wird. Es ist keine proteinogene Aminosäure.',
      m: mol(function (h) {
        var n = h.add(0, 0, 'H₂N'), c1 = h.at(n, -30), c2 = h.at(c1, 30), s = h.at(c2, -30, 'S');
        h.bd(n, c1); h.bd(c1, c2); h.bd(c2, s);
        var o1 = h.at(s, 90, 'O'), o2 = h.at(s, 270, 'O'), o3 = h.at(s, 0, 'OH'); h.bd(s, o1, 2); h.bd(s, o2, 2); h.bd(s, o3);
      }) },
    { id: 'kreatin', cat: 'Stoffwechsel & Pflanzen', name: 'Kreatin', alt: 'N-Methylguanidinoessigsäure', formula: 'C₄H₉N₃O₂', groups: ['Guanidinogruppe', 'Carboxygruppe'],
      where: 'Energiespeicher im Muskel als Kreatinphosphat und beliebtes Nahrungsergänzungsmittel im Kraftsport. Beim Abbau entsteht Kreatinin, ein Nierenwert im Blut.',
      m: mol(function (h) {
        var c = h.add(0, 0), n1 = h.at(c, 150, 'H₂N'), n2 = h.at(c, 270, 'NH'), n3 = h.at(c, 30, 'N');
        h.bd(c, n1); h.bd(c, n2, 2); h.bd(c, n3);
        var me = h.at(n3, 90), c4 = h.at(n3, -30), c5 = h.at(c4, 30);
        h.bd(n3, me); h.bd(n3, c4); h.bd(c4, c5); cooh(h, c5, 30);
      }) },
    { id: 'carnitin', cat: 'Stoffwechsel & Pflanzen', name: 'Carnitin', alt: '3-Hydroxy-4-trimethylammoniobutanoat', formula: 'C₇H₁₅NO₃', groups: ['Quartäres Ammonium', 'Hydroxygruppe', 'Carboxygruppe'],
      ster: 'L-Carnitin, (R)',
      where: 'Transportiert Fettsäuren in die Mitochondrien, wo sie abgebaut werden. Es kommt vor allem in Fleisch vor. Es liegt als Zwitterion vor (N⁺ und Carboxylat).',
      m: mol(function (h) {
        var n = quatN(h), c1 = h.at(n, 0), c2 = h.at(c1, -30);
        h.bd(n, c1); h.bd(c1, c2); var o2 = oh(h, c2, 270, 'w');
        var c3 = h.at(c2, 30), c4 = h.at(c3, -30); h.bd(c2, c3); h.bd(c3, c4); var ca = h.at(c4, -90, 'O'), cb = h.at(c4, 30, 'O⁻'); h.bd(c4, ca, 2); h.bd(c4, cb); h.st(c2, [o2, c1, c3], 'R');
      }) },
    { id: 'retinol', cat: 'Vitamine', name: 'Retinol', alt: 'Vitamin A', formula: 'C₂₀H₃₀O', groups: ['Ring mit Doppelbindung', 'Konjugierte Polyenkette', 'Hydroxygruppe', 'fettlöslich'],
      ster: 'all-E (alle Doppelbindungen trans)',
      where: 'Vitamin A aus Leber, Milch und Eigelb. Aus β-Carotin der Karotten bildet der Körper es selbst. Der Sehfarbstoff Rhodopsin enthält Retinal, das aus Retinol entsteht.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 2, 1]);
        var g1 = h.at(r[0], 60), g2 = h.at(r[0], 120); h.bd(r[0], g1); h.bd(r[0], g2);
        var me5 = h.at(r[4], 330); h.bd(r[4], me5);
        var c7 = h.at(r[5], 30), c8 = h.at(c7, -30), c9 = h.at(c8, 30), c10 = h.at(c9, -30), c11 = h.at(c10, 30), c12 = h.at(c11, -30), c13 = h.at(c12, 30), c14 = h.at(c13, -30), c15 = h.at(c14, 30);
        h.bd(r[5], c7); h.bd(c7, c8, 2); h.bd(c8, c9); h.bd(c9, c10, 2); h.bd(c10, c11); h.bd(c11, c12, 2); h.bd(c12, c13); h.bd(c13, c14, 2); h.bd(c14, c15);
        var m9 = h.at(c9, 90), m13 = h.at(c13, 90); h.bd(c9, m9); h.bd(c13, m13);
        var o = h.at(c15, -30, 'OH'); h.bd(c15, o);
      }) },
    { id: 'pep', cat: 'Stoffwechsel & Pflanzen', name: 'Phosphoenolpyruvat', alt: 'PEP', formula: 'C₃H₅O₆P', groups: ['Enolphosphat', 'Carboxygruppe', 'C=C-Doppelbindung'],
      where: 'Zwischenprodukt der Glykolyse mit sehr energiereicher Phosphatbindung. In der letzten Glykolysereaktion überträgt die Pyruvatkinase die Phosphatgruppe auf ADP und bildet ATP.',
      m: mol(function (h) {
        var c2 = h.add(0, 0), c1 = h.at(c2, 90); h.bd(c2, c1, 2);
        var c3 = h.at(c2, -30), o3 = h.at(c3, 270, 'O'), q3 = h.at(c3, 30, 'OH'); h.bd(c2, c3); h.bd(c3, o3, 2); h.bd(c3, q3);
        var o = h.at(c2, 210, 'O'), p = h.at(o, 150, 'P'); h.bd(c2, o); h.bd(o, p);
        var po = h.at(p, 90, 'O'), pa = h.at(p, 180, 'HO'), pb = h.at(p, 270, 'OH'); h.bd(p, po, 2); h.bd(p, pa); h.bd(p, pb);
      }) },
    { id: 'fructose6p', cat: 'Zucker & Nucleotide', name: 'Fructose-6-phosphat', alt: 'F6P', formula: 'C₆H₁₃O₉P', groups: ['Fünfring (Furanose)', 'Phosphatester', 'Keto-Zucker'],
      ster: 'β-D-Fructofuranose-6-phosphat',
      where: 'Zweiter Zwischenschritt der Glykolyse: Die Phosphoglucose-Isomerase wandelt Glucose-6-phosphat in Fructose-6-phosphat um. Die Phosphatgruppe ist bei pH 7 zweifach negativ geladen. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o2 = hv(h, q[0], 1, 'OH', 62), c1 = hch(h, q[0], -1, 0), o3 = hv(h, q[1], 1, 'HO'), o4 = hoh(h, q[2], -1, 0), c6 = hv(h, q[3], 1, '', 60);
        h.st(q[0], [q[4], o2, q[1], c1], 'R'); h.st(q[1], [o3, q[0], q[2]], 'S'); h.st(q[2], [o4, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c6], 'R');
        phosL(h, c6, 1);
      }) },
    { id: 'fructose16bp', cat: 'Zucker & Nucleotide', name: 'Fructose-1,6-bisphosphat', alt: 'F1,6BP · FBP', formula: 'C₆H₁₄O₁₂P₂', groups: ['Fünfring (Furanose)', 'Zwei Phosphatester', 'Keto-Zucker'],
      ster: 'β-D-Fructofuranose-1,6-bisphosphat',
      where: 'Produkt der Phosphofructokinase-1, dem wichtigsten Regulationsschritt der Glykolyse. Die Aldolase spaltet es in zwei Triosephosphate. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) {
        var q = hring(h, 0, 0, 46, [342, 54, 126, 198, 270], { 4: 'O' });
        var o2 = hv(h, q[0], 1, 'OH', 62), c1 = hv(h, q[0], -1, '', 60), o3 = hv(h, q[1], 1, 'HO'), o4 = hoh(h, q[2], -1, 0), c6 = hv(h, q[3], 1, '', 60);
        h.st(q[0], [q[4], o2, q[1], c1], 'R'); h.st(q[1], [o3, q[0], q[2]], 'S'); h.st(q[2], [o4, q[3], q[1]], 'S'); h.st(q[3], [q[4], q[2], c6], 'R');
        phosC(h, c1, 1); phosL(h, c6, 1);
      }) },
    { id: 'dhap', cat: 'Stoffwechsel & Pflanzen', name: 'Dihydroxyacetonphosphat', alt: 'DHAP', formula: 'C₃H₇O₆P', groups: ['Keton', 'Phosphatester', 'Hydroxygruppe'],
      where: 'Entsteht in der Glykolyse beim Spalten von Fructose-1,6-bisphosphat. Die Triosephosphat-Isomerase wandelt es in Glycerinaldehyd-3-phosphat um. Zugleich Ausgangsstoff für das Glycerin der Fette. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) { var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), o1 = h.at(c1, 90, 'O'), c2 = h.at(c1, -30); h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, o1, 2); h.bd(c1, c2); phosC(h, c2, 1); }) },
    { id: 'gap', cat: 'Stoffwechsel & Pflanzen', name: 'Glycerinaldehyd-3-phosphat', alt: 'GAP · G3P', formula: 'C₃H₇O₆P', groups: ['Aldehyd', 'Phosphatester', 'Hydroxygruppe'],
      ster: 'D-Glycerinaldehyd-3-phosphat, (R)',
      where: 'Zentrales Zwischenprodukt der Glykolyse und des Calvin-Zyklus. Die GAP-Dehydrogenase oxidiert den Aldehyd und bildet dabei NADH. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o1 = h.at(c1, 90, 'OH'), o2 = h.at(c2, 30, 'O'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o1, 'w'); h.bd(c2, o2, 2); h.st(c1, [o1, c2, c0], 'R'); phosL(h, c0, 1); }) },
    { id: 'bpg13', cat: 'Stoffwechsel & Pflanzen', name: '1,3-Bisphosphoglycerat', alt: '1,3-BPG', formula: 'C₃H₈O₁₀P₂', groups: ['Acylphosphat (energiereich)', 'Phosphatester', 'Hydroxygruppe'],
      ster: '(R)-1,3-Bisphosphoglycerat',
      where: 'Entsteht in der Glykolyse durch die GAP-Dehydrogenase. Das Acylphosphat überträgt sein Phosphat auf ADP (Substratkettenphosphorylierung). In Erythrocyten zweigt davon 2,3-BPG ab, das die Sauerstoffabgabe des Hämoglobins erleichtert. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) {
        var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o1 = h.at(c1, 90, 'OH'), o2 = h.at(c2, 30, 'O'), ob = h.at(c2, -90, 'O');
        h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o1, 'w'); h.bd(c2, o2, 2); h.bd(c2, ob);
        var p = h.at(ob, -30, 'P'); h.bd(ob, p); h.bd(p, h.at(p, 270, 'O'), 2); h.bd(p, h.at(p, 330, 'O⁻')); h.bd(p, h.at(p, 30, 'O⁻'));
        h.st(c1, [o1, c2, c0], 'R'); phosL(h, c0, 1);
      }) },
    { id: 'pg3', cat: 'Stoffwechsel & Pflanzen', name: '3-Phosphoglycerat', alt: '3-PG', formula: 'C₃H₇O₇P', groups: ['Carboxygruppe', 'Phosphatester', 'Hydroxygruppe'],
      ster: '(R)-3-Phosphoglycerat',
      where: 'Produkt der Phosphoglycerat-Kinase in der Glykolyse (hier entsteht das erste ATP). Auch erstes stabiles Produkt der CO₂-Fixierung im Calvin-Zyklus der Pflanzen. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o1 = h.at(c1, 90, 'OH'), o2 = h.at(c2, 30, 'O'), o3 = h.at(c2, -90, 'OH'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o1, 'w'); h.bd(c2, o2, 2); h.bd(c2, o3); h.st(c1, [o1, c2, c0], 'R'); phosL(h, c0, 1); }) },
    { id: 'pg2', cat: 'Stoffwechsel & Pflanzen', name: '2-Phosphoglycerat', alt: '2-PG', formula: 'C₃H₇O₇P', groups: ['Carboxygruppe', 'Phosphatester', 'Hydroxygruppe'],
      ster: '(R)-2-Phosphoglycerat',
      where: 'Zwischenprodukt der Glykolyse: Die Mutase verschiebt die Phosphatgruppe von C3 nach C2, danach spaltet die Enolase Wasser ab und bildet Phosphoenolpyruvat. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) {
        var o0 = h.add(0, 0, 'HO'), c0 = h.at(o0, -30), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o1 = h.at(c1, 90, 'O'), o2 = h.at(c2, 30, 'O'), o3 = h.at(c2, -90, 'OH');
        h.bd(o0, c0); h.bd(c0, c1); h.bd(c1, c2); h.bd(c1, o1, 'w'); h.bd(c2, o2, 2); h.bd(c2, o3);
        var p = h.at(o1, 90, 'P'); h.bd(o1, p); h.bd(p, h.at(p, 90, 'O'), 2); h.bd(p, h.at(p, 180, '⁻O')); h.bd(p, h.at(p, 0, 'O⁻'));
        h.st(c1, [o1, c2, c0], 'R');
      }) },
    { id: 'isocitrat', cat: 'Säuren & Ester', name: 'Isocitronensäure', alt: 'Isocitrat · 1-Hydroxypropan-1,2,3-tricarbonsäure', formula: 'C₆H₈O₇', groups: ['Drei Carboxygruppen', 'Hydroxygruppe'],
      ster: '(2R,3S)-Isocitrat',
      where: 'Zwischenprodukt des Citratzyklus. Die Aconitase lagert Citrat in Isocitrat um, danach spaltet die Isocitrat-Dehydrogenase CO₂ ab und bildet NADH. Kommt auch in Pflanzen und Obst (z. B. Brombeeren) vor.',
      m: mol(function (h) {
        var c0 = h.add(0, 0); cooStart(h, c0, -30);
        var c2 = h.at(c0, -30), c3 = h.at(c2, 30), c4 = h.at(c3, -30), c5 = h.at(c4, 30), k3 = h.at(c3, 90);
        h.bd(c0, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c3, k3, 'w');
        var o2 = oh(h, c2, 270, 'w');
        h.bd(k3, h.at(k3, 150, 'O'), 2); h.bd(k3, h.at(k3, 30, 'OH')); cooh(h, c5, 30);
        h.st(c2, [o2, c0, c3], 'R'); h.st(c3, [k3, c2, c4], 'S');
      }) },
    { id: 'acetylcoa', cat: 'Stoffwechsel & Pflanzen', name: 'Acetyl-CoA', alt: 'Acetyl-Coenzym A · aktivierte Essigsäure', formula: 'C₂₃H₃₈N₇O₁₇P₃S', groups: ['Thioester (energiereich)', 'Acetylgruppe', 'Coenzym A (verkürzt dargestellt)'],
      where: 'Drehscheibe des Stoffwechsels: entsteht aus Pyruvat (Glykolyse), aus dem Fettsäureabbau und aus Aminosäuren. Es speist den Citratzyklus und ist Baustein für Fettsäuren, Cholesterin und Acetylcholin. Coenzym A enthält Vitamin B₅ (Pantothensäure), hier nur als „CoA“ abgekürzt.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, -30), o = h.at(c1, 270, 'O'), s = h.at(c1, 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(c0, c1); h.bd(c1, o, 2); h.bd(c1, s); h.bd(s, coa); }) },
    { id: 'succinylcoa', cat: 'Stoffwechsel & Pflanzen', name: 'Succinyl-CoA', alt: 'Succinyl-Coenzym A', formula: 'C₂₅H₄₀N₇O₁₉P₃S', groups: ['Thioester (energiereich)', 'Carboxygruppe', 'Coenzym A (verkürzt dargestellt)'],
      where: 'Zwischenprodukt des Citratzyklus. Die Succinyl-CoA-Synthetase nutzt die Thioesterbindung, um GTP (bzw. ATP) zu bilden. Succinyl-CoA ist auch Ausgangsstoff für die Häm-Synthese.',
      m: mol(function (h) { var c0 = h.add(0, 0); cooStart(h, c0, -30); var z = zig(h, c0, 3, -30), o = h.at(z[2], 270, 'O'), s = h.at(z[2], 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(z[2], o, 2); h.bd(z[2], s); h.bd(s, coa); }) },
    { id: 'fettsaeure', cat: 'Stoffwechsel & Pflanzen', name: 'Fettsäure (allgemein)', alt: 'Carbonsäure mit langer Kohlenwasserstoffkette (R = Rest)', formula: 'R–CH₂–CH₂–COOH', groups: ['Carboxygruppe', 'Alkylrest R (Rest der Fettsäure)'],
      where: 'Ausgangsstoff der β-Oxidation. Fettsäuren stammen aus Nahrungsfett und aus den Fettspeichern. Gezeigt ist ein Ausschnitt: R steht für den restlichen Teil der Kohlenwasserstoffkette.',
      m: mol(function (h) { var r = h.add(0, 0, 'R'), c3 = h.at(r, -30), c2 = h.at(c3, 30), c1 = h.at(c2, -30); h.bd(r, c3); h.bd(c3, c2); h.bd(c2, c1); cooh(h, c1, -30); }) },
    { id: 'acylcoa', cat: 'Stoffwechsel & Pflanzen', name: 'Acyl-CoA', alt: 'Acyl-Coenzym A (R = Alkylrest)', formula: 'R–CH₂–CH₂–CO–S–CoA', groups: ['Thioester (energiereich)', 'Alkylrest R (Rest der Fettsäure)', 'Coenzym A (verkürzt dargestellt)'],
      where: 'Aktivierte Fettsäure. Die Acyl-CoA-Synthetase bildet den energiereichen Thioester unter ATP-Verbrauch. Jeder Durchlauf der β-Oxidation beginnt mit einem Acyl-CoA und endet mit einem um zwei C-Atome kürzeren Acyl-CoA.',
      m: mol(function (h) { var r = h.add(0, 0, 'R'), c3 = h.at(r, -30), c2 = h.at(c3, 30), c1 = h.at(c2, -30), o = h.at(c1, 270, 'O'), s = h.at(c1, 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(r, c3); h.bd(c3, c2); h.bd(c2, c1); h.bd(c1, o, 2); h.bd(c1, s); h.bd(s, coa); }) },
    { id: 'enoylcoa', cat: 'Stoffwechsel & Pflanzen', name: 'trans-Δ²-Enoyl-CoA', alt: 'trans-2-Enoyl-Coenzym A (R = Alkylrest)', formula: 'R–CH=CH–CO–S–CoA', groups: ['Thioester (energiereich)', 'trans-C=C-Doppelbindung', 'Coenzym A (verkürzt dargestellt)'],
      where: 'Zwischenprodukt der β-Oxidation. Die Acyl-CoA-Dehydrogenase erzeugt die Doppelbindung zwischen C2 und C3 und überträgt zwei Elektronen auf FAD. Die Enoyl-CoA-Hydratase lagert danach Wasser an.',
      m: mol(function (h) { var r = h.add(0, 0, 'R'), c3 = h.at(r, -30), c2 = h.at(c3, 30), c1 = h.at(c2, -30), o = h.at(c1, 270, 'O'), s = h.at(c1, 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(r, c3); h.bd(c3, c2, 2); h.bd(c2, c1); h.bd(c1, o, 2); h.bd(c1, s); h.bd(s, coa); }) },
    { id: 'hydroxyacylcoa', cat: 'Stoffwechsel & Pflanzen', name: 'L-3-Hydroxyacyl-CoA', alt: '(S)-3-Hydroxyacyl-Coenzym A (R = Alkylrest)', formula: 'R–CH(OH)–CH₂–CO–S–CoA', groups: ['Thioester (energiereich)', 'Hydroxygruppe', 'Coenzym A (verkürzt dargestellt)'],
      ster: '(S)-3-Hydroxyacyl-CoA, die L-Form',
      where: 'Zwischenprodukt der β-Oxidation. Die Enoyl-CoA-Hydratase lagert Wasser stereospezifisch an die Doppelbindung an. Die 3-Hydroxyacyl-CoA-Dehydrogenase oxidiert die Hydroxygruppe danach mit NAD⁺ zur Ketogruppe.',
      m: mol(function (h) { var r = h.add(0, 0, 'R'), c3 = h.at(r, -30), c2 = h.at(c3, 30), c1 = h.at(c2, -30), o = h.at(c1, 270, 'O'), s = h.at(c1, 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(r, c3); h.bd(c3, c2); h.bd(c2, c1); h.bd(c1, o, 2); h.bd(c1, s); h.bd(s, coa); var o3 = oh(h, c3, 270, 'w'); h.st(c3, [o3, c2, r], 'S'); }) },
    { id: 'ketoacylcoa', cat: 'Stoffwechsel & Pflanzen', name: '3-Ketoacyl-CoA', alt: 'β-Ketoacyl-Coenzym A (R = Alkylrest)', formula: 'R–CO–CH₂–CO–S–CoA', groups: ['Thioester (energiereich)', 'Carbonylgruppe (Keton)', 'Coenzym A (verkürzt dargestellt)'],
      where: 'Letztes Zwischenprodukt eines Durchlaufs der β-Oxidation. Die Thiolase spaltet mit einem weiteren Coenzym A ein Acetyl-CoA ab. Übrig bleibt ein Acyl-CoA, das zwei C-Atome kürzer ist.',
      m: mol(function (h) { var r = h.add(0, 0, 'R'), c3 = h.at(r, -30), c2 = h.at(c3, 30), c1 = h.at(c2, -30), o = h.at(c1, 270, 'O'), s = h.at(c1, 30, 'S'), coa = h.at(s, -30, 'CoA'); h.bd(r, c3); h.bd(c3, c2); h.bd(c2, c1); h.bd(c1, o, 2); h.bd(c1, s); h.bd(s, coa); var o3 = h.at(c3, 270, 'O'); h.bd(c3, o3, 2); }) },
    { id: 'hydroxybutyrat', cat: 'Stoffwechsel & Pflanzen', name: 'β-Hydroxybutyrat', alt: '3-Hydroxybuttersäure', formula: 'C₄H₈O₃', groups: ['Hydroxygruppe', 'Carboxygruppe'],
      ster: '(R)-3-Hydroxybutyrat, die natürliche Form',
      where: 'Ein Ketonkörper. Die Leber bildet ihn beim Fasten, bei Low-Carb-Ernährung und bei Diabetes. Das Gehirn kann ihn dann als Energiequelle nutzen.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30); h.bd(c0, c1); h.bd(c1, c2); h.bd(c2, c3); var o1 = oh(h, c1, 270, 'd'); cooh(h, c3, -30); h.st(c1, [o1, c2, c0], 'R'); }) },

    /* ---- Zucker & Nucleotide ---- */
    { id: 'sorbit', cat: 'Zucker & Nucleotide', name: 'Sorbit', alt: 'Sorbitol, D-Glucitol', formula: 'C₆H₁₄O₆', groups: ['Sechs Hydroxygruppen', 'Zuckeralkohol'],
      ster: 'D-Glucitol, (2S,3R,4R,5R)',
      where: 'Zuckeraustauschstoff E420 in zuckerfreien Kaugummis und Bonbons. Er kommt natürlich in Äpfeln, Birnen und Pflaumen vor.',
      m: mol(function (h) {
        var o0 = h.add(0, 0, 'HO'), c1 = h.at(o0, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), c6 = h.at(c5, 30), o7 = h.at(c6, -30, 'OH');
        h.bd(o0, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, c6); h.bd(c6, o7);
        var p2 = oh(h, c2, 90, 'd'), p3 = oh(h, c3, 270, 'd'), p4 = oh(h, c4, 90, 'd'), p5 = oh(h, c5, 270, 'w');
        h.st(c2, [p2, c3, c1], 'S'); h.st(c3, [p3, c4, c2], 'R'); h.st(c4, [p4, c3, c5], 'R'); h.st(c5, [p5, c4, c6], 'R');
      }) },
    { id: 'xylit', cat: 'Zucker & Nucleotide', name: 'Xylit', alt: 'Birkenzucker', formula: 'C₅H₁₂O₅', groups: ['Fünf Hydroxygruppen', 'Zuckeralkohol'],
      ster: 'meso-Form, trotz Stereozentren nicht chiral',
      where: 'Zuckeraustauschstoff E967, bekannt als Birkenzucker, in Zahnpflegekaugummis. Für Hunde ist er giftig.',
      m: mol(function (h) {
        var o0 = h.add(0, 0, 'HO'), c1 = h.at(o0, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), o6 = h.at(c5, 30, 'OH');
        h.bd(o0, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, o6);
        var p2 = oh(h, c2, 90, 'd'), p3 = oh(h, c3, 270, 'd'), p4 = oh(h, c4, 90, 'd');
        h.st(c2, [p2, c3, c1], 'S'); h.st(c3, [p3, c4, c2], 'R'); h.st(c4, [p4, c3, c5], 'R');
      }) },
    { id: 'inosit', cat: 'Zucker & Nucleotide', name: 'Inositol', alt: 'myo-Inositol, Cyclohexanhexol', formula: 'C₆H₁₂O₆', groups: ['Sechsring', 'Sechs Hydroxygruppen'],
      ster: 'myo-Inositol (meso-Form, OH-Gruppen 1,2,3,5 oben und 4,6 unten)',
      where: 'Baustein der Phosphoinositide in Zellmembranen. Das daraus abgespaltene IP₃ ist ein wichtiger Botenstoff, der Calcium aus dem ER freisetzt.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, SAT), k, up = [1, 1, 1, 0, 1, 0]; for (k = 0; k < 6; k++) oh(h, r[k], 90 + 60 * k, up[k] ? 'w' : 'd'); }) },
    { id: 'glucosamin', cat: 'Zucker & Nucleotide', name: 'Glucosamin', alt: '2-Amino-2-desoxyglucose', formula: 'C₆H₁₃NO₅', groups: ['Aminogruppe', 'Hydroxygruppen', 'Ring mit Halbacetal'],
      ster: 'β-D-Glucosamin',
      where: 'Baustein von Chitin in Insektenpanzern und Pilzzellwänden und von Knorpelbestandteilen. Es ist auch ein beliebtes Nahrungsergänzungsmittel für die Gelenke.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0);
        var o1 = hoh(h, q[0], 1, 0), n2 = hv(h, q[1], -1, 'NH₂'), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hch(h, q[4], 1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [n2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[3], q[1]], 'R');
        h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], q[3], c6], 'R');
      }) },
    { id: 'amp', cat: 'Zucker & Nucleotide', name: 'AMP', alt: 'Adenosinmonophosphat', formula: 'C₁₀H₁₄N₅O₇P', groups: ['Nucleotid', 'Eine Phosphatgruppe', 'Ribose', 'Adenin'],
      ster: 'β-D-Ribofuranose-Rest',
      where: 'Baustein der RNA und Abbauprodukt von ATP. Ein hoher AMP-Spiegel zeigt Energiemangel an und aktiviert die AMP-Kinase. Bei pH 7 sind die Phosphatgruppen deprotoniert, daher die negativen Ladungen (die Summenformel gilt für die ungeladene Säure).',
      m: mol(function (h) { var c5 = adenosinCore(h); phosL(h, c5, 1); }) },
    { id: 'adp', cat: 'Zucker & Nucleotide', name: 'ADP', alt: 'Adenosindiphosphat', formula: 'C₁₀H₁₅N₅O₁₀P₂', groups: ['Nucleotid', 'Zwei Phosphatgruppen', 'Ribose', 'Adenin'],
      ster: 'β-D-Ribofuranose-Rest',
      where: 'Entsteht, wenn ATP eine Phosphatgruppe abgibt. In den Mitochondrien wird es durch die ATP-Synthase wieder zu ATP aufgeladen. Bei pH 7 sind die Phosphatgruppen deprotoniert, daher die negativen Ladungen (die Summenformel gilt für die ungeladene Säure).',
      m: mol(function (h) { var c5 = adenosinCore(h); phosL(h, c5, 2); }) },
    { id: 'uridin', cat: 'Zucker & Nucleotide', name: 'Uridin', alt: 'Uracil + Ribose', formula: 'C₉H₁₂N₂O₆', groups: ['Nucleosid', 'Pyrimidinbase', 'Ribose'],
      ster: 'β-D-Ribofuranosyl, (2R,3R,4S,5R)',
      where: 'Nucleosid der RNA. Als UDP-Glucose liefert es aktivierte Glucose für den Aufbau von Glykogen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 1], { 5: 'NH', 3: 'N' });
        var o1 = h.at(r[0], 90, 'O'); h.bd(r[0], o1, 2);
        var o2 = h.at(r[4], 330, 'O'); h.bd(r[4], o2, 2);
        nucleoside(h, r[3]);
      }) },
    { id: 'cytidin', cat: 'Zucker & Nucleotide', name: 'Cytidin', alt: 'Cytosin + Ribose', formula: 'C₉H₁₃N₃O₅', groups: ['Nucleosid', 'Pyrimidinbase', 'Ribose'],
      ster: 'β-D-Ribofuranosyl, (2R,3R,4S,5R)',
      where: 'Nucleosid der RNA. Das Gegenstück in der DNA ist Desoxycytidin.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 2], { 5: 'N', 3: 'N' });
        var nh = h.at(r[0], 90, 'NH₂'); h.bd(r[0], nh);
        var o = h.at(r[4], 330, 'O'); h.bd(r[4], o, 2);
        nucleoside(h, r[3]);
      }) },
    { id: 'saccharose', cat: 'Zucker & Nucleotide', name: 'Saccharose', alt: 'Haushaltszucker, Rohrzucker', formula: 'C₁₂H₂₂O₁₁', groups: ['Disaccharid', 'Glucose + Fructose', 'Glykosidische Bindung'],
      ster: 'α-D-Glucopyranosyl-(1→2)-β-D-fructofuranosid',
      where: 'Der normale Haushaltszucker aus Zuckerrübe und Zuckerrohr. Pflanzen transportieren ihre Fotosyntheseprodukte als Saccharose durch das Phloem.',
      m: mol(function (h) {
        var g = hpyr(h, 0, 0), og = h.add(70, 34, 'O');
        h.m.bonds.push({ i: g[0], j: og, o: 1, ctr: null, v: -1 });
        var o2 = hoh(h, g[1], -1, 0), o3 = hoh(h, g[2], 1, 0), o4 = hoh(h, g[3], -1, 0), c6 = hch(h, g[4], 1, 0);
        var R2 = 40, cx2 = 94 + 0.951 * R2, cy2 = 0.1236 * R2;
        var f = hring(h, cx2, cy2, R2, [198, 126, 54, 342, 270], { 4: 'O' });
        h.m.bonds.push({ i: f[0], j: og, o: 1, ctr: null, v: -1 });
        var c1f = hch(h, f[0], 1, cx2), p3 = hoh(h, f[1], -1, cx2), p4 = hoh(h, f[2], 1, cx2), c6f = hch(h, f[3], -1, cx2);
        h.st(g[0], [og, g[5], g[1]], 'R'); h.st(g[1], [o2, g[0], g[2]], 'R'); h.st(g[2], [o3, g[1], g[3]], 'S'); h.st(g[3], [o4, g[4], g[2]], 'S'); h.st(g[4], [g[5], g[3], c6], 'R');
        h.st(f[0], [og, f[4], f[1], c1f], 'S'); h.st(f[1], [p3, f[0], f[2]], 'S'); h.st(f[2], [p4, f[3], f[1]], 'S'); h.st(f[3], [f[4], f[2], c6f], 'R');
      }) },

    /* ---- Steroide & Botenstoffe ---- */
    { id: 'progesteron', cat: 'Steroide & Botenstoffe', name: 'Progesteron', alt: 'Gelbkörperhormon', formula: 'C₂₁H₃₀O₂', groups: ['Steroidgerüst', 'Zwei Ketogruppen', 'C=C-Doppelbindung'],
      ster: '(8S,9S,10R,13S,14S,17S)',
      where: 'Hormon des Zyklus und der Schwangerschaft, gebildet im Gelbkörper und in der Plazenta. Es ist Vorstufe von Cortisol und Testosteron.',
      m: mol(function (h) {
        var a = steroid(h, ['c4-c5']), o = h.at(a.c3, 210, 'O'); h.bd(a.c3, o, 2);
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var c20 = h.at(a.c17, 72), o20 = h.at(c20, 132, 'O'), c21 = h.at(c20, 12);
        h.bd(a.c17, c20, 'w'); h.bd(c20, o20, 2); h.bd(c20, c21);
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S');
        h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S'); h.st(a.c17, [c20, a.c13, a.c16], 'S');
      }) },
    { id: 'cortisol', cat: 'Steroide & Botenstoffe', name: 'Cortisol', alt: 'Hydrocortison', formula: 'C₂₁H₃₀O₅', groups: ['Steroidgerüst', 'Ketogruppen', 'Drei Hydroxygruppen'],
      ster: '(8S,9S,10R,11S,13S,14S,17R)',
      where: 'Das Stresshormon der Nebennierenrinde, wirkt entzündungshemmend und hebt den Blutzucker. Cortison-Salben sind davon abgeleitet.',
      m: mol(function (h) {
        var a = steroid(h, ['c4-c5']), o = h.at(a.c3, 210, 'O'); h.bd(a.c3, o, 2);
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o11 = oh(h, a.c11, 150, 'w');
        var o17 = oh(h, a.c17, 40, 'd');
        var c20 = h.at(a.c17, 100), o20 = h.at(c20, 150, 'O'), c21 = h.at(c20, 40);
        h.bd(a.c17, c20); h.bd(c20, o20, 2); h.bd(c20, c21); oh(h, c21, 90);
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S');
        h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S'); h.st(a.c17, [o17, c20, a.c13, a.c16], 'R');
        h.st(a.c11, [o11, a.c9, a.c12], 'S');
      }) },
    { id: 'acetylcholin', cat: 'Steroide & Botenstoffe', name: 'Acetylcholin', alt: '', formula: 'C₇H₁₆NO₂⁺', groups: ['Quartäres Ammonium', 'Ester'],
      where: 'Neurotransmitter an der Verbindung von Nerv und Muskel. Botulinumtoxin (Botox) verhindert seine Freisetzung und lähmt dadurch den Muskel.',
      m: mol(function (h) {
        var n = quatN(h), c1 = h.at(n, 0), c2 = h.at(c1, -30), o = h.at(c2, 30, 'O'), c3 = h.at(o, -30), oc = h.at(c3, 270, 'O'), me = h.at(c3, 30);
        h.bd(n, c1); h.bd(c1, c2); h.bd(c2, o); h.bd(o, c3); h.bd(c3, oc, 2); h.bd(c3, me);
      }) },
    { id: 'cholin', cat: 'Steroide & Botenstoffe', name: 'Cholin', alt: '', formula: 'C₅H₁₄NO⁺', groups: ['Quartäres Ammonium', 'Hydroxygruppe'],
      where: 'In Eigelb und Leber enthalten. Baustein von Lecithin (Phosphatidylcholin) in Zellmembranen und von Acetylcholin.',
      m: mol(function (h) { var n = quatN(h), c1 = h.at(n, 0), c2 = h.at(c1, -30); h.bd(n, c1); h.bd(c1, c2); oh(h, c2, 30); }) },
    { id: 'noradrenalin', cat: 'Steroide & Botenstoffe', name: 'Noradrenalin', alt: 'Norepinephrin', formula: 'C₈H₁₁NO₃', groups: ['Catechol', 'Primäres Amin', 'Hydroxygruppe'],
      ster: '(R)-(−)-Noradrenalin',
      where: 'Neurotransmitter des Sympathikus und Stresshormon. Es entsteht aus Dopamin und wird zu Adrenalin methyliert.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK);
        var ho = h.at(r[2], 210, 'HO'), o2 = h.at(r[3], -90, 'OH'); h.bd(r[2], ho); h.bd(r[3], o2);
        var c1 = h.at(r[0], 90), ohc = h.at(c1, 30, 'OH'), c2 = h.at(c1, 150), n = h.at(c2, 210, 'H₂N');
        h.bd(r[0], c1); h.bd(c1, ohc, 'd'); h.bd(c1, c2); h.bd(c2, n); h.st(c1, [ohc, c2, r[0]], 'R');
      }) },
    { id: 'melatonin', cat: 'Steroide & Botenstoffe', name: 'Melatonin', alt: 'N-Acetyl-5-methoxytryptamin', formula: 'C₁₃H₁₆N₂O₂', groups: ['Indol-Ring', 'Methoxygruppe', 'Amid'],
      where: 'Das Schlafhormon der Zirbeldrüse. Es wird nachts aus Serotonin gebildet, Licht hemmt die Bildung.',
      m: mol(function (h) {
        var x = indole(h);
        var o = h.at(x.r[1], 150, 'O'), me = h.at(o, 90); h.bd(x.r[1], o); h.bd(o, me);
        var ch2 = h.at(x.c3, 72), cb = h.at(ch2, 12), nn = h.at(cb, -48, 'NH'), c = h.at(nn, 12), oc = h.at(c, 72, 'O'), cm = h.at(c, -48);
        h.bd(x.c3, ch2); h.bd(ch2, cb); h.bd(cb, nn); h.bd(nn, c); h.bd(c, oc, 2); h.bd(c, cm);
      }) },
    { id: 'tyramin', cat: 'Steroide & Botenstoffe', name: 'Tyramin', alt: '4-Hydroxyphenylethylamin', formula: 'C₈H₁₁NO', groups: ['Phenol', 'Primäres Amin'],
      where: 'Entsteht bei der Reifung von Käse, Salami und Wein und kann den Blutdruck erhöhen. Bei MAO-Hemmern (einer Medikamentengruppe) wird es schlecht abgebaut.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), o = h.at(r[3], 270, 'OH'); h.bd(r[3], o);
        var c1 = h.at(r[0], 90), c2 = h.at(c1, 150), n = h.at(c2, 210, 'H₂N');
        h.bd(r[0], c1); h.bd(c1, c2); h.bd(c2, n);
      }) },
    { id: 'tryptamin', cat: 'Steroide & Botenstoffe', name: 'Tryptamin', alt: '', formula: 'C₁₀H₁₂N₂', groups: ['Indol-Ring', 'Primäres Amin'],
      where: 'Es entsteht aus Tryptophan durch Abspaltung von CO₂. Serotonin und Melatonin leiten sich von diesem Grundgerüst ab.',
      m: mol(function (h) {
        var x = indole(h), ch2 = h.at(x.c3, 72), cb = h.at(ch2, 12), nn = h.at(cb, -48, 'NH₂');
        h.bd(x.c3, ch2); h.bd(ch2, cb); h.bd(cb, nn);
      }) },

    /* ---- Kleine Moleküle ---- */
    { id: 'propan', cat: 'Kleine Moleküle', name: 'Propan', alt: '', formula: 'C₃H₈', groups: ['Alkan', 'Kohlenwasserstoff'],
      where: 'Flüssiggas (LPG) in Campingkochern, Heizgeräten und Autogastanks.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30); h.bd(c0, c1); h.bd(c1, c2); }) },
    { id: 'butan', cat: 'Kleine Moleküle', name: 'Butan', alt: '', formula: 'C₄H₁₀', groups: ['Alkan', 'Kohlenwasserstoff'],
      where: 'Das Gas in Feuerzeugen und Gaskartuschen. Schon bei geringem Druck wird es flüssig.',
      m: mol(function (h) { var c0 = h.add(0, 0); zig(h, c0, 3, 30); }) },
    { id: 'ethin', cat: 'Kleine Moleküle', name: 'Ethin', alt: 'Acetylen', formula: 'C₂H₂', groups: ['C≡C-Dreifachbindung', 'Linear'],
      where: 'Brenngas beim Schweißen: Acetylen verbrennt mit sehr heißer Flamme. Früher brannte es in Karbidlampen.',
      m: mol(function (h) { var a = h.add(0, 0, 'H'), b = h.at(a, 0, 'C'), c = h.at(b, 0, 'C'), d = h.at(c, 0, 'H'); h.bd(a, b); h.bd(b, c, 3); h.bd(c, d); }) },
    { id: 'cyclohexan', cat: 'Kleine Moleküle', name: 'Cyclohexan', alt: '', formula: 'C₆H₁₂', groups: ['Cycloalkan', 'Gesättigter Sechsring'],
      where: 'Lösungsmittel und Ausgangsstoff für Nylon. Im Raum liegt der Ring als Sessel vor, hier ist er flach gezeichnet.',
      m: mol(function (h) { ring(h, 0, 0, 90, SAT); }) },
    { id: 'stickstoff', cat: 'Kleine Moleküle', name: 'Stickstoff', alt: 'N₂', formula: 'N₂', groups: ['N≡N-Dreifachbindung', 'Unpolar'],
      where: 'Rund 78 % der Luft. Die Dreifachbindung ist so stabil, dass nur Bakterien mit dem Enzym Nitrogenase (und die Industrie im Haber-Bosch-Verfahren) ihn für Lebewesen nutzbar machen.',
      m: mol(function (h) { var a = h.add(0, 0, 'N'), b = h.at(a, 0, 'N'); h.bd(a, b, 3); }) },
    { id: 'sauerstoff', cat: 'Kleine Moleküle', name: 'Sauerstoff', alt: 'O₂', formula: 'O₂', groups: ['O=O-Doppelbindung', 'Unpolar'],
      where: 'Rund 21 % der Luft. In der Atmungskette ist er der letzte Elektronenakzeptor und wird dabei zu Wasser reduziert.',
      m: mol(function (h) { var a = h.add(0, 0, 'O'), b = h.at(a, 0, 'O'); h.bd(a, b, 2); }) },
    { id: 'schwefelsaeure', cat: 'Kleine Moleküle', name: 'Schwefelsäure', alt: 'H₂SO₄', formula: 'H₂SO₄', groups: ['Sulfatgruppe', 'Zwei OH-Gruppen', 'Starke Säure'],
      where: 'Die Säure in Autobatterien (Bleiakku) und eine der wichtigsten Industriechemikalien, etwa für Düngemittel. Konzentriert verätzt sie stark.',
      m: mol(function (h) { var s = h.add(0, 0, 'S'), o1 = h.at(s, 90, 'O'), o2 = h.at(s, 270, 'O'), a = h.at(s, 180, 'HO'), b = h.at(s, 0, 'OH'); h.bd(s, o1, 2); h.bd(s, o2, 2); h.bd(s, a); h.bd(s, b); }) },
    { id: 'blausaeure', cat: 'Kleine Moleküle', name: 'Blausäure', alt: 'Cyanwasserstoff, HCN', formula: 'HCN', groups: ['C≡N-Dreifachbindung', 'Linear'],
      where: 'Riecht nach bitteren Mandeln und entsteht beim Abbau von Amygdalin in Bittermandeln und Aprikosenkernen. Sie blockiert die Cytochrom-c-Oxidase der Atmungskette und ist daher stark giftig.',
      m: mol(function (h) { var a = h.add(0, 0, 'H'), b = h.at(a, 0, 'C'), c = h.at(b, 0, 'N'); h.bd(a, b); h.bd(b, c, 3); }) },
    /* ---- Erweiterung auf 200 Karten ---- */
    { id: 'propanol', cat: 'Alkohole & Carbonyle', name: '1-Propanol', alt: 'n-Propanol', formula: 'C₃H₈O', groups: ['Primärer Alkohol', 'Hydroxygruppe'],
      where: 'Lösungsmittel in Lacken, Druckfarben und Desinfektionsmitteln. Im Körper wird es wie Ethanol über die Alkoholdehydrogenase abgebaut.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 2, 30), o = h.at(z[1], 30, 'OH'); h.bd(z[1], o); }) },
    { id: 'butanon', cat: 'Alkohole & Carbonyle', name: 'Butanon', alt: 'Methylethylketon, MEK', formula: 'C₄H₈O', groups: ['Keton (Carbonylgruppe zwischen zwei C)'],
      where: 'Lösungsmittel in Klebstoffen und Farben. In kleinen Mengen entsteht es auch im Stoffwechsel von Ketonkörpern.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o = h.at(c1, 90, 'O'), c3 = h.at(c2, 30); h.bd(c0, c1); h.bd(c1, o, 2); h.bd(c1, c2); h.bd(c2, c3); }) },
    { id: 'diacetyl', cat: 'Alkohole & Carbonyle', name: 'Diacetyl', alt: 'Butan-2,3-dion', formula: 'C₄H₆O₂', groups: ['Zwei benachbarte Ketogruppen (1,2-Diketon)'],
      where: 'Der Buttergeschmack in Butter, Popcorn-Aroma und manchen Bieren. Entsteht bei der Gärung als Nebenprodukt.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), c3 = h.at(c2, 30), o1 = h.at(c1, 90, 'O'), o2 = h.at(c2, 270, 'O'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c1, o1, 2); h.bd(c2, o2, 2); }) },
    { id: 'acrolein', cat: 'Alkohole & Carbonyle', name: 'Acrolein', alt: 'Propenal', formula: 'C₃H₄O', groups: ['Aldehyd', 'C=C-Doppelbindung (α,β-ungesättigt)'],
      where: 'Entsteht, wenn Fett stark überhitzt wird (Rauchpunkt) und riecht dann stechend. Es ist ein reaktives Reizgas, das Proteine verändert.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o = h.at(c2, 30, 'O'); h.bd(c0, c1, 2); h.bd(c1, c2); h.bd(c2, o, 2); }) },
    { id: 'cyclohexanol', cat: 'Alkohole & Carbonyle', name: 'Cyclohexanol', alt: '', formula: 'C₆H₁₂O', groups: ['Sekundärer Alkohol', 'Gesättigter Sechsring'],
      where: 'Zwischenprodukt für die Herstellung von Nylon (über Adipinsäure) und Lösungsmittel für Lacke.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, SAT), o = h.at(r[0], 90, 'OH'); h.bd(r[0], o); }) },

    { id: 'acrylsaeure', cat: 'Säuren & Ester', name: 'Acrylsäure', alt: 'Propensäure', formula: 'C₃H₄O₂', groups: ['Carboxygruppe', 'C=C-Doppelbindung'],
      where: 'Grundbaustein der Polyacrylate. Diese Polymere sind in Superabsorbern, etwa in Windeln, enthalten.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, -30), c2 = h.at(c1, 30); h.bd(c0, c1, 2); h.bd(c1, c2); cooh(h, c2, 30); }) },
    { id: 'acetessigsaeure', cat: 'Säuren & Ester', name: 'Acetessigsäure', alt: '3-Oxobutansäure', formula: 'C₄H₆O₃', groups: ['Ketogruppe', 'Carboxygruppe', 'β-Ketosäure'],
      where: 'Eines der Ketonkörper-Moleküle, die die Leber beim Hungern oder im Diabetes bildet. Sie zerfällt leicht in Aceton und CO₂.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, 90, 'O'), c2 = h.at(c1, -30), c3 = h.at(c2, 30); h.bd(c0, c1); h.bd(c1, o, 2); h.bd(c1, c2); h.bd(c2, c3); cooh(h, c3, 30); }) },
    { id: 'adipinsaeure', cat: 'Säuren & Ester', name: 'Adipinsäure', alt: 'Hexandisäure', formula: 'C₆H₁₀O₄', groups: ['Zwei Carboxygruppen (Dicarbonsäure)'],
      where: 'Mit Hexamethylendiamin bildet sie Nylon 6,6. Sie wird auch als Säuerungsmittel (E 355) in Lebensmitteln benutzt.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 5, 30); cooStart(h, c0, 30); cooh(h, z[4], 30); }) },
    { id: 'sorbinsaeure', cat: 'Säuren & Ester', name: 'Sorbinsäure', alt: 'Hexa-2,4-diensäure', formula: 'C₆H₈O₂', groups: ['Carboxygruppe', 'Zwei konjugierte C=C-Bindungen'],
      where: 'Das Konservierungsmittel E 200 in Käse, Margarine und Getränken. Sie hemmt Schimmelpilze und Hefen.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 5, 30, [1, 2, 1, 2, 1]); cooh(h, z[4], 30); }) },
    { id: 'glykolsaeure', cat: 'Säuren & Ester', name: 'Glykolsäure', alt: 'Hydroxyessigsäure', formula: 'C₂H₄O₃', groups: ['Hydroxygruppe', 'Carboxygruppe'],
      where: 'Die kleinste α-Hydroxysäure. In Peelings und Hautpflege löst sie abgestorbene Hautzellen. Pflanzen bilden sie bei der Photorespiration.',
      m: mol(function (h) { var o = h.add(0, 0, 'HO'), c1 = h.at(o, -30), c2 = h.at(c1, 30); h.bd(o, c1); h.bd(c1, c2); cooh(h, c2, 30); }) },
    { id: 'methylacetat', cat: 'Säuren & Ester', name: 'Methylacetat', alt: 'Essigsäuremethylester', formula: 'C₃H₆O₂', groups: ['Ester'],
      where: 'Flüchtiges Lösungsmittel mit fruchtigem Geruch, z. B. in Nagellackentfernern und Klebstoffen.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, 90, 'O'), o2 = h.at(c1, -30, 'O'), c3 = h.at(o2, 30); h.bd(c0, c1); h.bd(c1, o, 2); h.bd(c1, o2); h.bd(o2, c3); }) },
    { id: 'capronsaeure', cat: 'Säuren & Ester', name: 'Capronsäure', alt: 'Hexansäure', formula: 'C₆H₁₂O₂', groups: ['Carboxygruppe', 'Gesättigte Fettsäure (kurz)'],
      where: 'Sie riecht nach Ziege und Schweiß, daher der Name (lat. caper = Ziegenbock). Sie steckt in Ziegenmilch und Käse.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 5, 30); cooh(h, z[4], 30); }) },

    { id: 'biphenyl', cat: 'Aromaten', name: 'Biphenyl', alt: '', formula: 'C₁₂H₁₀', groups: ['Zwei verknüpfte aromatische Ringe'],
      where: 'Früher als Fungizid auf Zitrusschalen verwendet, heute Grundgerüst vieler Wirkstoffe und Flüssigkristalle.',
      m: mol(function (h) { var r1 = ring(h, 0, 0, 0, KEK), r2 = ring(h, 3 * L, 0, 0, KEK); h.bd(r1[0], r2[3]); }) },
    { id: 'anthracen', cat: 'Aromaten', name: 'Anthracen', alt: '', formula: 'C₁₄H₁₀', groups: ['Drei linear kondensierte aromatische Ringe'],
      where: 'Bestandteil von Steinkohlenteer. Es fluoresziert blau und war Ausgangsstoff für den Farbstoff Alizarin.',
      m: mol(function (h) {
        var S = Math.sqrt(3) * L, r1 = ring(h, 0, 0, 90, KEK), r3 = ring(h, 2 * S, 0, 90, [1, 1, 1, 2, 1, 2]);
        var mt = h.add(S, -L), mb = h.add(S, L);
        h.bd(r1[5], mt); h.bd(mt, r3[1], 2, [S, 0]); h.bd(r3[2], mb, 2, [S, 0]); h.bd(mb, r1[4]);
      }) },
    { id: 'indol', cat: 'Aromaten', name: 'Indol', alt: 'Benzopyrrol', formula: 'C₈H₇N', groups: ['Benzol- und Pyrrolring kondensiert'],
      where: 'Riecht in hoher Konzentration unangenehm (Kot), verdünnt blumig. Der Indolring steckt in Tryptophan, Serotonin und Melatonin.',
      m: mol(function (h) { indole(h); }) },
    { id: 'chinolin', cat: 'Aromaten', name: 'Chinolin', alt: '', formula: 'C₉H₇N', groups: ['Benzol- und Pyridinring kondensiert'],
      where: 'Grundgerüst des Malariamittels Chinin und vieler Antibiotika (Chinolone).',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), cx2 = L * Math.sqrt(3);
        function pt(deg) { var q = deg * Math.PI / 180; return [cx2 + L * Math.cos(q), -L * Math.sin(q)]; }
        var t = pt(90), ur = pt(30), lr = pt(-30), b = pt(-90);
        var a1 = h.add(t[0], t[1]), a2 = h.add(ur[0], ur[1]), a3 = h.add(lr[0], lr[1]), a4 = h.add(b[0], b[1], 'N');
        h.bd(r[5], a1); h.bd(a1, a2, 2, [cx2, 0]); h.bd(a2, a3); h.bd(a3, a4, 2, [cx2, 0]); h.bd(a4, r[4]);
      }) },
    { id: 'resorcin', cat: 'Aromaten', name: 'Resorcin', alt: 'Benzol-1,3-diol', formula: 'C₆H₆O₂', groups: ['Aromatischer Ring', 'Zwei Hydroxygruppen (meta)'],
      where: 'Wird in Hautpräparaten gegen Akne und Schuppen eingesetzt und als Ausgangsstoff für Farbstoffe wie Fluorescein.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), a = h.at(r[1], 150, 'HO'), b = h.at(r[5], 30, 'OH'); h.bd(r[1], a); h.bd(r[5], b); }) },
    { id: 'acetophenon', cat: 'Aromaten', name: 'Acetophenon', alt: 'Methylphenylketon', formula: 'C₈H₈O', groups: ['Aromatischer Ring', 'Keton'],
      where: 'Riecht süßlich nach Orangenblüte und Mandel und wird als Duftstoff verwendet.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c = h.at(r[3], 270), o = h.at(c, 210, 'O'), me = h.at(c, 330); h.bd(r[3], c); h.bd(c, o, 2); h.bd(c, me); }) },
    { id: 'imidazol', cat: 'Aromaten', name: 'Imidazol', alt: '', formula: 'C₃H₄N₂', groups: ['Aromatischer Fünfring mit zwei Stickstoffen'],
      where: 'Der Ring der Aminosäure Histidin. Dessen Seitenkette wirkt in Enzymen als Protonenüberträger.',
      m: mol(function (h) { var P = pentAt(h, 0, 0, 90, { 0: 'NH', 2: 'N' }), i = P.idx; h.bd(i[0], i[1]); h.bd(i[1], i[2], 2, P.c); h.bd(i[2], i[3]); h.bd(i[3], i[4], 2, P.c); h.bd(i[4], i[0]); }) },
    { id: 'thiophen', cat: 'Aromaten', name: 'Thiophen', alt: '', formula: 'C₄H₄S', groups: ['Aromatischer Fünfring mit Schwefel'],
      where: 'Kommt in Rohöl und Steinkohlenteer vor. Der Thiophenring steckt im Vitamin Biotin.',
      m: mol(function (h) { var P = pentAt(h, 0, 0, 90, { 0: 'S' }), i = P.idx; h.bd(i[0], i[1]); h.bd(i[1], i[2], 2, P.c); h.bd(i[2], i[3]); h.bd(i[3], i[4], 2, P.c); h.bd(i[4], i[0]); }) },

    { id: 'amphetamin', cat: 'Wirkstoffe & Aromastoffe', name: 'Amphetamin', alt: '1-Phenylpropan-2-amin', formula: 'C₉H₁₃N', groups: ['Aromatischer Ring', 'Primäres Amin'],
      where: 'Stimulans, das die Freisetzung von Dopamin und Noradrenalin verstärkt. Verwandte Wirkstoffe werden bei ADHS eingesetzt. Das Molekül hat ein Stereozentrum, hier ohne Stereochemie gezeichnet.',
      m: mol(function (h) { var r = ring(h, 0, 0, 0, KEK), c1 = h.at(r[0], 30), c2 = h.at(c1, -30), n = h.at(c2, 270, 'NH₂'), me = h.at(c2, 30); h.bd(r[0], c1); h.bd(c1, c2); h.bd(c2, n); h.bd(c2, me); }) },
    { id: 'metformin', cat: 'Wirkstoffe & Aromastoffe', name: 'Metformin', alt: '', formula: 'C₄H₁₁N₅', groups: ['Biguanid', 'Mehrere Aminogruppen'],
      where: 'Das am häufigsten verschriebene Mittel bei Typ-2-Diabetes. Es senkt die Glucosebildung der Leber.',
      m: mol(function (h) { var n1 = h.add(0, 0, 'N'), m1 = h.at(n1, 150), m2 = h.at(n1, 210), c1 = h.at(n1, 30), n2 = h.at(c1, 90, 'NH'), n3 = h.at(c1, -30, 'NH'), c2 = h.at(n3, 30), n4 = h.at(c2, 90, 'NH'), n5 = h.at(c2, -30, 'NH₂'); h.bd(n1, m1); h.bd(n1, m2); h.bd(n1, c1); h.bd(c1, n2, 2); h.bd(c1, n3); h.bd(n3, c2); h.bd(c2, n4, 2); h.bd(c2, n5); }) },
    { id: 'lidocain', cat: 'Wirkstoffe & Aromastoffe', name: 'Lidocain', alt: '', formula: 'C₁₄H₂₂N₂O', groups: ['Aromatischer Ring', 'Amid', 'Tertiäres Amin'],
      where: 'Lokalanästhetikum beim Zahnarzt. Es blockiert spannungsabhängige Natriumkanäle der Nerven und unterbricht so die Schmerzleitung.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK), a = h.at(r[1], 60), b = h.at(r[5], -60); h.bd(r[1], a); h.bd(r[5], b);
        var n = h.at(r[0], 0, 'NH'), c1 = h.at(n, 30), o = h.at(c1, 90, 'O'), c2 = h.at(c1, -30), n2 = h.at(c2, 30, 'N');
        h.bd(r[0], n); h.bd(n, c1); h.bd(c1, o, 2); h.bd(c1, c2); h.bd(c2, n2);
        var a1 = h.at(n2, 90), a2 = h.at(a1, 30), b1 = h.at(n2, -30), b2 = h.at(b1, 30);
        h.bd(n2, a1); h.bd(a1, a2); h.bd(n2, b1); h.bd(b1, b2);
      }) },
    { id: 'saccharin', cat: 'Wirkstoffe & Aromastoffe', name: 'Saccharin', alt: '', formula: 'C₇H₅NO₃S', groups: ['Sulfonamid (cyclisch)', 'Amid-Carbonyl', 'Aromatischer Ring'],
      where: 'Der älteste künstliche Süßstoff (E 954), etwa 300-mal süßer als Haushaltszucker. Der Körper baut ihn nicht ab.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), A = h.m.atoms, p4 = A[r[4]], p5 = A[r[5]];
        var pcx = (p4.x + p5.x) / 2 + AP, pcy = (p4.y + p5.y) / 2;
        function pv(deg, l) { var q = deg * Math.PI / 180; return h.add(pcx + RP * Math.cos(q), pcy - RP * Math.sin(q), l); }
        var c = pv(72), n = pv(0, 'NH'), s = pv(-72, 'S');
        h.bd(r[5], c); h.bd(c, n); h.bd(n, s); h.bd(s, r[4]);
        var o1 = h.at(c, 90, 'O'); h.bd(c, o1, 2);
        var o2 = h.at(s, 270, 'O'), o3 = h.at(s, 330, 'O'); h.bd(s, o2, 2); h.bd(s, o3, 2);
      }) },
    { id: 'benzocain', cat: 'Wirkstoffe & Aromastoffe', name: 'Benzocain', alt: 'Ethyl-4-aminobenzoat', formula: 'C₉H₁₁NO₂', groups: ['Aromatischer Ring', 'Ester', 'Aminogruppe'],
      where: 'Oberflächenanästhetikum in Halsschmerztabletten und Sonnenbrand-Sprays. Es betäubt die Schleimhaut.',
      m: mol(function (h) { var r = ring(h, 0, 0, 30, KEK), n = h.at(r[3], 210, 'H₂N'), c = h.at(r[0], 30), o = h.at(c, 90, 'O'), o2 = h.at(c, 330, 'O'), e1 = h.at(o2, 30), e2 = h.at(e1, -30); h.bd(r[3], n); h.bd(r[0], c); h.bd(c, o, 2); h.bd(c, o2); h.bd(o2, e1); h.bd(e1, e2); }) },
    { id: 'diclofenac', cat: 'Wirkstoffe & Aromastoffe', name: 'Diclofenac', alt: '', formula: 'C₁₄H₁₁Cl₂NO₂', groups: ['Carboxygruppe', 'Sekundäres Amin', 'Zwei Chloratome'],
      where: 'Schmerz- und Entzündungsmittel (NSAR) aus der Gruppe von Ibuprofen und ASS. Es hemmt die Cyclooxygenasen.',
      m: mol(function (h) {
        var r2 = ring(h, 0, 0, 0, KEK), c1 = h.at(r2[1], 60, 'Cl'), c2 = h.at(r2[5], -60, 'Cl'); h.bd(r2[1], c1); h.bd(r2[5], c2);
        var n = h.at(r2[0], 0, 'NH'); h.bd(r2[0], n);
        var r1 = ring(h, 4 * L, 0, 0, KEK); h.bd(n, r1[3]);
        var a = h.at(r1[4], 270), b = h.at(a, 330); h.bd(r1[4], a); h.bd(a, b); cooh(h, b, -30);
      }) },
    { id: 'anethol', cat: 'Wirkstoffe & Aromastoffe', name: 'Anethol', alt: 'trans-Anethol', formula: 'C₁₀H₁₂O', groups: ['Aromatischer Ring', 'Methoxygruppe (Ether)', 'C=C-Doppelbindung'],
      where: 'Das Aroma von Anis, Fenchel und Sternanis, in Ouzo und Pastis. Wasser macht diese Getränke milchig, weil Anethol ausfällt.',
      m: mol(function (h) { var r = ring(h, 0, 0, 0, KEK), c1 = h.at(r[0], 0), c2 = h.at(c1, 60), c3 = h.at(c2, 0), o = h.at(r[3], 180, 'O'), me = h.at(o, 240); h.bd(r[0], c1); h.bd(c1, c2, 2); h.bd(c2, c3); h.bd(r[3], o); h.bd(o, me); }) },
    { id: 'guajacol', cat: 'Wirkstoffe & Aromastoffe', name: 'Guajacol', alt: '2-Methoxyphenol', formula: 'C₇H₈O₂', groups: ['Phenol', 'Methoxygruppe (Ether)'],
      where: 'Der Rauch- und Räucheraroma-Stoff. Er entsteht beim Verbrennen von Lignin und kommt in Rauch, Whisky und Kaffee vor.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), a = h.at(r[0], 90, 'OH'), o = h.at(r[1], 150, 'O'), me = h.at(o, 90); h.bd(r[0], a); h.bd(r[1], o); h.bd(o, me); }) },
    { id: 'cumarin', cat: 'Wirkstoffe & Aromastoffe', name: 'Cumarin', alt: 'Coumarin', formula: 'C₉H₆O₂', groups: ['Benzol-Ring kondensiert mit Lacton', 'Cyclischer Ester'],
      where: 'Der Duft von frisch gemähtem Heu und Waldmeister. Davon abgeleitet ist das Blutgerinnungshemmer-Medikament Phenprocoumon (Marcumar).',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), cx2 = L * Math.sqrt(3);
        function pt(deg) { var q = deg * Math.PI / 180; return [cx2 + L * Math.cos(q), -L * Math.sin(q)]; }
        var t = pt(90), ur = pt(30), lr = pt(-30), b = pt(-90);
        var a1 = h.add(t[0], t[1]), a2 = h.add(ur[0], ur[1]), a3 = h.add(lr[0], lr[1]), a4 = h.add(b[0], b[1], 'O');
        h.bd(r[5], a1); h.bd(a1, a2, 2, [cx2, 0]); h.bd(a2, a3); h.bd(a3, a4); h.bd(a4, r[4]);
        var o = h.at(a3, -30, 'O'); h.bd(a3, o, 2);
      }) },
    { id: 'resveratrol', cat: 'Wirkstoffe & Aromastoffe', name: 'Resveratrol', alt: 'trans-3,5,4′-Trihydroxystilben', formula: 'C₁₄H₁₂O₃', groups: ['Stilben (zwei Ringe, C=C-Brücke)', 'Drei phenolische OH'],
      where: 'Pflanzlicher Abwehrstoff in Weintrauben-Schalen und Rotwein. Ihm werden antioxidative Wirkungen zugeschrieben, ein Nutzen beim Menschen ist aber nicht belegt.',
      m: mol(function (h) {
        var r1 = ring(h, 0, 0, 0, KEK), a = h.at(r1[2], 120, 'HO'), b = h.at(r1[4], 240, 'HO'); h.bd(r1[2], a); h.bd(r1[4], b);
        var c1 = h.at(r1[0], 0), c2 = h.at(c1, 60); h.bd(r1[0], c1); h.bd(c1, c2, 2);
        var P = h.m.atoms[c2], r2 = ring(h, P.x + 2 * L, P.y, 0, KEK); h.bd(c2, r2[3]);
        var o = h.at(r2[0], 0, 'OH'); h.bd(r2[0], o);
      }) },

    { id: 'orotsaeure', cat: 'Nucleobasen & Purine', name: 'Orotsäure', alt: 'Uracil-6-carbonsäure', formula: 'C₅H₄N₂O₄', groups: ['Pyrimidinbase', 'Carboxygruppe', 'Zwei Carbonylgruppen'],
      where: 'Zwischenprodukt der Pyrimidin-Biosynthese: Aus ihr entsteht über UMP das Uracil. Ihre Anhäufung ist bei einigen Stoffwechselstörungen zu sehen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 1, 1, 1, 2], { 2: 'HN', 4: 'NH' });
        var o1 = h.at(r[1], 150, 'O'); h.bd(r[1], o1, 2);
        var o2 = h.at(r[3], -90, 'O'); h.bd(r[3], o2, 2);
        var c = h.at(r[5], 30), o3 = h.at(c, 90, 'O'), o4 = h.at(c, -30, 'OH'); h.bd(r[5], c); h.bd(c, o3, 2); h.bd(c, o4);
      }) },
    { id: 'barbitursaeure', cat: 'Nucleobasen & Purine', name: 'Barbitursäure', alt: 'Malonylharnstoff', formula: 'C₄H₄N₂O₃', groups: ['Pyrimidin-Gerüst', 'Drei Carbonylgruppen', 'Zwei Amide'],
      where: 'Muttersubstanz der Barbiturate (Beruhigungs- und Narkosemittel). Sie selbst wirkt noch nicht beruhigend.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, SAT, { 2: 'HN', 4: 'NH' });
        var a = h.at(r[1], 150, 'O'), b = h.at(r[3], -90, 'O'), c = h.at(r[5], 30, 'O'); h.bd(r[1], a, 2); h.bd(r[3], b, 2); h.bd(r[5], c, 2);
        mirrorY(h);
      }) },

    { id: 'galactose', cat: 'Zucker & Nucleotide', name: 'Galactose', alt: 'Schleimzucker', formula: 'C₆H₁₂O₆', groups: ['Sechsring (Pyranose)', 'Hydroxygruppen', 'Epimer der Glucose an C4'],
      ster: 'β-D-Galactopyranose',
      where: 'Bestandteil des Milchzuckers Lactose. Bei Galaktosämie fehlt ein Enzym zu ihrem Abbau, dann sind Säuglinge auf galaktosefreie Nahrung angewiesen.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0), o1 = hoh(h, q[0], 1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hv(h, q[3], 1, 'HO', 30, -22), c6 = hch(h, q[4], 1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S'); h.st(q[3], [o4, q[4], q[2]], 'R'); h.st(q[4], [q[5], q[3], c6], 'R');
      }) },
    { id: 'mannose', cat: 'Zucker & Nucleotide', name: 'Mannose', alt: '', formula: 'C₆H₁₂O₆', groups: ['Sechsring (Pyranose)', 'Hydroxygruppen', 'Epimer der Glucose an C2'],
      ster: 'β-D-Mannopyranose',
      where: 'Kommt in Früchten wie Cranberries vor und steckt in Glykoproteinen. Viele Proteine tragen mannosereiche Zuckerketten.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0), o1 = hv(h, q[0], 1, 'OH', 34, 14), o2 = hv(h, q[1], 1, 'OH', 46), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hch(h, q[4], 1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'S'); h.st(q[2], [o3, q[1], q[3]], 'S'); h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], q[3], c6], 'R');
      }) },
    { id: 'guanosin', cat: 'Zucker & Nucleotide', name: 'Guanosin', alt: 'Guanin + Ribose', formula: 'C₁₀H₁₃N₅O₅', groups: ['Nucleosid', 'Purinbase', 'Ribose'],
      ster: 'β-D-Ribofuranosyl, (2R,3R,4S,5R)',
      where: 'Nucleosid der RNA. Als GTP dient es als Energieträger und Schalter, etwa bei G-Proteinen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 2, 1, 0, 1], { 1: 'NH', 3: 'N' });
        var o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2);
        var nh = h.at(r[2], 210, 'NH₂'); h.bd(r[2], nh);
        var p = fusedPent(h, r, 'N', 'N', '78');
        var c5 = haworthNuc(h, p.n9, false, 0, true); oh(h, c5, 150);
      }) },
    { id: 'thymidin', cat: 'Zucker & Nucleotide', name: 'Thymidin', alt: 'Thymin + Desoxyribose', formula: 'C₁₀H₁₄N₂O₅', groups: ['Desoxynucleosid', 'Pyrimidinbase', '2′-Desoxyribose'],
      ster: 'β-D-2-Desoxyribofuranosyl, (2R,4S,5R)',
      where: 'Baustein der DNA. Als Thymidin-Kinase-Substrat wird es in Zellkultur zum Markieren der DNA-Synthese benutzt.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 1], { 5: 'NH', 3: 'N' });
        var o1 = h.at(r[0], 90, 'O'); h.bd(r[0], o1, 2);
        var o2 = h.at(r[4], 330, 'O'); h.bd(r[4], o2, 2);
        var me = h.at(r[1], 150); h.bd(r[1], me);
        var c5 = haworthNuc(h, r[3], true); oh(h, c5, 150);
      }) },
    { id: 'glucose6p', cat: 'Zucker & Nucleotide', name: 'Glucose-6-phosphat', alt: 'G6P', formula: 'C₆H₁₃O₉P', groups: ['Sechsring (Pyranose)', 'Phosphatester', 'Hydroxygruppen'],
      ster: 'α-D-Glucopyranose-6-phosphat',
      where: 'Der erste Schritt der Glykolyse: Hexokinase hängt ein Phosphat an Glucose. Die Phosphatgruppe ist bei pH 7 zweifach negativ geladen, so bleibt der Zucker in der Zelle gefangen. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0), o1 = hoh(h, q[0], -1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hv(h, q[4], 1, '', 60);
        h.st(q[0], [q[5], o1, q[1]], 'S'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S'); h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], q[3], c6], 'R');
        phosL(h, c6, 1);
      }) },

    { id: 'cortison', cat: 'Steroide & Botenstoffe', name: 'Cortison', alt: '', formula: 'C₂₁H₂₈O₅', groups: ['Steroidgerüst', 'Drei Ketogruppen', 'Zwei Hydroxygruppen'],
      ster: '(8S,9S,10R,13S,14S,17R)',
      where: 'Inaktive Vorstufe: Das Enzym 11β-HSD macht in Geweben daraus das wirksame Cortisol. Das Medikament „Cortison“ ist meist Hydrocortison oder Prednisolon.',
      m: mol(function (h) {
        var a = steroid(h, ['c4-c5']), o = h.at(a.c3, 210, 'O'); h.bd(a.c3, o, 2);
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o11 = h.at(a.c11, 150, 'O'); h.bd(a.c11, o11, 2);
        var o17 = oh(h, a.c17, 40, 'd');
        var c20 = h.at(a.c17, 100), o20 = h.at(c20, 150, 'O'), c21 = h.at(c20, 40);
        h.bd(a.c17, c20); h.bd(c20, o20, 2); h.bd(c20, c21); oh(h, c21, 90);
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S');
        h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S'); h.st(a.c17, [o17, c20, a.c13, a.c16], 'R');
      }) },
    { id: 'androstendion', cat: 'Steroide & Botenstoffe', name: 'Androstendion', alt: '', formula: 'C₁₉H₂₆O₂', groups: ['Steroidgerüst', 'Zwei Ketogruppen'],
      ster: '(8R,9S,10R,13S,14S)',
      where: 'Vorstufe von Testosteron und Östrogenen. In der Nebenniere und den Keimdrüsen wird es aus Cholesterin gebildet.',
      m: mol(function (h) {
        var a = steroid(h, ['c4-c5']), o = h.at(a.c3, 210, 'O'); h.bd(a.c3, o, 2);
        var m19 = h.at(a.c10, 90); h.bd(a.c10, m19, 'w');
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o17 = h.at(a.c17, 72, 'O'); h.bd(a.c17, o17, 2);
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c10, [a.c5, a.c9, a.c1, m19], 'R'); h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S');
        h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S');
      }) },
    { id: 'estron', cat: 'Steroide & Botenstoffe', name: 'Estron', alt: 'Östron', formula: 'C₁₈H₂₂O₂', groups: ['Steroidgerüst', 'Aromatischer A-Ring (Phenol)', 'Ketogruppe'],
      ster: '(8R,9S,13S,14S)',
      where: 'Ein Östrogen, das nach den Wechseljahren im Fettgewebe die wichtigste Form bleibt. Es ist die 17-Keto-Form von Östradiol.',
      m: mol(function (h) {
        var a = steroid(h, ['c1-c2', 'c3-c4', 'c5-c10']), o = h.at(a.c3, 210, 'HO'); h.bd(a.c3, o);
        var m18 = h.at(a.c13, 90); h.bd(a.c13, m18, 'w');
        var o17 = h.at(a.c17, 72, 'O'); h.bd(a.c17, o17, 2);
        hs(h, a.c8, 90, 'w'); hs(h, a.c9, 270, 'd'); var h14 = hs(h, a.c14, 270, 'd');
        h.st(a.c13, [a.c17, a.c14, a.c12, m18], 'S'); h.st(a.c14, [a.c13, a.c8, a.c15, h14], 'S');
      }) },
    { id: 'phenylethylamin', cat: 'Steroide & Botenstoffe', name: 'Phenylethylamin', alt: '2-Phenylethan-1-amin, PEA', formula: 'C₈H₁₁N', groups: ['Aromatischer Ring', 'Primäres Amin'],
      where: 'Grundgerüst von Dopamin, Adrenalin und vielen Wirkstoffen. Es kommt in Spuren im Gehirn und in Schokolade vor.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c1 = h.at(r[0], 90), c2 = h.at(c1, 150), n = h.at(c2, 210, 'H₂N'); h.bd(r[0], c1); h.bd(c1, c2); h.bd(c2, n); }) },

    { id: 'niacin', cat: 'Vitamine', name: 'Nicotinsäure', alt: 'Niacin, Vitamin B3', formula: 'C₆H₅NO₂', groups: ['Pyridin-Ring', 'Carboxygruppe', 'wasserlöslich'],
      where: 'Die Säureform von Vitamin B3. Der Körper macht daraus NAD. Ein Mangel führt zur Mangelkrankheit Pellagra.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK, { 2: 'N' }), c = h.at(r[0], 90), o = h.at(c, 30, 'O'), q = h.at(c, 150, 'HO'); h.bd(r[0], c); h.bd(c, o, 2); h.bd(c, q); }) },
    { id: 'betain', cat: 'Stoffwechsel & Pflanzen', name: 'Betain', alt: 'Trimethylglycin', formula: 'C₅H₁₁NO₂', groups: ['Quartäres Ammonium', 'Carboxylat'],
      where: 'Kommt in Zuckerrüben (lat. Beta) vor. Es schützt Zellen vor Wasserverlust und gibt im Stoffwechsel Methylgruppen ab.',
      m: mol(function (h) {
        var n = h.add(0, 0, 'N⁺'); h.bd(n, h.at(n, 90)); h.bd(n, h.at(n, 180)); h.bd(n, h.at(n, 270));
        var c1 = h.at(n, 0), c2 = h.at(c1, -30), o = h.at(c2, -90, 'O'), q = h.at(c2, 30, 'O⁻');
        h.bd(n, c1); h.bd(c1, c2); h.bd(c2, o, 2); h.bd(c2, q);
      }) },
    { id: 'putrescin', cat: 'Stoffwechsel & Pflanzen', name: 'Putrescin', alt: 'Butan-1,4-diamin', formula: 'C₄H₁₂N₂', groups: ['Zwei primäre Aminogruppen', 'Biogenes Amin'],
      where: 'Entsteht beim Verwesen von Eiweiß aus Ornithin und riecht entsprechend. Zellen brauchen es als Vorstufe von Spermidin und Spermin.',
      m: mol(function (h) { var n1 = h.add(0, 0, 'H₂N'), z = zig(h, n1, 4, -30), n2 = h.at(z[3], -30, 'NH₂'); h.bd(z[3], n2); }) },
    { id: 'spermidin', cat: 'Stoffwechsel & Pflanzen', name: 'Spermidin', alt: '', formula: 'C₇H₁₉N₃', groups: ['Polyamin', 'Primäre und sekundäre Aminogruppen'],
      where: 'Polyamin, das an Zellwachstum und DNA-Verpackung beteiligt ist. Es steckt in Weizenkeimen, Sojabohnen und Käse.',
      m: mol(function (h) {
        var lab = ['H₂N', null, null, null, 'NH', null, null, null, null, 'NH₂'], prev = h.add(0, 0, lab[0]), a = -30, k, i;
        for (k = 1; k < lab.length; k++) { i = h.at(prev, a, lab[k]); h.bd(prev, i); prev = i; a = -a; }
      }) },

    { id: 'ozon', cat: 'Kleine Moleküle', name: 'Ozon', alt: 'O₃', formula: 'O₃', groups: ['Gewinkelt', 'Starkes Oxidationsmittel'],
      where: 'In der Stratosphäre schirmt die Ozonschicht UV-Strahlung ab. Am Boden ist es ein Reizgas im Sommersmog. Die Bindungen sind in Wirklichkeit gleich lang (Mesomerie).',
      m: mol(function (h) { var a = h.add(0, 0, 'O'), b = h.at(a, 30, 'O⁺'), c = h.at(b, -30, 'O⁻'); h.bd(a, b, 2); h.bd(b, c); }) },
    { id: 'kohlenmonoxid', cat: 'Kleine Moleküle', name: 'Kohlenmonoxid', alt: 'CO', formula: 'CO', groups: ['C≡O-Dreifachbindung', 'Giftig'],
      where: 'Entsteht bei unvollständiger Verbrennung und bindet an Hämoglobin rund 200-mal stärker als Sauerstoff. Zugleich bildet der Körper winzige Mengen als Signalstoff.',
      m: mol(function (h) { var a = h.add(0, 0, 'C⁻'), b = h.at(a, 0, 'O⁺'); h.bd(a, b, 3); }) },
    { id: 'schwefeldioxid', cat: 'Kleine Moleküle', name: 'Schwefeldioxid', alt: 'SO₂', formula: 'SO₂', groups: ['Gewinkelt', 'Zwei S=O-Bindungen'],
      where: 'Entsteht beim Verbrennen schwefelhaltiger Kohle und Öle und ist ein Auslöser des sauren Regens. Als E 220 konserviert es Wein und Trockenobst.',
      m: mol(function (h) { var s = h.add(0, 0, 'S'), a = h.at(s, 210, 'O'), b = h.at(s, 330, 'O'); h.bd(s, a, 2); h.bd(s, b, 2); }) },
    { id: 'salpetersaeure', cat: 'Kleine Moleküle', name: 'Salpetersäure', alt: 'HNO₃', formula: 'HNO₃', groups: ['Nitratgruppe', 'Starke Säure'],
      where: 'Wichtige Industriesäure für Dünger (Nitrate) und Sprengstoffe. Ihre Salze, die Nitrate, sind die Stickstoffquelle der Pflanzen.',
      m: mol(function (h) { var n = h.add(0, 0, 'N⁺'), a = h.at(n, 150, 'O'), b = h.at(n, 30, 'O⁻'), c = h.at(n, 270, 'OH'); h.bd(n, a, 2); h.bd(n, b); h.bd(n, c); }) },
    { id: 'schwefelwasserstoff', cat: 'Kleine Moleküle', name: 'Schwefelwasserstoff', alt: 'H₂S', formula: 'H₂S', groups: ['Gewinkelt', 'Giftiges Gas'],
      where: 'Riecht nach faulen Eiern und entsteht beim Abbau von Eiweiß. In winzigen Mengen ist es auch ein Signalmolekül der Zellen.',
      m: mol(function (h) { var a = h.add(0, 0, 'H'), s = h.at(a, -30, 'S'), b = h.at(s, 30, 'H'); h.bd(a, s); h.bd(s, b); }) },
    /* ---- Erweiterung auf 250 Karten ---- */
    { id: 'propionaldehyd', cat: 'Alkohole & Carbonyle', name: 'Propanal', alt: 'Propionaldehyd', formula: 'C₃H₆O', groups: ['Aldehyd'],
      where: 'Einfacher Aldehyd, der beim Abbau von Fetten und beim Rösten entsteht. Technisch dient er als Zwischenprodukt für Kunststoffe und Riechstoffe.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), o = h.at(c2, 30, 'O'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c2, o, 2); }) },
    { id: 'acetylaceton', cat: 'Alkohole & Carbonyle', name: 'Acetylaceton', alt: 'Pentan-2,4-dion', formula: 'C₅H₈O₂', groups: ['1,3-Diketon', 'Keto-Enol-Tautomerie'],
      where: 'Liegt zu großen Teilen als Enol vor. Es bildet stabile Komplexe mit Metallionen und wird als Chelatbildner benutzt.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), c3 = h.at(c2, 30), c4 = h.at(c3, -30), o1 = h.at(c1, 90, 'O'), o2 = h.at(c3, 90, 'O'); h.bd(c0, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c1, o1, 2); h.bd(c3, o2, 2); }) },
    { id: 'cyclohexanon', cat: 'Alkohole & Carbonyle', name: 'Cyclohexanon', alt: '', formula: 'C₆H₁₀O', groups: ['Keton', 'Gesättigter Sechsring'],
      where: 'Zwischenprodukt der Nylon-Herstellung (über Caprolactam) und Lösungsmittel für Lacke.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, SAT), o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2); }) },
    { id: 'tertbutanol', cat: 'Alkohole & Carbonyle', name: 'tert-Butanol', alt: '2-Methylpropan-2-ol', formula: 'C₄H₁₀O', groups: ['Tertiärer Alkohol'],
      where: 'Tertiäre Alkohole lassen sich im Körper nicht wie Ethanol zum Aldehyd oxidieren. tert-Butanol ist Lösungsmittel und Zusatz in Kraftstoffen.',
      m: mol(function (h) { var c = h.add(0, 0), a = h.at(c, 210), b = h.at(c, 270), d = h.at(c, 330), o = h.at(c, 90, 'OH'); h.bd(c, a); h.bd(c, b); h.bd(c, d); h.bd(c, o); }) },

    { id: 'maleinsaeure', cat: 'Säuren & Ester', name: 'Maleinsäure', alt: 'cis-Butendisäure', formula: 'C₄H₄O₄', groups: ['Zwei Carboxygruppen', 'cis-C=C-Doppelbindung (Z)'],
      where: 'Das cis-Isomer der Fumarsäure. Beide Carboxygruppen liegen auf derselben Seite der Doppelbindung. Fumarat, nicht Maleat, ist Zwischenprodukt des Citratzyklus.',
      m: mol(function (h) {
        var c2 = h.add(0, 0), c3 = h.at(c2, 0), ca = h.at(c2, 120), cb = h.at(c3, 60);
        h.bd(c2, c3, 2); h.bd(c2, ca); h.bd(c3, cb);
        var a1 = h.at(ca, 180, 'HO'), a2 = h.at(ca, 60, 'O'), b1 = h.at(cb, 0, 'OH'), b2 = h.at(cb, 120, 'O');
        h.bd(ca, a1); h.bd(ca, a2, 2); h.bd(cb, b1); h.bd(cb, b2, 2);
      }) },
    { id: 'glutarsaeure', cat: 'Säuren & Ester', name: 'Glutarsäure', alt: 'Pentandisäure', formula: 'C₅H₈O₄', groups: ['Zwei Carboxygruppen (Dicarbonsäure)'],
      where: 'Entsteht beim Abbau der Aminosäuren Lysin und Tryptophan. Ein Enzymdefekt dabei führt zur Glutarazidurie.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 4, -30); cooStart(h, c0, -30); cooh(h, z[3], 30); }) },
    { id: 'isoamylacetat', cat: 'Säuren & Ester', name: 'Isoamylacetat', alt: 'Isopentylacetat', formula: 'C₇H₁₄O₂', groups: ['Ester', 'Verzweigte Alkylkette'],
      where: 'Das Bananenaroma. Der Geruch wird auch als Duftstoff in Lebensmitteln genutzt, außerdem warnen Honigbienen mit einem ähnlichen Stoff vor Gefahr.',
      m: mol(function (h) { var c0 = h.add(0, 0), c1 = h.at(c0, 30), o = h.at(c1, 90, 'O'), o2 = h.at(c1, -30, 'O'), c3 = h.at(o2, 30), c4 = h.at(c3, -30), c5 = h.at(c4, 30), m1 = h.at(c5, 90), m2 = h.at(c5, 330); h.bd(c0, c1); h.bd(c1, o, 2); h.bd(c1, o2); h.bd(o2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, m1); h.bd(c5, m2); }) },
    { id: 'ethylbutanoat', cat: 'Säuren & Ester', name: 'Ethylbutanoat', alt: 'Buttersäureethylester', formula: 'C₆H₁₂O₂', groups: ['Ester'],
      where: 'Duftet nach Ananas und ist in vielen Fruchtaromen enthalten. Anders als die freie Buttersäure riecht der Ester angenehm.',
      m: mol(function (h) { var c0 = h.add(0, 0), z = zig(h, c0, 3, 30), o = h.at(z[2], 90, 'O'), o2 = h.at(z[2], -30, 'O'), e1 = h.at(o2, 30), e2 = h.at(e1, -30); h.bd(z[2], o, 2); h.bd(z[2], o2); h.bd(o2, e1); h.bd(e1, e2); }) },
    { id: 'mandelsaeure', cat: 'Säuren & Ester', name: 'Mandelsäure', alt: '2-Hydroxy-2-phenylessigsäure', formula: 'C₈H₈O₃', groups: ['Aromatischer Ring', 'Hydroxygruppe', 'Carboxygruppe'],
      where: 'Kommt aus bitteren Mandeln und wird in Hautpflege-Peelings eingesetzt. Das Molekül hat ein Stereozentrum, hier ohne Stereochemie gezeichnet.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c1 = h.at(r[0], 90), oh = h.at(c1, 150, 'HO'), cc = h.at(c1, 30); h.bd(r[0], c1); h.bd(c1, oh); h.bd(c1, cc); cooh(h, cc, 30); }) },
    { id: 'phthalsaeure', cat: 'Säuren & Ester', name: 'Phthalsäure', alt: 'Benzol-1,2-dicarbonsäure', formula: 'C₈H₆O₄', groups: ['Aromatischer Ring', 'Zwei Carboxygruppen (ortho)'],
      where: 'Ihre Ester, die Phthalate, werden als Weichmacher in Kunststoffen verwendet und stehen wegen hormonähnlicher Wirkungen in der Kritik.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK), ca = h.at(r[1], 60), cb = h.at(r[2], 120); h.bd(r[1], ca); h.bd(r[2], cb);
        var a1 = h.at(ca, 0, 'O'), a2 = h.at(ca, 120, 'OH'), b1 = h.at(cb, 180, 'O'), b2 = h.at(cb, 60, 'HO');
        h.bd(ca, a1, 2); h.bd(ca, a2); h.bd(cb, b1, 2); h.bd(cb, b2);
      }) },

    { id: 'nitrobenzol', cat: 'Aromaten', name: 'Nitrobenzol', alt: '', formula: 'C₆H₅NO₂', groups: ['Aromatischer Ring', 'Nitrogruppe'],
      where: 'Riecht nach Bittermandel und ist giftig. Aus ihm wird durch Reduktion Anilin hergestellt, die Basis vieler Farbstoffe.',
      m: mol(function (h) { var r = ring(h, 0, 0, 0, KEK), n = h.at(r[0], 0, 'N⁺'), o1 = h.at(n, 60, 'O'), o2 = h.at(n, 300, 'O⁻'); h.bd(r[0], n); h.bd(n, o1, 2); h.bd(n, o2); }) },
    { id: 'benzophenon', cat: 'Aromaten', name: 'Benzophenon', alt: 'Diphenylketon', formula: 'C₁₃H₁₀O', groups: ['Zwei aromatische Ringe', 'Keton'],
      where: 'Wirkt als UV-Absorber, etwa in Sonnenschutzmitteln und Kunststoffen, und wird als Photoinitiator in Lacken verwendet.',
      m: mol(function (h) { var r1 = ring(h, 0, 0, 0, KEK), c = h.at(r1[0], 0), r2 = ring(h, 4 * L, 0, 0, KEK), o = h.at(c, 90, 'O'); h.bd(r1[0], c); h.bd(c, r2[3]); h.bd(c, o, 2); }) },
    { id: 'pyrimidin', cat: 'Aromaten', name: 'Pyrimidin', alt: '', formula: 'C₄H₄N₂', groups: ['Aromatischer Sechsring mit zwei Stickstoffen (1,3)'],
      where: 'Grundgerüst der Basen Cytosin, Thymin und Uracil in DNA und RNA.',
      m: mol(function (h) { ring(h, 0, 0, 90, KEK, { 1: 'N', 3: 'N' }); }) },
    { id: 'chlorbenzol', cat: 'Aromaten', name: 'Chlorbenzol', alt: '', formula: 'C₆H₅Cl', groups: ['Aromatischer Ring', 'Halogen (Chlor)'],
      where: 'Lösungsmittel und Zwischenprodukt für Farbstoffe und Pflanzenschutzmittel. Es ist der Grundkörper chlorierter Aromaten, die in der Umwelt schlecht abgebaut werden.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, KEK), c = h.at(r[0], 90, 'Cl'); h.bd(r[0], c); }) },
    { id: 'pyrazin', cat: 'Aromaten', name: 'Pyrazin', alt: '1,4-Diazin', formula: 'C₄H₄N₂', groups: ['Aromatischer Sechsring mit zwei Stickstoffen (1,4)'],
      where: 'Alkylierte Pyrazine entstehen beim Rösten und Braten (Maillard-Reaktion) und geben Kaffee, Brot und gerösteten Nüssen ihr Aroma.',
      m: mol(function (h) { ring(h, 0, 0, 90, KEK, { 0: 'N', 3: 'N' }); }) },

    { id: 'ornithin', cat: 'Aminosäuren', name: 'Ornithin', alt: '2,5-Diaminopentansäure', formula: 'C₅H₁₂N₂O₂', groups: ['Zwei Aminogruppen', 'Carboxygruppe'],
      ster: 'L-Ornithin, (S)',
      where: 'Nicht-proteinogene Aminosäure im Harnstoffzyklus. Aus Arginin entsteht durch Arginase Ornithin und Harnstoff.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), n = h.at(c5, 210, 'H₂N'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, n); }) },
    { id: 'citrullin', cat: 'Aminosäuren', name: 'Citrullin', alt: '2-Amino-5-ureidopentansäure', formula: 'C₆H₁₃N₃O₃', groups: ['Harnstoffgruppe (Ureido)', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-Citrullin, (S)',
      where: 'Zwischenprodukt des Harnstoffzyklus, benannt nach der Wassermelone (Citrullus). Bei der NO-Bildung aus Arginin entsteht es als Nebenprodukt.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), c5 = h.at(c4, 150), n1 = h.at(c5, 210, 'HN'), cu = h.at(n1, 150), o = h.at(cu, 90, 'O'), n2 = h.at(cu, 210, 'H₂N'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c5, n1); h.bd(n1, cu); h.bd(cu, o, 2); h.bd(cu, n2); }) },
    { id: 'homocystein', cat: 'Aminosäuren', name: 'Homocystein', alt: '2-Amino-4-mercaptobutansäure', formula: 'C₄H₉NO₂S', groups: ['Thiolgruppe (SH)', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-Homocystein, (S)',
      where: 'Nicht-proteinogene Zwischenstufe im Methionin-Stoffwechsel. Erhöhte Spiegel im Blut gelten als Risikofaktor für Gefäßerkrankungen.',
      m: mol(function (h) { var b = aaBase(h), c3 = h.at(b.c1, 150), c4 = h.at(c3, 210), sh = h.at(c4, 150, 'HS'); h.bd(b.c1, c3); h.bd(c3, c4); h.bd(c4, sh); }) },
    { id: 'dopa', cat: 'Aminosäuren', name: 'L-DOPA', alt: 'Levodopa, 3,4-Dihydroxyphenylalanin', formula: 'C₉H₁₁NO₄', groups: ['Catechol', 'Aminogruppe', 'Carboxygruppe'],
      ster: 'L-DOPA, (S)',
      where: 'Vorstufe von Dopamin, die die Blut-Hirn-Schranke passiert. Sie ist das wichtigste Medikament bei der Parkinson-Krankheit.',
      m: mol(function (h) {
        var b = aaBase(h), c3 = h.at(b.c1, 150), a = h.m.atoms[c3];
        var r = ring(h, a.x - 2 * L * Math.cos(Math.PI / 6), a.y + L, 30, KEK); h.bd(b.c1, c3); h.bd(c3, r[0]);
        var o1 = h.at(r[3], 210, 'HO'), o2 = h.at(r[2], 150, 'HO'); h.bd(r[3], o1); h.bd(r[2], o2);
      }) },

    { id: 'fluoruracil', cat: 'Nucleobasen & Purine', name: '5-Fluoruracil', alt: '5-FU', formula: 'C₄H₃FN₂O₂', groups: ['Pyrimidinbase', 'Fluor-Substituent', 'Zwei Carbonylgruppen'],
      where: 'Krebsmedikament, das die Thymidylat-Synthase hemmt und so die DNA-Synthese blockiert. Es ahmt Uracil nach.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 1], { 5: 'NH', 3: 'NH' }), o1 = h.at(r[0], 90, 'O'), o2 = h.at(r[4], 330, 'O'), f = h.at(r[1], 150, 'F'); h.bd(r[0], o1, 2); h.bd(r[4], o2, 2); h.bd(r[1], f); }) },
    { id: 'methylcytosin', cat: 'Nucleobasen & Purine', name: '5-Methylcytosin', alt: '5mC', formula: 'C₅H₇N₃O', groups: ['Pyrimidinbase', 'Methylgruppe am C5', 'Aminogruppe'],
      where: 'Die „fünfte Base“ der DNA. Methylierung von Cytosin in CpG-Inseln schaltet Gene ab und ist ein zentraler epigenetischer Mechanismus.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 1, 2], { 5: 'N', 3: 'NH' }), nh = h.at(r[0], 90, 'NH₂'), o = h.at(r[4], 330, 'O'), me = h.at(r[1], 150); h.bd(r[0], nh); h.bd(r[4], o, 2); h.bd(r[1], me); }) },
    { id: 'alloxan', cat: 'Nucleobasen & Purine', name: 'Alloxan', alt: 'Pyrimidin-2,4,5,6-tetron', formula: 'C₄H₂N₂O₄', groups: ['Pyrimidinring', 'Vier Carbonylgruppen'],
      where: 'Zerstört bei Versuchstieren die insulinproduzierenden β-Zellen der Bauchspeicheldrüse und wird zur Erzeugung von Modell-Diabetes eingesetzt.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, SAT, { 2: 'HN', 4: 'NH' }), a = h.at(r[0], 90, 'O'), b = h.at(r[1], 150, 'O'), c = h.at(r[3], 270, 'O'), d = h.at(r[5], 30, 'O'); h.bd(r[0], a, 2); h.bd(r[1], b, 2); h.bd(r[3], c, 2); h.bd(r[5], d, 2); mirrorY(h); }) },

    { id: 'propofol', cat: 'Wirkstoffe & Aromastoffe', name: 'Propofol', alt: '2,6-Diisopropylphenol', formula: 'C₁₂H₁₈O', groups: ['Phenol', 'Zwei Isopropylgruppen'],
      where: 'Weit verbreitetes Narkosemittel (Hypnotikum), das intravenös gespritzt wird. Es wirkt über GABA-A-Rezeptoren.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), o = h.at(r[3], 270, 'OH'); h.bd(r[3], o);
        var c1 = h.at(r[2], 210), a1 = h.at(c1, 150), a2 = h.at(c1, 270); h.bd(r[2], c1); h.bd(c1, a1); h.bd(c1, a2);
        var c2 = h.at(r[4], 330), b1 = h.at(c2, 30), b2 = h.at(c2, 270); h.bd(r[4], c2); h.bd(c2, b1); h.bd(c2, b2);
      }) },
    { id: 'procain', cat: 'Wirkstoffe & Aromastoffe', name: 'Procain', alt: 'Novocain', formula: 'C₁₃H₂₀N₂O₂', groups: ['Aromatischer Ring', 'Ester', 'Tertiäres Amin'],
      where: 'Das erste synthetische Lokalanästhetikum, entwickelt als Ersatz für Cocain. Es wird von Esterasen im Blut schnell gespalten.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), n = h.at(r[0], 90, 'H₂N'), c = h.at(r[3], 270), o = h.at(c, 210, 'O'), o2 = h.at(c, 330, 'O'), e1 = h.at(o2, 30), e2 = h.at(e1, -30), nn = h.at(e2, 30, 'N');
        h.bd(r[0], n); h.bd(r[3], c); h.bd(c, o, 2); h.bd(c, o2); h.bd(o2, e1); h.bd(e1, e2); h.bd(e2, nn);
        var a1 = h.at(nn, 90), a2 = h.at(a1, 30), b1 = h.at(nn, 330), b2 = h.at(b1, 30);
        h.bd(nn, a1); h.bd(a1, a2); h.bd(nn, b1); h.bd(b1, b2);
      }) },
    { id: 'phenacetin', cat: 'Wirkstoffe & Aromastoffe', name: 'Phenacetin', alt: '4-Ethoxyacetanilid', formula: 'C₁₀H₁₃NO₂', groups: ['Aromatischer Ring', 'Amid', 'Ether'],
      where: 'Früheres Schmerzmittel. Es wird im Körper zu Paracetamol abgebaut, wurde aber wegen Nierenschäden vom Markt genommen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK), o = h.at(r[3], 180, 'O'), e1 = h.at(o, 240), e2 = h.at(e1, 180); h.bd(r[3], o); h.bd(o, e1); h.bd(e1, e2);
        var n = h.at(r[0], 0, 'NH'), c = h.at(n, -30), ox = h.at(c, -90, 'O'), me = h.at(c, 30);
        h.bd(r[0], n); h.bd(n, c); h.bd(c, ox, 2); h.bd(c, me);
      }) },
    { id: 'ethylvanillin', cat: 'Wirkstoffe & Aromastoffe', name: 'Ethylvanillin', alt: '3-Ethoxy-4-hydroxybenzaldehyd', formula: 'C₉H₁₀O₃', groups: ['Aldehyd', 'Phenol', 'Ethoxygruppe'],
      where: 'Künstlicher Aromastoff mit stärkerem Vanillegeschmack als Vanillin. Er kommt in der Natur nicht vor.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), c = h.at(r[0], 90), o = h.at(c, 30, 'O'); h.bd(r[0], c); h.bd(c, o, 2);
        var oh = h.at(r[3], -90, 'OH'); h.bd(r[3], oh);
        var oe = h.at(r[4], -30, 'O'), e1 = h.at(oe, 30), e2 = h.at(e1, -30); h.bd(r[4], oe); h.bd(oe, e1); h.bd(e1, e2);
      }) },
    { id: 'piperin', cat: 'Wirkstoffe & Aromastoffe', name: 'Piperin', alt: '', formula: 'C₁₇H₁₉NO₃', groups: ['Benzodioxol', 'Konjugiertes Dien', 'Amid', 'Piperidin'],
      where: 'Der scharfe Stoff im schwarzen Pfeffer. Er aktiviert wie Capsaicin den Schmerzrezeptor TRPV1.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 0, KEK), A = h.m.atoms;
        var mx = (A[r[2]].x + A[r[3]].x) / 2, my = (A[r[2]].y + A[r[3]].y) / 2, a = 150 * Math.PI / 180;
        var px = mx + AP * Math.cos(a), py = my - AP * Math.sin(a), d = Math.PI / 180;
        function pv(deg, l) { var q = deg * d; return h.add(px + RP * Math.cos(q), py - RP * Math.sin(q), l); }
        var v1 = pv(222, 'O'), v2 = pv(150), v3 = pv(78, 'O');
        var near2 = Math.hypot(A[v1].x - A[r[2]].x, A[v1].y - A[r[2]].y) < Math.hypot(A[v1].x - A[r[3]].x, A[v1].y - A[r[3]].y);
        h.bd(near2 ? r[2] : r[3], v1); h.bd(v1, v2); h.bd(v2, v3); h.bd(v3, near2 ? r[3] : r[2]);
        var c1 = h.at(r[0], 30), c2 = h.at(c1, -30), c3 = h.at(c2, 30), c4 = h.at(c3, -30), c5 = h.at(c4, 30), o = h.at(c5, 90, 'O');
        h.bd(r[0], c1); h.bd(c1, c2, 2); h.bd(c2, c3); h.bd(c3, c4, 2); h.bd(c4, c5); h.bd(c5, o, 2);
        var N = h.m.atoms[c5], pr = ring(h, N.x + 2 * L * Math.cos(Math.PI / 6), N.y + L, 90, SAT, { 1: 'N' }); h.bd(c5, pr[1]);
      }) },
    { id: 'allicin', cat: 'Wirkstoffe & Aromastoffe', name: 'Allicin', alt: 'Diallylthiosulfinat', formula: 'C₆H₁₀OS₂', groups: ['Thiosulfinat (S(=O)–S)', 'Zwei Allylgruppen'],
      where: 'Entsteht, wenn beim Zerdrücken von Knoblauch das Enzym Alliinase die Vorstufe Alliin spaltet. Es riecht scharf und wirkt antibakteriell.',
      m: mol(function (h) {
        var c0 = h.add(0, 0), c1 = h.at(c0, 30), c2 = h.at(c1, -30), s1 = h.at(c2, 30, 'S'), o = h.at(s1, 90, 'O'), s2 = h.at(s1, -30, 'S'), c3 = h.at(s2, 30), c4 = h.at(c3, -30), c5 = h.at(c4, 30);
        h.bd(c0, c1, 2); h.bd(c1, c2); h.bd(c2, s1); h.bd(s1, o, 2); h.bd(s1, s2); h.bd(s2, c3); h.bd(c3, c4); h.bd(c4, c5, 2);
      }) },
    { id: 'sulforaphan', cat: 'Wirkstoffe & Aromastoffe', name: 'Sulforaphan', alt: '', formula: 'C₆H₁₁NOS₂', groups: ['Isothiocyanat (N=C=S)', 'Sulfoxid'],
      where: 'Der scharfe Inhaltsstoff von Brokkoli und anderen Kohlgemüsen. Er aktiviert den Nrf2-Weg der Zelle, der Entgiftungsenzyme anschaltet.',
      m: mol(function (h) {
        var me = h.add(0, 0), s = h.at(me, 30, 'S'), o = h.at(s, 90, 'O'), c1 = h.at(s, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), n = h.at(c4, -30, 'N'), c = h.at(n, 0), sf = h.at(c, 0, 'S');
        h.bd(me, s); h.bd(s, o, 2); h.bd(s, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, n); h.bd(n, c, 2); h.bd(c, sf, 2);
      }) },
    { id: 'maltol', cat: 'Wirkstoffe & Aromastoffe', name: 'Maltol', alt: '3-Hydroxy-2-methylpyran-4-on', formula: 'C₆H₆O₃', groups: ['Pyranon-Ring', 'Hydroxygruppe', 'Carbonylgruppe'],
      where: 'Riecht nach karamellisiertem Zucker und frisch gebackenem Brot. Es entsteht beim Rösten von Malz und wird als Aromastoff (E 636) zugesetzt.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 2, 1], { 3: 'O' }), o = h.at(r[0], 90, 'O'), ho = h.at(r[1], 150, 'HO'), me = h.at(r[2], 210);
        h.bd(r[0], o, 2); h.bd(r[1], ho); h.bd(r[2], me);
      }) },
    { id: 'aciclovir', cat: 'Wirkstoffe & Aromastoffe', name: 'Aciclovir', alt: '', formula: 'C₈H₁₁N₅O₃', groups: ['Guanin-Rest', 'Offenkettiger Zuckerersatz (Ether)', 'Hydroxygruppe'],
      where: 'Mittel gegen Herpes-Viren. Es ahmt Guanosin nach und stoppt, in die Virus-DNA eingebaut, die Kettenverlängerung, weil ihm die 3′-OH-Gruppe fehlt.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 2, 1, 0, 1], { 1: 'HN', 3: 'N' });
        var o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2);
        var nh = h.at(r[2], 210, 'H₂N'); h.bd(r[2], nh);
        var p = fusedPent(h, r, 'N', 'N', '78');
        var c1 = h.at(p.n9, 270), o1 = h.at(c1, 330, 'O'), c2 = h.at(o1, 30), c3 = h.at(c2, 330), o2 = h.at(c3, 270, 'OH');
        h.bd(p.n9, c1); h.bd(c1, o1); h.bd(o1, c2); h.bd(c2, c3); h.bd(c3, o2);
      }) },

    { id: 'pyridoxin', cat: 'Vitamine', name: 'Pyridoxin', alt: 'Vitamin B6', formula: 'C₈H₁₁NO₃', groups: ['Pyridinring', 'Zwei Hydroxymethylgruppen', 'Phenolische OH-Gruppe', 'wasserlöslich'],
      where: 'Vitamin B6. Seine aktive Form Pyridoxalphosphat ist Cofaktor bei Reaktionen des Aminosäure-Stoffwechsels, etwa bei Transaminierungen.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK, { 0: 'N' }), me = h.at(r[1], 150), ho = h.at(r[2], 210, 'HO'); h.bd(r[1], me); h.bd(r[2], ho);
        var c1 = h.at(r[3], 270), o1 = h.at(c1, 210, 'HO'); h.bd(r[3], c1); h.bd(c1, o1);
        var c2 = h.at(r[4], 330), o2 = h.at(c2, 270, 'OH'); h.bd(r[4], c2); h.bd(c2, o2);
      }) },
    { id: 'pantothensaeure', cat: 'Vitamine', name: 'Pantothensäure', alt: 'Vitamin B5', formula: 'C₉H₁₇NO₅', groups: ['Amid', 'Carboxygruppe', 'Zwei Hydroxygruppen', 'wasserlöslich'],
      ster: 'D-Pantothensäure, (R)',
      where: 'Vitamin B5 und Baustein von Coenzym A. Der Name kommt vom griechischen „pantothen“ (überall), weil es in fast allen Lebensmitteln steckt.',
      m: mol(function (h) {
        var ho = h.add(0, 0, 'HO'), c1 = h.at(ho, -30), c2 = h.at(c1, 30), m1 = h.at(c2, 60), m2 = h.at(c2, 120), c3 = h.at(c2, -30), oh = h.at(c3, 270, 'OH'), c4 = h.at(c3, 30), o = h.at(c4, 90, 'O'), n = h.at(c4, -30, 'NH'), c5 = h.at(n, 30), c6 = h.at(c5, -30), c7 = h.at(c6, 30);
        h.bd(ho, c1); h.bd(c1, c2); h.bd(c2, m1); h.bd(c2, m2); h.bd(c2, c3); h.bd(c3, oh, 'd'); h.bd(c3, c4); h.bd(c4, o, 2); h.bd(c4, n); h.bd(n, c5); h.bd(c5, c6); h.bd(c6, c7); cooh(h, c7, 30);
        h.st(c3, [oh, c4, c2], 'R');
      }) },
    { id: 'menadion', cat: 'Vitamine', name: 'Menadion', alt: 'Vitamin K₃, 2-Methyl-1,4-naphthochinon', formula: 'C₁₁H₈O₂', groups: ['Chinon', 'Aromatischer Ring', 'Methylgruppe', 'fettlöslich'],
      where: 'Synthetische Vorstufe der Vitamin-K-Familie (Vitamin K₃). Vitamin K braucht der Körper für die Gerinnungsfaktoren des Blutes.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), cx2 = L * Math.sqrt(3);
        function pt(deg) { var q = deg * Math.PI / 180; return [cx2 + L * Math.cos(q), -L * Math.sin(q)]; }
        var t = pt(90), ur = pt(30), lr = pt(-30), b = pt(-90);
        var a1 = h.add(t[0], t[1]), a2 = h.add(ur[0], ur[1]), a3 = h.add(lr[0], lr[1]), a4 = h.add(b[0], b[1]);
        h.bd(r[5], a1); h.bd(a1, a2); h.bd(a2, a3, 2, [cx2, 0]); h.bd(a3, a4); h.bd(a4, r[4]);
        var o1 = h.at(a1, 90, 'O'), o2 = h.at(a4, 270, 'O'), me = h.at(a2, 30); h.bd(a1, o1, 2); h.bd(a4, o2, 2); h.bd(a2, me);
      }) },
    { id: 'benzochinon', cat: 'Stoffwechsel & Pflanzen', name: 'p-Benzochinon', alt: 'Cyclohexa-2,5-dien-1,4-dion', formula: 'C₆H₄O₂', groups: ['Chinon', 'Zwei Carbonylgruppen', 'Zwei C=C-Bindungen'],
      where: 'Grundtyp der Chinone, die in der Atmungskette als Elektronenüberträger dienen (Ubichinon, Coenzym Q). Es lässt sich zum Hydrochinon reduzieren.',
      m: mol(function (h) { var r = ring(h, 0, 0, 90, [1, 2, 1, 1, 2, 1]), a = h.at(r[0], 90, 'O'), b = h.at(r[3], 270, 'O'); h.bd(r[0], a, 2); h.bd(r[3], b, 2); }) },
    { id: 'cadaverin', cat: 'Stoffwechsel & Pflanzen', name: 'Cadaverin', alt: 'Pentan-1,5-diamin', formula: 'C₅H₁₄N₂', groups: ['Zwei primäre Aminogruppen', 'Biogenes Amin'],
      where: 'Entsteht beim bakteriellen Abbau von Lysin durch Decarboxylierung und trägt zum Geruch faulenden Fleisches bei.',
      m: mol(function (h) { var n1 = h.add(0, 0, 'H₂N'), z = zig(h, n1, 5, -30), n2 = h.at(z[4], 30, 'NH₂'); h.bd(z[4], n2); }) },
    { id: 'glutathion', cat: 'Stoffwechsel & Pflanzen', name: 'Glutathion', alt: 'γ-Glu-Cys-Gly, GSH', formula: 'C₁₀H₁₇N₃O₆S', groups: ['Tripeptid', 'Thiolgruppe (SH)', 'γ-Peptidbindung', 'Zwei Carboxygruppen'],
      ster: 'L-γ-Glutamyl-L-cysteinylglycin, Glu-Cα (S), Cys-Cα (R)',
      where: 'Das wichtigste zelluläre Antioxidans. Seine SH-Gruppe fängt reaktive Sauerstoffspezies ab, dabei entsteht das Disulfid GSSG. Die Bindung zum Glutamat läuft über die Seitenkette (γ).',
      m: mol(function (h) {
        var b = aaBase(h), cb = h.at(b.c1, 150), cg = h.at(cb, 210), cd = h.at(cg, 150), od = h.at(cd, 90, 'O'), n1 = h.at(cd, 210, 'HN'), cc = h.at(n1, 150);
        h.bd(b.c1, cb); h.bd(cb, cg); h.bd(cg, cd); h.bd(cd, od, 2); h.bd(cd, n1); h.bd(n1, cc);
        var s1 = h.at(cc, 90), s2 = h.at(s1, 150, 'HS'); h.bd(cc, s1, 'd'); h.bd(s1, s2);
        var cp = h.at(cc, 210), op = h.at(cp, 270, 'O'), n2 = h.at(cp, 150, 'HN'), ga = h.at(n2, 210), gc = h.at(ga, 150), go = h.at(gc, 90, 'O'), gh = h.at(gc, 210, 'HO');
        h.bd(cc, cp); h.bd(cp, op, 2); h.bd(cp, n2); h.bd(n2, ga); h.bd(ga, gc); h.bd(gc, go, 2); h.bd(gc, gh);
        h.st(cc, [n1, s1, cp], 'R');
      }) },
    { id: 'zimtsaeure', cat: 'Stoffwechsel & Pflanzen', name: 'Zimtsäure', alt: 'trans-3-Phenylacrylsäure', formula: 'C₉H₈O₂', groups: ['Aromatischer Ring', 'C=C-Doppelbindung (trans)', 'Carboxygruppe'],
      where: 'Pflanzen bilden sie aus Phenylalanin. Sie ist Ausgangsstoff vieler Phenylpropanoide wie Lignin und Flavonoide und gibt Zimt sein Aroma.',
      m: mol(function (h) { var r = ring(h, 0, 0, 0, KEK), c1 = h.at(r[0], 0), c2 = h.at(c1, 60), c3 = h.at(c2, 0), o = h.at(c3, 60, 'O'), q = h.at(c3, 300, 'OH'); h.bd(r[0], c1); h.bd(c1, c2, 2); h.bd(c2, c3); h.bd(c3, o, 2); h.bd(c3, q); }) },
    { id: 'agmatin', cat: 'Stoffwechsel & Pflanzen', name: 'Agmatin', alt: '(4-Aminobutyl)guanidin', formula: 'C₅H₁₄N₄', groups: ['Guanidinogruppe', 'Primäres Amin'],
      where: 'Entsteht aus Arginin durch Decarboxylierung. Es wirkt im Gehirn als Signalstoff und ist in Bakterien Vorstufe von Putrescin.',
      m: mol(function (h) { var n1 = h.add(0, 0, 'H₂N'), z = zig(h, n1, 4, -30), n2 = h.at(z[3], -30, 'NH'), cg = h.at(n2, 30), nh = h.at(cg, 90, 'NH'), n3 = h.at(cg, -30, 'NH₂'); h.bd(z[3], n2); h.bd(n2, cg); h.bd(cg, nh, 2); h.bd(cg, n3); }) },

    { id: 'desoxyadenosin', cat: 'Zucker & Nucleotide', name: 'Desoxyadenosin', alt: 'Adenin + Desoxyribose', formula: 'C₁₀H₁₃N₅O₃', groups: ['Desoxynucleosid', 'Purinbase', '2′-Desoxyribose'],
      ster: 'β-D-2-Desoxyribofuranosyl, (2R,3S,5R)',
      where: 'Baustein der DNA. Als dATP wird es bei der Replikation in den neuen DNA-Strang eingebaut.',
      m: mol(function (h) { var c5 = adenosinCore(h, true); oh(h, c5, 150); }) },
    { id: 'inosin', cat: 'Zucker & Nucleotide', name: 'Inosin', alt: 'Hypoxanthin + Ribose', formula: 'C₁₀H₁₂N₄O₅', groups: ['Nucleosid', 'Purinbase (Hypoxanthin)', 'Ribose'],
      ster: 'β-D-Ribofuranosyl, (2R,3R,4S,5R)',
      where: 'Entsteht aus Adenosin durch Desaminierung. In tRNAs steht Inosin an der Wackelposition des Anticodons und kann mit mehreren Basen paaren.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, [1, 1, 2, 1, 0, 1], { 1: 'NH', 3: 'N' }), o = h.at(r[0], 90, 'O'); h.bd(r[0], o, 2);
        var p = fusedPent(h, r, 'N', 'N', '78'), c5 = haworthNuc(h, p.n9, false, 0, true); oh(h, c5, 150);
      }) },
    { id: 'xylose', cat: 'Zucker & Nucleotide', name: 'Xylose', alt: 'Holzzucker', formula: 'C₅H₁₀O₅', groups: ['Sechsring (Pyranose)', 'Hydroxygruppen', 'Pentose'],
      ster: 'β-D-Xylopyranose',
      where: 'Hauptbaustein des Hemicellulose-Xylans in Holz und Stroh. Aus ihr wird der Zuckeralkohol Xylit gewonnen.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0), o1 = hoh(h, q[0], 1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S'); h.st(q[3], [o4, q[2], q[4]], 'R');
      }) },
    { id: 'glucuronsaeure', cat: 'Zucker & Nucleotide', name: 'Glucuronsäure', alt: '', formula: 'C₆H₁₀O₇', groups: ['Sechsring (Pyranose)', 'Carboxygruppe', 'Hydroxygruppen'],
      ster: 'β-D-Glucopyranuronsäure',
      where: 'Die Leber hängt sie an Giftstoffe, Medikamente und Bilirubin (Glucuronidierung), damit diese wasserlöslich werden und ausgeschieden werden können.',
      m: mol(function (h) {
        var q = hpyr(h, 0, 0), o1 = hoh(h, q[0], 1, 0), o2 = hoh(h, q[1], -1, 0), o3 = hoh(h, q[2], 1, 0), o4 = hoh(h, q[3], -1, 0), c6 = hv(h, q[4], 1, '', 44);
        var oa = h.at(c6, 150, 'O'), ob = h.at(c6, 30, 'OH'); h.bd(c6, oa, 2); h.bd(c6, ob);
        h.st(q[0], [q[5], o1, q[1]], 'R'); h.st(q[1], [o2, q[0], q[2]], 'R'); h.st(q[2], [o3, q[1], q[3]], 'S'); h.st(q[3], [o4, q[4], q[2]], 'S'); h.st(q[4], [q[5], c6, q[3]], 'S');
      }) },

    { id: 'spermin', cat: 'Steroide & Botenstoffe', name: 'Spermin', alt: '', formula: 'C₁₀H₂₆N₄', groups: ['Polyamin', 'Vier Aminogruppen'],
      where: 'Polyamin, das an DNA bindet und sie stabilisiert. Es wurde zuerst im Sperma entdeckt, kommt aber in allen Zellen vor.',
      m: mol(function (h) {
        var lab = ['H₂N', null, null, null, 'NH', null, null, null, null, 'NH', null, null, null, 'NH₂'], prev = h.add(0, 0, lab[0]), a = -30, k, i;
        for (k = 1; k < lab.length; k++) { i = h.at(prev, a, lab[k]); h.bd(prev, i); prev = i; a = -a; }
      }) },
    { id: 'octopamin', cat: 'Steroide & Botenstoffe', name: 'Octopamin', alt: '', formula: 'C₈H₁₁NO₂', groups: ['Phenol', 'Benzylalkohol', 'Primäres Amin'],
      where: 'Bei Wirbellosen der Gegenspieler zu Noradrenalin (Neurotransmitter, Neurohormon). Beim Menschen kommt es nur in Spuren vor. Das Molekül hat ein Stereozentrum, hier ohne Stereochemie gezeichnet.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK), oh = h.at(r[3], 270, 'OH'); h.bd(r[3], oh);
        var c1 = h.at(r[0], 90), ho = h.at(c1, 150, 'HO'), c2 = h.at(c1, 30), n = h.at(c2, -30, 'NH₂'); h.bd(r[0], c1); h.bd(c1, ho); h.bd(c1, c2); h.bd(c2, n);
      }) },
    { id: 'thyroxin', cat: 'Steroide & Botenstoffe', name: 'Thyroxin', alt: 'T₄, L-3,5,3′,5′-Tetraiodthyronin', formula: 'C₁₅H₁₁I₄NO₄', groups: ['Aminosäure-Rest', 'Diphenylether', 'Vier Iodatome'],
      ster: 'L-Thyroxin, (S)',
      where: 'Das Hormon der Schilddrüse. Es steigert den Grundumsatz. Für seine Synthese braucht der Körper Iod. Im Gewebe entsteht daraus durch Abspaltung eines Iods das wirksamere T₃.',
      m: mol(function (h) {
        var b = aaBase(h), cb = h.at(b.c1, 150), a = h.m.atoms[cb];
        var r = ring(h, a.x - 2 * L * Math.cos(Math.PI / 6), a.y + L, 30, KEK); h.bd(b.c1, cb); h.bd(cb, r[0]);
        var i1 = h.at(r[2], 150, 'I'), i2 = h.at(r[4], 270, 'I'); h.bd(r[2], i1); h.bd(r[4], i2);
        var o = h.at(r[3], 210, 'O'); h.bd(r[3], o);
        var O = h.m.atoms[o], r2 = ring(h, O.x, O.y + 2 * L, 90, KEK); h.bd(o, r2[0]);
        var oh = h.at(r2[3], 270, 'OH'), i3 = h.at(r2[2], 210, 'I'), i4 = h.at(r2[4], 330, 'I'); h.bd(r2[3], oh); h.bd(r2[2], i3); h.bd(r2[4], i4);
      }) },

    { id: 'dmso', cat: 'Kleine Moleküle', name: 'Dimethylsulfoxid', alt: 'DMSO', formula: 'C₂H₆OS', groups: ['Sulfoxid', 'Zwitterionische Schreibweise S⁺–O⁻'],
      where: 'Polares Lösungsmittel, das auch Membranen durchdringt. In der Zellkultur schützt es Zellen beim Einfrieren vor Eiskristallen.',
      m: mol(function (h) { var s = h.add(0, 0, 'S⁺'), o = h.at(s, 90, 'O⁻'), a = h.at(s, 210), b = h.at(s, 330); h.bd(s, o); h.bd(s, a); h.bd(s, b); }) },
    { id: 'lachgas', cat: 'Kleine Moleküle', name: 'Distickstoffmonoxid', alt: 'Lachgas, N₂O', formula: 'N₂O', groups: ['Linear', 'N≡N-Dreifachbindung'],
      where: 'Als Lachgas wirkt es betäubend und wird in der Medizin eingesetzt. In der Landwirtschaft entsteht es aus Stickstoffdüngern und ist ein starkes Treibhausgas.',
      m: mol(function (h) { var a = h.add(0, 0, 'N'), b = h.at(a, 0, 'N⁺'), c = h.at(b, 0, 'O⁻'); h.bd(a, b, 3); h.bd(b, c); }) },
    { id: 'nitrat', cat: 'Kleine Moleküle', name: 'Nitrat', alt: 'NO₃⁻', formula: 'NO₃⁻', groups: ['Trigonal-planar', 'Anion'],
      where: 'Die wichtigste Stickstoffquelle der Pflanzen und Bestandteil von Düngern. Bakterien können Nitrat zu Nitrit und weiter zu Stickstoff reduzieren (Denitrifikation).',
      m: mol(function (h) { var n = h.add(0, 0, 'N⁺'), a = h.at(n, 90, 'O'), b = h.at(n, 210, 'O⁻'), c = h.at(n, 330, 'O⁻'); h.bd(n, a, 2); h.bd(n, b); h.bd(n, c); }) },
    { id: 'ammonium', cat: 'Kleine Moleküle', name: 'Ammonium', alt: 'NH₄⁺', formula: 'NH₄⁺', groups: ['Tetraedrisch', 'Kation'],
      where: 'Die protonierte Form von Ammoniak, bei physiologischem pH überwiegt sie. Pflanzen und Mikroorganismen bauen es in Aminosäuren ein, etwa über Glutamin.',
      m: mol(function (h) { var n = h.add(0, 0, 'N⁺'), k; for (k = 0; k < 4; k++) h.bd(n, h.at(n, 45 + 90 * k, 'H')); }) },
    /* ---- Vitamine (neu) ---- */
    { id: 'thiamin', cat: 'Vitamine', name: 'Thiamin', alt: 'Vitamin B₁, Aneurin', formula: 'C₁₂H₁₇N₄OS⁺', groups: ['Pyrimidinring', 'Thiazolium-Ring', 'Aminogruppe', 'Hydroxygruppe', 'wasserlöslich'],
      where: 'Vitamin B₁ aus Vollkorn, Schweinefleisch und Hülsenfrüchten. Als Thiaminpyrophosphat ist es Coenzym der Pyruvat-Dehydrogenase. Ein Mangel führt zu Beriberi.',
      m: mol(function (h) {
        var r = ring(h, 0, 0, 90, KEK, { 1: 'N', 3: 'N' });
        var nh = h.at(r[0], 90, 'NH₂'); h.bd(r[0], nh);
        var me = h.at(r[2], 210); h.bd(r[2], me);
        var c1 = h.at(r[5], 30); h.bd(r[5], c1);
        var n = h.at(c1, -30, 'N⁺'); h.bd(c1, n);
        var P = pentFrom(h, n, -30, { 3: 'S' }), i = P.idx;
        h.bd(i[0], i[1]); h.bd(i[1], i[2], 2, P.c); h.bd(i[2], i[3]); h.bd(i[3], i[4]); h.bd(i[4], i[0], 2, P.c);
        var m2 = h.at(i[1], outDir(h, P, 1)); h.bd(i[1], m2);
        var e1 = h.at(i[2], outDir(h, P, 2)); h.bd(i[2], e1);
        var e2 = h.at(e1, 330, 'OH'); h.bd(e1, e2);
      }) },
    { id: 'riboflavin', cat: 'Vitamine', name: 'Riboflavin', alt: 'Vitamin B₂', formula: 'C₁₇H₂₀N₄O₆', groups: ['Isoalloxazin-Ringsystem', 'Ribitylkette', 'Zwei Carbonylgruppen', 'wasserlöslich'],
      ster: 'D-Ribityl, (2S,3S,4R)',
      where: 'Vitamin B₂ aus Milch, Eiern und Leber, der Farbstoff gibt Vitaminlösungen ihre gelbe Farbe. Es ist Baustein von FAD und FMN, den Coenzymen vieler Redoxreaktionen.',
      m: mol(function (h) {
        var S = Math.sqrt(3) * L;
        var a6 = vadd(h, 0, 0, 90), a7 = vadd(h, 0, 0, 150), a8 = vadd(h, 0, 0, 210), a9 = vadd(h, 0, 0, 270), c9a = vadd(h, 0, 0, 330), c5a = vadd(h, 0, 0, 30);
        var n5 = vadd(h, S, 0, 90, 'N'), c4a = vadd(h, S, 0, 30), c10a = vadd(h, S, 0, 330), n10 = vadd(h, S, 0, 270, 'N');
        var c4 = vadd(h, 2 * S, 0, 90), n3 = vadd(h, 2 * S, 0, 30, 'NH'), c2 = vadd(h, 2 * S, 0, 330), n1 = vadd(h, 2 * S, 0, 270, 'N');
        h.bd(c5a, a6); h.bd(a6, a7, 2, [0, 0]); h.bd(a7, a8); h.bd(a8, a9, 2, [0, 0]); h.bd(a9, c9a); h.bd(c9a, c5a, 2, [0, 0]);
        h.bd(c5a, n5); h.bd(n5, c4a, 2, [S, 0]); h.bd(c4a, c10a); h.bd(c10a, n10); h.bd(n10, c9a);
        h.bd(c4a, c4); h.bd(c4, n3); h.bd(n3, c2); h.bd(c2, n1); h.bd(n1, c10a, 2, [2 * S, 0]);
        var o4 = h.at(c4, 90, 'O'), o2 = h.at(c2, 330, 'O'); h.bd(c4, o4, 2); h.bd(c2, o2, 2);
        var m7 = h.at(a7, 150), m8 = h.at(a8, 210); h.bd(a7, m7); h.bd(a8, m8);
        var c1p = h.at(n10, 300), c2p = h.at(c1p, 240), c3p = h.at(c2p, 300), c4p = h.at(c3p, 240), c5p = h.at(c4p, 300);
        h.bd(n10, c1p); h.bd(c1p, c2p); h.bd(c2p, c3p); h.bd(c3p, c4p); h.bd(c4p, c5p);
        var o5 = h.at(c5p, 240, 'HO'); h.bd(c5p, o5);
        var oo2 = h.at(c2p, 180, 'HO'), oo3 = h.at(c3p, 0, 'OH'), oo4 = h.at(c4p, 180, 'HO');
        h.bd(c2p, oo2, 'w'); h.bd(c3p, oo3, 'd'); h.bd(c4p, oo4, 'w');
        h.st(c2p, [oo2, c3p, c1p], 'S'); h.st(c3p, [oo3, c4p, c2p], 'S'); h.st(c4p, [oo4, c3p, c5p], 'R');
      }) },
    { id: 'biotin', cat: 'Vitamine', name: 'Biotin', alt: 'Vitamin B₇, Vitamin H', formula: 'C₁₀H₁₆N₂O₃S', groups: ['Harnstoff-Ring (Imidazolidinon)', 'Thiophan-Ring', 'Carboxygruppe', 'wasserlöslich'],
      ster: '(3aS,4S,6aR)',
      where: 'Vitamin B₇ aus Eigelb, Leber und Nüssen. Es ist Cofaktor der Carboxylasen, die CO₂ übertragen, etwa bei der Fettsäuresynthese. Rohes Eiklar enthält Avidin, das Biotin fest bindet.',
      m: mol(function (h) {
        function pv(cx, deg, l) { var q = deg * Math.PI / 180; return h.add(cx + RP * Math.cos(q), -RP * Math.sin(q), l); }
        var rc = AP, lc = -AP;
        var c6a = pv(rc, 144), c3a = pv(rc, 216), c4 = pv(rc, 288), s5 = pv(rc, 0, 'S'), c6 = pv(rc, 72);
        var n1 = pv(lc, 108, 'NH'), c2 = pv(lc, 180), n3 = pv(lc, 252, 'NH');
        h.bd(c6a, c3a); h.bd(c3a, c4); h.bd(c4, s5); h.bd(s5, c6); h.bd(c6, c6a);
        h.bd(c6a, n1); h.bd(n1, c2); h.bd(c2, n3); h.bd(n3, c3a);
        var o = h.at(c2, 180, 'O'); h.bd(c2, o, 2);
        var z0 = h.at(c4, -30); h.bd(c4, z0, 'w');
        var z = [z0].concat(zig(h, z0, 4, 30));
        cooh(h, z[4], -30);
        var hb = hs(h, c3a, 270, 'd'), ha = hs(h, c6a, 90, 'd');
        h.st(c3a, [n3, c4, c6a, hb], 'S'); h.st(c6a, [n1, c6, c3a, ha], 'R'); h.st(c4, [s5, c3a, z0], 'S');
      }) },
    { id: 'folsaeure', cat: 'Vitamine', name: 'Folsäure', alt: 'Vitamin B₉, Pteroylglutaminsäure', formula: 'C₁₉H₁₉N₇O₆', groups: ['Pteridin-Ringsystem', 'p-Aminobenzoesäure', 'Glutaminsäure', 'wasserlöslich'],
      ster: 'L-Glutamat, (S)',
      where: 'Vitamin B₉ aus Blattgemüse, Hülsenfrüchten und Leber. Als Tetrahydrofolat überträgt es Ein-Kohlenstoff-Gruppen bei der Synthese von Nucleotiden. Mangel führt zu Anämie und in der Schwangerschaft zu Neuralrohrdefekten.',
      m: mol(function (h) {
        var S = Math.sqrt(3) * L;
        var c4 = vadd(h, 0, 0, 90), n3 = vadd(h, 0, 0, 150, 'NH'), c2 = vadd(h, 0, 0, 210), n1 = vadd(h, 0, 0, 270, 'N'), c8a = vadd(h, 0, 0, 330), c4a = vadd(h, 0, 0, 30);
        var n5 = vadd(h, S, 0, 90, 'N'), c6 = vadd(h, S, 0, 30), c7 = vadd(h, S, 0, 330), n8 = vadd(h, S, 0, 270, 'N');
        h.bd(c4, c4a); h.bd(c4a, c8a, 2, [S, 0]); h.bd(c8a, n1); h.bd(n1, c2, 2, [0, 0]); h.bd(c2, n3); h.bd(n3, c4);
        h.bd(c4a, n5); h.bd(n5, c6, 2, [S, 0]); h.bd(c6, c7); h.bd(c7, n8, 2, [S, 0]); h.bd(n8, c8a);
        var o = h.at(c4, 90, 'O'); h.bd(c4, o, 2);
        var nh2 = h.at(c2, 210, 'H₂N'); h.bd(c2, nh2);
        var ch2 = h.at(c6, 30); h.bd(c6, ch2);
        var nh = h.at(ch2, -30, 'NH'); h.bd(ch2, nh);
        var N = h.m.atoms[nh], r = ring(h, N.x + 2 * L * Math.cos(30 * Math.PI / 180), N.y - L, 30, KEK);
        h.bd(nh, r[3]);
        var cc = h.at(r[0], 30); h.bd(r[0], cc);
        var oc = h.at(cc, 90, 'O'); h.bd(cc, oc, 2);
        var n2 = h.at(cc, -30, 'NH'); h.bd(cc, n2);
        var ca = h.at(n2, 30);
        var ac = h.at(ca, 90); h.bd(ca, ac, 'd');
        var ao = h.at(ac, 150, 'HO'), ab = h.at(ac, 30, 'O'); h.bd(ac, ao); h.bd(ac, ab, 2);
        h.bd(n2, ca);
        var cb = h.at(ca, -30); h.bd(ca, cb);
        var cg = h.at(cb, 30); h.bd(cb, cg);
        var cd = h.at(cg, -30); h.bd(cg, cd);
        cooh(h, cd, -30);
        h.st(ca, [n2, ac, cb], 'S');
      }) },
    { id: 'cobalamin', cat: 'Vitamine', name: 'Cobalamin', alt: 'Vitamin B₁₂, Cyanocobalamin (vereinfacht)', formula: 'C₆₃H₈₈CoN₁₄O₁₄P', groups: ['Corrin-Ring', 'Cobalt-Zentrum', 'Cyanid-Ligand', 'wasserlöslich'],
      ster: 'Vereinfachte Kernstruktur: R = Amid-Seitenketten, unten das Dimethylbenzimidazol-Nucleotid',
      where: 'Vitamin B₁₂ kommt fast nur in tierischen Lebensmitteln vor, gebildet wird es von Mikroorganismen. Es braucht den Intrinsic Factor zur Aufnahme und ist Cofaktor der Methionin-Synthase und der Methylmalonyl-CoA-Mutase.',
      m: mol(function (h) {
        var co = h.add(0, 0, 'Co'), phis = [135, 45, 315, 225], d = 1.5 * L, rings4 = [], k, j;
        for (k = 0; k < 4; k++) {
          var cx = d * (Math.cos(phis[k] * Math.PI / 180) > 0 ? 1 : -1), cy = -d * (Math.sin(phis[k] * Math.PI / 180) > 0 ? 1 : -1), v = [];
          for (j = 0; j < 5; j++) { var q = (phis[k] + 180 + 72 * j) * Math.PI / 180; v.push(h.add(cx + RP * Math.cos(q), cy - RP * Math.sin(q), j === 0 ? 'N' : '')); }
          for (j = 0; j < 5; j++) h.bd(v[j], v[(j + 1) % 5], j === 0 ? 2 : 1, j === 0 ? [cx, cy] : null);
          h.bd(co, v[0]);
          rings4.push(v);
          [2, 3].forEach(function (b) { var q2 = (phis[k] + 180 + 72 * b) * Math.PI / 180, rr = h.add(cx + (RP + L) * Math.cos(q2), cy - (RP + L) * Math.sin(q2), 'R'); h.bd(v[b], rr); });
        }
        var A = rings4[0], B = rings4[1], C = rings4[2], D = rings4[3];
        function meso(p, q, ux, uy) {
          var P = h.m.atoms[p], Q = h.m.atoms[q], mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2, half = Math.hypot(P.x - Q.x, P.y - Q.y) / 2, off = Math.sqrt(Math.max(L * L - half * half, 0.25 * L * L));
          return h.add(mx + ux * off, my + uy * off);
        }
        var c5 = meso(A[1], B[4], 0, -1), c10 = meso(B[1], C[4], 1, 0), c15 = meso(C[1], D[4], 0, 1);
        h.bd(A[1], c5); h.bd(c5, B[4], 2); h.bd(B[1], c10); h.bd(c10, C[4], 2); h.bd(C[1], c15); h.bd(c15, D[4], 2); h.bd(D[1], A[4]);
        var m5 = h.at(c5, 90); h.bd(c5, m5); var m15 = h.at(c15, 270); h.bd(c15, m15); var m1 = h.at(A[4], 180); h.bd(A[4], m1);
        var cn = h.at(co, 90, 'CN'); h.bd(co, cn, 'w');
        var bn = h.at(co, 270, 'N'); h.bd(co, bn, 'd'); var rr2 = h.at(bn, 270, 'R'); h.bd(bn, rr2);
      }) },
    { id: 'cholecalciferol', cat: 'Vitamine', name: 'Cholecalciferol', alt: 'Vitamin D₃', formula: 'C₂₇H₄₄O', groups: ['Secosteroid (geöffneter B-Ring)', 'Konjugiertes Trien', 'Hydroxygruppe', 'fettlöslich'],
      ster: '(3S,5Z,7E)-9,10-Secocholesta-5,7,10(19)-trien-3-ol',
      where: 'Vitamin D₃ entsteht in der Haut aus 7-Dehydrocholesterin durch UV-B-Licht und steckt in fettem Fisch. Leber und Niere machen daraus Calcitriol, das die Calciumaufnahme im Darm fördert. Mangel führt zu Rachitis.',
      m: mol(function (h) { vitD(h, false); }) },
    { id: 'ergocalciferol', cat: 'Vitamine', name: 'Ergocalciferol', alt: 'Vitamin D₂', formula: 'C₂₈H₄₄O', groups: ['Secosteroid (geöffneter B-Ring)', 'Konjugiertes Trien', 'Hydroxygruppe', 'fettlöslich'],
      ster: '(3S,5Z,7E,22E)-9,10-Secoergosta-5,7,10(19),22-tetraen-3-ol',
      where: 'Vitamin D₂ entsteht in Pilzen und Hefen aus Ergosterol unter UV-Licht. Es wird Lebensmitteln und Präparaten zugesetzt und im Körper ähnlich wie D₃ aktiviert.',
      m: mol(function (h) { vitD(h, true); }) },
    { id: 'tocopherol', cat: 'Vitamine', name: 'α-Tocopherol', alt: 'Vitamin E', formula: 'C₂₉H₅₀O₂', groups: ['Chroman-Ring', 'Phenolische OH-Gruppe', 'Isoprenoide Seitenkette', 'fettlöslich'],
      ster: 'RRR-α-Tocopherol, (2R,4′R,8′R)',
      where: 'Vitamin E aus Pflanzenölen, Nüssen und Samen. Es sitzt in Zellmembranen und fängt als Antioxidans Radikale ab, damit ungesättigte Fettsäuren nicht oxidieren.',
      m: mol(function (h) {
        var S = Math.sqrt(3) * L;
        var a5 = vadd(h, 0, 0, 90), a6 = vadd(h, 0, 0, 150), a7 = vadd(h, 0, 0, 210), a8 = vadd(h, 0, 0, 270), c8a = vadd(h, 0, 0, 330), c4a = vadd(h, 0, 0, 30);
        var c4 = vadd(h, S, 0, 90), c3 = vadd(h, S, 0, 30), c2 = vadd(h, S, 0, 330), o1 = vadd(h, S, 0, 270, 'O');
        h.bd(c4a, a5, 2, [0, 0]); h.bd(a5, a6); h.bd(a6, a7, 2, [0, 0]); h.bd(a7, a8); h.bd(a8, c8a, 2, [0, 0]); h.bd(c8a, c4a);
        h.bd(c4a, c4); h.bd(c4, c3); h.bd(c3, c2); h.bd(c2, o1); h.bd(o1, c8a);
        var m5 = h.at(a5, 90), ho = h.at(a6, 150, 'HO'), m7 = h.at(a7, 210), m8 = h.at(a8, 270);
        h.bd(a5, m5); h.bd(a6, ho); h.bd(a7, m7); h.bd(a8, m8);
        var m2 = h.at(c2, 30); h.bd(c2, m2, 'd');
        var ch = chainB(h, c2, -30, 13, null, { 4: 'd', 8: 'd', 12: 'p' });
        h.st(c2, [o1, c3, ch.a[0], m2], 'R');
        h.st(ch.a[3], [ch.a[2], ch.a[4], ch.m[4]], 'R');
        h.st(ch.a[7], [ch.a[6], ch.a[8], ch.m[8]], 'R');
      }) },
    { id: 'phyllochinon', cat: 'Vitamine', name: 'Phyllochinon', alt: 'Vitamin K₁, Phytomenadion', formula: 'C₃₁H₄₆O₂', groups: ['Naphthochinon', 'Isoprenoide Phytylkette', 'C=C-Doppelbindung (E)', 'fettlöslich'],
      ster: '(2′E,7′R,11′R)',
      where: 'Vitamin K₁ aus grünem Blattgemüse wie Spinat und Grünkohl. Es wird für die Gerinnungsfaktoren des Blutes gebraucht, indem es die Carboxylierung von Glutamatresten ermöglicht. Neugeborene bekommen es als Vorsorge.',
      m: mol(function (h) {
        var q = naphthoquinone(h);
        var ch = chainB(h, q.c3, -30, 16, [3], { 3: 'p', 7: 'w', 11: 'w', 15: 'p' });
        h.st(ch.a[6], [ch.a[5], ch.a[7], ch.m[7]], 'R');
        h.st(ch.a[10], [ch.a[9], ch.a[11], ch.m[11]], 'R');
      }) },
    { id: 'menachinon', cat: 'Vitamine', name: 'Menachinon-4', alt: 'Vitamin K₂ (MK-4)', formula: 'C₃₁H₄₀O₂', groups: ['Naphthochinon', 'Isoprenoide Kette (4 Einheiten)', 'Vier C=C-Doppelbindungen (E)', 'fettlöslich'],
      where: 'Vitamin K₂ entsteht durch Darmbakterien und steckt in fermentierten Lebensmitteln wie Natto. Es wirkt wie K₁ bei der Blutgerinnung und beim Einbau von Calcium in Knochen.',
      m: mol(function (h) {
        var q = naphthoquinone(h);
        var ch = chainB(h, q.c3, -30, 15, [3, 7, 11, 15], { 3: 'p', 7: 'p', 11: 'p', 15: 'p' });
        var ex = h.at(ch.a[14], 30); h.bd(ch.a[14], ex);
      }) },
    { id: 'rubp', cat: 'Stoffwechsel & Pflanzen', name: 'Ribulose-1,5-bisphosphat', alt: 'RuBP', formula: 'C₅H₁₂O₁₁P₂', groups: ['Keton', 'Zwei Phosphatester', 'Zwei Hydroxygruppen'],
      ster: '(3R,4R)-Ribulose-1,5-bisphosphat',
      where: 'Akzeptor für CO₂ im Calvin-Zyklus (Fotosynthese). Die RubisCO bindet CO₂ an dieses C₅-Molekül, das C₆-Zwischenprodukt zerfällt sofort in zwei 3-Phosphoglycerat. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) { var c1 = h.add(0, 0), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), o2 = h.at(c2, 90, 'O'), o3 = h.at(c3, -90, 'OH'), o4 = h.at(c4, 90, 'OH'); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c2, o2, 2); h.bd(c3, o3, 'w'); h.bd(c4, o4, 'd'); h.st(c3, [o3, c2, c4], 'R'); h.st(c4, [o4, c3, c5], 'R'); phosL(h, c1, 1); phosC(h, c5, 1); }) },
    { id: 'ru5p', cat: 'Stoffwechsel & Pflanzen', name: 'Ribulose-5-phosphat', alt: 'Ru5P', formula: 'C₅H₁₁O₈P', groups: ['Keton', 'Phosphatester', 'Hydroxygruppen'],
      ster: '(3R,4R)-Ribulose-5-phosphat',
      where: 'Entsteht in der Regenerationsphase des Calvin-Zyklus und im Pentosephosphatweg. Die Phosphoribulokinase phosphoryliert es mit ATP zu Ribulose-1,5-bisphosphat. Die Summenformel gilt für die ungeladene Säure.',
      m: mol(function (h) { var o1 = h.add(0, 0, 'HO'), c1 = h.at(o1, -30), c2 = h.at(c1, 30), c3 = h.at(c2, -30), c4 = h.at(c3, 30), c5 = h.at(c4, -30), o2 = h.at(c2, 90, 'O'), o3 = h.at(c3, -90, 'OH'), o4 = h.at(c4, 90, 'OH'); h.bd(o1, c1); h.bd(c1, c2); h.bd(c2, c3); h.bd(c3, c4); h.bd(c4, c5); h.bd(c2, o2, 2); h.bd(c3, o3, 'w'); h.bd(c4, o4, 'd'); h.st(c3, [o3, c2, c4], 'R'); h.st(c4, [o4, c3, c5], 'R'); phosC(h, c5, 1); }) }
  ];
})();
