/* Gemeinsame Bedienung aller Animationen: großer Play-Button in der Mitte, Tippen aufs Bild pausiert.
   Die Animationen der Zellatmung beginnen mit einem Zoom vom Mitochondrium zum Ort des Prozesses.
   Dieser Zoom ist Schritt 0 der Animation: Zurückspulen an den Anfang zeigt ihn wieder. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var NS = 'http://www.w3.org/2000/svg';
  var tr = { 'Vollbild': 'Full screen', 'Ton aus': 'Sound off', 'Ton an': 'Sound on', 'Zeitleiste': 'Timeline', 'Abspielen': 'Play', 'Vollbild beenden': 'Exit full screen', 'Animation abspielen': 'Play animation', 'Ort des Prozesses': 'Location of the process', 'Wo findet das statt?': 'Where does this happen?',
    'Die Glykolyse läuft im <b>Cytosol</b> ab, außerhalb des Mitochondriums. Die Kamera zoomt dorthin.': 'Glycolysis takes place in the <b>cytosol</b>, outside the mitochondrion. The camera zooms there.',
    'Die Pyruvat-Dehydrogenase sitzt in der <b>Matrix</b>, dem Innenraum des Mitochondriums. Die Kamera zoomt dorthin.': 'Pyruvate dehydrogenase sits in the <b>matrix</b>, the interior of the mitochondrion. The camera zooms there.',
    'Der Citratzyklus läuft in der <b>Matrix</b> des Mitochondriums ab. Die Kamera zoomt dorthin.': 'The citric acid cycle takes place in the <b>matrix</b> of the mitochondrion. The camera zooms there.',
    'Die Atmungskette sitzt in der <b>inneren Membran</b>, vor allem in den Cristae. Die Kamera zoomt auf die Membran.': 'The respiratory chain sits in the <b>inner membrane</b>, mainly in the cristae. The camera zooms onto the membrane.' };
  if (window.I18N && I18N.add) I18N.add(tr);

  function attach(box, api) {
    var s0 = api.set; api.set = function (p) { s0(p); if (!p && box._vo) box._vo.stop(); };
    var stage = box.querySelector('.pa-stage'); if (!stage) return;
    var old = stage.querySelector('.pa-big'); if (old) old.remove();
    var big = document.createElement('button');
    big.type = 'button'; big.className = 'pa-big'; big.setAttribute('aria-label', T('Animation abspielen'));
    big.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.6v12.8L19 12z"/></svg>';
    stage.appendChild(big);
    timeline(box, stage, api);
    fullscreen(box, stage);
    function sync() { var p = api.playing(); big.hidden = p; }
    stage.addEventListener('click', function (e) { e.stopPropagation(); api.set(!api.playing()); sync(); });
    box.addEventListener('click', function () { setTimeout(sync, 0); });
    box.addEventListener('input', function () { setTimeout(sync, 0); });
    sync(); box._sync = sync;
  }
  /* Sprecher-Erklärung: eine Audiodatei pro Abschnitt (0 = Einleitung beim Zoom, dann je Schritt) */
  var SKEY = 'biomotion-sound-v1';
  function soundOn() { try { return localStorage.getItem(SKEY) !== '0'; } catch (e) { return true; } }
  PA.voice = function (base, durs) {
    var els = [], cur = null, tmr = null, t0 = 0, ov = window.__voOv && window.__voOv[base]; /* Langvideo: einzelne Sätze ersetzen */
    if (ov) { durs = durs.slice(); Object.keys(ov).forEach(function (k) { durs[k] = ov[k][1]; }); }
    function el(k) { if (!els[k]) { els[k] = new Audio(ov && ov[k] ? ov[k][0] : 'audio/' + base + '-' + (k < 10 ? '0' : '') + k + '.mp3'); els[k].preload = 'auto'; } return els[k]; }
    var vo = {
      d: durs,
      on: soundOn,
      play: function (k, delay) {
        vo.stop(); if (!soundOn() || !durs[k]) return;
        tmr = setTimeout(function () {
          var a = el(k); cur = a; t0 = performance.now();
          try { a.currentTime = 0; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
          (window.__voLog = window.__voLog || []).push([k, performance.timeOrigin + performance.now()]);
        }, delay || 0);
      },
      left: function (k) { return cur ? Math.max(0, durs[k] * 1000 - (performance.now() - t0)) : durs[k] * 1000; },
      /* ms seit Ende des laufenden Satzes (negativ, solange er noch läuft oder noch nicht begonnen hat) */
      ago: function (k) { return cur ? (performance.now() - t0) - durs[k] * 1000 : -durs[k] * 1000; },
      stop: function () { clearTimeout(tmr); if (cur) { try { cur.pause(); } catch (e) {} } cur = null; }
    };
    for (var k = 0; k < durs.length; k++) el(k);
    return vo;
  };
  var IC_SON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var IC_SOFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  /* Zeitleiste wie bei Videos: direkt unter dem Bild, mit Abspielknopf, Kapitelmarken (Schritte) und Vollbild.
     Sie ersetzt die Schritt-Knöpfe. Jede Engine liefert box._tl (Sekunden) oder einen Regler #pa-r. */
  var IC_PL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13L18.5 12z"/></svg>';
  var IC_PA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/></svg>';
  var SPD = 0.35;
  function adapter(box) {
    var r = box.querySelector('#pa-r'), e = box._tl, Z = box._tlZ;
    var base = e ? e : r ? {
      total: function () { return parseFloat(r.max) / SPD; },
      pos: function () { return parseFloat(r.value) / SPD; },
      ch: function () { return box._tlCh ? box._tlCh().map(function (x) { return x / SPD; }) : []; },
      seek: function (sec) { r.value = Math.max(0, Math.min(parseFloat(r.max), sec * SPD)); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }
    } : null;
    if (!base) return null;
    if (!Z) return base;
    /* vorgeschalteter Zoom als erstes Kapitel */
    return {
      total: function () { return Z.len + base.total(); },
      pos: function () { return Z.on() ? Math.min(Z.len, Z.el()) : Z.len + base.pos(); },
      ch: function () { return [Z.len].concat(base.ch().map(function (x) { return x + Z.len; })); },
      seek: function (sec, force, playing) {
        if (sec < Z.len) { if (!Z.on() || force) { Z.enter(); if (playing) Z.play(); } return; }
        if (Z.on()) { Z.leave(); base.seek(sec - Z.len, true); if (playing) Z.resume(); return; }
        base.seek(sec - Z.len, force);
      }
    };
  }
  function timeline(box, stage, api) {
    var pa = box.querySelector('.pa'), old = box.querySelector('.pa-bar'); if (old) old.remove();
    var tl = adapter(box); if (!tl || !pa) return;
    pa.classList.add('has-bar');
    var bar = document.createElement('div'); bar.className = 'pa-bar';
    bar.innerHTML = '<button type="button" class="pa-bp"></button><div class="pa-tl" role="slider" tabindex="0" aria-label="' + T('Zeitleiste') + '"><div class="pa-tr"><div class="pa-tf"></div></div><div class="pa-tk"></div></div>';
    stage.parentNode.insertBefore(bar, stage.nextSibling);
    if (box._vo) {
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'pa-snd';
      var paint = function () { var on = soundOn(); sb.innerHTML = on ? IC_SON : IC_SOFF; sb.setAttribute('aria-label', T(on ? 'Ton aus' : 'Ton an')); };
      paint(); bar.appendChild(sb);
      sb.addEventListener('click', function (e) { e.stopPropagation(); var on = !soundOn(); try { localStorage.setItem(SKEY, on ? '1' : '0'); } catch (x) {} if (!on) box._vo.stop(); paint(); });
    }
    var bp = bar.querySelector('.pa-bp'), tlEl = bar.querySelector('.pa-tl'), tr2 = bar.querySelector('.pa-tr'), tf = bar.querySelector('.pa-tf'), tk = bar.querySelector('.pa-tk'), drag = false, df = 0;
    function marks() {
      [].forEach.call(tr2.querySelectorAll('.pa-tm'), function (m) { m.remove(); });
      var T0 = tl.total(); tl.ch().forEach(function (c) { var m = document.createElement('i'); m.className = 'pa-tm'; m.style.left = (100 * c / T0) + '%'; tr2.appendChild(m); });
    }
    marks();
    function setF(f) { f = Math.max(0, Math.min(1, f)); tf.style.width = (f * 100) + '%'; tk.style.left = (f * 100) + '%'; tlEl.setAttribute('aria-valuenow', Math.round(f * 100)); }
    var lastP = null;
    function loop() {
      if (!box.isConnected) return;
      if (!drag) setF(tl.pos() / tl.total());
      var p = api.playing(); if (p !== lastP) { lastP = p; bp.innerHTML = p ? IC_PA : IC_PL; bp.setAttribute('aria-label', T(p ? 'Pause' : 'Abspielen')); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    bp.addEventListener('click', function (e) { e.stopPropagation(); api.set(!api.playing()); if (box._sync) box._sync(); });
    function fAt(e) { var rc = tr2.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)); }
    function go(f, force) { tl.seek(f * tl.total() * 0.9999, force, api.playing()); if (box._sync) setTimeout(box._sync, 0); }
    tlEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); drag = true; tlEl.classList.add('drag'); try { tlEl.setPointerCapture(e.pointerId); } catch (x) {} df = fAt(e); setF(df); go(df, false); });
    tlEl.addEventListener('pointermove', function (e) { if (!drag) return; df = fAt(e); setF(df); go(df, false); });
    function end() { if (!drag) return; drag = false; tlEl.classList.remove('drag'); go(df, true); }
    tlEl.addEventListener('pointerup', end); tlEl.addEventListener('pointercancel', end);
    tlEl.addEventListener('click', function (e) { e.stopPropagation(); });
    tlEl.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0; if (!d) return; e.preventDefault();
      var p = Math.max(0, Math.min(tl.total() - 0.01, tl.pos() + d)); tl.seek(p, true, api.playing());
    });
    box._tlMarks = marks;
  }
  /* Vollbild: die Animation füllt den Bildschirm, Hochformat-Animationen bekommen dort ein entzerrtes 9:16-Layout */
  var IC_FS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  var IC_EX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
  function fullscreen(box, stage) {
    var old = box.querySelector('.pa-fsb'); if (old) old.remove();
    var b = document.createElement('button'), pa = box.querySelector('.pa'), on = false, poll = null;
    b.type = 'button'; b.className = 'tbtn pa-fsb'; b.innerHTML = IC_FS; b.setAttribute('aria-label', T('Vollbild')); b.title = T('Vollbild');
    b.className = 'pa-fsb pa-fso'; stage.appendChild(b); /* immer sichtbar: unten rechts im Bild, wie bei Videos */
    function asvg() { return stage.querySelector('svg:not(.pa-zoom):not([aria-hidden])') || stage.querySelector('svg'); }
    function fit() {
      stage.style.width = ''; stage.style.height = ''; stage.style.flex = '';
      if (!on) return;
      var sv = asvg(), vb = (sv.getAttribute('viewBox') || '0 0 360 640').split(/\s+/).map(Number), A = vb[2] / vb[3];
      var r = stage.getBoundingClientRect(), w = Math.min(r.width, r.height * A);
      stage.style.flex = '0 0 auto'; stage.style.width = Math.floor(w) + 'px'; stage.style.height = Math.floor(w / A) + 'px';
    }
    function set(v) {
      on = v; pa.classList.toggle('pa-full', on); document.body.classList.toggle('pa-fs-open', on);
      b.innerHTML = on ? IC_EX : IC_FS; b.setAttribute('aria-label', T(on ? 'Vollbild beenden' : 'Vollbild'));
      if (box._onFull) box._onFull(on);
      fit();
      if (box._zoomRefit) box._zoomRefit();
      clearInterval(poll);
      if (on) poll = setInterval(function () { if (!box.isConnected) { document.body.classList.remove('pa-fs-open'); clearInterval(poll); } }, 800);
    }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!on); });
    window.addEventListener('resize', function () { if (on && box.isConnected) fit(); });
    document.addEventListener('keydown', function (e) { if (on && e.key === 'Escape' && box.isConnected) set(false); });
  }
  function btnApi(box, id) {
    var b = function () { return box.querySelector('#' + id); };
    return {
      playing: function () { var x = b(); return !!x && x.textContent === T('Pause'); },
      set: function (p) { var x = b(); if (x && (x.textContent === T('Pause')) !== p) x.click(); }
    };
  }
  function wrap(name, id) {
    var orig = PA[name]; if (!orig) return;
    PA[name] = function (box, cb) { orig(box, cb); var api = btnApi(box, id); api.set(false); attach(box, api); };
  }

  /* ---------- Zoom-Schritt für die Zellatmung ---------- */
  var INTRO = {
    mountGly: { cx: 290, cy: 104, w: 110, ls: [290, 128, 300], glc: true, d: 'Die Glykolyse läuft im <b>Cytosol</b> ab, außerhalb des Mitochondriums. Die Kamera zoomt dorthin.' },
    mountPdh: { cx: 64, cy: 290, w: 40, lab: [64, 280, 'Matrix'], d: 'Die Pyruvat-Dehydrogenase sitzt in der <b>Matrix</b>, dem Innenraum des Mitochondriums. Die Kamera zoomt dorthin.' },
    mountTca: { cx: 60, cy: 292, w: 36, lab: [60, 283, 'Matrix'], d: 'Der Citratzyklus läuft in der <b>Matrix</b> des Mitochondriums ab. Die Kamera zoomt dorthin.' },
    mountLr: { cx: 180, cy: 268, w: 30, world: 'chl', lab: [180, 255, 'Thylakoidmembran'], d: 'Die Lichtreaktion läuft an der <b>Thylakoidmembran</b> im Chloroplasten ab. Die Kamera zoomt auf eine Membran im Granum.' },
    mountCal: { cx: 52, cy: 296, w: 40, world: 'chl', lab: [52, 287, 'Stroma'], d: 'Der Calvin-Zyklus läuft im <b>Stroma</b> ab, dem Innenraum des Chloroplasten. Die Kamera zoomt dorthin.' },
    mountEtc: { cx: 200, cy: 220.3, w: 28, d: 'Die Atmungskette sitzt in der <b>inneren Membran</b>, vor allem in den Cristae. Die Kamera zoomt auf die Membran.' }
  };
  function mk(tag, a, p) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

  function withZoom(box, cfg, anim) {
    var stage = box.querySelector('.pa-stage'), asvg = stage.querySelector('svg'), steps = box.querySelector('#pa-steps');
    var A, C0, C1;
    function cam(cx, cy, w) { var h = w / A; return [cx - w / 2, cy - h / 2, w, h]; }
    function cams() {
      var vb = (asvg.getAttribute('viewBox') || '0 0 720 592').split(/\s+/).map(Number); A = vb[2] / vb[3];
      C0 = A >= 1 ? cam(180, 262, 384) : cam(180, 250, 372); C1 = cam(cfg.cx, cfg.cy, cfg.w * (A < 0.7 ? 0.86 : 1));
      /* Querformat (Langvideo): ganze Zelle mit Platz für die Frage oben; Ziel mittig, dort steht das Namensfeld der Szene */
      if (window.__LS && A > 1.5) { C0 = cam(180, cfg.world === 'chl' ? 256 : 226, 580); if (cfg.ls) C1 = cam(cfg.ls[0], cfg.ls[1], cfg.ls[2]); }
    }
    cams();
    /* Überlagerte Welt-Zeichnung */
    var z = mk('svg', { class: 'pa-zoom', viewBox: C0.join(' '), preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
    stage.insertBefore(z, stage.firstChild.nextSibling);
    /* Chloroplast: Kamerafahrt vom echten Blatt über ein Mikroskopbild der Blattzellen in den gezeichneten Chloroplasten.
       Die Fotos stehen aufrecht; der Chloroplast im Mikroskopbild liegt schräg, darum dreht sich die Szene beim Hineinfahren. */
    var MAC = cfg.world === 'chl' && !window.__LF ? { P: [180, 292], rot: 44 } : null, root = z;
    if (MAC) {
      MAC.rw = mk('g', {}, z);
      MAC.cells = mk('image', { href: 'img/cells.webp', width: 1600, height: 1600, transform: 'translate(180 292) scale(3.514) translate(-943.75 -684.4)', preserveAspectRatio: 'none' }, MAC.rw);
      MAC.bg = mk('rect', { x: -30000, y: -30000, width: 60000, height: 60000, fill: '#EEF5E6' }, MAC.rw);
      MAC.dw = mk('g', { transform: 'rotate(' + (-MAC.rot) + ' 180 292)' }, MAC.rw);
      MAC.leaf = mk('g', {}, MAC.rw);
      mk('image', { href: 'img/leaf.webp', width: 1600, height: 1600, transform: 'translate(180 292) scale(4.224) translate(-900 -780)', preserveAspectRatio: 'none' }, MAC.leaf);
      MAC.Cs = [180 + (800 - 900) * 4.224, 292 + (800 - 780) * 4.224];
      root = MAC.dw;
    }
    var wl = (cfg.world === 'chl' && PA.chlWorld ? PA.chlWorld : PA.ovWorld)(root);
    if (MAC) {
      var bgr = MAC.dw.querySelector('rect[width="1160"]'); if (bgr) bgr.style.display = 'none';
      /* Name über dem gezeichneten Chloroplasten, solange die Kamera ihn ganz zeigt */
      MAC.lab = mk('text', { x: 180, y: 192, 'text-anchor': 'middle', class: 'pa-chl' }, MAC.dw); MAC.lab.textContent = T('Chloroplast'); MAC.lab.style.opacity = 0;
    }
    function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    /* s = 0 … 1: Blatt (langsam näher) → Zellen → Chloroplast; danach steht die Kamera genau auf C0 */
    function macro(s) {
      var wE = C0[2], Ws = Math.min(3750, 6500 * A), w;
      /* Stützpunkte (Zeit → Bildbreite, logarithmisch): Blatt kurz, dann ruhig durch die Zellen, damit man die echten Chloroplasten erkennt */
      var K = [[0, Ws], [0.24, 0.8 * Ws], [0.36, Math.min(0.48 * Ws, 1850)], [0.66, Math.min(0.32 * Ws, 1180)], [1, wE]], j = 0;
      while (j < K.length - 2 && s > K[j + 1][0]) j++;
      var u = Math.max(0, Math.min(1, (s - K[j][0]) / (K[j + 1][0] - K[j][0]))), la = Math.log(K[j][1]), lb = Math.log(K[j + 1][1]);
      /* Steigungen an den Stützpunkten (Mittelwert der Nachbarn), am Ende 0: die Fahrt läuft weich, ohne Ruck an den Punkten */
      function sl(i) { if (i === 0 || i === K.length - 1) return 0; var d0 = (Math.log(K[i][1]) - Math.log(K[i - 1][1])) / (K[i][0] - K[i - 1][0]), d1 = (Math.log(K[i + 1][1]) - Math.log(K[i][1])) / (K[i + 1][0] - K[i][0]); return (d0 + d1) / 2; }
      var h = K[j + 1][0] - K[j][0], m0 = sl(j) * h, m1 = sl(j + 1) * h, u2 = u * u, u3 = u2 * u;
      w = Math.exp((2 * u3 - 3 * u2 + 1) * la + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * lb + (u3 - u2) * m1);
      if (s >= 1) w = wE;
      var f = Ws > wE ? (w - wE) / (Ws - wE) : 0, ce = [C0[0] + C0[2] / 2, C0[1] + C0[3] / 2];
      var cx = ce[0] + (MAC.Cs[0] - ce[0]) * f, cy = ce[1] + (MAC.Cs[1] - ce[1]) * f;
      setVB(cam(cx, cy, w));
      MAC.leaf.style.opacity = (1 - sm((0.64 * Ws - w) / (0.14 * Ws))).toFixed(3);
      MAC.dw.style.opacity = sm((1080 - w) / 420).toFixed(3); MAC.bg.style.opacity = sm((900 - w) / 380).toFixed(3);
      if (MAC.lab) MAC.lab.style.transition = 'none', MAC.lab.style.opacity = wl.lab.classList.contains('on') ? 0 : sm((720 - w) / 260).toFixed(3);
      MAC.cells.style.opacity = s >= 1 ? 0 : 1;
      var th = MAC.rot * sm((1250 - w) / (1250 - wE)); if (s >= 1) th = MAC.rot;
      MAC.rw.setAttribute('transform', 'rotate(' + th.toFixed(2) + ' 180 292)');
    }
    if (MAC) { var zd0 = box._zd; box._zd = function () { var v = typeof zd0 === 'function' ? zd0() : 500; return window.__SHORT ? v : v >= 2600 ? v + 800 : 4800; }; MAC.D = function () { var v = zdel(); return window.__SHORT || (v >= 2600 && v !== 4800) ? v : 3400; }; }
    if (cfg.glc) {
      var g = mk('g', { transform: 'translate(290 128)' }, z);
      mk('ellipse', { rx: 30, ry: 19, fill: '#D6ECFA', stroke: '#2B7BB0', 'stroke-width': 2 }, g);
      var t = mk('text', { y: 0, 'text-anchor': 'middle', class: 'ov3c', fill: '#17506F' }, g); t.textContent = T('Glucose');
      for (var i = 0; i < 6; i++) mk('circle', { cx: -12.5 + i * 5, cy: 8, r: 2, fill: '#1E293B' }, g);
    }
    if (cfg.lab) { var zl = mk('text', { x: cfg.lab[0], y: cfg.lab[1], 'text-anchor': 'middle', class: 'pa-zl', 'font-size': (cfg.w / 17).toFixed(2), 'stroke-width': (cfg.w / 160).toFixed(2) }, z); zl.textContent = T(cfg.lab[2]); zl.style.fontSize = (cfg.w / 17).toFixed(2) + 'px'; }
    /* Schritt-Knopf „Ort“ vor Schritt 1 */
    var zb = document.createElement('button');
    zb.type = 'button'; zb.className = 'pa-zb'; zb.setAttribute('aria-label', T('Ort des Prozesses'));
    zb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    steps.insertBefore(zb, steps.firstChild);
    var on = false, zooming = false, raf = null, tmr = null, saved = null, cap = { n: box.querySelector('#pa-n'), t: box.querySelector('#pa-t'), d: box.querySelector('#pa-d') };

    function setVB(v) { z.setAttribute('viewBox', v.join(' ')); }
    function enter() {
      box._zooming = true;
      if (box._capG && box._capG.parentNode) box._capG.parentNode.removeChild(box._capG); box._capG = null;
      var ocl = stage.querySelector('.pa-capl'); if (ocl) ocl.parentNode.removeChild(ocl);
      cancelAnimationFrame(raf); clearTimeout(tmr); zooming = false;
      anim.set(false);
      var first = steps.querySelector('[data-s="0"]'); if (first) first.click();
      if (!on) {
        saved = { n: cap.n.innerHTML, t: cap.t.innerHTML, d: cap.d.innerHTML, cur: [].map.call(steps.querySelectorAll('[data-s]'), function (b) { return b.getAttribute('aria-current'); }) };
      }
      on = true;
      cap.n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" class="pa-nz"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
      cap.t.textContent = T('Wo findet das statt?'); cap.d.innerHTML = T(cfg.d);
      [].forEach.call(steps.querySelectorAll('[data-s]'), function (b) { b.setAttribute('aria-current', 'false'); });
      zb.setAttribute('aria-current', 'step');
      cams(); z.classList.add('nt'); z.classList.remove('zoomed'); z.style.opacity = 1; setVB(C0); if (MAC) macro(0); else wl.lab.classList.add('on'); void z.getBoundingClientRect(); z.classList.remove('nt');
      if (box._sync) box._sync();
    }
    function leave(playAfter) {
      box._zooming = false;
      cancelAnimationFrame(raf); clearTimeout(tmr); zooming = false;
      if (!on) { if (playAfter) anim.set(true); return; }
      on = false;
      z.style.opacity = 0;
      if (saved) {
        cap.n.innerHTML = saved.n; cap.t.innerHTML = saved.t; cap.d.innerHTML = saved.d;
        [].forEach.call(steps.querySelectorAll('[data-s]'), function (b, i) { b.setAttribute('aria-current', saved.cur[i] || 'false'); });
      }
      zb.setAttribute('aria-current', 'false');
      if (playAfter) anim.set(true);
      if (box._sync) box._sync();
    }
    var zt0 = 0;
    function zdel() { return typeof box._zd === 'function' ? box._zd() : 500; }
    function zoom() {
      if (zooming) return; zooming = true; cams(); zt0 = performance.now(); if (box._vo) box._vo.play(0, 0);
      /* Einleitungsfrage Wort für Wort einblenden, solange die Übersicht noch steht */
      var LF = window.__LF || null, cp = LF && 'cap' in LF ? LF.cap : typeof box._cap === 'function' ? box._cap() : null, capG = null;
      /* Langvideo: ohne sichtbaren Zoom direkt in der Szene; die Zeiten nach dem Zoom bleiben gleich, nur um die weggelassene Frage (LF.q) verschoben */
      var mSv = stage.querySelector('#pa-svg');
      if (LF && LF.hide) { z.style.transition = 'none'; z.style.opacity = 0; if (mSv) { mSv.style.transition = 'opacity .45s ease'; mSv.style.opacity = 0; } } /* Szene erst zeigen, wenn sie in ihrem Startzustand ist */
      if (cp && z.animate) {
        var cl = stage.querySelector('.pa-capl'); if (cl) cl.parentNode.removeChild(cl);
        var vb = z.getAttribute('viewBox').split(/[ ,]+/).map(Number), uu = vb[2] / 360, host = z;
        if (cp.sub || cp.end || MAC) { /* eigene Ebene: der Text bleibt über das Ende des Zooms hinaus stehen */
          var sw = stage.clientWidth || 360, sh = stage.clientHeight || 640, VW0 = sw > sh * 1.5 ? 640 : 360; vb = [0, 0, VW0, VW0 * sh / sw]; uu = 1;
          host = mk('svg', { class: 'pa-capl', viewBox: vb.join(' '), preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }); stage.appendChild(host);
        }
        capG = mk('g', { class: 'pa-zcap' }, host);
        var layout = function (W, T, hi, g, size, yf) {
          var fs = size * uu, lh = fs * 1.26, maxW = (vb[2] > 600 && uu === 1 ? 560 : 300) * uu, sp = fs * 0.26, ws = [], lines = [[]], lw = [0];
          W.forEach(function (w, j) {
            var t = mk('text', { 'font-size': fs.toFixed(2), 'stroke-width': (fs / 7.75).toFixed(2), class: j >= hi ? 'hi' : '' }, g); t.textContent = w;
            var wl = t.getComputedTextLength ? t.getComputedTextLength() : w.length * fs * 0.55, L = lines.length - 1;
            if (lw[L] > 0 && lw[L] + sp + wl > maxW) { lines.push([]); lw.push(0); L++; }
            lines[L].push([t, wl]); lw[L] += (lw[L] > 0 ? sp : 0) + wl; ws.push(t);
          });
          var y0 = vb[1] + vb[3] * (yf || (vb[2] > 600 && uu === 1 ? 0.13 : 0.165));
          lines.forEach(function (ln, L) { var x = vb[0] + vb[2] / 2 - lw[L] / 2; ln.forEach(function (q) { q[0].setAttribute('x', x.toFixed(2)); q[0].setAttribute('y', (y0 + L * lh).toFixed(2)); x += q[1] + sp; }); });
          ws.forEach(function (t, j) { t.style.opacity = 0; t.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { delay: Math.max(0, T[j] * 1000 - 60), duration: 340, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'both' }); });
        };
        var q1 = mk('g', {}, capG); layout(cp.w, cp.t, cp.hi, q1, 31);
        if (cp.sub) {
          /* Frage geht, sobald der nächste Satz beginnt; der Satz erscheint Wort für Wort genau zum Sprecher */
          q1.animate([{ opacity: 1 }, { opacity: 0 }], { delay: cp.sub.t[0] * 1000 - 260, duration: 220, fill: 'both' });
          var q2 = mk('g', {}, capG); layout(cp.sub.w, cp.sub.t, 99, q2, 25, cp.sub.y);
          capG.animate([{ opacity: 1 }, { opacity: 0 }], { delay: cp.sub.end * 1000, duration: 400, fill: 'both' });
        } else capG.animate([{ opacity: 1 }, { opacity: 0 }], { delay: cp.end ? cp.end * 1000 : zdel() + 150, duration: 400, fill: 'both' });
      }
      /* Kleine Kapseln, die zum Satz kurz aufploppen und wieder verschwinden (z. B. ATP nach dem Zoom) */
      var ppL = typeof box._pops === 'function' ? box._pops() : null;
      (Array.isArray(ppL) ? ppL : [ppL]).forEach(function (pp) { if (pp && z.animate) {
        var hl = stage.querySelector('.pa-capl'), sw2 = stage.clientWidth || 360, sh2 = stage.clientHeight || 640, VH = 360 * sh2 / sw2;
        if (!hl) { hl = mk('svg', { class: 'pa-capl', viewBox: '0 0 360 ' + VH, preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }); stage.appendChild(hl); }
        var pg = mk('g', {}, hl);
        pp.pos.forEach(function (q, j) {
          var o = mk('g', { transform: 'translate(' + (q[0] * 360).toFixed(1) + ' ' + (q[1] * VH).toFixed(1) + ')' }, pg), a2 = mk('g', {}, o);
          /* gleiche Kapsel wie in der Animation selbst (Größe auf die Ebene umgerechnet) */
          var k2 = pp.k || 1, pw = (pp.w || 50) * k2, ph2 = (pp.h || 24) * k2, pf = (pp.fs || 13) * k2;
          var rr = mk('rect', { x: -pw / 2, y: -ph2 / 2, width: pw, height: ph2, rx: ph2 / 2 }, a2); rr.style.fill = pp.fill || '#B7791F'; if (pp.stroke) { rr.style.stroke = pp.stroke; rr.style.strokeWidth = 1.6; }
          var tt2 = mk('text', { y: (pf * 0.35).toFixed(2), 'text-anchor': 'middle' }, a2); tt2.textContent = pp.label;
          tt2.style.fill = pp.ink || '#fff'; tt2.style.fontSize = pf.toFixed(2) + 'px'; tt2.style.fontWeight = 700; tt2.style.fontFamily = 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif'; tt2.style.stroke = 'none';
          a2.style.opacity = 0;
          a2.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { delay: Math.max(0, pp.t[j] - (LF && LF.q || 0)) * 1000, duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' });
          a2.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6)' }], { delay: Math.max(0, pp.out + j * 0.05 - (LF && LF.q || 0)) * 1000, duration: 320, easing: 'ease-in', fill: 'forwards' });
        });
      } });
      box._capG = capG;
      var t0 = null, ts0 = null, ms = box._zms || 2200, go = false, xf = false;
      function fr(ts) {
        if (!box.isConnected || !zooming) return; if (t0 == null) t0 = ts + zdel() - (LF && LF.q ? LF.q * 1000 : 0); /* kurzer Moment Ruhe vor dem Zoom (mit Sprecher: bis „In der Matrix“) */
        if (MAC && !go) {
          if (ts0 == null) ts0 = ts; var sD = MAC.D(), s = (ts - ts0) / sD; macro(Math.min(1, s));
          if (s >= 1 && ts < t0 - 300) wl.lab.classList.add('on'); /* ohne Sprecher: kurz die Beschriftung zeigen */
          if (ts < t0) { raf = requestAnimationFrame(fr); return; }
          macro(1);
        }
        if (!go && ts >= t0) { go = true; wl.lab.classList.remove('on'); z.classList.add('zoomed'); if (MAC && MAC.lab) { MAC.lab.style.transition = 'opacity .5s'; MAC.lab.style.opacity = 0; } }
        var k = Math.max(0, Math.min(1, (ts - t0) / ms)), q = ease(k), v = [], j;
        for (j = 0; j < 4; j++) v[j] = C0[j] + (C1[j] - C0[j]) * q;
        setVB(v);
        /* Überblenden: die Szene erscheint schon während der Kamerafahrt (kein harter Schnitt am Ende) */
        if (box._zx && !xf && k >= box._zx) { xf = true; z.style.opacity = 0; }
        if (k < 1) raf = requestAnimationFrame(fr);
        else tmr = setTimeout(function () {
          if (!box.isConnected || !zooming) return;
          if (mSv) mSv.style.opacity = '';
          /* 0,8 s Ruhe: der erste Schritt ist schon zu sehen, bevor die Animation losläuft */
          if (box._startDelayed) { var rest = box._rest || 800, wait = box._vo && box._vo.on() ? Math.max(rest, box._vo.left(0) + 250) + 500 : rest; leave(false); box._startDelayed(wait); if (box._sync) box._sync(); }
          else { leave(false); tmr = setTimeout(function () { if (box.isConnected) anim.set(true); if (box._sync) box._sync(); }, 800); }
        }, box._zx ? 0 : 250);
      }
      raf = requestAnimationFrame(fr);
    }
    /* Zurück an den Anfang: ‹ auf Schritt 1 oder der Ort-Knopf zeigen den Zoom wieder */
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b === zb) { e.stopPropagation(); enter(); return; }
      if (b.id === 'pa-prev' && !on) {
        var first = steps.querySelector('[data-s="0"]'), r = box.querySelector('#pa-r');
        if (first && first.getAttribute('aria-current') === 'step' && (!r || parseFloat(r.value) < 1.2)) { e.stopPropagation(); enter(); }
        return;
      }
      if (on && (b.hasAttribute('data-s') || b.id === 'pa-next')) { var wasZ = zooming; leave(false); if (b.id === 'pa-next') { e.stopPropagation(); if (wasZ) anim.set(true); } }
      if (on && b.id === 'pa-play') { e.stopPropagation(); zoom(); if (box._sync) setTimeout(box._sync, 0); }
    }, true);
    box.addEventListener('input', function () { if (on) leave(false); }, true);
    enter();
    box._tlZ = { get len() { return (zdel() + 2450) / 1000; }, on: function () { return on; }, el: function () { return zooming ? (performance.now() - zt0) / 1000 : 0; },
      enter: enter, play: function () { zoom(); }, leave: function () { leave(false); }, resume: function () { anim.set(true); } };
    box._zoomRefit = function () { if (on && !zooming) enter(); else { cams(); if (on) setVB(C1); } };
    return {
      playing: function () { return on ? zooming : anim.playing(); },
      set: function (p) {
        if (on) { if (p) zoom(); else { cancelAnimationFrame(raf); clearTimeout(tmr); zooming = false; } }
        else anim.set(p);
      }
    };
  }

  ['mount', 'mountCalvin', 'mountOv', 'mountBo'].forEach(function (n) { wrap(n, n === 'mountOv' ? 'ov-play' : 'pa-play'); });
  Object.keys(INTRO).forEach(function (n) {
    var orig = PA[n]; if (!orig) return;
    PA[n] = function (box, cb) {
      orig(box, cb);
      var anim = btnApi(box, 'pa-play'); anim.set(false);
      attach(box, PA.ovWorld ? withZoom(box, INTRO[n], anim) : anim);
    };
  });
})();
