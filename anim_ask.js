/* "Erst überlegen, dann zeigen": Die Glykolyse-Animation hält an vier Stellen an und stellt eine Verständnisfrage.
   Es geht um Gründe und Folgen, nicht um das Auswendiglernen von Namen oder Strukturen. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA || !PA.mountGly) return;

  /* Schlüssel = Schrittindex, bei dessen Beginn gefragt wird. Die erste Antwort ist die richtige (wird gemischt). */
  var Q = {
    1: {
      q: 'Die Glykolyse soll ATP liefern, verbraucht aber gleich zu Beginn ATP. Warum?',
      a: ['Die Phosphatgruppen machen die Zwischenprodukte reaktiv und halten sie in der Zelle.', 'Das ATP wird später unverändert zurückgegeben.', 'Das ATP liefert die Energie, um die Glucose zu oxidieren.'],
      e: 'Phosphorylierte Zucker tragen Ladungen und können die Zelle nicht mehr verlassen. Außerdem sind sie reaktiver und lassen sich in zwei Triosephosphate spalten. Die Investition holt die Zelle später mit Gewinn zurück: 4 ATP.'
    },
    3: {
      q: 'GAP wird jetzt oxidiert, dabei werden Elektronen frei. Was passiert, wenn kein NAD⁺ mehr da ist, das sie aufnimmt?',
      a: ['Die Glykolyse stoppt an dieser Stelle.', 'Die Elektronen gehen stattdessen auf ATP.', 'Die Reaktion läuft unverändert weiter.'],
      e: 'NAD⁺ ist hier der einzige Elektronenempfänger. Fehlt es, stoppt dieser Schritt und mit ihm die ganze Glykolyse. Deshalb muss NADH ständig wieder zu NAD⁺ oxidiert werden: mit Sauerstoff über die Atmungskette, ohne Sauerstoff durch Gärung.'
    },
    4: {
      q: 'Hier entsteht ATP direkt am Enzym. Woher stammt die Energie dafür?',
      a: ['Aus der energiereichen Phosphatbindung, die bei der Oxidation im Schritt davor entstanden ist.', 'Aus einem Protonengradienten an einer Membran.', 'Aus der Spaltung von zusätzlichem ATP.'],
      e: 'Die Oxidation davor hat Energie in eine energiereiche Phosphatbindung gesteckt (1,3-Bisphosphoglycerat). Sie überträgt das Phosphat direkt auf ADP: Substratkettenphosphorylierung, ohne Gradient und ohne Sauerstoff.'
    },
    6: {
      q: 'Jetzt liegen 2 NADH vor, aber ohne Sauerstoff gibt es keine Atmungskette. Wie kann die Zelle trotzdem weiter Glucose abbauen?',
      a: ['Pyruvat nimmt die Elektronen von NADH auf (Gärung). Dabei wird NAD⁺ zurückgewonnen.', 'NADH wird aus der Zelle ausgeschieden.', 'Die Zelle braucht dann kein NAD⁺ mehr.'],
      e: 'Bei der Gärung wird Pyruvat reduziert (zu Lactat oder Ethanol) und NADH zu NAD⁺ oxidiert. So kann die Glykolyse weiterlaufen und liefert weiter netto 2 ATP pro Glucose.'
    }
  };

  var EN = {
    'Kurz überlegen': 'Think for a moment', 'Überspringen': 'Skip', 'Richtig!': 'Correct!', 'Nicht ganz.': 'Not quite.', 'Weiter geht’s': 'Continue',
    'Die Glykolyse soll ATP liefern, verbraucht aber gleich zu Beginn ATP. Warum?': 'Glycolysis is supposed to produce ATP, yet it uses ATP right at the start. Why?',
    'Die Phosphatgruppen machen die Zwischenprodukte reaktiv und halten sie in der Zelle.': 'The phosphate groups make the intermediates reactive and keep them inside the cell.',
    'Das ATP wird später unverändert zurückgegeben.': 'The ATP is returned unchanged later.',
    'Das ATP liefert die Energie, um die Glucose zu oxidieren.': 'The ATP provides the energy to oxidise the glucose.',
    'Phosphorylierte Zucker tragen Ladungen und können die Zelle nicht mehr verlassen. Außerdem sind sie reaktiver und lassen sich in zwei Triosephosphate spalten. Die Investition holt die Zelle später mit Gewinn zurück: 4 ATP.': 'Phosphorylated sugars carry charges and can no longer leave the cell. They are also more reactive and can be split into two triose phosphates. The cell earns the investment back later with a profit: 4 ATP.',
    'GAP wird jetzt oxidiert, dabei werden Elektronen frei. Was passiert, wenn kein NAD⁺ mehr da ist, das sie aufnimmt?': 'GAP is now oxidised and electrons are released. What happens if there is no NAD⁺ left to accept them?',
    'Die Glykolyse stoppt an dieser Stelle.': 'Glycolysis stops at this point.',
    'Die Elektronen gehen stattdessen auf ATP.': 'The electrons go to ATP instead.',
    'Die Reaktion läuft unverändert weiter.': 'The reaction continues unchanged.',
    'NAD⁺ ist hier der einzige Elektronenempfänger. Fehlt es, stoppt dieser Schritt und mit ihm die ganze Glykolyse. Deshalb muss NADH ständig wieder zu NAD⁺ oxidiert werden: mit Sauerstoff über die Atmungskette, ohne Sauerstoff durch Gärung.': 'NAD⁺ is the only electron acceptor here. Without it this step stops, and with it the whole of glycolysis. That is why NADH must constantly be oxidised back to NAD⁺: with oxygen via the respiratory chain, without oxygen by fermentation.',
    'Hier entsteht ATP direkt am Enzym. Woher stammt die Energie dafür?': 'ATP is made directly at the enzyme here. Where does the energy come from?',
    'Aus der energiereichen Phosphatbindung, die bei der Oxidation im Schritt davor entstanden ist.': 'From the high-energy phosphate bond created by the oxidation in the previous step.',
    'Aus einem Protonengradienten an einer Membran.': 'From a proton gradient across a membrane.',
    'Aus der Spaltung von zusätzlichem ATP.': 'From the breakdown of additional ATP.',
    'Die Oxidation davor hat Energie in eine energiereiche Phosphatbindung gesteckt (1,3-Bisphosphoglycerat). Sie überträgt das Phosphat direkt auf ADP: Substratkettenphosphorylierung, ohne Gradient und ohne Sauerstoff.': 'The oxidation before stored energy in a high-energy phosphate bond (1,3-bisphosphoglycerate). It transfers the phosphate directly to ADP: substrate-level phosphorylation, with no gradient and no oxygen.',
    'Jetzt liegen 2 NADH vor, aber ohne Sauerstoff gibt es keine Atmungskette. Wie kann die Zelle trotzdem weiter Glucose abbauen?': 'Now 2 NADH are present, but without oxygen there is no respiratory chain. How can the cell keep breaking down glucose anyway?',
    'Pyruvat nimmt die Elektronen von NADH auf (Gärung). Dabei wird NAD⁺ zurückgewonnen.': 'Pyruvate accepts the electrons from NADH (fermentation). This regenerates NAD⁺.',
    'NADH wird aus der Zelle ausgeschieden.': 'NADH is excreted from the cell.',
    'Die Zelle braucht dann kein NAD⁺ mehr.': 'The cell then no longer needs NAD⁺.',
    'Bei der Gärung wird Pyruvat reduziert (zu Lactat oder Ethanol) und NADH zu NAD⁺ oxidiert. So kann die Glykolyse weiterlaufen und liefert weiter netto 2 ATP pro Glucose.': 'In fermentation, pyruvate is reduced (to lactate or ethanol) and NADH is oxidised to NAD⁺. Glycolysis can then continue and still yields a net 2 ATP per glucose.'
  };
  if (window.I18N) I18N.add(EN);
  function tr(s) { return window.T ? T(s) : s; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function attach(box) {
    var pa = box.querySelector('.pa'); if (!pa || pa.getAttribute('data-ask')) return; pa.setAttribute('data-ask', '1');
    var stage = pa.querySelector('.pa-stage'), playBtn = pa.querySelector('#pa-play'), n = pa.querySelector('#pa-n');
    var card = document.createElement('div'); card.className = 'pa-q'; card.hidden = true; card.setAttribute('role', 'group'); card.setAttribute('aria-live', 'polite');
    stage.parentNode.insertBefore(card, stage.nextSibling);
    var prev = 0, userAct = false, uaT = null, done = {}, open = null;
    function mark() { userAct = true; clearTimeout(uaT); uaT = setTimeout(function () { userAct = false; }, 400); }
    pa.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && (b.id === 'pa-next' || b.id === 'pa-prev' || b.hasAttribute('data-s') || b.id === 'pa-play')) mark(); }, true);
    pa.addEventListener('input', mark, true);
    function curStep() { var bs = pa.querySelectorAll('#pa-steps button'), i; for (i = 0; i < bs.length; i++) if (bs[i].getAttribute('aria-current') === 'step') return i; return 0; }
    function playing() { return playBtn.textContent === tr('Pause'); }
    function close(resume) { card.hidden = true; card.innerHTML = ''; open = null; if (resume && !playing()) playBtn.click(); }
    function ask(idx) {
      var d = Q[idx], order = d.a.map(function (_, i) { return i; }), i, j, t;
      for (i = order.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = order[i]; order[i] = order[j]; order[j] = t; }
      open = idx;
      if (playing()) playBtn.click();
      card.innerHTML = '<p class="pa-q-h">' + esc(tr('Kurz überlegen')) + '</p><p class="pa-q-q">' + esc(tr(d.q)) + '</p>' +
        '<div class="pa-q-o">' + order.map(function (k) { return '<button type="button" data-ans="' + k + '">' + esc(tr(d.a[k])) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="pa-q-skip" data-skip="1">' + esc(tr('Überspringen')) + '</button>';
      card.hidden = false;
      card.onclick = function (e) {
        var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
        if (b.hasAttribute('data-skip')) { close(true); return; }
        if (b.hasAttribute('data-go')) { close(true); return; }
        if (!b.hasAttribute("data-ans")) return;
        var k = parseInt(b.getAttribute("data-ans"), 10), ok = k === 0, all = card.querySelectorAll('.pa-q-o button'), x;
        for (x = 0; x < all.length; x++) { var kk = parseInt(all[x].getAttribute("data-ans"), 10); all[x].disabled = true; if (kk === 0) all[x].classList.add('right'); else if (all[x] === b) all[x].classList.add('wrong'); }
        if (ok) done[idx] = true;
        card.insertAdjacentHTML('beforeend', '<p class="pa-q-e"><b>' + esc(tr(ok ? 'Richtig!' : 'Nicht ganz.')) + '</b> ' + esc(tr(d.e)) + '</p><button type="button" class="tbtn pa-q-go" data-go="1">' + esc(tr('Weiter geht’s')) + '</button>');
        var sk = card.querySelector('.pa-q-skip'); if (sk) sk.remove();
        var go = card.querySelector('.pa-q-go'); if (go && go.focus) go.focus({ preventScroll: true });
        try { go.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e2) {}
      };
      try { card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    }
    new MutationObserver(function () {
      var s = curStep(); if (s === prev) return;
      var natural = !userAct && s === prev + 1; prev = s;
      if (open != null && s !== open) close(false);
      if (natural && Q[s] && !done[s] && box.offsetParent !== null) ask(s);
    }).observe(n, { childList: true, characterData: true, subtree: true });
  }
  var orig = PA.mountGly;
  PA.mountGly = function (box) { var r = orig.apply(this, arguments); try { attach(box); } catch (e) { if (window.console) console.error(e); } return r; };
})();
