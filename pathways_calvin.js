/* Fotosynthese: Dunkelreaktion (Calvin-Zyklus) im Stroma. Die Lichtreaktion steht in photo.js. */
(function () {
  function mc(q, opts, a, why) { return { q: q, o: opts, a: a, why: why }; }
  function orderMets(P, keys, title) { return { title: title, items: keys.map(function (k) { return [k, P.mets[k].n]; }) }; }
  function orderEnz(P, title) { return { title: title, items: P.steps.map(function (s, i) { return ['e' + i, s.e]; }) }; }
  var M = {
    rubp: { n: 'Ribulose-1,5-bisphosphat', m: 'rubp' }, pg3: { n: '3-Phosphoglycerat', m: 'pg3' }, bpg: { n: '1,3-Bisphosphoglycerat', m: 'bpg13' },
    gap: { n: 'Glycerinaldehyd-3-phosphat', m: 'gap' }, ru5p: { n: 'Ribulose-5-phosphat', m: 'ru5p' }
  };
  var cal = {
    id: 'calvin', type: 'steps', anim: 'calvin', name: 'Dunkelreaktion (Calvin-Zyklus)', sub: 'Stroma · CO₂ → Triosephosphat',
    intro: 'Der Calvin-Zyklus baut CO₂ mit dem ATP und NADPH der Lichtreaktion in Zucker ein. Die Angaben im Diagramm gelten pro 3 CO₂: Daraus entsteht netto 1 Glycerinaldehyd-3-phosphat. Tippe auf ein Zwischenprodukt, um die Struktur in der Datenbank zu öffnen.',
    bil: { basis: 'pro 3 CO₂ (netto 1 Triosephosphat)', rein: ['3 CO₂', '9 ATP|1', '6 NADPH|2', '6 H⁺'], raus: ['1 G3P', '9 ADP|1', '8 Pᵢ|3', '6 NADP⁺|2', '3 H₂O'] },
    mets: M, start: ['rubp'],
    steps: [
      { a: ['rubp'], b: ['pg3'], e: 'RubisCO', co: ['+ CO₂', '+ H₂O', 'entsteht 2 × 3-PGA'], irr: true, key: true, note: 'Carboxylierung: CO₂ wird an RuBP (C₅) gebunden. Das instabile C₆-Zwischenprodukt zerfällt sofort in zwei 3-Phosphoglycerat (je C₃). RubisCO ist das häufigste Enzym der Erde, arbeitet aber langsam und nimmt auch O₂ auf.' },
      { a: ['pg3'], b: ['bpg'], e: 'Phosphoglycerat-Kinase', co: ['ATP → ADP'], note: 'Die Reaktion der Glykolyse läuft hier rückwärts: ATP phosphoryliert 3-PGA zum energiereichen 1,3-Bisphosphoglycerat.' },
      { a: ['bpg'], b: ['gap'], e: 'GAP-Dehydrogenase (NADP⁺)', co: ['NADPH + H⁺ → NADP⁺', '− Pᵢ'], note: 'Reduktion der Acylphosphat-Gruppe zum Aldehyd. Anders als in der Glykolyse (NAD⁺/NADH) nutzt die Chloroplasten-Variante NADPH.' },
      { a: ['gap'], b: ['ru5p'], e: 'Regeneration (Transketolase, Aldolase u. a.)', co: [], note: 'Aus 5 G3P (C₃) entstehen über Triosephosphat-Isomerase, Aldolase, Transketolase und weitere Enzyme 3 Ru5P (C₅). Pro 3 CO₂ verlässt 1 G3P den Zyklus.' },
      { a: ['ru5p'], b: ['rubp'], e: 'Phosphoribulokinase', co: ['ATP → ADP'], irr: true, nob: true, note: 'Bildet RuBP zurück, der Zyklus ist geschlossen. Das Enzym wird im Licht über Thioredoxin aktiviert.' }
    ],
    facts: [
      'Der Calvin-Zyklus läuft im Stroma. „Dunkelreaktion“ ist irreführend: Er braucht ATP und NADPH aus der Lichtreaktion, und mehrere Enzyme (z. B. Phosphoribulokinase, GAP-Dehydrogenase) werden im Licht über Thioredoxin aktiviert.',
      'Drei Phasen: Carboxylierung (RubisCO), Reduktion (2 Schritte mit ATP und NADPH) und Regeneration von RuBP.',
      'Pro 3 CO₂: 9 ATP und 6 NADPH, Ergebnis 1 G3P. Pro CO₂ sind das 3 ATP und 2 NADPH, also ATP : NADPH = 3 : 2 = 1,5. Für 1 Glucose (6 CO₂) braucht man 18 ATP und 12 NADPH.',
      'Die Lichtreaktion liefert im linearen Fluss nur ca. 1,3 ATP pro NADPH. Die Lücke zu 1,5 schließt der zyklische Elektronenfluss um Photosystem I.',
      'Die Schritte 2 und 3 entsprechen der Glykolyse rückwärts (3-PGA → G3P), nur mit NADPH statt NADH.',
      'RubisCO bindet auch O₂ (Oxygenase-Aktivität). Es entsteht 2-Phosphoglycolat, das über die Photorespiration abgebaut wird, bei hohen Temperaturen verstärkt. C₄- und CAM-Pflanzen konzentrieren CO₂ um die RubisCO.',
      'G3P verlässt den Zyklus für die Synthese von Stärke (im Chloroplasten) und Saccharose (im Cytosol).'
    ],
    qs: [
      mc('Wo läuft der Calvin-Zyklus ab?', ['Im Thylakoidlumen', 'Im Stroma des Chloroplasten', 'In der Mitochondrienmatrix', 'Im Cytosol'], 1, 'Die Enzyme liegen im Stroma, wo auch ATP und NADPH der Lichtreaktion ankommen.'),
      mc('Welches Enzym bindet CO₂ an Ribulose-1,5-bisphosphat?', ['RubisCO', 'Phosphoribulokinase', 'ATP-Synthase', 'Aldolase'], 0, 'RubisCO katalysiert die Carboxylierung.'),
      mc('Wie viele C-Atome hat Ribulose-1,5-bisphosphat?', ['3', '5', '6', '4'], 1, 'RuBP ist eine Pentose (C₅) mit zwei Phosphatgruppen.'),
      mc('Was ist das erste stabile Produkt der CO₂-Fixierung?', ['Glucose', 'Glycerinaldehyd-3-phosphat', '3-Phosphoglycerat', 'Oxalacetat'], 2, 'Das C₆-Zwischenprodukt zerfällt in zwei 3-Phosphoglycerat.'),
      mc('Wie viel ATP und NADPH braucht der Calvin-Zyklus pro fixiertem CO₂?', ['1 ATP und 1 NADPH', '2 ATP und 3 NADPH', '3 ATP und 2 NADPH', '4 ATP und 2 NADPH'], 2, 'Pro 3 CO₂ sind es 9 ATP und 6 NADPH, also pro CO₂ 3 ATP und 2 NADPH.'),
      mc('Wie viele CO₂ müssen fixiert werden, damit netto 1 G3P den Zyklus verlässt?', ['1', '2', '3', '6'], 2, '3 CO₂ ergeben 3 C-Atome, also eine Triose.'),
      mc('In welchem Schritt wird NADPH verbraucht?', ['RuBP → 3-PGA', '3-PGA → 1,3-BPG', '1,3-BPG → G3P', 'Ru5P → RuBP'], 2, 'Die GAP-Dehydrogenase reduziert das Acylphosphat mit NADPH zum Aldehyd.'),
      mc('Welches Enzym bildet RuBP aus Ribulose-5-phosphat zurück?', ['RubisCO', 'Phosphoribulokinase', 'Transketolase', 'Phosphoglycerat-Kinase'], 1, 'Sie überträgt mit ATP eine Phosphatgruppe auf C1.'),
      mc('Warum ist „Dunkelreaktion“ ein irreführender Name?', ['Sie braucht ATP und NADPH aus der Lichtreaktion, mehrere Enzyme werden im Licht aktiviert', 'Sie läuft nur nachts', 'Sie braucht keine Enzyme', 'Sie läuft in den Mitochondrien'], 0, 'Ohne Licht stehen weder ATP und NADPH noch die aktivierten Enzyme zur Verfügung.'),
      mc('Was geschieht, wenn RubisCO statt CO₂ ein O₂ bindet?', ['Es entsteht Stärke', 'Es entsteht 2-Phosphoglycolat (Photorespiration)', 'Es entsteht mehr NADPH', 'Der Zyklus beschleunigt sich'], 1, 'Die Oxygenase-Reaktion verbraucht Energie und setzt CO₂ frei.'),
      mc('Wie viel ATP braucht die Zelle für die Bildung von 1 Glucose im Calvin-Zyklus?', ['6', '12', '18', '36'], 2, '6 CO₂ × 3 ATP = 18 ATP (und 12 NADPH).'),
      mc('Welcher Stoff verlässt den Calvin-Zyklus zur Synthese von Zuckern?', ['Glycerinaldehyd-3-phosphat', 'Ribulose-1,5-bisphosphat', '1,3-Bisphosphoglycerat', 'Oxalacetat'], 0, 'G3P ist die Ausgangsverbindung für Stärke und Saccharose.')
    ]
  };
  cal.orders = [orderMets(cal, ['rubp', 'pg3', 'bpg', 'gap', 'ru5p'], 'Zwischenprodukte des Calvin-Zyklus (ab RuBP)'), orderEnz(cal, 'Enzyme des Calvin-Zyklus')];
  cal.dia = { size: [360, 504], node: [100, 84], ring: [180, 245],
    nodes: { rubp: [180, 80], pg3: [292, 194], bpg: [249, 378], gap: [111, 378], ru5p: [68, 194] },
    tagAt: { 0: [22, 3.5, 'start'] },
    notes: [[180, 232, 'Angaben'], [180, 254, 'pro 3 CO₂'], [180, 276, '→ 1 G3P netto']] };
  ['+3 CO₂', '−6 ATP', '−6 NADPH', '−1 G3P', '−3 ATP'].forEach(function (t, i) { cal.steps[i].tag = t; });
  ['RubisCO', 'PGK', 'GAPDH', 'Regen.', 'PRK'].forEach(function (t, i) { cal.steps[i].ab = t; });
  cal.modes = ['names', 'structs'];
  cal.rub = true;
  cal.sch = { rubp: { n: 5, l: 1, r: 1, o: [1] }, pg3: { n: 3, l: 0, r: 1, o: [0, 0] }, bpg13: { n: 3, l: 1, r: 1, o: [0] }, gap: { n: 3, l: 0, r: 1, o: [0] }, ru5p: { n: 5, l: 0, r: 1, o: [1] } };
  window.PATHWAYS = (window.PATHWAYS || []).concat([cal]);
})();
