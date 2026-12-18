/* ============================================================
   ERUA OPEN KNOWLEDGE — THE ROOMS: BOARD, SUMMARY, PANELS
   The board, the dictation and the summary room come from the
   author's study platform and work the same way here:
     - one sheet, written in the order you think: what you underline
       lands on it with an arrow for your note, and everywhere else
       you simply write, or dictate;
     - the summary on one side and the board on the other, with a
       handle between them to give each the room it needs.
   For every room (video lesson and summary):
     - green handles widen or narrow the panels;
     - each panel opens large, over the page, with the others beside
       it. Nothing is moved in the page, so the lecture keeps playing.
============================================================ */
(function () {
  'use strict';
  var E = window.EOK = window.EOK || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var L = function (k) { return E.L ? E.L(k) : k; };
  var RIDUCI = false; try { RIDUCI = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  if (!E.toast) E.toast = function (t) { try { if (typeof showToast === 'function') showToast(t, 'retry'); } catch (e) {} };   // eslint-disable-line no-undef
  function stretto() { return matchMedia('(max-width: 900px)').matches; }
  var IC = {
    occhio: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>',
    occhio0: '<svg viewBox="0 0 24 24"><path d="M4 4l16 16"/><path d="M9.9 5.9A9.4 9.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-3.2 3.9M6 8.3A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5c1 0 2-.2 2.9-.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    apri: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>'
  };
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var PRESA = '<span class="grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>';

  /* ---------- the sentences only these rooms need, in the nine languages ---------- */
  var K = ["Summary", "Select a sentence to underline it", "Dictate your notes", "Enlarge", "Widen or narrow.", "Drag the green handle between two panels; double click to go back.", "Enlarge a panel.", "The arrows open it large, with the others beside it; the lecture keeps playing. The X closes it.", "Write freely here, like on a notepad. Underline a sentence of the summary and it lands here, with an arrow for your note.", "Underline.", "Select a sentence of the summary and press Underline: it lands on the board.", "Summary and board, side by side"];
  var T = {
    it: ["Riassunto", "Seleziona una frase per sottolinearla", "Detta i tuoi appunti", "Ingrandisci", "Allarga o stringi.", "Trascina la maniglia verde tra due riquadri; doppio clic per tornare com'era.", "Ingrandisci un riquadro.", "Le frecce lo aprono in grande, con gli altri accanto; la lezione continua. La X lo chiude.", "Scrivi qui liberamente, come su un quaderno. Sottolinea una frase del riassunto e arriva qui, con una freccia per il tuo appunto.", "Sottolinea.", "Seleziona una frase del riassunto e premi Sottolinea: arriva sulla lavagna.", "Riassunto e lavagna, fianco a fianco"],
    fr: ["Résumé", "Sélectionnez une phrase pour la souligner", "Dictez vos notes", "Agrandir", "Élargir ou réduire.", "Faites glisser la poignée verte entre deux panneaux ; double-cliquez pour revenir.", "Agrandir un panneau.", "Les flèches l'ouvrent en grand, avec les autres à côté ; le cours continue. Le X le ferme.", "Écrivez librement ici, comme sur un bloc-notes. Soulignez une phrase du résumé et elle arrive ici, avec une flèche pour votre note.", "Souligner.", "Sélectionnez une phrase du résumé et appuyez sur Souligner : elle arrive sur le tableau.", "Résumé et tableau, côte à côte"],
    es: ["Resumen", "Selecciona una frase para subrayarla", "Dicta tus apuntes", "Ampliar", "Ensancha o estrecha.", "Arrastra el tirador verde entre dos paneles; doble clic para volver.", "Amplía un panel.", "Las flechas lo abren en grande, con los otros al lado; la clase continúa. La X lo cierra.", "Escribe aquí libremente, como en un cuaderno. Subraya una frase del resumen y aparece aquí, con una flecha para tu apunte.", "Subraya.", "Selecciona una frase del resumen y pulsa Subrayar: llega a la pizarra.", "Resumen y pizarra, lado a lado"],
    de: ["Zusammenfassung", "Markiere einen Satz, um ihn zu unterstreichen", "Diktiere deine Notizen", "Vergrößern", "Breiter oder schmaler.", "Ziehe den grünen Griff zwischen zwei Fenstern; Doppelklick setzt zurück.", "Ein Fenster vergrößern.", "Die Pfeile öffnen es groß, die anderen bleiben daneben; die Vorlesung läuft weiter. Das X schließt es.", "Schreib hier frei, wie auf einem Notizblock. Unterstreiche einen Satz der Zusammenfassung und er landet hier, mit einem Pfeil für deine Notiz.", "Unterstreichen.", "Markiere einen Satz der Zusammenfassung und drücke Unterstreichen: Er landet auf der Tafel.", "Zusammenfassung und Tafel, nebeneinander"],
    pl: ["Streszczenie", "Zaznacz zdanie, aby je podkreślić", "Podyktuj notatki", "Powiększ", "Poszerz lub zwęź.", "Przeciągnij zielony uchwyt między panelami; podwójne kliknięcie przywraca układ.", "Powiększ panel.", "Strzałki otwierają go w dużym rozmiarze, a pozostałe zostają obok; wykład trwa dalej. X go zamyka.", "Pisz tu swobodnie, jak w notatniku. Podkreśl zdanie w streszczeniu, a pojawi się tutaj ze strzałką na notatkę.", "Podkreśl.", "Zaznacz zdanie w streszczeniu i naciśnij Podkreśl: trafi na tablicę.", "Streszczenie i tablica obok siebie"],
    lt: ["Santrauka", "Pažymėk sakinį, kad jį pabrauktum", "Padiktuok užrašus", "Padidinti", "Praplėsk arba susiaurink.", "Tempk žalią rankenėlę tarp dviejų langų; dukart spustelėk, kad grįžtum.", "Padidink langą.", "Rodyklės atidaro jį dideliu, kiti lieka šalia; paskaita tęsiasi. X jį uždaro.", "Rašyk čia laisvai, kaip užrašų knygelėje. Pabrauk santraukos sakinį ir jis atsiras čia su rodykle tavo pastabai.", "Pabrauk.", "Pažymėk santraukos sakinį ir spausk „Pabraukti“: jis atsiras lentoje.", "Santrauka ir lenta greta"],
    bg: ["Резюме", "Избери изречение, за да го подчертаеш", "Продиктувай бележките си", "Уголеми", "Разшири или стесни.", "Плъзни зелената дръжка между два панела; двойно щракване връща както беше.", "Уголеми панел.", "Стрелките го отварят голям, а другите остават до него; лекцията продължава. Х го затваря.", "Пиши тук свободно, като в тетрадка. Подчертай изречение от резюмето и то идва тук със стрелка за бележката ти.", "Подчертай.", "Избери изречение от резюмето и натисни „Подчертай“: идва на дъската.", "Резюме и дъска, едно до друго"],
    el: ["Περίληψη", "Επίλεξε μια πρόταση για να την υπογραμμίσεις", "Υπαγόρευσε τις σημειώσεις σου", "Μεγέθυνση", "Πλάτυνε ή στένεψε.", "Σύρε την πράσινη λαβή ανάμεσα σε δύο πλαίσια· διπλό κλικ για επαναφορά.", "Μεγέθυνε ένα πλαίσιο.", "Τα βέλη το ανοίγουν μεγάλο, με τα άλλα δίπλα· η διάλεξη συνεχίζεται. Το X το κλείνει.", "Γράψε εδώ ελεύθερα, όπως σε τετράδιο. Υπογράμμισε μια πρόταση της περίληψης και έρχεται εδώ, με ένα βέλος για τη σημείωσή σου.", "Υπογράμμισε.", "Επίλεξε μια πρόταση της περίληψης και πάτησε Υπογράμμιση: έρχεται στον πίνακα.", "Περίληψη και πίνακας, δίπλα δίπλα"] };
  window.EOK_DICT = window.EOK_DICT || {};
  Object.keys(T).forEach(function (l) { var d = window.EOK_DICT[l] = window.EOK_DICT[l] || {}; K.forEach(function (k, i) { if (!d[k]) d[k] = T[l][i]; }); });

  /* ================= THE BOARD ================= */
  /* Le sottolineature fatte sui propri appunti si salvano dentro il testo così:
     ⟦#48F89B|parole sottolineate⟧. Qui le si trasformano in evidenziatore e ritorno. */
  var SEGNO = /\u27E6(#[0-9a-fA-F]{3,8}|rgba?\([^|\u27E7]*\))\|([^\u27E7]*)\u27E7/g;
  function senzaSegni(t) { return String(t || '').replace(SEGNO, '$2'); }
  function riempi(el, testo) {
    var t = String(testo || ''), ult = 0, m; SEGNO.lastIndex = 0;
    while ((m = SEGNO.exec(t))) {
      if (m.index > ult) el.appendChild(document.createTextNode(t.slice(ult, m.index)));
      var mk = document.createElement('mark'); mk.className = 'zn-hl'; mk.style.backgroundColor = m[1]; mk.textContent = m[2]; el.appendChild(mk);
      ult = m.index + m[0].length;
    }
    if (ult < t.length) el.appendChild(document.createTextNode(t.slice(ult)));
  }
  function segniHTML(t) { return esc(t).replace(/\u27E6(#[0-9a-fA-F]{3,8}|rgba?\([^|\u27E7]*\))\|([^\u27E7]*)\u27E7/g, function (_, c, x) { return '<mark style="background:' + c + ';padding:0 2px;border-radius:2px">' + x + '</mark>'; }); }

  function creaLavagna(foglio, o) {
    var lavagna = (o.iniziale || []).slice();
  function riga(seg) {
    var r = document.createElement('div'); r.className = 'zn-riga'; r.dataset.id = seg.id || '';
    var q = document.createElement('span'); q.className = 'zn-q'; q.contentEditable = 'false'; q.style.setProperty('--c', seg.c || '#48F89B');
    var f = document.createElement('span'); f.className = 'zn-f'; f.textContent = seg.q; q.appendChild(f);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'zn-x'; x.setAttribute('aria-label', L('Remove from the board')); x.innerHTML = IC.x; q.appendChild(x);
    var a = document.createElement('span'); a.className = 'zn-a'; a.contentEditable = 'false'; a.textContent = '↳';
    r.appendChild(q); r.appendChild(a); if (seg.n) riempi(r, seg.n); else r.appendChild(document.createTextNode(' '));
    return r;
  }
  function disegnaLavagna() {
    foglio.innerHTML = '';
    lavagna.forEach(function (c) {
      if (c.t === 'q') { foglio.appendChild(riga(c)); return; }
      String(c.x || '').split('\n').forEach(function (l) { var d = document.createElement('div'); if (l) riempi(d, l); else d.appendChild(document.createElement('br')); foglio.appendChild(d); });
    });
    conta();
  }
  function righeDi(nodo) {
    var out = [''], BLOCCO = /^(DIV|P|LI|UL|OL|H\d|BLOCKQUOTE)$/;
    (function giu(n) {
      if (n.nodeType === 3) { out[out.length - 1] += n.textContent.replace(/ /g, ' '); return; }
      if (n.nodeType === 1 && n.tagName === 'MARK' && n.classList.contains('zn-hl')) { out[out.length - 1] += '\u27E6' + (n.style.backgroundColor || '#48F89B') + '|' + n.textContent.replace(/\u00a0/g, ' ').replace(/[\u27E6\u27E7|]/g, '') + '\u27E7'; return; }
      if (n.nodeType !== 1 || (n.classList && (n.classList.contains('zn-q') || n.classList.contains('zn-a')))) return;
      if (n.tagName === 'BR') { out.push(''); return; }
      var bl = BLOCCO.test(n.tagName); if (bl && out[out.length - 1] !== '') out.push('');
      n.childNodes.forEach(giu);
      if (bl && out[out.length - 1] !== '') out.push('');
    })(nodo);
    return out;
  }
  // quello che scrivi accanto alla freccia appartiene a quella sottolineatura; sotto, a capo, è un appunto libero
  function serializza() {
    var out = [], buf = null;
    function metti(l2) { l2.forEach(function (l) { (buf = buf || []).push(l); }); }
    function svuota() { if (buf) { while (buf.length && !buf[buf.length - 1].trim()) buf.pop(); while (buf.length && !buf[0].trim()) buf.shift(); if (buf.length) out.push({ t: 'x', x: buf.join('\n') }); buf = null; } }
    // i pezzi «in riga» (testo, sottolineature) stanno sulla stessa riga finché non arriva un a capo
    var aperta = false;
    function inRiga(t) { if (aperta && buf && buf.length) buf[buf.length - 1] += t; else metti([t]); aperta = true; }
    foglio.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { inRiga(n.textContent.replace(/\u00a0/g, ' ')); return; }
      if (n.nodeType !== 1) return;
      if (/^(MARK|SPAN|B|I|FONT)$/.test(n.tagName) && !n.classList.contains('zn-q') && !$('.zn-q', n)) { inRiga(righeDi(n).join(' ')); return; }
      aperta = false;
      var q = n.classList.contains('zn-q') ? n : n.querySelector && n.querySelector('.zn-q');
      if (q) {
        svuota();
        var l2 = q !== n ? righeDi(n) : [''], r = q.closest('.zn-riga');
        out.push({ t: 'q', id: r ? r.dataset.id : '', q: $('.zn-f', q).textContent, c: q.style.getPropertyValue('--c') || '', n: (l2[0] || '').trim() });
        if (l2.length > 1) metti(l2.slice(1));
      } else {
        var ln = righeDi(n); if (n.tagName === 'BR') ln = ['']; metti(ln.length > 1 && ln[ln.length - 1] === '' ? ln.slice(0, -1) : ln);
      }
    });
    svuota();
    lavagna = out.filter(function (c) { return c.t === 'q' || (c.x && c.x.trim()); });
    if (o.salva) o.salva(lavagna); conta();
  }
  function conta() {
    var n = lavagna.filter(function (c) { return c.t === 'q'; }).length;
    if (o.conta) o.conta.textContent = n ? n + ' ' + L(n === 1 ? 'highlight' : 'highlights') : '';
    foglio.classList.toggle('vuota', !foglio.textContent.trim() && !$('.zn-q', foglio));
  }
  function aggiungiSegno(testo, c, id, nota, silenzioso) {
    if (foglio.classList.contains('vuota')) foglio.innerHTML = '';
    var r = riga({ q: testo, c: c, id: id, n: nota || '' }); foglio.appendChild(r); serializza();
    if (silenzioso) return;
    if (o.mostra) o.mostra();
    try { foglio.focus({ preventScroll: true }); var t = r.lastChild, rg = document.createRange(); rg.setStart(t, t.textContent.length); rg.collapse(true); var s = getSelection(); s.removeAllRanges(); s.addRange(rg); r.scrollIntoView({ block: 'nearest' }); } catch (x) {}
    r.classList.add('entra');
  }
  var attesa = 0;
  foglio.addEventListener('input', function () { clearTimeout(attesa); attesa = setTimeout(serializza, 300); conta(); });
  foglio.addEventListener('blur', serializza);
  foglio.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text'); if (t) document.execCommand('insertText', false, t); });
  // Invio in fondo all'appunto di una sottolineatura apre una riga libera sotto
  foglio.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    var sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return;
    var r = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode).closest('.zn-riga'); if (!r || !foglio.contains(r)) return;
    var resto = document.createRange(); resto.setStart(sel.anchorNode, sel.anchorOffset); resto.setEndAfter(r.lastChild);
    if (resto.toString().trim()) return;
    e.preventDefault();
    var d = document.createElement('div'); d.appendChild(document.createElement('br')); r.parentNode.insertBefore(d, r.nextSibling);
    var r2 = document.createRange(); r2.setStart(d, 0); r2.collapse(true); sel.removeAllRanges(); sel.addRange(r2); serializza();
  });
  // a click on the empty sheet can leave the cursor inside the arrow, where nothing can be typed: it goes just after
  foglio.addEventListener('click', function () {
    var s = getSelection(), n = s && s.isCollapsed && s.anchorNode, a = n && (n.nodeType === 1 ? n : n.parentNode).closest('.zn-a'); if (!a || !foglio.contains(a)) return;
    var t = a.nextSibling; if (!t || t.nodeType !== 3) { t = document.createTextNode(' '); a.parentNode.insertBefore(t, a.nextSibling); }
    var rg = document.createRange(); rg.setStart(t, Math.min(1, t.length)); rg.collapse(true); s.removeAllRanges(); s.addRange(rg);
  });
  foglio.addEventListener('click', function (e) {
    var x = e.target.closest('.zn-x'); if (!x) return;
    var r = x.closest('.zn-riga'), id = r && r.dataset.id;
    var q = x.closest('.zn-q'), a = r && $('.zn-a', r); if (q) q.remove(); if (a) a.remove(); if (r && !r.textContent.trim()) r.remove();
    if (id && o.cancella) o.cancella(id);
    serializza();
  });
  /* selezioni del testo scritto da te: compaiono «Copia» e «Sottolinea» (e «Togli» se è già sottolineato) */
  var barra = document.createElement('div'); barra.className = 'zn-barra notranslate'; barra.setAttribute('role', 'toolbar');
  barra.innerHTML = '<button type="button" data-z="copia">' + esc(L('Copy')) + '</button><button type="button" data-z="sotto" class="oro">' + esc(L('Underline')) + '</button><button type="button" data-z="togli">' + esc(L('Remove')) + '</button>';
  document.body.appendChild(barra);
  function selDentro() { var sl = getSelection(); if (!sl || !sl.rangeCount || sl.isCollapsed || !sl.toString().trim()) return null; var r = sl.getRangeAt(0); return foglio.contains(r.commonAncestorContainer) ? r : null; }
  function markDi(n) { var e = n && (n.nodeType === 3 ? n.parentNode : n); return e && e.closest ? e.closest('mark.zn-hl') : null; }
  function mostraBarra() {
    var r = selDentro();
    // il vecchio «Sottolinea» sparisce finché la selezione è dentro una qualsiasi lavagna
    var sg = getSelection(), an = sg && sg.rangeCount ? sg.anchorNode : null, el = an && (an.nodeType === 3 ? an.parentNode : an);
    document.body.classList.toggle('zn-sel', !!(el && el.closest && el.closest('.rm-sheet')) && !sg.isCollapsed);
    if (!r) { barra.classList.remove('on'); return; }
    var rr = r.getBoundingClientRect(); if (!rr.width && !rr.height) return;
    barra.classList.toggle('con-togli', !!(markDi(r.startContainer) || markDi(r.endContainer)));
    barra.classList.add('on');
    var w = barra.offsetWidth || 220;
    barra.style.left = Math.max(8, Math.min(innerWidth - w - 8, rr.left + rr.width / 2 - w / 2)) + 'px';
    // sul telefono sotto la selezione (sopra c'è il menu del telefono), lasciando spazio ai cursori
    var tocco = matchMedia('(pointer:coarse)').matches, giu = rr.bottom + 34;
    if (tocco && giu + 50 < innerHeight - 90) barra.style.top = giu + 'px';
    else barra.style.top = (rr.top > 60 ? rr.top - 48 : rr.bottom + 8) + 'px';
    var f = document.getElementById('floating-highlighter'); if (f) f.style.display = 'none';
  }
  var tSel = 0;
  document.addEventListener('selectionchange', function () { var sl = getSelection(); if (sl && sl.rangeCount && foglio.contains(sl.anchorNode)) document.body.classList.add('zn-sel'); clearTimeout(tSel); tSel = setTimeout(mostraBarra, 160); });
  foglio.addEventListener('scroll', function () { barra.classList.remove('on'); }, { passive: true });
  (foglio.closest('.pann-b') || foglio).addEventListener('scroll', function () { barra.classList.remove('on'); }, { passive: true });
  barra.addEventListener('mousedown', function (e) { e.preventDefault(); });
  barra.addEventListener('click', function (e) {
    var b = e.target.closest('[data-z]'); if (!b) return; var r = selDentro(); if (!r) { barra.classList.remove('on'); return; }
    var z = b.dataset.z, sl = getSelection();
    if (z === 'copia') { var t = r.toString(); try { navigator.clipboard.writeText(t); } catch (x) {} b.textContent = L('Copied'); setTimeout(function () { b.textContent = L('Copy'); barra.classList.remove('on'); }, 900); return; }
    if (z === 'togli') {
      $$('mark.zn-hl', foglio).forEach(function (m) { if (r.intersectsNode(m)) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize(); } });
    } else {
      var col = '#48F89B'; try { if (typeof hlActiveColor !== 'undefined' && hlActiveColor) col = hlActiveColor; } catch (x) {}   // eslint-disable-line no-undef
      // si sottolinea un pezzo di testo per volta: niente sottolineature dentro le frasi del riassunto
      var testi = []; var w = document.createTreeWalker(foglio, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { if (!n.nodeValue.trim() || !r.intersectsNode(n)) return NodeFilter.FILTER_REJECT; var pe = n.parentNode; if (pe.closest('.zn-q, .zn-a, mark.zn-hl')) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; } });
      var n; while ((n = w.nextNode())) testi.push(n);
      testi.forEach(function (tn) {
        var da = tn === r.startContainer ? r.startOffset : 0, a = tn === r.endContainer ? r.endOffset : tn.nodeValue.length;
        if (a <= da) return;
        var mezzo = tn; if (da > 0) mezzo = tn.splitText(da); if (a - da < mezzo.nodeValue.length) mezzo.splitText(a - da);
        var mk = document.createElement('mark'); mk.className = 'zn-hl'; mk.style.backgroundColor = col;
        mezzo.parentNode.insertBefore(mk, mezzo); mk.appendChild(mezzo);
      });
    }
    sl.removeAllRanges(); barra.classList.remove('on'); serializza();
  });
  disegnaLavagna();
  function togli(id) {
    var r = $('.zn-riga[data-id="' + id + '"]', foglio); if (!r) return;
    var q = $('.zn-q', r), a = $('.zn-a', r); if (q) q.remove(); if (a) a.remove(); if (!r.textContent.trim()) r.remove();
    serializza();
  }
  return { aggiungi: aggiungiSegno, serializza: serializza, togli: togli, disegna: disegnaLavagna, righe: function () { serializza(); return lavagna; },
    ha: function (id) { return !!$('.zn-riga[data-id="' + id + '"] .zn-q', foglio); }, ids: function () { return $$('.zn-riga .zn-q', foglio).map(function (q) { return q.closest('.zn-riga').dataset.id; }); } };
  }
  E.board = creaLavagna; E.plainNote = senzaSegni;
  E.micButton = function (extra) { return '<button type="button" class="pann-btn zn-mic' + (extra || '') + '" data-a="detta" aria-pressed="false" title="' + esc(L('Dictate your notes')) + '">' + MIC + '<span>' + esc(L('Dictate')) + '</span></button>'; };

  function dettatura(btns, foglio, avviso) {
    btns = [].concat(btns).filter(Boolean);   // più pulsanti (in alto e in basso) comandano la stessa dettatura
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, attivo = false, provv = null;
    if (!SR) { btns.forEach(function (btn) { btn.addEventListener('click', function () { avviso(L('Dictation is not available in this browser. It works in Chrome, Edge and Safari.')); }); }); return; }
    function stato(on) { attivo = on; btns.forEach(function (btn) { btn.classList.toggle('in-ascolto', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); var sp = btn.querySelector('span'); if (sp) sp.textContent = on ? (btn.dataset.on || L('Listening… tap to stop')) : (btn.dataset.off || L('Dictate')); }); if (!on && provv) { provv.remove(); provv = null; } }
    // il testo dettato va dove c'è il cursore nella lavagna; se il cursore è altrove, in fondo
    function punto() {
      var sel = getSelection();
      if (sel && sel.rangeCount && foglio.contains(sel.anchorNode)) return sel.getRangeAt(0);
      if (foglio.classList.contains('vuota')) foglio.innerHTML = '';
      var d = document.createElement('div'); foglio.appendChild(d);
      var r = document.createRange(); r.setStart(d, 0); r.collapse(true); return r;
    }
    function scrivi(t) {
      if (!t) return;
      var r = punto(), pr = document.createRange(); pr.setStart(foglio, 0); pr.setEnd(r.startContainer, r.startOffset); var prima = pr.toString();
      var nodo = document.createTextNode((prima && !/\s$/.test(prima) ? ' ' : '') + t.trim());
      r.insertNode(nodo); r.setStartAfter(nodo); r.collapse(true);
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      foglio.dispatchEvent(new Event('input', { bubbles: true }));
      segui(nodo);
    }
    // la lavagna segue la dettatura: l'ultima parola scritta resta sempre in vista
    // (sopra il riquadro grigio con le parole che stai ancora dicendo)
    function segui(nodo) {
      var sc = foglio.closest('.pann-b') || foglio; if (!nodo || !sc) return;
      var rg = document.createRange(); rg.selectNodeContents(nodo);
      var rr = rg.getBoundingClientRect(), sr = sc.getBoundingClientRect(), margine = 96;
      if (!rr.height) return;
      if (rr.bottom > sr.bottom - margine) sc.scrollTo({ top: sc.scrollTop + rr.bottom - sr.bottom + margine, behavior: RIDUCI ? 'auto' : 'smooth' });
      else if (rr.top < sr.top + 8) sc.scrollTo({ top: sc.scrollTop + rr.top - sr.top - 8, behavior: RIDUCI ? 'auto' : 'smooth' });
    }
    btns.forEach(function (btn) {
    btn.addEventListener('mousedown', function (e) { e.preventDefault(); });   // il cursore resta dov'era nella lavagna
    btn.addEventListener('click', function () {
      if (attivo && rec) { rec.stop(); return; }
      try {
        rec = new SR(); rec.lang = { en: 'en-GB', it: 'it-IT', fr: 'fr-FR', es: 'es-ES', de: 'de-DE', pl: 'pl-PL', lt: 'lt-LT', bg: 'bg-BG', el: 'el-GR' }[E.lang] || 'en-GB'; rec.continuous = true; rec.interimResults = true;
        rec.onresult = function (ev) {
          var parz = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) scrivi(ev.results[i][0].transcript); else parz += ev.results[i][0].transcript; }
          if (!provv) { provv = document.createElement('div'); provv.className = 'zn-provv'; provv.setAttribute('aria-live', 'polite'); (foglio.closest('.pann') || foglio.parentNode).appendChild(provv); }
          provv.textContent = parz; provv.hidden = !parz;
          if (parz) { var sl = getSelection(); if (sl && sl.rangeCount && foglio.contains(sl.anchorNode)) { var nn = sl.anchorNode.nodeType === 3 ? sl.anchorNode : (sl.anchorNode.childNodes[sl.anchorOffset - 1] || sl.anchorNode); segui(nn); } }
        };
        rec.onend = function () { stato(false); };
        rec.onerror = function (ev) { stato(false); if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') avviso(L('The microphone is blocked here. On the published site the browser asks for permission.')); };
        rec.start(); stato(true);
        if (foglio.classList.contains('vuota')) { foglio.focus({ preventScroll: true }); }
      } catch (x) { stato(false); avviso(L('Dictation could not start. Try again.')); }
    });
    });
  }
  E.dictate = function (btns, foglio) { dettatura(btns, foglio, function (t) { if (E.toast) E.toast(t); }); };

  /* ================= A PANEL, LARGE =================
     The desk itself comes forward over the page: the chosen panel takes most of it and the
     others stay beside it, alive. The recording is never moved, so it never stops. */
  var aperto = null;
  function flip(desk, cambia) {
    var prima = {}; $$('.pann', desk).forEach(function (p) { if (!p.classList.contains('off')) prima[p.dataset.pann] = p.getBoundingClientRect(); });
    cambia();
    if (RIDUCI) return;
    $$('.pann', desk).forEach(function (p) {
      var a = prima[p.dataset.pann]; if (!a || !a.width || p.classList.contains('off') || !p.animate) return; var b = p.getBoundingClientRect(); if (!b.width) return;
      p.style.transformOrigin = 'top left';
      p.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  function segna(desk) {
    $$('.pann', desk).forEach(function (p) {
      var b = $('.pann-big', p), on = desk.classList.contains('exp') && p.classList.contains('big1'); if (!b) return;
      b.innerHTML = on ? IC.x : IC.apri; b.classList.toggle('chiudi', on); b.setAttribute('aria-label', L(on ? 'Close' : 'Enlarge') + ': ' + (($('.pann-h b', p) || {}).textContent || '')); b.title = L(on ? 'Close' : 'Enlarge');
    });
  }
  function chiudi() {
    if (!aperto) return; var d = aperto; aperto = null;
    flip(d, function () { d.classList.remove('exp'); delete d.dataset.side; document.body.classList.remove('eok-exp'); $$('.pann', d).forEach(function (p) { p.classList.remove('big1', 'side1', 'side2'); }); if (d._posto) { d._posto.remove(); d._posto = null; } });
    segna(d); d.dispatchEvent(new Event('eok-layout'));
  }
  function apri(desk, p) {
    var gia = desk.classList.contains('exp');
    flip(desk, function () {
      if (!gia) { var s = document.createElement('div'); s.style.height = desk.offsetHeight + 'px'; desk.parentNode.insertBefore(s, desk); desk._posto = s; }   /* the page behind keeps its place */
      desk.classList.add('exp'); document.body.classList.add('eok-exp'); aperto = desk;
      var altri = $$('.pann', desk).filter(function (x) { return x !== p && !x.classList.contains('off'); });
      altri.sort(function (a, b) { var o = { video: 0, tr: 1, testo: 1, board: 2, sboard: 2 }; return o[a.dataset.pann] - o[b.dataset.pann]; });
      $$('.pann', desk).forEach(function (x) { x.classList.remove('big1', 'side1', 'side2'); }); p.classList.add('big1'); altri.forEach(function (x, i) { x.classList.add('side' + (i + 1)); });
      desk.dataset.side = altri.length + (altri[0] && altri[0].dataset.pann === 'video' ? 'v' : '');
    });
    segna(desk); desk.dispatchEvent(new Event('eok-layout'));
  }
  E.enlarge = function (desk) {
    $$('.pann', desk).forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pann-big'; $('.pann-h', p).appendChild(b); b.addEventListener('click', function () { if (p.classList.contains('big1') && desk.classList.contains('exp')) chiudi(); else apri(desk, p); }); });
    desk.addEventListener('click', function (e) { if (e.target === desk && desk.classList.contains('exp')) chiudi(); });
    segna(desk);
  };
  E.closeLarge = chiudi; E.isLarge = function () { return !!aperto; };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aperto && !$('#eok-modal') && !$('#eok-sheet')) { e.stopPropagation(); chiudi(); } }, true);

  /* ---------- the arrows of the scroll bar: some systems do not draw them, so they are ours, the same everywhere ---------- */
  E.arrows = function (box) {
    if (!box || box._fr) return; box._fr = 1; box.classList.add('eok-fr'); var casa = box.parentElement; if (getComputedStyle(casa).position === 'static') casa.style.position = 'relative';
    var b = [-1, 1].map(function (v) {
      var x = document.createElement('button'); x.type = 'button'; x.tabIndex = -1; x.className = 'eok-freccia notranslate'; x.setAttribute('aria-hidden', 'true'); x.innerHTML = '<svg viewBox="0 0 12 12"><path d="' + (v < 0 ? 'M2.5 8 6 4.2 9.5 8' : 'M2.5 4 6 7.8 9.5 4') + '"/></svg>'; casa.appendChild(x);
      var t = 0, stop = function () { clearInterval(t); t = 0; };
      x.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); box.dispatchEvent(new Event('wheel')); box.scrollBy({ top: v * 70, behavior: RIDUCI ? 'auto' : 'smooth' }); stop(); t = setTimeout(function () { t = setInterval(function () { box.dispatchEvent(new Event('wheel')); box.scrollBy({ top: v * 16, behavior: 'instant' }); }, 16); }, 340); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { x.addEventListener(n, stop); }); return x;
    });
    function metti() {
      var h = box.clientHeight, no = !h || getComputedStyle(box).overflowY === 'visible'; b.forEach(function (x) { x.hidden = no; }); if (no) return;
      var dx = casa.clientWidth - (box.offsetLeft + box.offsetWidth); b[0].style.right = b[1].style.right = dx + 'px'; b[0].style.top = box.offsetTop + 'px'; b[1].style.top = (box.offsetTop + box.offsetHeight - 18) + 'px'; stato();
    }
    function stato() { b[0].classList.toggle('fine', box.scrollTop < 2); b[1].classList.toggle('fine', box.scrollTop + box.clientHeight > box.scrollHeight - 2); }
    box.addEventListener('scroll', stato, { passive: true }); new ResizeObserver(metti).observe(box); new ResizeObserver(metti).observe(casa);
    new MutationObserver(function () { setTimeout(metti, 30); }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); setInterval(stato, 1200); metti();
  };

  /* ================= THE HANDLES BETWEEN THE PANELS ================= */
  E.handles = function (desk, key, base) {
    var D = ls.get(key) || {}, mv = document.createElement('div'), mh = document.createElement('div');
    mv.className = 'rm-hd rm-hv'; mh.className = 'rm-hd rm-hh'; [mv, mh].forEach(function (m) { m.innerHTML = '<i></i>'; m.tabIndex = 0; m.setAttribute('role', 'separator'); m.setAttribute('aria-label', L('Widen or narrow.')); m.title = L('Widen or narrow.'); desk.appendChild(m); });
    mv.setAttribute('aria-orientation', 'vertical'); mh.setAttribute('aria-orientation', 'horizontal');
    function vars() { var c = D.c || base.c, r = D.r || base.r; desk.style.setProperty('--cf', c + 'fr'); desk.style.setProperty('--cf2', (1 - c) + 'fr'); desk.style.setProperty('--rf', r + 'fr'); desk.style.setProperty('--rf2', (1 - r) + 'fr'); }
    function metti() {
      var P = {}; $$('.pann', desk).forEach(function (p) { if (!p.classList.contains('off')) P[p.dataset.slot] = p.getBoundingClientRect(); });
      var no = stretto() || desk.classList.contains('exp'), B = desk.getBoundingClientRect();
      mv.hidden = no || !P.a || !P.b; mh.hidden = no || !P.c;
      if (!mv.hidden) { mv.style.left = ((P.a.right + P.b.left) / 2 - B.left) + 'px'; mv.style.top = (P.a.top - B.top) + 'px'; mv.style.height = P.a.height + 'px'; }
      if (!mh.hidden) { mh.style.top = ((P.b.bottom + P.c.top) / 2 - B.top) + 'px'; mh.style.left = (P.b.left - B.left) + 'px'; mh.style.width = P.b.width + 'px'; }
    }
    function prendi(m, asse) {
      var lim = function (v) { return Math.max(.26, Math.min(.78, v)); };
      m.addEventListener('pointerdown', function (e) {
        e.preventDefault(); m.setPointerCapture(e.pointerId); m.classList.add('on'); desk.classList.add('sizing');
        function sp(ev) { var B = desk.getBoundingClientRect(); if (asse === 'c') D.c = lim((ev.clientX - B.left) / B.width); else D.r = lim((ev.clientY - B.top) / B.height); vars(); metti(); }
        function su() { m.removeEventListener('pointermove', sp); m.classList.remove('on'); desk.classList.remove('sizing'); ls.set(key, D); }
        m.addEventListener('pointermove', sp); m.addEventListener('pointerup', su, { once: true }); m.addEventListener('pointercancel', su, { once: true });
      });
      m.addEventListener('dblclick', function () { delete D[asse]; ls.set(key, D); vars(); metti(); });
      m.addEventListener('keydown', function (e) { var d = { ArrowLeft: -.03, ArrowUp: -.03, ArrowRight: .03, ArrowDown: .03 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); D[asse] = lim((D[asse] || base[asse]) + d); ls.set(key, D); vars(); metti(); });
    }
    prendi(mv, 'c'); prendi(mh, 'r'); vars(); metti();
    if (window.ResizeObserver) { var ro = new ResizeObserver(metti); ro.observe(desk); $$('.pann', desk).forEach(function (p) { ro.observe(p); }); }
    desk.addEventListener('eok-layout', function () { setTimeout(metti, 30); setTimeout(metti, 480); }); addEventListener('resize', metti);
    return { reset: function () { D = {}; ls.set(key, D); vars(); setTimeout(metti, 30); } };
  };

  /* ================= THE SUMMARY AND ITS BOARD, SIDE BY SIDE ================= */
  E.mountSummary = function () {
    var griglia = document.getElementById('riass-grid'), cont = document.getElementById('dyn-riassuntone-container'), noteBox = document.getElementById('riassuntone-notes-widget'), wbBody = document.getElementById('wb-body');
    if (!griglia || !cont || !noteBox || !wbBody || $('.eok-sum')) return;
    var file = (new URLSearchParams(location.search).get('file')) || 'lesson', SK = 'eok_sum::' + file, KL = 'eok_sum_layout';
    var NOMI = { testo: L('Summary'), sboard: L('Board') }, colonna = cont.parentElement, hint = griglia.querySelector('.wb-hint'), area = noteBox.querySelector('.notes-area') || $('#smart-whiteboard .notes-area');
    var st = document.createElement('div'); st.className = 'eok-sum';
    st.innerHTML = '<div class="rm-bar notranslate"><div class="rm-dock" role="group" aria-label="' + esc(L('Panels')) + '"></div><div class="rm-acts"><button type="button" class="rm-ghost" data-a="ordine">' + esc(L('Tidy up')) + '</button><button type="button" class="rm-help" data-a="aiuto" aria-label="' + esc(L('How the room works')) + '">?</button></div></div>' +
      '<div class="rm-desk sum-desk" data-slots="2">' +
        '<section class="pann" data-pann="testo"><div class="pann-h notranslate">' + PRESA + '<b>' + esc(NOMI.testo) + '</b><span class="pann-sub">' + esc(L('Select a sentence to underline it')) + '</span></div><div class="pann-b sum-testo"></div></section>' +
        '<section class="pann" data-pann="sboard"><div class="pann-h notranslate">' + PRESA + '<b>' + esc(NOMI.sboard) + '</b><span class="pann-sub" data-cnt></span>' + E.micButton() + '<button type="button" class="pann-btn" data-a="copia">' + esc(L('Copy')) + '</button><button type="button" class="pann-btn go" data-a="stampa">' + esc(L('Print / PDF')) + '</button></div>' +
          '<div class="sum-colori"></div><div class="pann-b sum-lav"><div class="rm-sheet notranslate" contenteditable="true" spellcheck="true"></div></div></section>' +
      '</div>';
    griglia.parentNode.insertBefore(st, griglia);
    var desk = $('.rm-desk', st), foglio = $('.rm-sheet', st);
    foglio.dataset.ph = L('Write freely here, like on a notepad. Underline a sentence of the summary and it lands here, with an arrow for your note.');
    $('.sum-testo', st).appendChild(colonna);   /* the real text moves in: everything that already worked on it keeps working */
    var pal = hint && hint.querySelector('.hl-palette-row'); if (pal) $('.sum-colori', st).appendChild(pal);
    griglia.style.setProperty('display', 'none', 'important'); griglia.setAttribute('aria-hidden', 'true');
    (function via(k) { var b = document.getElementById('ums-studio-btn'); if (b) b.style.display = 'none'; else if (k < 60) setTimeout(function () { via(k + 1); }, 300); })(0);

    /* behind the scenes the engine keeps its own rows (saving, "Remove", restoring): the board and the rows stay aligned both ways */
    var stato = ls.get(SK) || {}, nuovo = !Array.isArray(stato.b), scrivo = false, pronti = false, att = 0;
    function righe() { return $$('.wb-row', wbBody); }
    function daRiga(r) { return { t: 'q', id: r.dataset.hlId, q: ($('.wb-hl-text', r) || {}).textContent || '', c: r.dataset.hlColor || '#FFF176', n: (($('.wb-note-input', r) || {}).value || '').trim() }; }
    var B = creaLavagna(foglio, {
      iniziale: nuovo ? righe().map(daRiga) : stato.b, conta: $('[data-cnt]', st),
      cancella: function (id) { try { if (typeof wbDeleteEntry === 'function') wbDeleteEntry(id); } catch (x) {} },   // eslint-disable-line no-undef
      mostra: function () { if (D.off.indexOf('sboard') >= 0) { D.off = []; salvaD(); applica(true); } },
      salva: function (a) {
        stato.b = a; ls.set(SK, stato); scrivo = true;
        a.forEach(function (c) { if (c.t !== 'q') return; var i = $('.wb-row[data-hl-id="' + c.id + '"] .wb-note-input', wbBody), n = senzaSegni(c.n); if (i && i.value !== n) { i.value = n; i.dispatchEvent(new Event('input', { bubbles: true })); } });
        scrivo = false;
      }
    });
    E.sumBoard = function () { return B.righe(); };
    function allinea(nuove) {
      var ids = righe().map(function (r) { return r.dataset.hlId; }), qui = B.ids();
      righe().forEach(function (r) { if (qui.indexOf(r.dataset.hlId) >= 0) return; var c = daRiga(r), viva = pronti && nuove && nuove.indexOf(r) >= 0; B.aggiungi(c.q, c.c, c.id, c.n, !viva); });
      if (pronti) qui.forEach(function (id) { if (id && ids.indexOf(id) < 0) B.togli(id); });
    }
    new MutationObserver(function (ms) {
      if (scrivo) return; var nuove = []; ms.forEach(function (x) { Array.prototype.forEach.call(x.addedNodes, function (n) { if (n.classList && n.classList.contains('wb-row')) nuove.push(n); }); });
      clearTimeout(att); att = setTimeout(function () { allinea(nuove); }, nuove.length && pronti ? 30 : 500);
    }).observe(wbBody, { childList: true });
    allinea();
    setTimeout(function () {
      pronti = true; allinea();
      if (nuovo) {   /* notes written before the board moved here */
        var v = []; try { v = JSON.parse(localStorage.getItem('eok_free::' + ((location.search.match(/file=([^&]+)/) || [])[1] || 'lesson')) || '[]').map(function (x) { return x.x; }); } catch (e) {}
        if (area && area.value.trim()) v.push(area.value.trim()); v = v.filter(function (x) { return x && x.trim(); });
        if (v.length) { v.join('\n').split('\n').forEach(function (l) { var d = document.createElement('div'); if (l) d.textContent = l; else d.appendChild(document.createElement('br')); if (foglio.classList.contains('vuota')) foglio.innerHTML = ''; foglio.appendChild(d); }); B.serializza(); }
      }
    }, 3500);
    E.dictate([$('[data-a="detta"]', st)], foglio);
    document.addEventListener('selectionchange', function () { var s = getSelection(); if (s && s.rangeCount && foglio.contains(s.anchorNode)) setTimeout(function () { var f = document.getElementById('floating-highlighter'); if (f) f.style.display = 'none'; }, 300); });

    /* ---------- swap, hide, resize, enlarge ---------- */
    var BASE = { order: ['testo', 'sboard'], off: [] }, D = ls.get(KL); if (!D || !Array.isArray(D.order) || D.order.length !== 2) D = JSON.parse(JSON.stringify(BASE));
    function salvaD() { ls.set(KL, D); }
    function applica(anima) {
      var vis = D.order.filter(function (id) { return D.off.indexOf(id) < 0; });
      var fa = function () {
        desk.dataset.slots = vis.length;
        $$('.pann', desk).forEach(function (p) { var i = vis.indexOf(p.dataset.pann); p.classList.toggle('off', i < 0); p.style.gridArea = i < 0 ? '' : ['a', 'b'][i]; p.dataset.slot = i < 0 ? '' : ['a', 'b'][i]; });
      };
      if (anima) flip(desk, fa); else fa();
      $('.rm-dock', st).innerHTML = D.order.map(function (id) { var off = D.off.indexOf(id) >= 0; return '<button type="button" data-dk="' + id + '" aria-pressed="' + !off + '">' + (off ? IC.occhio0 : IC.occhio) + '<span>' + esc(NOMI[id]) + '</span></button>'; }).join('');
      desk.dispatchEvent(new Event('eok-layout'));
    }
    $('.rm-dock', st).addEventListener('click', function (e) { var b = e.target.closest('[data-dk]'); if (!b) return; var i = D.off.indexOf(b.dataset.dk); if (i >= 0) D.off.splice(i, 1); else { if (D.off.length) { if (E.toast) E.toast(L('One panel always stays on.')); return; } D.off.push(b.dataset.dk); } salvaD(); applica(true); });
    desk.addEventListener('pointerdown', function (e) {
      if (stretto() || desk.classList.contains('exp')) return; var h = e.target.closest('.pann-h'); if (!h || e.target.closest('button')) return;
      var p = h.closest('.pann'), f = document.createElement('div'), dest = null; f.className = 'rm-ghostcard'; f.textContent = NOMI[p.dataset.pann]; document.body.appendChild(f); p.classList.add('held'); desk.classList.add('dragging');
      function m(ev) { f.style.left = ev.clientX + 'px'; f.style.top = ev.clientY + 'px'; f.style.opacity = 1; var u = document.elementFromPoint(ev.clientX, ev.clientY), d = u && u.closest('.sum-desk .pann:not(.off)'); if (dest && dest !== d) dest.classList.remove('target'); dest = d && d !== p ? d : null; if (dest) dest.classList.add('target'); }
      function su() { removeEventListener('pointermove', m); desk.classList.remove('dragging'); p.classList.remove('held'); f.remove(); if (dest) { dest.classList.remove('target'); D.order.reverse(); salvaD(); applica(true); } }
      addEventListener('pointermove', m); addEventListener('pointerup', su, { once: true }); e.preventDefault();
    });
    applica(false); E.arrows(cont); E.arrows($('.sum-lav', st)); E.enlarge(desk); var H = E.handles(desk, 'eok_sum_size', { c: .6, r: .5 });

    st.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
      if (a === 'stampa' && E.openSheet) E.openSheet('concept');
      if (a === 'copia') { var t = B.righe().map(function (c) { return c.t === 'q' ? '“' + c.q + '”' + (c.n ? '\n→ ' + senzaSegni(c.n) : '') : senzaSegni(c.x); }).join('\n\n'); try { navigator.clipboard.writeText(t).then(function () { b.textContent = L('Copied'); setTimeout(function () { b.textContent = L('Copy'); }, 1600); }, function () {}); } catch (x) {} }
      if (a === 'ordine') { D = JSON.parse(JSON.stringify(BASE)); salvaD(); H.reset(); applica(true); }
      if (a === 'aiuto') tutorial();
    });
    function tutorial() {
      var an = function (at, v) { return '<animate attributeName="' + at + '" dur="6s" repeatCount="indefinite" values="' + v + '" keyTimes="0;.33;.66;1"/>'; };
      var arte = '<svg viewBox="0 0 320 240" role="img" aria-label="' + esc(L('Summary and board, side by side')) + '"><rect x="8" y="8" rx="14" height="224" fill="#fff" stroke="#DDE3F1">' + an('width', '180;120;220;180') + '</rect><rect x="8" y="8" rx="7" height="15" fill="#121D4F">' + an('width', '180;120;220;180') + '</rect><rect y="8" rx="14" height="224" fill="#fff" stroke="#DDE3F1">' + an('x', '200;140;240;200') + an('width', '112;172;72;112') + '</rect><rect y="8" rx="7" height="15" fill="#48F89B">' + an('x', '200;140;240;200') + an('width', '112;172;72;112') + '</rect><rect y="92" width="5" height="56" rx="2.5" fill="#48F89B">' + an('x', '191.5;131.5;231.5;191.5') + '</rect></svg>';
      var passi = [[L('Underline.'), L('Select a sentence of the summary and press Underline: it lands on the board.')], [L('Widen or narrow.'), L('Drag the green handle between two panels; double click to go back.')], [L('Enlarge a panel.'), L('The arrows open it large, with the others beside it; the lecture keeps playing. The X closes it.')], [L('Drag to swap.'), L('Grab a panel by its header and drop it on another: they change places.')], [L('It saves itself.'), L('Layout and notes stay on this device.')]];
      E.modal({ kicker: L('The Summary'), title: L('Summary and board, side by side'), wide: true, art: '<div class="tut-art">' + arte + '</div>', html: '<ul class="tut-list">' + passi.map(function (s, i) { return '<li><i>' + String(i + 1).padStart(2, '0') + '</i><span><b>' + esc(s[0]) + '</b> ' + esc(s[1]) + '</span></li>'; }).join('') + '</ul>', onClose: function () { ls.set('eok_sum_tut', 1); } });
    }
    E.sumTutorial = function () { if (!ls.get('eok_sum_tut') && !stretto() && !$('#eok-modal')) tutorial(); };
    /* one paragraph at a time: the text takes more room, the board stays in view */
    var era = document.body.classList.contains('ums-para-on');
    new MutationObserver(function () { var on = document.body.classList.contains('ums-para-on'); if (on !== era) { era = on; desk.dispatchEvent(new Event('eok-layout')); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  };
})();
