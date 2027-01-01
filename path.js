/* Reiter „Stoffwechsel“: Verstehen (Diagramm, Vorschau) und Üben (Diagramm beschriften, Fragen).
   Übungsrunden wechseln die Aufgabenart: Namen zuordnen, Strukturen zuordnen, Enzyme zuordnen, Paare. */
(function () {
  var P = window.PATHWAYS || [], root = document.getElementById('view-path');
  if (!root || !P.length) return;
  var body = document.getElementById('path-body'), hub = document.getElementById('path-hub'), bar = document.getElementById('path-bar'), back = document.getElementById('path-back');
  var cur = P[0], mode = 'learn', selN = null, round = null, qz = null, built = false, modeNo = {};
  var QN = 5;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pc(x, t) { return (x / t * 100).toFixed(2) + '%'; }
  function comp(id) { for (var i = 0; i < cur.comps.length; i++) if (cur.comps[i].id === id) return cur.comps[i]; return null; }
  function molObj(id) { var ms = window.MOLECULES || []; for (var i = 0; i < ms.length; i++) if (ms[i].id === id) return ms[i]; return null; }
  var svgC = {};
  var SKEY = 'strukturformel-schem-v1', schem = false;
  try { schem = localStorage.getItem(SKEY) === '1'; } catch (e) {}
  function schemeSvg(id) {
    var s = cur && cur.sch && cur.sch[id]; if (!s) return '';
    var gap = s.n > 5 ? 24 : 30, w = (s.n - 1) * gap, x0 = 120 - w / 2, cy = 52, k, h = '', used = {}, xl = x0 - 36, xr = x0 + w + 36, ft = 'font-family:system-ui,sans-serif;font-weight:800;';
    h += '<svg viewBox="0 0 240 104" role="img" aria-label="' + T('Schema:') + ' ' + s.n + ' ' + T('C-Atome') + (s.l + s.r + (s.m ? 1 : 0) ? ', ' + (s.l + s.r + (s.m ? 1 : 0)) + ' ' + T('Phosphat') : '') + '">';
    h += '<line x1="' + (s.l ? xl : x0) + '" y1="' + cy + '" x2="' + (s.r ? xr : x0 + w) + '" y2="' + cy + '" stroke="#7B8A94" stroke-width="5"/>';
    (s.o || []).forEach(function (b) { var dn = used[b] ? 1 : 0; used[b] = 1; var y = dn ? cy + 28 : cy - 28; h += '<line x1="' + (x0 + b * gap) + '" y1="' + cy + '" x2="' + (x0 + b * gap) + '" y2="' + y + '" stroke="#D65A4A" stroke-width="3"/><circle cx="' + (x0 + b * gap) + '" cy="' + y + '" r="8" fill="#D65A4A"/><text x="' + (x0 + b * gap) + '" y="' + (y + 3.2) + '" text-anchor="middle" style="' + ft + 'font-size:10.5px;fill:#fff">O</text>'; });
    if (s.d != null) h += '<line x1="' + (x0 + s.d * gap) + '" y1="' + cy + '" x2="' + (x0 + (s.d + 1) * gap) + '" y2="' + cy + '" stroke="#EEF3F6" stroke-width="1.8"/>';
    if (s.m != null) h += '<line x1="' + (x0 + s.m * gap) + '" y1="' + cy + '" x2="' + (x0 + s.m * gap) + '" y2="' + (cy + 34) + '" stroke="#7B8A94" stroke-width="5"/><circle cx="' + (x0 + s.m * gap) + '" cy="' + (cy + 34) + '" r="15" fill="#E08A2C"/><text x="' + (x0 + s.m * gap) + '" y="' + (cy + 39.5) + '" text-anchor="middle" style="' + ft + 'font-size:16px;fill:#fff">P</text>';
    for (k = 0; k < s.n; k++) h += '<circle cx="' + (x0 + k * gap) + '" cy="' + cy + '" r="12" fill="#4A5A66"/>';
    [[s.l, xl], [s.r, xr]].forEach(function (q) { if (q[0]) h += '<circle cx="' + q[1] + '" cy="' + cy + '" r="15" fill="#E08A2C"/><text x="' + q[1] + '" y="' + (cy + 5.5) + '" text-anchor="middle" style="' + ft + 'font-size:16px;fill:#fff">P</text>'; });
    return h + '</svg>';
  }
  function molSvg(id) { var sc = schem ? schemeSvg(id) : ''; return sc || molSvg0(id); }
  function molSvg0(id) { var m = molObj(id); return m ? (svgC[id] || (svgC[id] = window.Chem.renderPH(m.m, 7.4, T('Strukturformel bei pH 7,4'), true))) : ''; }
  function isOv() { return cur.type === 'overview'; }
  var HY = { 'Dihydroxyacetonphosphat': 'Dihydroxy&shy;aceton&shy;phosphat', '1,3-Bisphosphoglycerat': '1,3-Bis&shy;phospho&shy;glycerat', '2-Phosphoglycerat': '2-Phospho&shy;glycerat', '3-Phosphoglycerat': '3-Phospho&shy;glycerat',
    'Phosphoenolpyruvat': 'Phospho&shy;enol&shy;pyruvat', 'Glycerinaldehyd-3-phosphat': 'Glycerin&shy;aldehyd-3-&shy;phosphat', 'Fructose-1,6-bisphosphat': 'Fructose-1,6-&shy;bisphosphat', 'Glucose-6-phosphat': 'Glucose-6-&shy;phosphat',
    'Fructose-6-phosphat': 'Fructose-6-&shy;phosphat', 'α-Ketoglutarat': 'α-Keto&shy;glutarat', 'Pyruvat-Dehydrogenase': 'Pyruvat-Dehydro&shy;genase' };
  function hy(n) { return I18N.lang === 'en' ? T(n) : (HY[n] || n); }
  function nodeName(k) { return isOv() ? cur.stages['gpca'.indexOf(k)].n : cur.mets[k].n; }
  function dn(k) { return T(nodeName(k)); }

  /* ---------- Geometrie ---------- */
  function box(k) { var d = cur.dia, p = d.nodes[k]; return { x: p[0], y: p[1], w: d.node[0], h: d.node[1] }; }
  function exitPt(A, B, pad) {
    var dx = B.x - A.x, dy = B.y - A.y, tx = dx ? (A.w / 2 + pad) / Math.abs(dx) : 1e9, ty = dy ? (A.h / 2 + pad) / Math.abs(dy) : 1e9, t = Math.min(tx, ty, 1);
    return [A.x + dx * t, A.y + dy * t];
  }
  function geom() {
    var d = cur.dia, ar = [], pills = [], mid = [], tags = [];
    (cur.steps || []).forEach(function (st, i) {
      var A = box(st.a[0]);
      st.b.forEach(function (bk, j) {
        var B = box(bk), s = exitPt(A, B, 3), e = exitPt(B, A, 5);
        ar.push([s, e]);
        if (j === 0) mid[i] = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
      });
      if (st.a[1]) {
        var C = box(st.a[1]), m = mid[i], sC = exitPt(C, { x: m[0], y: m[1], w: 0, h: 0 }, 3);
        ar.push([sC, m]);
      }
      var off = d.pill ? (d.pill[i] || [0, 0]) : [0, 0], px, py, ox = 0, oy = 0;
      if (d.ring) { var vx = mid[i][0] - d.ring[0], vy = mid[i][1] - d.ring[1], L = Math.hypot(vx, vy) || 1; ox = vx / L * 26; oy = vy / L * 26; }
      px = mid[i][0] + (d.ring ? ox : off[0]); py = mid[i][1] + (d.ring ? oy : off[1]);
      pills.push([px, py]);
      if (st.tag) {
        var tx, ty, an;
        if (d.ring) {
          if (Math.abs(px - d.ring[0]) > 60) { an = px > d.ring[0] ? 'end' : 'start'; tx = px + (px > d.ring[0] ? -40 : 40); ty = py + 3.5; }
          else { an = px >= d.ring[0] ? 'start' : 'end'; tx = px + (px >= d.ring[0] ? 20 : -20); ty = py + 3.5; }
        } else if (off[0] > 0) { an = 'start'; tx = px + 21; ty = py + 3.5; }
        else if (off[0] < 0) { an = 'end'; tx = px - 21; ty = py + 3.5; }
        else { an = 'middle'; tx = px; ty = py + 22; }
        var ta = d.tagAt && d.tagAt[i]; if (ta) { tx = px + ta[0]; ty = py + ta[1]; an = ta[2]; }
        tags.push([tx, ty, an, st.tag]);
      }
    });
    (d.links || []).forEach(function (l) {
      var A = box(l[0]), B = box(l[1]), s = exitPt(A, B, 2), e = exitPt(B, A, 4);
      ar.push([s, e]); tags.push([s[0] + 12, (s[1] + e[1]) / 2 + 3.5, 'start', l[2]]);
    });
    return { ar: ar, pills: pills, tags: tags };
  }

  /* ---------- Diagramm (HTML + SVG) ---------- */
  function graphHtml(o) {
    var d = cur.dia, W = d.size[0], H = d.size[1], g = geom(), h, k;
    h = '<div class="gd" style="aspect-ratio:' + W + ' / ' + H + '"><svg class="gsvg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><marker id="gar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--accent)"/></marker></defs>';
    if (d.ring) h += '<ellipse class="gring" cx="' + d.ring[0] + '" cy="' + d.ring[1] + '" rx="132" ry="185"/>';
    g.ar.forEach(function (a) { h += '<path class="ga" d="M' + a[0][0].toFixed(1) + ',' + a[0][1].toFixed(1) + ' L' + a[1][0].toFixed(1) + ',' + a[1][1].toFixed(1) + '" marker-end="url(#gar)"/>'; });
    g.tags.forEach(function (t) { var ls = T(String(t[3])).split('|'); h += '<text class="gtag" x="' + t[0].toFixed(1) + '" y="' + (t[1] - (ls.length - 1) * 5).toFixed(1) + '" text-anchor="' + t[2] + '">' + ls.map(function (l, li) { return '<tspan x="' + t[0].toFixed(1) + '" dy="' + (li ? 10 : 0) + '">' + l + '</tspan>'; }).join('') + '</text>'; });
    (d.notes || []).forEach(function (t) { h += '<text class="gtag" x="' + t[0] + '" y="' + t[1] + '" text-anchor="middle">' + T(t[2]) + '</text>'; });
    h += '</svg>';
    Object.keys(d.nodes).forEach(function (key) { h += nodeHtml(key, o); });
    g.pills.forEach(function (p, i) { h += pillHtml(i, p, o); });
    return h + '</div>';
  }
  function slotCls(key) {
    if (!round) return '';
    var s = round.slotBy[key];
    if (!s) return '';
    var c = ' slot';
    if (round.done) return c + (isRight(s) ? ' ok' : ' bad');
    c += round.put[key] != null ? ' filled' : ' empty';
    if (round.selSlot === key) c += ' sel';
    return c;
  }
  function isRight(s) { var id = round.put[s.key]; return id != null && chipBy(id).val === s.val; }
  function chipBy(id) { for (var i = 0; i < round.chips.length; i++) if (round.chips[i].id === id) return round.chips[i]; return null; }
  function nodeHtml(k, o) {
    var d = cur.dia, p = d.nodes[k], w = d.node[0], hh = d.node[1], ov = isOv(), nm = dn(k), slot = o.train && round.slotBy[k] && (round.mode === 'names' || round.mode === 'structs');
    var cls = 'gn' + (ov ? ' ov' : '') + (slot && round.selSlot === k ? ' sel' : '') + (!o.train && selN && selN.t === 'n' && selN.k === k ? ' sel' : '');
    var sc = slot ? slotCls(k) : '';
    var st = 'left:' + pc(p[0], d.size[0]) + ';top:' + pc(p[1], d.size[1]) + ';width:' + pc(w, d.size[0]) + ';height:' + pc(hh, d.size[1]);
    var attr = slot ? ' data-slot="' + k + '"' : (o.train ? (ov ? ' disabled' : ' data-zoom="' + cur.mets[k].m + '"') : ' data-n="' + k + '"');
    var inner;
    if (ov) {
      var s = cur.stages['gpca'.indexOf(k)], nameHtml = nm;
      if (slot && round.mode === 'names') nameHtml = slotText(k);
      inner = '<span class="gl b' + (slot && round.mode === 'names' ? sc : '') + '">' + nameHtml + '</span><span class="gx">' + T(s.ort) + '</span>' + (o.train ? '<span class="gx">' + T(s.aus) + '</span>' : '');
    } else {
      var thumb = molSvg(cur.mets[k].m), lab = nm;
      if (slot && round.mode === 'structs') thumb = round.done ? molSvg(round.slotBy[k].val) : (round.put[k] != null ? molSvg(chipBy(round.put[k]).val) : '<span class="gq">?</span>');
      if (slot && round.mode === 'names') lab = slotText(k); else lab = hy(nodeName(k));
      var zA = '', zI = '';
      if (slot && round.mode === 'names') zA = ' data-zoom="' + cur.mets[k].m + '"';
      if (slot && round.mode === 'structs') { var zm = round.done ? round.slotBy[k].val : (round.put[k] != null ? chipBy(round.put[k]).val : null); if (zm) zI = '<i class="zm" data-zoom="' + zm + '">⤢</i>'; }
      inner = '<span class="gt' + (slot && round.mode === 'structs' ? sc : '') + '"' + zA + '>' + thumb + zI + '</span><span class="gl' + (slot && round.mode === 'names' ? sc : '') + '">' + lab + '</span>';
    }
    return '<button type="button" class="' + cls + '" style="' + st + '"' + attr + '>' + inner + '</button>';
  }
  function slotText(k) {
    var s = round.slotBy[k];
    if (round.done) return T(s.val);
    return round.put[k] != null ? T(chipBy(round.put[k]).label) : '?';
  }
  function pillHtml(i, p, o) {
    var st = cur.steps[i], d = cur.dia, style = 'left:' + pc(p[0], d.size[0]) + ';top:' + pc(p[1], d.size[1]);
    var txt = d.pillText || String(i + 1), cls = 'gp' + (d.pillText ? ' wide' : ''), attr;
    if (o.train) {
      if (round.mode === 'enz' || (round.mode === 'structs' && round.slotBy['e' + i])) {
        var key = 'e' + i;
        cls += slotCls(key);
        if (round.done) txt = st.ab; else if (round.put[key] != null) txt = abOf(chipBy(round.put[key]).val);
        if (isNaN(txt) && String(txt).length > 3) cls += ' long';
        return '<button type="button" class="' + cls + '" style="' + style + '" data-slot="' + key + '">' + txt + '</button>';
      }
      return '<span class="' + cls + '" style="' + style + '">' + txt + '</span>';
    }
    if (selN && selN.t === 'e' && selN.k === i) cls += ' sel';
    return '<button type="button" class="' + cls + '" style="' + style + '" data-e="' + i + '" aria-label="' + T('Schritt {n}', { n: i + 1 }) + ': ' + esc(T(st.e)) + '">' + txt + '</button>';
  }
  function abOf(name) { for (var i = 0; i < cur.steps.length; i++) if (cur.steps[i].e === name) return cur.steps[i].ab || String(i + 1); return '?'; }

  /* ---------- Verstehen ---------- */
  function row(k, v) { return v && v !== '–' ? '<div class="prow"><b>' + T(k) + '</b><span>' + T(v) + '</span></div>' : ''; }
  function info() {
    var c = comp(selN);
    if (!c) return '<p class="hint">' + T('Tippe im Schema ein Bauteil an oder wähle unten eins aus.') + '</p>';
    return '<h2 class="name">' + T(c.name) + '</h2><p class="alt">' + T(c.alt) + '</p>' +
      row('Aufgabe', c.rolle) + row('Reaktion', c.reaktion) + row('Cofaktoren', c.cof) + row('Protonen', c.h) + row('Hemmstoffe', c.hemm) +
      '<div class="where"><h3>' + T('Im Alltag') + '</h3><p>' + T(c.alltag) + '</p></div>';
  }
  function balHtml(b0) {
    var b = b0 || cur.bil;
    if (!b) return '<p class="pintro">' + T(cur.intro) + '</p>';
    function side(arr) {
      return arr.map(function (s) {
        var q = s.split('|'), g = q[1] ? ' g' + q[1] : '';
        return '<span class="bt' + g + '">' + T(q[0]) + '</span>';
      }).join('<span class="bp"> + </span>');
    }
    return '<h3 class="ph3">' + T('Bilanz') + '</h3><p class="bbasis">' + T(b.basis) + '</p><div class="beq"><p class="bln">' + side(b.rein) + '</p><span class="bdown" aria-hidden="true">↓</span><p class="bln">' + side(b.raus) + '</p></div>' + (b.note ? '<p class="bnote">' + T(b.note) + '</p>' : '');
  }
  function factsCard() { return '<div class="pcard"><h3 class="ph3">' + T('Zum Merken') + '</h3><ul class="pfacts">' + cur.facts.map(function (f) { return '<li>' + T(f) + '</li>'; }).join('') + '</ul></div>'; }
  function learnScheme() {
    body.innerHTML = '<div class="pcard">' + balHtml() + '<div class="pdia" id="pdia">' + cur.svg + '</div>' +
      '<div class="chips pchips" id="pchips">' + cur.comps.map(function (c) { return '<button type="button" class="pick" data-k="' + c.id + '">' + T(c.name) + '</button>'; }).join('') + '</div>' +
      '<div class="pinfo" id="pinfo"></div></div>' + factsCard();
    if (cur.anim) body.innerHTML = '<div class="pcard"><div id="panim"></div></div>' + body.innerHTML;
    mark();
    if (cur.anim && window.PhotoAnim) window.PhotoAnim[{ etc: 'mountEtc' }[cur.anim]](document.getElementById('panim'));
  }
  function mark() {
    var els = body.querySelectorAll('[data-k]');
    for (var i = 0; i < els.length; i++) {
      var on = els[i].getAttribute('data-k') === selN;
      if (els[i].classList) els[i].classList.toggle('sel', on);
      if (els[i].tagName === 'BUTTON') els[i].setAttribute('aria-pressed', on);
    }
    var pi = document.getElementById('pinfo'); if (pi) pi.innerHTML = info();
  }
  function stepRows(k) {
    var made = [], used = [];
    cur.steps.forEach(function (st, i) {
      if (st.b.indexOf(k) >= 0) made.push((i + 1) + ' · ' + T(st.e));
      if (st.a.indexOf(k) >= 0) used.push((i + 1) + ' · ' + T(st.e));
    });
    return row('Gebildet durch', made.join('<br>').replace(/^/, '')) + row('Umgesetzt durch', used.join('<br>'));
  }
  function gpreview() {
    var el = document.getElementById('gprev'); if (!el) return;
    if (!selN) { el.innerHTML = '<p class="hint">' + (isOv() ? T('Tippe ein Feld an, um Details zu sehen.') : T('Tippe ein Zwischenprodukt oder ein sechseckiges Enzym-Symbol an, um Details zu sehen.')) + '</p>'; return; }
    var h;
    if (selN.t === 'e') {
      var st = cur.steps[selN.k];
      h = '<div class="rxh"><i>' + (selN.k + 1) + '</i><span class="en">' + T(st.e) + '</span>' + (st.key ? '<span class="keyb">' + T('Kontrollpunkt') + '</span>' : '') + (st.irr ? '<span class="irrb">' + T('irreversibel') + '</span>' : '') + '</div>' +
        '<div class="rxl">' + st.a.map(function (k) { return T(cur.mets[k].n); }).join(' + ') + ' → ' + st.b.map(function (k) { return T(cur.mets[k].n); }).join(' + ') + '</div>' +
        (st.co.length ? '<div class="chips">' + st.co.map(function (c) { return '<span class="chip">' + T(c) + '</span>'; }).join('') + '</div>' : '') + '<p class="rxn">' + T(st.note) + '</p>';
    } else if (isOv()) {
      var s = cur.stages['gpca'.indexOf(selN.k)];
      h = '<h2 class="name">' + T(s.n) + '</h2>' + row('Ort', s.ort) + row('Eingang', s.ein) + row('Ausgang', s.aus) + row('Sauerstoff', s.o2);
    } else {
      var m = cur.mets[selN.k], c = molObj(m.m);
      h = '<div class="pvs">' + molSvg(m.m) + '</div><h2 class="name">' + T(m.n) + '</h2>' + (c ? '<p class="alt">' + c.formula + '</p>' : '') + stepRows(selN.k) +
        '<button type="button" class="tbtn" data-open="' + m.m + '">' + T('In der Datenbank öffnen') + '</button>';
    }
    el.innerHTML = h;
  }
  function learnGraph() {
    var h = '<div class="pcard">' + balHtml() + '<div id="gdia">' + graphHtml({}) + '</div><div class="pinfo" id="gprev"></div></div>';
    (cur.extra || []).forEach(function (x) {
      h += '<div class="pcard"><h3 class="ph3">' + T(x.title) + '</h3>' + x.items.map(function (it) { return '<div class="prow"><b>' + T(it[0]) + '</b><span>' + T(it[1]) + '</span></div>'; }).join('') + '</div>';
    });
    if (cur.anim) h = '<div class="pcard"><div id="panim"></div></div>' + h;
    body.innerHTML = h + factsCard();
    if (cur.anim && window.PhotoAnim) window.PhotoAnim[{ ov: 'mountOv', gly: 'mountGly', pdh: 'mountPdh', tca: 'mountTca', etc: 'mountEtc', calvin: 'mountCal', bo: 'mountBo' }[cur.anim] || 'mountCalvin'](document.getElementById('panim'));
    gpreview();
  }
  function learnAnim() {
    body.innerHTML = '<div class="pcard"><div id="panim"></div><div id="pbal">' + balHtml() + '</div></div>' + factsCard();
    if (window.PhotoAnim && window.PhotoAnim.mountLr) window.PhotoAnim.mountLr(document.getElementById('panim')); else if (window.PhotoAnim) window.PhotoAnim.mount(document.getElementById('panim'), function (m) { var e = document.getElementById('pbal'); if (e) e.innerHTML = balHtml(m && cur.bilC ? cur.bilC : cur.bil); });
  }
  function learn() { if (cur.type === 'anim') learnAnim(); else if (cur.type === 'steps' || cur.type === 'overview') learnGraph(); else learnScheme(); }
  function refreshLearn() { var g = document.getElementById('gdia'); if (g) g.innerHTML = graphHtml({}); gpreview(); }

  /* ---------- Üben ---------- */
  function genQs() {
    if (cur.type !== 'steps' || cur.steps.length < 4) return [];
    var es = cur.steps.map(function (s) { return s.e; }), out = [];
    cur.steps.forEach(function (st) {
      var wrong = shuffle(es.filter(function (e) { return e !== st.e; })).slice(0, 3), opts = shuffle([st.e].concat(wrong));
      out.push({ q: T('Welches Enzym katalysiert: {r}?', { r: st.a.map(function (k) { return T(cur.mets[k].n); }).join(' + ') + ' → ' + st.b.map(function (k) { return T(cur.mets[k].n); }).join(' + ') }), o: opts.map(function (e) { return T(e); }), a: opts.indexOf(st.e), why: T(st.e) + ': ' + T(st.note) });
    });
    return out;
  }
  function pickQs() {
    var g = shuffle(genQs()).slice(0, 2), h = shuffle(cur.qs).slice(0, QN - g.length);
    return shuffle(g.concat(h)).map(function (q) {
      var idx = shuffle(q.o.map(function (_, i) { return i; }));
      return { q: T(q.q), o: idx.map(function (i) { return T(q.o[i]); }), a: idx.indexOf(q.a), why: T(q.why), chosen: null };
    });
  }
  function buildTask(m) {
    var d = cur.dia, r = { mode: m, slots: [], chips: [], put: {}, slotBy: {}, selChip: null, selSlot: null, done: false, title: '', hint: '' }, base = m, n = 0;
    if (m.indexOf('pairs') === 0) { n = parseInt(m.slice(5), 10); base = 'pairs'; }
    if (base === 'names' || base === 'structs') {
      var keys = Object.keys(d.nodes);
      keys.forEach(function (k) { r.slots.push({ key: k, val: base === 'names' ? nodeName(k) : cur.mets[k].m }); });
      r.title = base === 'names' ? T('Namen zuordnen') : T('Strukturen zuordnen');
      r.hint = base === 'names' ? T('Wähle unten einen Namen und tippe dann auf das Feld im Diagramm, in das er gehört.') : T('Hier stehen nur die Namen. Wähle unten eine Struktur und tippe dann auf das Feld im Diagramm, in das sie gehört.');
      if (base === 'structs' && cur.rub) { r.slots.push({ key: 'e0', val: cur.steps[0].e }); r.hint += ' ' + T('Ordne auch das Enzym im Sechseck 1 zu.'); }
      r.chips = r.slots.map(function (s) { return base === 'names' || s.key === 'e0' ? { val: s.val, label: s.val } : { val: s.val, mol: s.val }; });
    } else if (base === 'enz') {
      cur.steps.forEach(function (st, i) { r.slots.push({ key: 'e' + i, val: st.e }); });
      r.title = T('Enzyme zuordnen'); r.hint = T('Die Sechsecke sind die Enzyme der Schritte 1 bis {n}. Wähle unten ein Enzym und tippe auf das passende Sechseck.', { n: cur.steps.length });
      r.chips = r.slots.map(function (s) { return { val: s.val, label: s.val }; });
    } else if (base === 'pairs') {
      var pr = cur.pairs[n];
      pr.rows.forEach(function (rw, i) { r.slots.push({ key: 'r' + i, val: rw[1], left: rw[0] }); });
      r.title = T(pr.title); r.hint = T(pr.hint) + ' ' + T('Wähle unten eine Antwort und tippe auf das Feld daneben.');
      r.chips = r.slots.map(function (s) { return { val: s.val, label: s.val }; });
    } else if (base === 'comps') {
      d.comps.forEach(function (c) { r.slots.push({ key: c.key, val: c.val, short: c.short, pos: c.pos }); });
      r.title = T('Bauteile benennen'); r.hint = T('Im Schema fehlen die Beschriftungen. Wähle unten einen Namen und tippe auf das passende Bauteil.');
      r.chips = r.slots.map(function (s) { return { val: s.val, label: s.val }; });
    }
    r.slots.forEach(function (s) { r.slotBy[s.key] = s; });
    r.chips = shuffle(r.chips); r.chips.forEach(function (c, i) { c.id = 'c' + i; });
    return r;
  }
  function newRound() {
    var ms = cur.modes, no = modeNo[cur.id];
    if (no == null) no = Math.floor(Math.random() * ms.length); else no = (no + 1) % ms.length;
    modeNo[cur.id] = no;
    round = buildTask(ms[no]);
  }
  function taskHtml() {
    var r = round, h = '';
    if (r.mode === 'names' || r.mode === 'structs' || r.mode === 'enz') { h = graphHtml({ train: true }); if (!isOv()) h += '<p class="zhint">' + (schem && cur.sch ? T('Schema: graue Perlen = C-Atome, orange P = Phosphat, rot = O.') + ' ' : '') + T('Tipp: Auf eine Struktur tippen (bzw. auf ⤢) vergrößert sie. Gezeichnet bei pH 7,4, also als Anionen (Carboxylat, Phosphat).') + '</p>'; }
    else if (r.mode === 'comps') {
      h = '<div class="gd scheme" style="aspect-ratio:' + cur.dia.size[0] + ' / ' + cur.dia.size[1] + '">' + cur.svg;
      r.slots.forEach(function (s) {
        var t = r.done ? T(s.short) : (r.put[s.key] != null ? T(shortOf(chipBy(r.put[s.key]).val)) : '?');
        h += '<button type="button" class="gc' + slotCls(s.key) + '" data-slot="' + s.key + '" style="left:' + pc(s.pos[0], cur.dia.size[0]) + ';top:' + pc(s.pos[1], cur.dia.size[1]) + ';width:' + pc(s.pos[2], cur.dia.size[0]) + ';height:' + pc(s.pos[3], cur.dia.size[1]) + '">' + t + '</button>';
      });
      h += '</div>';
    } else {
      h = '<div class="prs">' + r.slots.map(function (s) {
        var t = r.done ? T(s.val) : (r.put[s.key] != null ? T(chipBy(r.put[s.key]).label) : '?');
        return '<div class="pr"><span class="prl">' + T(s.left) + '</span><button type="button" class="pslot' + slotCls(s.key) + '" data-slot="' + s.key + '">' + t + '</button></div>';
      }).join('') + '</div>';
    }
    return h;
  }
  function shortOf(val) { for (var i = 0; i < round.slots.length; i++) if (round.slots[i].val === val) return round.slots[i].short; return '?'; }
  function poolHtml() {
    var r = round;
    if (round.done) return '';
    var used = {}, k; for (k in r.put) if (r.put[k] != null) used[r.put[k]] = 1;
    return r.chips.filter(function (c) { return !used[c.id]; }).map(function (c) {
      return '<button type="button" class="pick' + (c.mol ? ' st' : '') + (r.selChip === c.id ? ' on' : '') + '" data-chip="' + c.id + '">' + (c.mol ? molSvg(c.mol) + '<i class="zm" data-zoom="' + c.mol + '">⤢</i>' : T(c.label)) + '</button>';
    }).join('');
  }
  function qHtml() {
    return qz.qs.map(function (q, qi) {
      var h = '<fieldset class="q"><legend>' + (qi + 1) + ' · ' + q.q + '</legend>';
      q.o.forEach(function (o, oi) {
        var cls = '';
        if (qz.done) cls = oi === q.a ? ' ok' : (q.chosen === oi ? ' bad' : '');
        h += '<label class="opt' + cls + '"><input type="radio" name="q' + qi + '" value="' + oi + '"' + (q.chosen === oi ? ' checked' : '') + (qz.done ? ' disabled' : '') + '><span>' + o + '</span></label>';
      });
      if (qz.done) h += '<p class="why">' + q.why + '</p>';
      return h + '</fieldset>';
    }).join('');
  }
  function score() {
    var r = round, ok = r.slots.filter(isRight).length;
    return { d: ok, dn: r.slots.length };
  }
  function notify(f) { if (window.toastAch) window.toastAch(f); }
  function qscore() {
    return { q: qz.qs.filter(function (q) { return q.chosen === q.a; }).length, qn: qz.qs.length };
  }
  function result() {
    var s = score(), all = s.d === s.dn;
    return '<div class="banner pres"><p><b>' + T('{a} von {b} richtig.', { a: s.d, b: s.dn }) + '</b> ' + (all ? T('Sehr gut, alles gewusst.') : T('Rot markierte Felder zeigen die richtige Lösung.')) + '</p><button type="button" class="tbtn" id="p-new">' + T('Neue Runde') + '</button></div>';
  }
  function qresult() {
    var s = qscore(), all = s.q === s.qn;
    return '<div class="banner pres"><p><b>' + T('{a} von {b} richtig.', { a: s.q, b: s.qn }) + '</b> ' + (all ? T('Sehr gut, alles gewusst.') : T('Unter den Fragen stehen die Erklärungen.')) + '</p><button type="button" class="tbtn" id="q-new">' + T('Neue Fragen') + '</button></div>';
  }
  function quiz() {
    if (!qz) qz = { qs: pickQs(), done: false };
    body.innerHTML = '<div id="pres"></div><div class="pcard" id="pq"></div><div class="actions"><button type="button" class="btn primary wide" id="q-check">' + T('Auswerten') + '</button><button type="button" class="btn" id="q-new2">' + T('Neue Fragen') + '</button></div>';
    paintQ();
  }
  function paintQ() {
    document.getElementById('pq').innerHTML = '<h3 class="ph3">' + T('Fragen:') + ' ' + esc(T(cur.name)) + '</h3>' + qHtml();
    document.getElementById('pres').innerHTML = qz.done ? qresult() : '';
    document.getElementById('q-check').hidden = qz.done;
  }
  function train() {
    if (!round) newRound();
    body.innerHTML = '<div id="pres"></div><div class="pcard"><h3 class="ph3" id="ttl"></h3><p class="hint left" id="thint"></p><div id="gdia"></div><div class="chips pool" id="gpool"></div></div>' +
      '<div class="actions"><button type="button" class="btn primary wide" id="p-check">' + T('Auswerten') + '</button><button type="button" class="btn" id="p-new2">' + T('Neue Runde') + '</button></div>';
    paint(true);
  }
  function paintTask() {
    document.getElementById('gdia').innerHTML = taskHtml();
    document.getElementById('gpool').innerHTML = poolHtml();
  }
  function paint(full) {
    var r = round;
    document.getElementById('ttl').textContent = r.title;
    document.getElementById('thint').textContent = r.hint + (r.mode === 'pairs' || r.mode.indexOf('pairs') === 0 ? '' : ' ' + T('Die Antworten unten lassen sich seitlich verschieben.'));
    paintTask();
    document.getElementById('pres').innerHTML = round.done ? result() : '';
    document.getElementById('p-check').hidden = round.done;
  }
  function assign(slot, chip) {
    var r = round;
    r.put[slot] = chip; r.selChip = null; r.selSlot = null;
    paintTask();
  }
  function onSlot(key) {
    var r = round;
    if (round.done) return;
    if (r.selChip) { assign(key, r.selChip); return; }
    if (r.put[key] != null) { r.put[key] = null; r.selSlot = null; paintTask(); return; }
    r.selSlot = r.selSlot === key ? null : key; paintTask();
  }
  function onChip(id) {
    var r = round;
    if (round.done) return;
    if (r.selSlot) { assign(r.selSlot, id); return; }
    r.selChip = r.selChip === id ? null : id; paintTask();
  }

  var sbtn = document.createElement('button');
  sbtn.type = 'button'; sbtn.id = 'p-schem'; sbtn.className = 'hbtn sbtn'; sbtn.setAttribute('aria-pressed', schem ? 'true' : 'false'); sbtn.hidden = true;
  sbtn.title = T('Statt der Strukturformeln ein Schema zeigen: C-Atome als Perlen, Phosphat als orange P');
  sbtn.innerHTML = '<span class="hsw"></span><span>' + T('Schematisch') + '</span>';
  bar.appendChild(sbtn);
  sbtn.addEventListener('click', function () {
    schem = !schem; sbtn.setAttribute('aria-pressed', schem ? 'true' : 'false');
    try { localStorage.setItem(SKEY, schem ? '1' : '0'); } catch (e) {}
    if (view === 'path') render();
  });
  function render() { sbtn.hidden = !(cur && cur.sch); if (mode === 'learn') learn(); else if (mode === 'quiz') quiz(); else train(); }
  function setMode(m) {
    mode = m;
    document.getElementById('pm-learn').setAttribute('aria-pressed', m === 'learn');
    document.getElementById('pm-train').setAttribute('aria-pressed', m === 'train');
    document.getElementById('pm-quiz').setAttribute('aria-pressed', m === 'quiz');
    render();
  }

  function zoom(id) {
    var m = molObj(id); if (!m) return;
    var nm = (mode === 'learn' || (round && round.done)) ? '<p class="zn">' + T(m.name || m.n || '') + '</p>' : '';
    var el = document.createElement('div'); el.className = 'pzoom';
    el.innerHTML = '<div class="zbox">' + molSvg(id) + nm + '<p class="zc">' + T('Zum Schließen tippen') + '</p></div>';
    el.addEventListener('click', function () { el.remove(); });
    document.body.appendChild(el);
  }
  body.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-zoom],[data-k],[data-n],[data-e],[data-slot],[data-chip],[data-open],#p-check,#p-new,#p-new2,#q-check,#q-new,#q-new2') : null;
    if (!t) return;
    if (t.hasAttribute('data-zoom')) { zoom(t.getAttribute('data-zoom')); return; }
    if (t.hasAttribute('data-open')) { if (window.openMolecule) window.openMolecule(t.getAttribute('data-open')); return; }
    if (t.hasAttribute('data-k')) { selN = t.getAttribute('data-k'); mark(); var pi = document.getElementById('pinfo'); if (pi && pi.scrollIntoView && t.tagName !== 'BUTTON') pi.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (t.hasAttribute('data-n') || t.hasAttribute('data-e')) {
      selN = t.hasAttribute('data-n') ? { t: 'n', k: t.getAttribute('data-n') } : { t: 'e', k: parseInt(t.getAttribute('data-e'), 10) };
      refreshLearn();
      var pv = document.getElementById('gprev'); if (pv && pv.scrollIntoView) pv.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (t.id === 'q-check') { if (!qz.done && window.Progress) { var qs0 = qscore(); notify(Progress.recordPath(cur.id, 'q', qs0.qn, qs0.q)); } qz.done = true; paintQ(); document.getElementById('pres').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (t.id === 'q-new' || t.id === 'q-new2') { qz = null; quiz(); window.scrollTo(0, 0); return; }
    if (!round) return;
    if (t.hasAttribute('data-slot')) { onSlot(t.getAttribute('data-slot')); return; }
    if (t.hasAttribute('data-chip')) { onChip(t.getAttribute('data-chip')); return; }
    if (t.id === 'p-check') { if (!round.done && window.Progress) { var s0 = score(); notify(Progress.recordPath(cur.id, 't', s0.dn, s0.d)); } round.done = true; paint(true); document.getElementById('pres').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (t.id === 'p-new' || t.id === 'p-new2') { newRound(); train(); window.scrollTo(0, 0); }
  });
  body.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('data-k') && t.tagName !== 'BUTTON') { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  body.addEventListener('change', function (e) {
    var t = e.target;
    if (!qz || qz.done || !t || t.type !== 'radio') return;
    qz.qs[parseInt(t.name.slice(1), 10)].chosen = parseInt(t.value, 10);
  });
  document.getElementById('pm-learn').addEventListener('click', function () { setMode('learn'); });
  document.getElementById('pm-train').addEventListener('click', function () { setMode('train'); });
  document.getElementById('pm-quiz').addEventListener('click', function () { setMode('quiz'); });
  /* ---------- Startbildschirm: Vorschaubilder für Photosynthese und Zellatmung ---------- */
  var G = { ps: '#3F8A4E', pu: '#8A5FB5', or: '#E08A2C', bl: '#4E9AD6', rd: '#D0402F', be: '#E9D6A4', bd: '#C9AE6A', dk: '#1E2B33' };
  function tsvg(bg, inner) { return '<svg viewBox="0 0 240 135" aria-hidden="true" focusable="false"><rect width="240" height="135" fill="' + bg + '"/>' + inner + '</svg>'; }
  function arrow(x1, y1, x2, y2, c) { var a = Math.atan2(y2 - y1, x2 - x1), l = 8; return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + x2 + ' ' + y2 + ' L' + (x2 - l * Math.cos(a - .5)).toFixed(1) + ' ' + (y2 - l * Math.sin(a - .5)).toFixed(1) + ' M' + x2 + ' ' + y2 + ' L' + (x2 - l * Math.cos(a + .5)).toFixed(1) + ' ' + (y2 + 0 - l * Math.sin(a + .5)).toFixed(1) + '" stroke="' + (c || G.dk) + '" stroke-width="3" stroke-linecap="round" fill="none"/>'; }
  function membrane(y, comps) {
    var s = '<rect x="0" y="' + y + '" width="240" height="26" fill="' + G.be + '"/><line x1="0" y1="' + y + '" x2="240" y2="' + y + '" stroke="' + G.bd + '" stroke-width="2"/><line x1="0" y1="' + (y + 26) + '" x2="240" y2="' + (y + 26) + '" stroke="' + G.bd + '" stroke-width="2"/>';
    comps.forEach(function (c) { s += '<rect x="' + c[0] + '" y="' + (y - 8) + '" width="' + c[1] + '" height="42" rx="9" fill="' + c[2] + '"/>'; });
    return s;
  }
  function ring(cx, cy, r, n, rr, fill) { var s = ''; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 - Math.PI / 2; s += '<circle cx="' + (cx + r * Math.cos(a)).toFixed(1) + '" cy="' + (cy + r * Math.sin(a)).toFixed(1) + '" r="' + rr + '" fill="' + fill + '"/>'; } return s; }
  function hexa(cx, cy, r, c) { var pts = [], i; for (i = 0; i < 6; i++) pts.push((cx + r * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(1) + ',' + (cy + r * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(1)); return '<polygon points="' + pts.join(' ') + '" fill="' + c + '" stroke="#fff" stroke-width="2"/>'; }
  function chain(x, y, n, c, r) { var s = '<path d="M' + x + ' ' + y + ' L' + (x + (n - 1) * 20) + ' ' + y + '" stroke="' + c + '" stroke-width="4"/>'; for (var i = 0; i < n; i++) s += '<circle cx="' + (x + i * 20) + '" cy="' + y + '" r="' + (r || 8) + '" fill="' + c + '"/>'; return s; }
  function txt(x, y, s, size, fill, anchor, w) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" fill="' + fill + '" style="font-size:' + size + 'px;font-weight:' + (w || 700) + ';font-family:system-ui,-apple-system,Segoe UI,sans-serif">' + s + '</text>'; }
  function tpill(x, y, w, fill, label, size) { return '<rect x="' + (x - w / 2) + '" y="' + (y - 10) + '" width="' + w + '" height="20" rx="10" fill="' + fill + '"/>' + txt(x, y + 4, label, size || 11.5, '#fff', 'middle', 800); }
  function tri(x, y, ang, c) { return '<path d="M-5 -5 L5 0 L-5 5 Z" fill="' + c + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang + ')"/>'; }
  function cbeads(x, y, n, c, r, gap, pl, pr) {
    var s = '<line x1="' + (pl ? x - 11 : x) + '" y1="' + y + '" x2="' + (x + (n - 1) * gap + (pr ? 11 : 0)) + '" y2="' + y + '" stroke="#7B8A94" stroke-width="3"/>', i;
    for (i = 0; i < n; i++) s += '<circle cx="' + (x + i * gap) + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
    if (pl) s += '<circle cx="' + (x - 11) + '" cy="' + y + '" r="6.5" fill="' + G.or + '"/>' + txt(x - 11, y + 3.5, 'P', 9, '#fff', 'middle', 800);
    if (pr) s += '<circle cx="' + (x + (n - 1) * gap + 11) + '" cy="' + y + '" r="6.5" fill="' + G.or + '"/>' + txt(x + (n - 1) * gap + 11, y + 3.5, 'P', 9, '#fff', 'middle', 800);
    return s;
  }
  var CK = '#4A5A66', GRY = '#8E989E', AR = '#8A959C';
  var THUMB = {
    photo: tsvg('#E6F0FB', '<rect y="58" width="240" height="77" fill="#E7F3E1"/>' + membrane(58, [[10, 42, G.ps], [66, 34, G.pu], [114, 42, G.ps], [176, 28, G.or]]) +
      txt(31, 78, 'PS II', 11.5, '#fff', 'middle', 800) + txt(83, 78, 'b₆f', 11.5, '#fff', 'middle', 800) + txt(135, 78, 'PS I', 11.5, '#fff', 'middle', 800) + txt(190, 78, 'ATP', 11, '#fff', 'middle', 800) +
      '<path d="M22 18 L29 44 M118 14 L128 44" stroke="#F2B600" stroke-width="3" stroke-linecap="round"/>' + tri(30, 46, 75, '#F2B600') + tri(129, 46, 74, '#F2B600') + txt(38, 24, 'hν', 11, G.dk, 'start', 700) + txt(132, 24, 'hν', 11, G.dk, 'start', 700) +
      '<path d="M83 42 L83 24" stroke="' + G.rd + '" stroke-width="2.5"/>' + tri(83, 24, -90, G.rd) + txt(92, 36, 'H⁺', 11, G.rd, 'start', 800) +
      '<path d="M190 100 L190 118" stroke="' + G.rd + '" stroke-width="2.5"/>' + tri(190, 118, 90, G.rd) + txt(200, 114, 'H⁺', 11, G.rd, 'start', 800) +
      txt(120, 120, 'NADPH', 11, G.ps, 'middle', 800)),
    atmung: tsvg('#FBEFE3', '<ellipse cx="104" cy="62" rx="90" ry="44" fill="#F6C99B" stroke="' + G.or + '" stroke-width="4"/>' +
      '<path d="M38 62 C42 36 54 36 58 62 S72 88 76 62 S90 36 94 62 S108 88 112 62 S126 36 130 62 S144 88 148 62" fill="none" stroke="#B5651D" stroke-width="3.5" stroke-linecap="round"/>' +
      arrow(160, 62, 176, 62) + tpill(209, 62, 46, G.or, 'ATP', 12) +
      txt(104, 124, T('Mitochondrium'), 11.5, '#8A4B12', 'middle', 700)),
    ueberblick: tsvg('#FBEFE3', [32, 92, 148, 208].map(function (x, i) { return '<circle cx="' + x + '" cy="52" r="19" fill="' + [G.bl, G.or, G.pu, G.rd][i] + '"/>' + txt(x, 59, i + 1, 20, '#fff', 'middle', 800) + txt(x, 98, ['Cytosol', 'Matrix', 'Matrix', 'Membran'][i], 11, G.dk, 'middle', 700); }).join('') + [53, 113, 169].map(function (x) { return arrow(x, 52, x + 17, 52); }).join('') +
      txt(120, 124, 'Glucose → ATP', 11.5, '#8A4B12', 'middle', 700)),
    glykolyse: tsvg('#E8F2FB', cbeads(20, 36, 6, CK, 6, 13, 0, 0) + txt(52, 58, 'Glucose (C₆)', 11, G.dk, 'middle', 700) + arrow(96, 36, 124, 36, AR) +
      cbeads(146, 26, 3, CK, 6, 13, 0, 1) + cbeads(146, 48, 3, CK, 6, 13, 0, 1) + txt(180, 70, '2 × Pyruvat (C₃)', 11, G.dk, 'middle', 700) +
      tpill(48, 100, 62, G.or, '+2 ATP', 11.5) + tpill(124, 100, 76, G.ps, '+2 NADH', 11.5) + tpill(196, 100, 62, GRY, '2 H₂O', 11.5)),
    pdh: tsvg('#F2ECF9', cbeads(18, 44, 3, CK, 6, 13, 0, 0) + txt(31, 66, 'Pyruvat', 11, G.dk, 'middle', 700) + arrow(64, 44, 98, 44, AR) +
      cbeads(114, 34, 2, CK, 6, 13, 0, 0) + '<line x1="127" y1="34" x2="148" y2="34" stroke="#7B8A94" stroke-width="3"/>' + tpill(172, 34, 46, G.pu, 'CoA', 11.5) + txt(146, 62, 'Acetyl-CoA', 11, G.dk, 'middle', 700) +
      tpill(60, 100, 50, GRY, 'CO₂', 11.5) + tpill(138, 100, 70, G.ps, 'NADH', 11.5) + txt(210, 104, 'PDH', 11, '#5E3C85', 'middle', 800)),
    citratzyklus: tsvg('#FBEFE3', '<circle cx="96" cy="70" r="34" fill="none" stroke="' + AR + '" stroke-width="3"/>' + [45, 135, 225, 315].map(function (a) { var r = a * Math.PI / 180; return tri(96 + 34 * Math.sin(r), 70 - 34 * Math.cos(r), a, AR); }).join('') +
      [[0, 'C₆'], [90, 'C₅'], [180, 'C₄'], [270, 'C₄']].map(function (n) { var r = n[0] * Math.PI / 180, x = 96 + 34 * Math.sin(r), y = 70 - 34 * Math.cos(r); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="12" fill="' + G.or + '"/>' + txt(x.toFixed(1), (y + 4).toFixed(1), n[1], 11, '#fff', 'middle', 800); }).join('') +
      txt(6, 18, 'Acetyl-CoA', 11, G.dk, 'start', 700) + arrow(72, 20, 86, 31, AR) +
      tpill(204, 24, 54, GRY, '2 CO₂', 11.5) + tpill(204, 52, 62, G.ps, '3 NADH', 11.5) + tpill(204, 80, 62, G.pu, 'FADH₂', 11.5) + tpill(204, 108, 50, G.or, 'GTP', 11.5)),
    atmungskette: tsvg('#FBEFE3', '<rect y="84" width="240" height="51" fill="#F6E3CC"/>' + membrane(52, [[12, 30, G.ps], [50, 24, G.pu], [84, 36, G.ps], [128, 34, G.bl], [176, 30, G.or]]) +
      txt(27, 69, 'I', 12, '#fff', 'middle', 800) + txt(62, 69, 'II', 12, '#fff', 'middle', 800) + txt(102, 69, 'III', 12, '#fff', 'middle', 800) + txt(145, 69, 'IV', 12, '#fff', 'middle', 800) +
      '<rect x="186" y="78" width="10" height="12" fill="' + G.or + '"/><circle cx="191" cy="101" r="13" fill="#C0561F"/>' + txt(191, 105, 'ATP', 10.5, '#fff', 'middle', 800) +
      [27, 102, 145].map(function (x) { return '<path d="M' + x + ' 44 L' + x + ' 30" stroke="' + G.rd + '" stroke-width="2.5"/>' + tri(x, 30, -90, G.rd) + txt(x, 22, 'H⁺', 11, G.rd, 'middle', 800); }).join('') +
      tpill(30, 106, 48, G.ps, 'NADH', 11) + tpill(112, 114, 64, GRY, 'O₂ → H₂O', 10.5)),
    betaox: tsvg('#FBEFE3', '<path d="M12 74 L32 58 L52 74 L72 58 L92 74 L112 58 L132 74" fill="none" stroke="#7B8A94" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' + [12, 32, 52, 72, 92, 112, 132].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (i % 2 ? 58 : 74) + '" r="6" fill="' + CK + '"/>'; }).join('') +
      txt(72, 100, 'Fettsäure', 11, G.dk, 'middle', 700) + arrow(146, 66, 168, 66, AR) + tpill(204, 40, 62, G.or, 'Acetyl-CoA', 10.5) + tpill(204, 66, 62, G.pu, 'FADH₂', 11.5) + tpill(204, 92, 62, G.ps, 'NADH', 11.5)),
    calvin: tsvg('#E7F3E1', '<circle cx="100" cy="72" r="40" fill="none" stroke="' + AR + '" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>' + [60, 180, 300].map(function (a) { var r = a * Math.PI / 180; return tri(100 + 40 * Math.sin(r), 72 - 40 * Math.cos(r), a, AR); }).join('') +
      tpill(100, 32, 50, CK, 'RuBP', 11.5) + tpill(134.6, 92, 56, CK, '3-PGA', 11.5) + tpill(65.4, 92, 44, CK, 'G3P', 11.5) +
      tpill(200, 34, 44, GRY, 'CO₂', 11.5) + arrow(176, 34, 130, 34, AR))
  };
  THUMB.photosynthese = THUMB.photo;
  var GROUPS = [
    { id: 'ps', name: T('Photosynthese'), sub: T('Licht- und Dunkelreaktion'), thumb: 'photo', ids: ['photosynthese', 'calvin'] },
    { id: 'fa', name: T('Fettsäureabbau'), sub: T('β-Oxidation bis Acetyl-CoA'), thumb: 'betaox', ids: ['betaoxidation'] },
    { id: 'zr', name: T('Zellatmung'), sub: T('Von Glucose bis zur Atmungskette'), thumb: 'atmung', ids: ['ueberblick', 'glykolyse', 'pdh', 'citratzyklus', 'atmungskette'] }
  ];
  var view = 'root', grp = null;
  function pIndex(id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return i; return -1; }
  /* Vorschaubilder wie die Video-Thumbnails (Titel steht schon im Bild) */
  var IMG = { glykolyse: 1, pdh: 1, citratzyklus: 1, atmungskette: 1, ueberblick: 1 };
  function tile(attr, thumb, name, sub) {
    if (IMG[thumb]) return '<button type="button" class="ptile pimg" aria-label="' + esc(name) + '" ' + attr + '><img src="thumbs/' + thumb + '-' + (I18N.lang === 'en' ? 'en' : 'de') + '.jpg" alt="" width="360" height="640" loading="lazy" decoding="async"></button>';
    return '<button type="button" class="ptile" ' + attr + '>' + (THUMB[thumb] || '') + '<span class="pt-txt"><span class="pt-n">' + esc(name) + '</span></span></button>';
  }
  function showHub(level) {
    view = level; bar.hidden = true; body.hidden = true; hub.hidden = false;
    if (level === 'root') {
      hub.className = 'phub';
      hub.innerHTML = '<h2 class="phub-h">' + T('Stoffwechsel') + '</h2><div class="pgrid pg1">' + GROUPS.map(function (g) { return tile('data-g="' + g.id + '"', g.thumb, g.name, g.sub); }).join('') + '</div>';
    } else {
      hub.className = 'phub';
      hub.innerHTML = '<div class="phub-top"><button type="button" class="tbtn" data-hb="1">‹ ' + T('Stoffwechsel') + '</button><h2 class="phub-h">' + esc(grp.name) + '</h2></div><div class="pgrid pg2">' + grp.ids.map(function (id) { var p = P[pIndex(id)]; return p ? tile('data-p="' + id + '"', id, T(p.name), T(p.sub)) : ''; }).join('') + '</div>';
    }
    window.scrollTo(0, 0);
  }
  function openPath(id) {
    var i = pIndex(id); if (i < 0) return;
    cur = P[i]; selN = null; round = null; qz = null; view = 'path';
    hub.hidden = true; bar.hidden = false; body.hidden = false;
    back.textContent = '‹ ' + (grp && grp.ids.length > 1 ? grp.name : T('Stoffwechsel'));
    setMode(mode); window.scrollTo(0, 0);
  }
  hub.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-g],[data-p],[data-hb]') : null; if (!t) return;
    if (t.hasAttribute('data-hb')) { showHub('root'); return; }
    if (t.hasAttribute('data-g')) {
      grp = GROUPS.filter(function (g) { return g.id === t.getAttribute('data-g'); })[0];
      if (grp.ids.length === 1) openPath(grp.ids[0]); else showHub('grp');
      return;
    }
    openPath(t.getAttribute('data-p'));
  });
  back.addEventListener('click', function () { if (grp && grp.ids.length > 1) showHub('grp'); else showHub('root'); });
  window.addEventListener('hchange', function () { svgC = {}; if (!document.getElementById('view-path').hidden && view === 'path') render(); });
  window.PathUI = { _r: function () { return round; }, open: function () { if (!built) { built = true; showHub('root'); } }, count: P.length };
})();
