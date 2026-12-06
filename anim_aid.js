/* Verständnishilfen für alle Animationen: Fokus (Rest abgedunkelt) mit Beschriftung am Objekt, Ein-Satz-Schlagzeile,
   Überblick/Detail-Modus, Live-Bilanz, Merksatz und "Was ist neu?"-Hervorhebung. Setzt sich von außen auf die fertig aufgebauten Animationen. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var KEY = 'strukturformel-animview-v1';
  var view = 'detail'; try { view = localStorage.getItem(KEY) === 'overview' ? 'overview' : 'detail'; } catch (e) {}

  function tca(k) { var a = (45 * k + 22.5) * Math.PI / 180, x = 360 + 190 * Math.sin(a), y = 300 - 190 * Math.cos(a); return [Math.max(10, x - 110), Math.max(30, y - 90), 220, 180]; }
  /* f = Fokus [x, y, Breite, Höhe] im Koordinatensystem der Zeichnung, a = Name am Objekt, h = Schlagzeile, c = Zählerstand nach dem Schritt */
  var D = {
    gly: {
      cnt: [['ATP verbraucht', '#C0561F'], ['ATP gebildet', '#C0561F'], ['NADH', '#2E9E5B'], ['Pyruvat', '#4A5A66']],
      key: 'Merke: 1 Glucose (C₆) → 2 Pyruvat (C₃), netto 2 ATP und 2 NADH.',
      s: [
        { f: [60, 66, 600, 140], a: 'Hexokinase', h: 'Glucose wird mit ATP „aufgeladen“ und zu Fructose-6-phosphat umgebaut.', c: [1, 0, 0, 0] },
        { f: [60, 158, 600, 100], a: 'PFK-1', h: 'Ein zweites ATP wird investiert.', c: [2, 0, 0, 0] },
        { f: [60, 205, 600, 100], a: 'Aldolase', h: 'Das C₆ wird in zwei C₃ gespalten.', c: [2, 0, 0, 0] },
        { f: [60, 250, 600, 95], a: 'GAP-Dehydrogenase', h: 'Hier entsteht das erste NADH.', c: [2, 0, 2, 0] },
        { f: [60, 295, 600, 150], a: 'Phosphoglycerat-Kinase', h: 'Erster ATP-Gewinn: Phosphat geht auf ADP.', c: [2, 2, 2, 0] },
        { f: [60, 390, 600, 150], a: 'Pyruvatkinase', h: 'Zweiter ATP-Gewinn, Pyruvat entsteht.', c: [2, 4, 2, 2] },
        { f: null, h: 'Unterm Strich: 2 ATP, 2 NADH, 2 Pyruvat.', c: [2, 4, 2, 2] }
      ]
    },
    pdh: {
      cnt: [['CO₂', '#8E989E'], ['NADH', '#2E9E5B'], ['Acetyl-CoA', '#4A5A66']],
      key: 'Merke: Pyruvat → Acetyl-CoA + CO₂ + NADH. Das ist die Brücke von der Glykolyse zum Citratzyklus.',
      s: [
        { f: [90, 70, 560, 170], a: 'E1 (mit TPP)', h: 'Pyruvat verliert CO₂.', c: [1, 0, 0] },
        { f: [90, 175, 560, 170], a: 'E2 (Liponamid)', h: 'Die C₂-Einheit wird oxidiert und wandert auf Liponamid.', c: [1, 0, 0] },
        { f: [90, 280, 560, 170], a: 'E2 (Coenzym A)', h: 'Acetyl-CoA entsteht.', c: [1, 0, 1] },
        { f: [320, 285, 350, 150], a: 'E3', h: 'Liponamid wird regeneriert, NADH entsteht.', c: [1, 1, 1] },
        { f: null, h: 'Pyruvat wird zu Acetyl-CoA, CO₂ und NADH.', c: [1, 1, 1] }
      ]
    },
    tca: {
      cnt: null,
      key: 'Merke: Acetyl-CoA wird oxidiert. Die Energie steckt in 3 NADH, 1 FADH₂ und 1 GTP, 2 CO₂ gehen verloren.',
      s: [
        { f: tca(0), a: 'Citrat-Synthase', h: 'Acetyl (C₂) und Oxalacetat (C₄) werden zu Citrat (C₆).' },
        { f: tca(1), a: 'Aconitase', h: 'Citrat wird zu Isocitrat umgelagert.' },
        { f: tca(2), a: 'Isocitrat-DH', h: 'Erstes CO₂ geht ab, erstes NADH entsteht.' },
        { f: tca(3), a: 'α-Ketoglutarat-DH', h: 'Zweites CO₂ geht ab, zweites NADH entsteht.' },
        { f: tca(4), a: 'Succinyl-CoA-Synthetase', h: 'GTP entsteht.' },
        { f: tca(5), a: 'Succinat-DH (Komplex II)', h: 'FADH₂ entsteht.' },
        { f: tca(6), a: 'Fumarase', h: 'Wasser wird angelagert.' },
        { f: tca(7), a: 'Malat-DH', h: 'Drittes NADH, Oxalacetat ist zurück.' },
        { f: null, h: 'Pro Acetyl-CoA: 2 CO₂, 3 NADH, 1 FADH₂, 1 GTP.' }
      ]
    },
    etc: {
      cnt: null,
      key: 'Merke: Elektronen fließen abwärts zu O₂, dabei werden Protonen hochgepumpt, und beim Rückfluss entsteht ATP.',
      s: [
        { f: [20, 110, 200, 330], a: 'Komplex I', h: 'NADH gibt Elektronen ab, Komplex I pumpt 4 H⁺.' },
        { f: [140, 130, 230, 200], a: 'Komplex III', h: 'Komplex III pumpt weitere 4 H⁺.' },
        { f: [300, 130, 180, 360], a: 'Komplex IV', h: 'Sauerstoff wird zu Wasser, Komplex IV pumpt 2 H⁺.' },
        { f: [440, 100, 270, 300], a: 'ATP-Synthase', h: 'Der H⁺-Rückfluss treibt die ATP-Bildung an.' },
        { f: [130, 190, 150, 300], a: 'Komplex II', h: 'FADH₂ steigt bei Komplex II ein und pumpt dort kein H⁺.' },
        { f: [440, 100, 270, 300], a: 'ATP-Synthase', h: 'Weniger H⁺, also weniger ATP als bei NADH.' },
        { f: null, h: '1 NADH ≈ 2,5 ATP, 1 FADH₂ ≈ 1,5 ATP.' }
      ]
    },
    ph0: {
      cnt: [['O₂', '#4E9AD6'], ['NADPH', '#2E9E5B'], ['ATP', '#C0561F']],
      key: 'Merke: Licht und Wasser liefern O₂, NADPH und ATP, die Energie für den Calvin-Zyklus.',
      s: [
        { f: [20, 200, 160, 140], a: 'Photosystem II', h: 'Licht regt Photosystem II an.', c: ['0', '0', '0'] },
        { f: [20, 80, 170, 250], a: 'Wasserspaltung', h: 'Wasser wird gespalten, Sauerstoff entsteht.', c: ['½', '0', '0'] },
        { f: [140, 245, 135, 90], a: 'Plastochinon', h: 'Plastochinon nimmt Elektronen und Protonen auf.', c: ['½', '0', '0'] },
        { f: [225, 195, 130, 140], a: 'Cytochrom b₆f', h: 'Cytochrom b₆f pumpt Protonen ins Lumen.', c: ['½', '0', '0'] },
        { f: [380, 195, 150, 140], a: 'Photosystem I', h: 'Photosystem I gibt die Elektronen an Ferredoxin weiter.', c: ['½', '0', '0'] },
        { f: [415, 310, 175, 150], a: 'FNR', h: 'NADPH entsteht.', c: ['½', '1', '0'] },
        { f: [560, 210, 160, 240], a: 'ATP-Synthase', h: 'Der Protonenrückfluss bildet ATP.', c: ['½', '1', '1,3'] },
        { f: null, h: 'Aus Licht und Wasser entstehen O₂, NADPH und ATP.', c: ['½', '1', '1,3'] }
      ]
    },
    ph1: {
      cnt: [['O₂', '#8E989E'], ['NADPH', '#8E989E'], ['ATP', '#C0561F']],
      key: 'Merke: Zyklisch entsteht nur ATP, kein NADPH und kein O₂.',
      s: [
        { f: [380, 150, 160, 190], a: 'Photosystem I', h: 'Nur Photosystem I wird vom Licht angeregt.', c: ['0', '0', '0'] },
        { f: [320, 255, 210, 145], a: 'Ferredoxin → PQ', h: 'Die Elektronen kehren zu Plastochinon zurück.', c: ['0', '0', '0'] },
        { f: [230, 175, 130, 160], a: 'Cytochrom b₆f', h: 'Cytochrom b₆f pumpt Protonen ins Lumen.', c: ['0', '0', '0'] },
        { f: [275, 165, 255, 170], a: 'Plastocyanin', h: 'Die Elektronen laufen im Kreis zurück zu Photosystem I.', c: ['0', '0', '0'] },
        { f: [560, 210, 160, 240], a: 'ATP-Synthase', h: 'Der Protonenrückfluss bildet nur ATP.', c: ['0', '0', '0,9'] },
        { f: null, h: 'Nur ATP: kein NADPH, kein O₂.', c: ['0', '0', '0,9'] }
      ]
    },
    calvin: {
      cnt: [['CO₂ gebunden', '#8E989E'], ['ATP verbraucht', '#C0561F'], ['NADPH verbraucht', '#2E9E5B'], ['G3P Ausgang', '#2A8A47']],
      key: 'Merke: 3 CO₂ + 9 ATP + 6 NADPH → 1 G3P.',
      s: [
        { f: [180, 25, 360, 150], a: 'RubisCO', h: 'CO₂ wird an RuBP gebunden.', c: [3, 0, 0, 0] },
        { f: [380, 130, 260, 220], a: 'Phosphoglycerat-Kinase', h: 'ATP wird verbraucht.', c: [3, 6, 0, 0] },
        { f: [290, 250, 310, 210], a: 'GAP-Dehydrogenase', h: 'NADPH reduziert zu G3P.', c: [3, 6, 6, 0] },
        { f: [30, 250, 360, 270], a: 'Regeneration', h: 'Ein G3P verlässt den Zyklus, fünf bleiben.', c: [3, 6, 6, 1] },
        { f: [50, 90, 330, 260], a: 'Phosphoribulokinase', h: 'RuBP wird zurückgebildet.', c: [3, 9, 6, 1] },
        { f: null, h: '3 CO₂ ergeben 1 G3P.', c: [3, 9, 6, 1] }
      ]
    }
  };

  var EN = {
    'Überblick': 'Overview', 'Detail': 'Detail', 'Ansicht': 'View', 'Bilanz bis hier': 'Totals so far',
    'ATP verbraucht': 'ATP used', 'ATP gebildet': 'ATP made', 'NADH': 'NADH', 'Pyruvat': 'Pyruvate', 'Acetyl-CoA': 'Acetyl-CoA',
    'CO₂ gebunden': 'CO₂ fixed', 'NADPH verbraucht': 'NADPH used', 'G3P Ausgang': 'G3P exported',
    'Merke: 1 Glucose (C₆) → 2 Pyruvat (C₃), netto 2 ATP und 2 NADH.': 'Remember: 1 glucose (C₆) → 2 pyruvate (C₃), net 2 ATP and 2 NADH.',
    'Merke: Pyruvat → Acetyl-CoA + CO₂ + NADH. Das ist die Brücke von der Glykolyse zum Citratzyklus.': 'Remember: pyruvate → acetyl-CoA + CO₂ + NADH. This is the bridge from glycolysis to the citric acid cycle.',
    'Merke: Acetyl-CoA wird oxidiert. Die Energie steckt in 3 NADH, 1 FADH₂ und 1 GTP, 2 CO₂ gehen verloren.': 'Remember: acetyl-CoA is oxidised. The energy ends up in 3 NADH, 1 FADH₂ and 1 GTP, and 2 CO₂ are lost.',
    'Merke: Elektronen fließen abwärts zu O₂, dabei werden Protonen hochgepumpt, und beim Rückfluss entsteht ATP.': 'Remember: electrons flow downhill to O₂, protons are pumped uphill, and ATP forms when they flow back.',
    'Merke: Licht und Wasser liefern O₂, NADPH und ATP, die Energie für den Calvin-Zyklus.': 'Remember: light and water give O₂, NADPH and ATP, the energy for the Calvin cycle.',
    'Merke: Zyklisch entsteht nur ATP, kein NADPH und kein O₂.': 'Remember: the cyclic path makes only ATP, no NADPH and no O₂.',
    'Merke: 3 CO₂ + 9 ATP + 6 NADPH → 1 G3P.': 'Remember: 3 CO₂ + 9 ATP + 6 NADPH → 1 G3P.',
    'Hexokinase': 'Hexokinase', 'PFK-1': 'PFK-1', 'Aldolase': 'Aldolase', 'GAP-Dehydrogenase': 'GAP dehydrogenase', 'Phosphoglycerat-Kinase': 'Phosphoglycerate kinase', 'Pyruvatkinase': 'Pyruvate kinase',
    'E1 (mit TPP)': 'E1 (with TPP)', 'E2 (Liponamid)': 'E2 (lipoamide)', 'E2 (Coenzym A)': 'E2 (coenzyme A)', 'E3': 'E3',
    'Citrat-Synthase': 'Citrate synthase', 'Aconitase': 'Aconitase', 'Isocitrat-DH': 'Isocitrate DH', 'α-Ketoglutarat-DH': 'α-Ketoglutarate DH', 'Succinyl-CoA-Synthetase': 'Succinyl-CoA synthetase', 'Succinat-DH (Komplex II)': 'Succinate DH (complex II)', 'Fumarase': 'Fumarase', 'Malat-DH': 'Malate DH',
    'Komplex I': 'Complex I', 'Komplex II': 'Complex II', 'Komplex III': 'Complex III', 'Komplex IV': 'Complex IV', 'ATP-Synthase': 'ATP synthase',
    'Photosystem II': 'Photosystem II', 'Wasserspaltung': 'Water splitting', 'Plastochinon': 'Plastoquinone', 'Cytochrom b₆f': 'Cytochrome b₆f', 'Photosystem I': 'Photosystem I', 'FNR': 'FNR', 'Ferredoxin → PQ': 'Ferredoxin → PQ', 'Plastocyanin': 'Plastocyanin',
    'RubisCO': 'RubisCO', 'Regeneration': 'Regeneration', 'Phosphoribulokinase': 'Phosphoribulokinase',
    'Glucose wird mit ATP „aufgeladen“ und zu Fructose-6-phosphat umgebaut.': 'Glucose is “charged” with ATP and converted to fructose-6-phosphate.',
    'Ein zweites ATP wird investiert.': 'A second ATP is invested.',
    'Das C₆ wird in zwei C₃ gespalten.': 'The C₆ is split into two C₃.',
    'Hier entsteht das erste NADH.': 'The first NADH is made here.',
    'Erster ATP-Gewinn: Phosphat geht auf ADP.': 'First ATP gain: phosphate goes to ADP.',
    'Zweiter ATP-Gewinn, Pyruvat entsteht.': 'Second ATP gain, pyruvate is made.',
    'Unterm Strich: 2 ATP, 2 NADH, 2 Pyruvat.': 'Bottom line: 2 ATP, 2 NADH, 2 pyruvate.',
    'Pyruvat verliert CO₂.': 'Pyruvate loses CO₂.',
    'Die C₂-Einheit wird oxidiert und wandert auf Liponamid.': 'The C₂ unit is oxidised and moves to lipoamide.',
    'Acetyl-CoA entsteht.': 'Acetyl-CoA is formed.',
    'Liponamid wird regeneriert, NADH entsteht.': 'Lipoamide is regenerated, NADH is made.',
    'Pyruvat wird zu Acetyl-CoA, CO₂ und NADH.': 'Pyruvate becomes acetyl-CoA, CO₂ and NADH.',
    'Acetyl (C₂) und Oxalacetat (C₄) werden zu Citrat (C₆).': 'Acetyl (C₂) and oxaloacetate (C₄) become citrate (C₆).',
    'Citrat wird zu Isocitrat umgelagert.': 'Citrate is rearranged to isocitrate.',
    'Erstes CO₂ geht ab, erstes NADH entsteht.': 'First CO₂ is released, first NADH is made.',
    'Zweites CO₂ geht ab, zweites NADH entsteht.': 'Second CO₂ is released, second NADH is made.',
    'GTP entsteht.': 'GTP is made.', 'FADH₂ entsteht.': 'FADH₂ is made.', 'Wasser wird angelagert.': 'Water is added.',
    'Drittes NADH, Oxalacetat ist zurück.': 'Third NADH, oxaloacetate is back.',
    'Pro Acetyl-CoA: 2 CO₂, 3 NADH, 1 FADH₂, 1 GTP.': 'Per acetyl-CoA: 2 CO₂, 3 NADH, 1 FADH₂, 1 GTP.',
    'NADH gibt Elektronen ab, Komplex I pumpt 4 H⁺.': 'NADH gives up electrons, complex I pumps 4 H⁺.',
    'Komplex III pumpt weitere 4 H⁺.': 'Complex III pumps another 4 H⁺.',
    'Sauerstoff wird zu Wasser, Komplex IV pumpt 2 H⁺.': 'Oxygen becomes water, complex IV pumps 2 H⁺.',
    'Der H⁺-Rückfluss treibt die ATP-Bildung an.': 'The H⁺ backflow drives ATP formation.',
    'FADH₂ steigt bei Komplex II ein und pumpt dort kein H⁺.': 'FADH₂ enters at complex II, which pumps no H⁺.',
    'Weniger H⁺, also weniger ATP als bei NADH.': 'Fewer H⁺, so less ATP than with NADH.',
    '1 NADH ≈ 2,5 ATP, 1 FADH₂ ≈ 1,5 ATP.': '1 NADH ≈ 2.5 ATP, 1 FADH₂ ≈ 1.5 ATP.',
    'Licht regt Photosystem II an.': 'Light excites photosystem II.',
    'Wasser wird gespalten, Sauerstoff entsteht.': 'Water is split, oxygen is made.',
    'Plastochinon nimmt Elektronen und Protonen auf.': 'Plastoquinone takes up electrons and protons.',
    'Cytochrom b₆f pumpt Protonen ins Lumen.': 'Cytochrome b₆f pumps protons into the lumen.',
    'Photosystem I gibt die Elektronen an Ferredoxin weiter.': 'Photosystem I passes the electrons on to ferredoxin.',
    'NADPH entsteht.': 'NADPH is made.',
    'Der Protonenrückfluss bildet ATP.': 'The proton backflow makes ATP.',
    'Aus Licht und Wasser entstehen O₂, NADPH und ATP.': 'Light and water give O₂, NADPH and ATP.',
    'Nur Photosystem I wird vom Licht angeregt.': 'Only photosystem I is excited by light.',
    'Die Elektronen kehren zu Plastochinon zurück.': 'The electrons return to plastoquinone.',
    'Die Elektronen laufen im Kreis zurück zu Photosystem I.': 'The electrons run in a loop back to photosystem I.',
    'Der Protonenrückfluss bildet nur ATP.': 'The proton backflow makes only ATP.',
    'Nur ATP: kein NADPH, kein O₂.': 'ATP only: no NADPH, no O₂.',
    'CO₂ wird an RuBP gebunden.': 'CO₂ is bound to RuBP.',
    'ATP wird verbraucht.': 'ATP is used up.',
    'NADPH reduziert zu G3P.': 'NADPH reduces to G3P.',
    'Ein G3P verlässt den Zyklus, fünf bleiben.': 'One G3P leaves the cycle, five stay.',
    'RuBP wird zurückgebildet.': 'RuBP is regenerated.',
    '3 CO₂ ergeben 1 G3P.': '3 CO₂ give 1 G3P.'
  };
  if (window.I18N) I18N.add(EN);

  function tr(s) { return window.T ? T(s) : s; }
  function pct(v) { return v.toFixed(2) + '%'; }

  function attach(box, getKey) {
    var pa = box.querySelector('.pa'); if (!pa || pa.getAttribute('data-aid')) return;
    pa.setAttribute('data-aid', '1'); pa.classList.add('pa-aid');
    var cap = pa.querySelector('.pa-cap'), stage = pa.querySelector('.pa-stage'), svg = pa.querySelector('#pa-svg'), t = pa.querySelector('#pa-t'), d = pa.querySelector('#pa-d');
    var spd = pa.querySelector('#pa-speed');
    var head = document.createElement('p'); head.className = 'pa-h'; head.setAttribute('aria-live', 'polite'); t.parentNode.insertBefore(head, d);
    var vw = document.createElement('div'); vw.className = 'pa-vw'; vw.setAttribute('role', 'group'); vw.setAttribute('aria-label', tr('Ansicht'));
    vw.innerHTML = '<button type="button" data-v="overview">' + tr('Überblick') + '</button><button type="button" data-v="detail">' + tr('Detail') + '</button>';
    cap.parentNode.insertBefore(vw, pa.querySelector('.pa-modes') ? cap : cap);
    var fx = document.createElement('div'); fx.className = 'pa-fx'; fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = '<div class="pa-fx-hole"><i class="pa-fx-ring"></i></div><div class="pa-fx-lab"></div>'; stage.appendChild(fx);
    var hole = fx.firstChild, lab = hole.nextSibling;
    var cnt = document.createElement('div'); cnt.className = 'pa-cnt'; cnt.hidden = true; stage.parentNode.insertBefore(cnt, stage.nextSibling);
    var key = document.createElement('p'); key.className = 'pa-key'; key.hidden = true; cnt.parentNode.insertBefore(key, cnt.nextSibling);
    var last = { k: null, i: -1 }, cvals = [];

    function setView(v, silent) {
      view = v; pa.setAttribute('data-view', v);
      var bs = vw.querySelectorAll('button'), i; for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-v') === v ? 'true' : 'false');
      if (!silent) { try { localStorage.setItem(KEY, v); } catch (e) {} }
      if (spd) { spd.value = v === 'overview' ? '0.7' : '0.35'; spd.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    function curStep() { var bs = pa.querySelectorAll('#pa-steps button'), i; for (i = 0; i < bs.length; i++) if (bs[i].getAttribute('aria-current') === 'step') return i; return 0; }
    function refresh(force) {
      var k = getKey(pa), i = curStep(), D0 = D[k]; if (!D0) return;
      var st = D0.s[i]; if (!st) return;
      var changed = force || last.k !== k || last.i !== i; if (!changed) return;
      var firstTime = last.i < 0 || last.k !== k; last.k = k; last.i = i;
      head.textContent = tr(st.h);
      var vb = svg.viewBox.baseVal;
      if (st.f && vb && vb.width) {
        var f = st.f, x = (f[0] - vb.x) / vb.width * 100, y = (f[1] - vb.y) / vb.height * 100, w = f[2] / vb.width * 100, h = f[3] / vb.height * 100;
        x = Math.max(0, x); y = Math.max(0, y); w = Math.min(w, 100 - x); h = Math.min(h, 100 - y);
        hole.style.cssText = 'left:' + pct(x) + ';top:' + pct(y) + ';width:' + pct(w) + ';height:' + pct(h) + ';opacity:1';
        lab.textContent = st.a ? tr(st.a) : ''; lab.style.opacity = st.a ? 1 : 0;
        lab.style.top = y < 9 ? 'calc(' + pct(y + h) + ' + 4px)' : 'calc(' + pct(y) + ' - 27px)';
        if (x + w / 2 > 55) { lab.style.left = 'auto'; lab.style.right = pct(100 - (x + w)); } else { lab.style.right = 'auto'; lab.style.left = pct(x); }
      } else { hole.style.opacity = 0; lab.style.opacity = 0; }
      if (!firstTime) { hole.classList.remove('pulse'); lab.classList.remove('pop'); void hole.offsetWidth; hole.classList.add('pulse'); lab.classList.add('pop'); }
      /* Live-Bilanz */
      if (D0.cnt && st.c) {
        if (cnt.getAttribute('data-k') !== k) {
          cnt.setAttribute('data-k', k); cvals = [];
          cnt.innerHTML = '<span class="pa-cnt-t">' + tr('Bilanz bis hier') + '</span>' + D0.cnt.map(function (c) { return '<span class="pa-chip" style="--cc:' + c[1] + '"><b></b><i>' + tr(c[0]) + '</i></span>'; }).join('');
        }
        var chips = cnt.querySelectorAll('.pa-chip'), j;
        for (j = 0; j < chips.length; j++) {
          var nv = String(st.c[j]), b = chips[j].firstChild;
          if (cvals[j] !== nv) { b.textContent = nv; if (cvals[j] !== undefined) { chips[j].classList.remove('pop'); void chips[j].offsetWidth; chips[j].classList.add('pop'); } cvals[j] = nv; }
          chips[j].classList.toggle('on', nv !== '0');
        }
        cnt.hidden = false;
      } else { cnt.hidden = true; }
      var isLast = i === D0.s.length - 1;
      key.textContent = tr(D0.key); key.hidden = !isLast;
    }
    vw.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) setView(b.getAttribute('data-v')); });
    var mo = new MutationObserver(function () { refresh(false); });
    mo.observe(pa.querySelector('#pa-n'), { childList: true, characterData: true, subtree: true });
    mo.observe(d, { childList: true, characterData: true, subtree: true });
    var modes = pa.querySelector('.pa-modes'); if (modes) mo.observe(modes, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    setView(view, true); if (view === 'detail' && spd) { /* Standardtempo nicht anfassen */ }
    refresh(true);
  }

  function wrap(name, getKey) {
    var orig = PA[name]; if (!orig) return;
    PA[name] = function (box) { var r = orig.apply(this, arguments); try { attach(box, getKey); } catch (e) { if (window.console) console.error(e); } return r; };
  }
  function modeKey(pa) { var b = pa.querySelector('.pa-modes button[aria-selected="true"]'); return b && b.getAttribute('data-m') === '1' ? 'ph1' : 'ph0'; }
  wrap('mount', modeKey); wrap('mountCalvin', function () { return 'calvin'; }); wrap('mountGly', function () { return 'gly'; });
  wrap('mountPdh', function () { return 'pdh'; }); wrap('mountTca', function () { return 'tca'; }); wrap('mountEtc', function () { return 'etc'; });
})();
