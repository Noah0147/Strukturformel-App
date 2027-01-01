/* Fettsäureabbau: β-Oxidation (ein Durchlauf). Aufbau wie die Glykolyse in pathways_zr.js. */
(function () {
  function mc(q, opts, a, why) { return { q: q, o: opts, a: a, why: why }; }
  var M = {
    fa: { n: 'Fettsäure (allgemein)', m: 'fettsaeure' }, acyl: { n: 'Acyl-CoA', m: 'acylcoa' }, enoyl: { n: 'trans-Δ²-Enoyl-CoA', m: 'enoylcoa' },
    hyd: { n: 'L-3-Hydroxyacyl-CoA', m: 'hydroxyacylcoa' }, keto: { n: '3-Ketoacyl-CoA', m: 'ketoacylcoa' }, acoa: { n: 'Acetyl-CoA', m: 'acetylcoa' }
  };
  var bo = {
    id: 'betaoxidation', type: 'steps', anim: 'bo', name: 'β-Oxidation', sub: 'Mitochondrienmatrix · Fettsäure → Acetyl-CoA',
    intro: 'Die β-Oxidation baut Fettsäuren in der Mitochondrienmatrix schrittweise zu Acetyl-CoA ab. Pro Durchlauf entstehen FADH₂, NADH und ein Acetyl-CoA, die Fettsäure wird dabei um zwei C-Atome kürzer. Vorher wird die Fettsäure im Cytosol zu Acyl-CoA aktiviert (Schritt 1) und über Carnitin in die Matrix gebracht. Das Acetyl-CoA geht in den Citratzyklus, FADH₂ und NADH in die Atmungskette. Tipp: Tippe auf ein Zwischenprodukt oder ein Enzym-Sechseck.',
    mets: M, start: ['fa'],
    steps: [
      { a: ['fa'], b: ['acyl'], e: 'Acyl-CoA-Synthetase', co: ['ATP → AMP + PPᵢ', '+ CoA-SH'], irr: true, note: 'Aktivierung im Cytosol (äußere Mitochondrienmembran). Es entsteht der energiereiche Thioester. Weil das Pyrophosphat sofort gespalten wird, kostet das zwei energiereiche Bindungen (wie 2 ATP).' },
      { a: ['acyl'], b: ['enoyl'], e: 'Acyl-CoA-Dehydrogenase', co: ['FAD → FADH₂'], note: 'Oxidation zwischen C2 und C3 zur trans-Doppelbindung. Die Elektronen gelangen über das ETF zum Ubichinon der Atmungskette. Es gibt Isoenzyme für kurze, mittlere, lange und sehr lange Ketten.' },
      { a: ['enoyl'], b: ['hyd'], e: 'Enoyl-CoA-Hydratase', co: ['+ H₂O'], note: 'Wasseranlagerung an die Doppelbindung. Es entsteht stereospezifisch die L-Form (S) des 3-Hydroxyacyl-CoA.' },
      { a: ['hyd'], b: ['keto'], e: '3-Hydroxyacyl-CoA-Dehydrogenase', co: ['NAD⁺ → NADH + H⁺'], note: 'Oxidation der Hydroxygruppe an C3 zur Ketogruppe. Die Oxidation an C3 (β-Position) gibt dem Weg seinen Namen.' },
      { a: ['keto'], b: ['acoa'], e: 'β-Ketothiolase (Thiolase)', co: ['+ CoA-SH'], note: 'Thiolyse: Ein weiteres CoA-SH spaltet Acetyl-CoA ab. Übrig bleibt ein Acyl-CoA, das zwei C-Atome kürzer ist und den nächsten Durchlauf beginnt.' }
    ],
    facts: [
      'Pro Durchlauf: 1 FADH₂, 1 NADH und 1 Acetyl-CoA. Die Kette wird um 2 C-Atome kürzer.',
      'Palmitinsäure (C₁₆) braucht 7 Durchläufe und liefert 8 Acetyl-CoA, 7 FADH₂ und 7 NADH. Im letzten Durchlauf entstehen aus dem C₄-Rest zwei Acetyl-CoA.',
      'ATP-Bilanz von Palmitat: 8 Acetyl-CoA im Citratzyklus je ca. 10 ATP = 80, dazu 7 × 1,5 (FADH₂) + 7 × 2,5 (NADH) = 28, zusammen 108, abzüglich 2 für die Aktivierung: ca. 106 ATP.',
      'Transport in die Matrix: Die Carnitin-Palmitoyl-Transferase I (CPT-I) ist der Kontrollpunkt. Malonyl-CoA, das Zwischenprodukt der Fettsäuresynthese, hemmt sie, damit Synthese und Abbau nicht gleichzeitig laufen.',
      'Ungeradzahlige Fettsäuren: Am Ende bleibt Propionyl-CoA (C₃), das über Methylmalonyl-CoA zu Succinyl-CoA wird (Vitamin B₁₂ nötig). Ungesättigte Fettsäuren brauchen zusätzliche Hilfsenzyme.',
      'Sehr lange Fettsäuren (länger als C₂₀) werden zuerst in Peroxisomen verkürzt. Erythrocyten haben keine Mitochondrien und können keine Fettsäuren abbauen.',
      'Bei Hunger oder Diabetes bildet die Leber aus dem Acetyl-CoA Ketonkörper, weil Oxalacetat für den Citratzyklus knapp wird. Das Gehirn kann sie als Energiequelle nutzen.',
      'Medizin: Der MCAD-Mangel (Defekt der Acyl-CoA-Dehydrogenase für mittlere Ketten) ist der häufigste Defekt der β-Oxidation. Er führt beim Fasten zu Unterzuckerung und wird beim Neugeborenenscreening erfasst.'
    ],
    qs: [
      mc('Wo läuft die β-Oxidation ab?', ['In der Mitochondrienmatrix', 'Im Cytosol', 'Im Zellkern', 'Im endoplasmatischen Retikulum'], 0, 'Die Enzyme liegen in der Matrix. Die Aktivierung der Fettsäure geschieht vorher im Cytosol.'),
      mc('Um wie viele C-Atome wird die Fettsäure pro Durchlauf kürzer?', ['2', '1', '3', '4'], 0, 'Pro Durchlauf wird ein Acetyl-CoA (C₂) abgespalten.'),
      mc('Welches Produkt entsteht pro Durchlauf zusätzlich zu FADH₂ und NADH?', ['Acetyl-CoA', 'Pyruvat', 'Glucose', 'Citrat'], 0, 'Das Acetyl-CoA speist den Citratzyklus.'),
      mc('Wie viele Durchläufe braucht Palmitinsäure (C₁₆) bis zum vollständigen Abbau?', ['7', '8', '16', '4'], 0, '7 Durchläufe liefern 8 Acetyl-CoA, denn im letzten Durchlauf entstehen aus dem C₄-Rest gleich zwei.'),
      mc('Wie viele Acetyl-CoA liefert eine Palmitinsäure?', ['8', '7', '16', '4'], 0, '16 C-Atome ergeben 8 C₂-Einheiten.'),
      mc('Welches Coenzym nimmt die Elektronen im Schritt der Acyl-CoA-Dehydrogenase auf?', ['FAD', 'NAD⁺', 'NADP⁺', 'Coenzym A'], 0, 'Es entsteht FADH₂, das die Elektronen über das ETF an Ubichinon weitergibt.'),
      mc('Welches Coenzym nimmt die Elektronen im Schritt der 3-Hydroxyacyl-CoA-Dehydrogenase auf?', ['NAD⁺', 'FAD', 'NADP⁺', 'Ubichinon'], 0, 'Es entsteht NADH.'),
      mc('Warum heißt der Weg β-Oxidation?', ['Die Oxidation findet am β-C-Atom (C3) statt', 'Er läuft in Beta-Zellen ab', 'Vitamin B ist das wichtigste Coenzym', 'Er hat zwei Enzyme namens β'], 0, 'Die Hydroxygruppe an C3 (β) wird zur Ketogruppe oxidiert, danach wird zwischen C2 und C3 gespalten.'),
      mc('Wie wird die Fettsäure aktiviert?', ['Zu Acyl-CoA unter ATP-Verbrauch (→ AMP + PPᵢ)', 'Durch Carnitin allein', 'Durch Hydrolyse zu Glycerin', 'Durch NADH'], 0, 'Die Acyl-CoA-Synthetase bildet den energiereichen Thioester. Da PPᵢ gespalten wird, sind es zwei energiereiche Bindungen.'),
      mc('Welcher Stoff transportiert Acyl-Reste in die Mitochondrienmatrix?', ['Carnitin', 'Citrat', 'Biotin', 'Coenzym Q'], 0, 'Das Carnitin-Shuttle bringt den Acylrest durch die innere Mitochondrienmembran.'),
      mc('Was hemmt die Carnitin-Palmitoyl-Transferase I?', ['Malonyl-CoA', 'Glucagon', 'Adrenalin', 'AMP'], 0, 'Malonyl-CoA entsteht bei der Fettsäuresynthese und verhindert so, dass frisch gebildete Fettsäuren sofort wieder abgebaut werden.'),
      mc('Was macht die Enoyl-CoA-Hydratase?', ['Sie lagert Wasser an die C=C-Doppelbindung an', 'Sie spaltet Acetyl-CoA ab', 'Sie oxidiert die Hydroxygruppe', 'Sie bildet die Doppelbindung'], 0, 'Aus der Doppelbindung wird eine Hydroxygruppe an C3.'),
      mc('Was geschieht im letzten Schritt eines Durchlaufs?', ['Die Thiolase spaltet mit CoA-SH ein Acetyl-CoA ab', 'CO₂ wird abgespalten', 'Wasser wird angelagert', 'Phosphat wird übertragen'], 0, 'Die Thiolyse liefert Acetyl-CoA und ein um zwei C-Atome kürzeres Acyl-CoA.'),
      mc('Wie viel ATP liefert eine Palmitinsäure netto ungefähr?', ['ca. 106', 'ca. 30', 'ca. 10', '2'], 0, '8 Acetyl-CoA (je ca. 10), 7 FADH₂ (je 1,5) und 7 NADH (je 2,5) ergeben 108, minus 2 für die Aktivierung.'),
      mc('Warum liefert Fett pro Gramm mehr Energie als Kohlenhydrate?', ['Fettsäuren sind stärker reduziert und liefern mehr NADH und FADH₂', 'Sie enthalten mehr Sauerstoff', 'Sie sind wasserlöslich', 'Sie brauchen keinen Citratzyklus'], 0, 'Fettsäureketten bestehen fast nur aus C–H-Bindungen, bei deren Oxidation viele Reduktionsäquivalente entstehen.'),
      mc('Was bleibt am Ende des Abbaus einer ungeradzahligen Fettsäure übrig?', ['Propionyl-CoA (C₃)', 'Acetyl-CoA (C₂)', 'Pyruvat', 'Glycerin'], 0, 'Propionyl-CoA wird über Methylmalonyl-CoA zu Succinyl-CoA umgesetzt (Vitamin B₁₂ nötig).'),
      mc('Warum können Erythrocyten keine Fettsäuren abbauen?', ['Sie haben keine Mitochondrien', 'Sie haben kein CoA', 'Sie haben kein NAD⁺', 'Sie haben keine Fettsäuren'], 0, 'Die β-Oxidation läuft in der Mitochondrienmatrix.'),
      mc('Wo werden sehr langkettige Fettsäuren zuerst verkürzt?', ['In Peroxisomen', 'In Lysosomen', 'Im Golgi-Apparat', 'Im Zellkern'], 0, 'Peroxisomen verkürzen sehr lange Ketten, danach geht es in den Mitochondrien weiter.'),
      mc('Wohin gehen FADH₂ und NADH aus der β-Oxidation?', ['In die Atmungskette', 'In die Glykolyse', 'In den Calvin-Zyklus', 'In die Fettsäuresynthese'], 0, 'Sie geben ihre Elektronen an die Atmungskette ab, dort entsteht das meiste ATP.')
    ]
  };
  function orderMets(P, keys, title) { return { title: title, items: keys.map(function (k) { return [k, P.mets[k].n]; }) }; }
  function orderEnz(P, title) { return { title: title, items: P.steps.map(function (s, i) { return ['e' + i, s.e]; }) }; }
  bo.orders = [orderMets(bo, ['fa', 'acyl', 'enoyl', 'hyd', 'keto', 'acoa'], 'Zwischenprodukte der β-Oxidation'), orderEnz(bo, 'Enzyme der β-Oxidation')];
  bo.dia = { size: [360, 612], node: [106, 88],
    nodes: { fa: [130, 48], acyl: [130, 166], enoyl: [130, 284], hyd: [130, 402], keto: [130, 520], acoa: [304, 520] },
    pill: [[28, 0], [28, 0], [28, 0], [28, 0], [0, 0]],
    notes: [[270, 52, 'Angaben pro Durchlauf'], [250, 584, 'Rest: Acyl-CoA (Cₙ₋₂),'], [250, 597, 'beginnt den nächsten Durchlauf']] };
  ['−2 ATP-Äq.', '+1 FADH₂', '', '+1 NADH', ''].forEach(function (t, i) { bo.steps[i].tag = t; });
  ['ACS', 'ACAD', 'ECH', 'HAD', 'KT'].forEach(function (t, i) { bo.steps[i].ab = t; });
  bo.pairs = [
    { title: 'Enzym und Cofaktor', hint: 'Welcher Cofaktor wird beim jeweiligen Enzym umgesetzt?', rows: [['Acyl-CoA-Synthetase', 'ATP → AMP + PPᵢ'], ['Acyl-CoA-Dehydrogenase', 'FAD → FADH₂'], ['3-Hydroxyacyl-CoA-Dehydrogenase', 'NAD⁺ → NADH'], ['β-Ketothiolase', 'CoA-SH']] },
    { title: 'Vorgang und Ort', hint: 'Wo in der Zelle läuft der Vorgang ab?', rows: [['Aktivierung zu Acyl-CoA', 'Cytosol'], ['Transport mit Carnitin', 'innere Mitochondrienmembran'], ['β-Oxidation', 'Mitochondrienmatrix'], ['Abbau sehr langer Fettsäuren', 'Peroxisomen']] }
  ];
  bo.modes = ['names', 'structs', 'enz', 'pairs0', 'pairs1'];
  bo.bil = { basis: 'pro Durchlauf', rein: ['1 Acyl-CoA (Cₙ)|1', '1 FAD|4', '1 NAD⁺|2', '1 H₂O', '1 CoA-SH'], raus: ['1 Acyl-CoA (Cₙ₋₂)|1', '1 Acetyl-CoA|1', '1 FADH₂|4', '1 NADH|2', '1 H⁺'], note: 'Die Aktivierung (Schritt 1) kommt nur einmal pro Fettsäure vor und ist hier nicht eingerechnet.' };
  window.PATHWAYS = (window.PATHWAYS || []).concat([bo]);
})();
