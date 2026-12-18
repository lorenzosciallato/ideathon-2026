/* ERUA Open Knowledge — the lesson as an app.
   The study engine underneath is unchanged; this file gives it a new shell:
   1. one chapter per screen, with the chapters listed in a side panel;
   2. previous / next at the foot of every chapter and a progress line;
   3. notes in one drawer, opened from any chapter;
   4. the quiz one question at a time, with a result at the end;
   5. flashcards drawn with ERUA shapes instead of photographs;
   6. a designed stand-in where the demo has no audio or video. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var E = window.EOK || {};
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var L = E.L || function (k) { return k; };
  var Q = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (_, k, v) { try { Q[k] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {} });
  /* the ERUA Open Knowledge logo always leads to the landing page */
  document.addEventListener('click', function (e) { var a = e.target.closest('.s-home'); if (!a) return; e.preventDefault(); try { sessionStorage.removeItem('eok_in'); sessionStorage.removeItem('eok_back'); sessionStorage.setItem('eok_settled', '1'); } catch (x) {} if (E.go) E.go('index.html'); else location.href = 'index.html'; });
  var UNI = { id: Q.u || 'unimc', name: Q.un || 'University of Macerata', prog: Q.p || 'Primary Education', code: Q.pc || 'LM-85bis', course: Q.c || 'General Pedagogy' };
  var CO = E.course || null, SEEN = CO ? 'eok_seen_' + CO.key + '_' + CO.n : 'eok_seen_l1';
  if (CO && !Q.c) UNI.course = CO.c.name;
  ['name', 'prog', 'course'].forEach(function (k) { var t = E.X && E.X(UNI[k]); if (t) UNI[k] = t; });   /* in the lesson's language */
  /* chapter names and lines, in the order of the chapters on screen */
  var TITLES = ['Objectives & Key Points', 'Video Lesson', 'The Summary', 'Straight to the Point', 'Take a Break', 'AI Assistant', 'Final Check'];
  var DESC = ['What you will be able to do, and the ideas to hold on to.', 'The real lecture, cut into short chapters, with its transcript and your board.',
    'The whole lesson by topic, with reading settings and a mind map.', 'Flashcards for quick, active recall.', 'A few minutes off: a word search with the lesson\'s key words, Sudoku or Solitaire.',
    'Ask your questions about this lesson.', 'Check what you know before the exam.'];
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON = {
    lang: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    notes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>'
  };

  document.body.classList.add('eok-shell');
  /* the lesson is open from the first moment: no cover page to click through */
  var mb = $('#master-toggle-btn'), mc = $('#master-content');
  if (mb && mc && !mc.classList.contains('open')) mb.click();
  document.body.classList.add('ums-master-open');

  if (CO) document.body.classList.add('eok-co');
  var items = [], cur = -1, seen = {};
  try { seen = JSON.parse(ls.get(SEEN) || '{}'); } catch (e) {}

  /* ---------- side panel ---------- */
  var side = document.createElement('aside'); side.id = 'eok-side'; side.className = 'notranslate'; side.setAttribute('aria-label', 'Lesson');
  side.innerHTML =
    '<a class="s-back" href="index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' + esc(L('All courses')) + '</a>' +
    '<div class="s-head"><a class="s-home" href="index.html" aria-label="ERUA Open Knowledge · ' + esc(L('Home')) + '"><img class="s-logo" src="img/brand/eok-logo-h-dark.svg" alt=""></a><p class="s-course">' + esc(UNI.prog) + ' · ' + esc(UNI.code) + '<br>' + esc(UNI.name) + '</p><p class="s-ex">' + esc(CO ? CO.c.teacher : L('Example lesson')) + '</p>' +
    '<p class="s-cname">' + esc(UNI.course) + '</p><h1 class="s-title" id="eokTitle"></h1><p class="s-sub" id="eokSub"></p></div>' +
    '<div class="s-prog"><div class="bar"><i id="eokBar"></i></div><span id="eokCount"></span></div>' +
    '<ol class="s-list" id="eokList"></ol>' +
    '<div class="s-tools"><button type="button" id="eokRead" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>' + esc(L('Settings')) + '</button><button type="button" id="eokLang" aria-haspopup="true">' + ICON.lang + esc(E.langName || 'English') + '</button><button type="button" id="eokNight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg><span>' + esc(L('Night mode')) + '</span></button><button type="button" id="eokTut"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/></svg>' + esc(L('Tutorial')) + '</button><button type="button" id="eokLogin">' + ICON.user + esc(L('Sign in')) + '</button></div>';
  document.body.appendChild(side);
  var top = document.createElement('div'); top.id = 'eok-top'; top.className = 'notranslate';
  top.innerHTML = '<button type="button" id="eokMenu" aria-label="Chapters" aria-expanded="false">' + ICON.menu + '</button><b id="eokTopT"></b><div class="bar"><i id="eokBar2"></i></div>';
  document.body.appendChild(top);
  var nb = document.createElement('button'); nb.id = 'eok-notes-btn'; nb.className = 'notranslate'; nb.type = 'button'; nb.setAttribute('aria-expanded', 'false'); nb.innerHTML = ICON.notes + '<span>' + esc(L('Notes')) + '</span>';
  document.body.appendChild(nb);
  var scrim = document.createElement('div'); scrim.id = 'eok-scrim'; document.body.appendChild(scrim);

  $('.s-back', side).addEventListener('click', function (e) { if (E.go) { e.preventDefault(); try { sessionStorage.setItem('eok_in', '1'); sessionStorage.setItem('eok_back', UNI.id); } catch (x) {} E.go('index.html?u=' + UNI.id); } });
  $('#eokLogin').addEventListener('click', function () { if (E.notice) E.notice('login'); });
  /* the lesson in the nine languages of the alliance */
  function langMenu(btn, e) {
    var m = $('#eok-langs'); if (m) { m.remove(); if (m._btn === btn) return; }
    m = document.createElement('div'); m.id = 'eok-langs'; m.className = 'notranslate'; m.setAttribute('role', 'menu'); m._btn = btn;
    m.innerHTML = '<p>' + esc(L('Lesson language')) + '</p>' + (CO && CO.c.lang !== E.lang ? '<p class="l-note">' + esc(L('Translated automatically by Google.')) + '</p>' : '') + (E.LANGS || []).map(function (l) { return '<button type="button" role="menuitem" data-l="' + l[0] + '"' + (l[0] === E.lang ? ' aria-current="true"' : '') + '><b>' + l[0].toUpperCase() + '</b>' + esc(l[1]) + '</button>'; }).join('');
    document.body.appendChild(m);
    var r = btn.getBoundingClientRect();
    m.style.left = Math.max(12, Math.min(innerWidth - m.offsetWidth - 12, r.right - m.offsetWidth)) + 'px';
    if (r.top < innerHeight / 2) m.style.top = (r.bottom + 8) + 'px'; else m.style.bottom = (innerHeight - r.top + 8) + 'px';
    if (r.left < innerWidth / 2) m.style.left = Math.max(12, r.left) + 'px';
    if (e) e.stopPropagation();
    m.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-l]'); if (!b) return;
      if (b.dataset.l !== E.lang && E.setLang) E.setLang(b.dataset.l);
    });
    setTimeout(function () { document.addEventListener('click', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off); } }); }, 0);
  }
  $('#eokLang').addEventListener('click', function (e) { langMenu(this, e); });
  /* the lesson language, in plain sight at the top of every chapter, next to Notes */
  var lt = document.createElement('button'); lt.id = 'eok-lang-top'; lt.type = 'button'; lt.className = 'notranslate'; lt.setAttribute('aria-haspopup', 'true');
  lt.innerHTML = ICON.lang + '<span><small>' + esc(L('Lesson language')) + '</small>' + esc(E.langName || 'English') + '</span><i aria-hidden="true">' + (E.lang || 'en').toUpperCase() + '</i>';
  document.body.appendChild(lt);
  lt.addEventListener('click', function (e) { langMenu(lt, e); });
  var rt = document.createElement('button'); rt.id = 'eok-read-top'; rt.type = 'button'; rt.className = 'notranslate'; rt.setAttribute('aria-haspopup', 'dialog');
  rt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg><span><small>' + esc(L('Reading')) + '</small><b class="rt-v"></b></span>';
  document.body.appendChild(rt);
  rt.addEventListener('click', function () { var r2 = $('#eokRead'); if (r2) r2.click(); });
  window.EOK_readPill = function (on) { $('.rt-v', rt).textContent = on ? L('Your settings') : L('Standard'); rt.classList.toggle('on', on); };
  /* the two pills live together, top right; reading down they fold to their icons, and open again
     when you scroll back up, hover them or reach the top: always in sight, never in the way */
  var pills = document.createElement('div'); pills.id = 'eok-pills'; pills.className = 'notranslate';
  pills.appendChild(rt); pills.appendChild(lt); document.body.appendChild(pills);
  (function () {
    var lastY = scrollY, acc = 0;
    addEventListener('scroll', function () {
      var y = scrollY, d = y - lastY; lastY = y;
      if (y < 160) { document.body.classList.remove('eok-pmin'); acc = 0; return; }
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 60) document.body.classList.add('eok-pmin'); else if (acc < -60) document.body.classList.remove('eok-pmin');
    }, { passive: true });
  })();
  function placeRead() {}
  function placeLang() { var on = false; lt.style.right = on ? (nb.offsetWidth + 38) + 'px' : ''; }
  addEventListener('resize', placeLang);
  function closePanels() { document.body.classList.remove('eok-menu', 'eok-notes', 'eok-read'); var rb = $('#eokRead'); if (rb) rb.setAttribute('aria-expanded', 'false'); $('#eokMenu').setAttribute('aria-expanded', 'false'); nb.setAttribute('aria-expanded', 'false'); }
  $('#eokMenu').addEventListener('click', function () { var on = !document.body.classList.contains('eok-menu'); closePanels(); document.body.classList.toggle('eok-menu', on); this.setAttribute('aria-expanded', on); });
  nb.addEventListener('click', function () { var on = !document.body.classList.contains('eok-notes'); closePanels(); document.body.classList.toggle('eok-notes', on); nb.setAttribute('aria-expanded', on); if (on) { var t = $('.accordion-item.cur .notes-area'); if (t) setTimeout(function () { t.focus(); }, 300); } });
  scrim.addEventListener('click', closePanels);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('eok-ov')) closePanels(); });

  /* previous / next */
  var pn = document.createElement('nav'); pn.id = 'eok-pn'; pn.className = 'notranslate'; pn.setAttribute('aria-label', 'Chapters');
  pn.innerHTML = '<button type="button" class="p" data-d="-1"><i>' + ARROW + '</i><span><small>' + esc(L('Previous')) + '</small><b></b></span></button><button type="button" class="n" data-d="1"><span><small>' + esc(L('Next')) + '</small><b></b></span><i>' + ARROW + '</i></button>';
  var card = $('.content-card'); if (card) card.appendChild(pn);
  pn.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.d === '1' && atEnd()) { openNext(); return; } go(cur + (+b.dataset.d)); });
  /* a real course goes on: after the last chapter comes the next lesson */
  function atEnd() { return cur >= items.length - 1 && CO && CO.next; }
  function openNext() { var u = E.lessonUrl(CO.key, CO.n + 1) + location.search.replace(/^\?/, '&').replace(/&file=[^&]*/, ''); if (E.go) E.go(u); else location.href = u; }

  /* ---------- chapters ---------- */
  function title(it) { var t = $('.ch-title', it); return t ? t.textContent.trim() : ''; }
  function build() {
    items = $$('.master-content .accordion-item').filter(function (it) { return it.style.display !== 'none'; });
    items.forEach(function (it, k) {
      var h = $('.accordion-header', it), txt = $('.ch-text', it), num = $('.ch-number', it);
      if (num) num.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
      if (txt && !$('.ch-desc', txt) && DESC[k]) { var d = document.createElement('span'); d.className = 'ch-desc notranslate'; d.textContent = L(DESC[k]); txt.appendChild(d); }
      var tt = $('.ch-title', it); if (tt && TITLES[k] && tt.textContent !== L(TITLES[k])) { tt.textContent = L(TITLES[k]); tt.classList.add('notranslate'); }
      if (h && !h._eok) { h._eok = 1; h.tabIndex = -1; h.addEventListener('click', function () { if (items[cur] !== it) setTimeout(function () { show(items.indexOf(it)); }, 0); }); }
    });
    $('#eokList').innerHTML = items.map(function (it, k) {
      return '<li><button type="button" data-k="' + k + '"><b>' + String(k + 1).padStart(2, '0') + '</b><span>' + title(it) + '</span><i>' + ICON.check + '</i></button></li>';
    }).join('');
    paint();
  }
  $('#eokList').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { go(+b.dataset.k); closePanels(); } });
  function paint() {
    $$('#eokList button').forEach(function (b, k) { b.classList.toggle('on', k === cur); b.classList.toggle('done', !!seen[k] && k !== cur); if (k === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var n = items.length || 1, done = Object.keys(seen).length, pct = Math.min(100, done / n * 100) + '%';
    $('#eokBar').style.width = pct; $('#eokBar2').style.width = pct;
    $('#eokCount').textContent = L('{d} of {n} opened').replace('{d}', done).replace('{n}', n);
    var p = $('.p', pn), nx = $('.n', pn);
    p.disabled = cur <= 0; nx.disabled = cur >= items.length - 1 && !atEnd();
    $('b', p).textContent = cur > 0 ? title(items[cur - 1]) : ''; $('b', nx).textContent = cur < items.length - 1 ? title(items[cur + 1]) : atEnd() ? CO.next.title : L('You reached the end');
    $('small', nx).textContent = atEnd() ? L('Next lesson') : L('Next');
    document.body.classList.toggle('eok-has-notes', !!(items[cur] && $('.notes-widget:not(.in-board)', items[cur]))); if (typeof placeLang === 'function') placeLang();
  }
  function show(k) {
    if (k < 0 || k >= items.length) return;
    items.forEach(function (it, j) { it.classList.toggle('cur', j === k); });
    cur = k; seen[k] = 1; ls.set(SEEN, JSON.stringify(seen));
    try { history.replaceState(null, '', location.pathname + location.search + '#c' + (k + 1)); } catch (e) {}
    var it = items[k]; it.classList.remove('enter'); void it.offsetWidth; it.classList.add('enter');
    document.body.classList.remove('eok-notes'); nb.setAttribute('aria-expanded', 'false');
    paint(); window.scrollTo(0, 0);
    var room = it.querySelector('.eok-room'); document.body.classList.toggle('eok-room-on', !!room);
    if (room) { if (E.roomTutorial) setTimeout(E.roomTutorial, 500); } else if (E.roomPause) E.roomPause();
  }
  function go(k) {
    if (k < 0 || k >= items.length) return;
    var h = $('.accordion-header', items[k]);
    show(k);
    if (h && !h.classList.contains('active')) h.click();   // lets the engine mount what it loads on first opening
  }

  if (CO && CO.next && E.courseTitles) E.courseTitles(CO.key).then(function (t) { if (t) { CO.next = { title: t[CO.n] }; paint(); } });

  /* title and subtitle come from the engine once the lesson file has loaded */
  function names() {
    var t = $('#dyn-title'), s = $('#dyn-subtitle');
    var tt = t ? Array.prototype.map.call(t.childNodes, function (n) { return n.textContent; }).join(' ').replace(/\s+/g, ' ').trim() : '', ss = s ? s.textContent.trim() : '';
    if (ss === tt) ss = '';
    if (CO && tt && !/^Caricamento|^Loading/i.test(tt)) { tt = window.EOK_LT || CO.lesson.title; ss = CO.n + ' / ' + CO.c.lessons.length + (window.EOK_LT ? ' · ' + L('Translated automatically by Google.') : ''); }
    if (tt && !/^Caricamento|^Loading/i.test(tt)) { $('#eokTitle').textContent = tt; $('#eokTopT').textContent = tt; if (!names._r && E.pageReady) { names._r = 1; E.pageReady(); } }
    $('#eokSub').textContent = ss;
    $$('#eokList button').forEach(function (b, k) { var x = title(items[k]); if (x) $('span', b).textContent = x; });
    paint();
  }
  var dt = $('#dyn-title'); if (dt && window.MutationObserver) new MutationObserver(function () { names(); }).observe(dt, { childList: true, characterData: true, subtree: true });
  /* the concept board and the notepad are one place: what you underline, and what you write or dictate */
  var wbd = $('#smart-whiteboard'), nwd = $('#riassuntone-notes-widget');
  if (wbd && nwd) nwd.classList.add('in-board');
  build();
  var start = (location.hash.match(/^#c(\d+)/) || [])[1];
  go(start ? Math.min(items.length, +start) - 1 : 0);
  [300, 900, 1800, 3200].forEach(function (ms) { setTimeout(function () { var n = items.length; var all = $$('.master-content .accordion-item').filter(function (it) { return it.style.display !== 'none'; }).length; if (all !== n) { build(); show(Math.max(0, cur)); } names(); }, ms); });

  /* ---------- the video lesson: the real lecture, by chapters, with transcript and board ---------- */
  (function () {
    var it = $$('.master-content .accordion-item')[1]; if (!it || !E.mountRoom) return;
    var c = $('.accordion-content', it); if (!c) return;
    Array.prototype.forEach.call(c.children, function (k) { k.style.display = 'none'; k.setAttribute('aria-hidden', 'true'); });
    var h = document.createElement('div'); h.className = 'eok-room notranslate'; h.dataset.src = CO ? CO.key + '/lezione-' + CO.n + '-trascrizione.json' : 'esempio-2627/brain-transcript.json'; h.dataset.video = CO ? CO.key + '-' + CO.n : 'video/brain-'; if (CO) h.dataset.words = CO.key + '/lezione-' + CO.n + '-parole.json'; c.appendChild(h);
    it.classList.add('eok-room-item'); E.mountRoom(h);
    if (items[cur] === it) { document.body.classList.add('eok-room-on'); if (E.roomTutorial) setTimeout(E.roomTutorial, 700); }
  })();
  setTimeout(function () {
    /* AI assistant: ERUA shapes instead of the old illustration */
    var ia = $('.ia-image-col'); if (ia && E.artUrl) { ia.innerHTML = ''; ia.style.backgroundImage = E.artUrl('assistant', 'navy', 4, 4); ia.classList.add('eok-ia-art'); ia.insertAdjacentHTML('beforeend', '<span class="ia-dots"><i></i><i></i><i></i></span>'); }
  }, 1500);

  /* ---------- quiz: one question at a time ---------- */
  var qz = $('#dyn-super-quiz');
  function quizInit() {
    var cards = $$('.quiz-card', qz); if (!cards.length || qz._eok) return; qz._eok = 1;
    var i = 0, n = cards.length;
    cards.forEach(function (c) { var q = $('.quiz-question', c); if (q) q.textContent = q.textContent.replace(/^\d+\.\s*/, ''); });
    var topb = document.createElement('div'); topb.className = 'q-top';
    topb.innerHTML = '<span class="q-n"></span><div class="q-seg">' + cards.map(function () { return '<i></i>'; }).join('') + '</div>';
    var nav = document.createElement('div'); nav.className = 'q-nav'; nav.innerHTML = '<button type="button" class="q-next" disabled>Next question ' + ARROW + '</button>';
    var res = document.createElement('div'); res.className = 'q-result'; res.hidden = true;
    qz.insertBefore(topb, qz.firstChild); qz.appendChild(nav); qz.appendChild(res);
    var segs = $$('.q-seg i', topb), next = $('.q-next', nav);
    function state(c) { return $('.quiz-option-correct-pick', c) ? 'ok' : $('.quiz-option-incorrect-pick', c) ? 'no' : ''; }
    function view() {
      cards.forEach(function (c, k) { c.classList.toggle('cur', k === i); });
      $('.q-n', topb).innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b> / ' + String(n).padStart(2, '0');
      segs.forEach(function (s, k) { s.className = (state(cards[k]) || '') + (k === i ? ' at' : ''); });
      next.disabled = !state(cards[i]); next.firstChild.nodeValue = i === n - 1 ? 'See your result ' : 'Next question ';
    }
    qz.addEventListener('click', function (e) { if (e.target.closest('.quiz-option')) setTimeout(view, 30); });
    next.addEventListener('click', function () {
      if (i < n - 1) { i++; view(); var c = cards[i]; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); return; }
      var ok = cards.filter(function (c) { return state(c) === 'ok'; }).length;
      qz.classList.add('done'); res.hidden = false;
      res.innerHTML = '<div class="q-art" style="background-image:' + (E.artUrl ? E.artUrl('result' + ok, 'navy', 5, 3).replace(/"/g, "'") : 'none') + '"></div><div class="q-res-t"><p class="q-k">Your result</p><p class="q-score"><b>' + ok + '</b><span>/ ' + n + '</span></p>' +
        '<p class="q-msg">' + (ok === n ? 'Every answer right. This lesson is yours.' : ok >= n * .7 ? 'Solid. Look again at the ones you missed and you are there.' : 'A good first pass. The summary and the flashcards will close the gaps.') + '</p>' +
        '<button type="button" class="q-review">Review the answers</button></div>';
    });
    res.addEventListener('click', function (e) { if (e.target.closest('.q-review')) { qz.classList.add('review'); res.hidden = true; } });
    view();
  }
  if (qz) { quizInit(); if (window.MutationObserver) new MutationObserver(quizInit).observe(qz, { childList: true }); }

  /* ---------- flashcards: ERUA shapes, a different composition for every question ---------- */
  var deck = $('#flashcard-deck'), fText = $('#fc-front-text'), order = {}, nextN = 0;
  function badge(dark) { var b = document.createElement('div'); b.className = 'fc-badge'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<img src="img/brand/eok-logo-h' + (dark ? '-dark' : '') + '.svg" alt="">'; return b; }
  $$('.flashcard-front').forEach(function (f) { f.appendChild(badge(true)); });
  $$('.flashcard-back').forEach(function (f) { f.appendChild(badge(true)); var a = document.createElement('div'); a.className = 'fc-side'; a.textContent = 'Answer'; f.appendChild(a); });
  var big = document.createElement('div'); big.className = 'fc-big'; big.setAttribute('aria-hidden', 'true');
  var front = deck && $('.flashcard-front', deck); if (front) front.appendChild(big);
  var startFace = $('#fc-start-screen .flashcard-front');
  if (startFace) {
    var st = document.createElement('div'); st.className = 'fc-start-t';
    st.innerHTML = '<b>Straight to the Point</b><span>Read the question, say the answer, then turn the card.</span>'; startFace.appendChild(st);
    if (E.artUrl) startFace.style.setProperty('--fc-img', E.artUrl('cover', 'card', 4, 3));
  }
  function fcSync() {
    if (!deck || !fText) return;
    var q = (fText.textContent || '').trim(); if (!q || /^Caricamento|^Loading/i.test(q)) return;
    if (!(q in order)) order[q] = nextN++;
    if (E.artUrl) { deck.style.setProperty('--fc-img', E.artUrl(q, 'card', 4, 3)); deck.style.setProperty('--fc-back', E.artUrl(q + '/b', 'blue', 4, 3)); }
    big.textContent = String(order[q] + 1).padStart(2, '0');
    deck.classList.remove('pop'); void deck.offsetWidth; deck.classList.add('pop');
  }
  if (fText && window.MutationObserver) new MutationObserver(fcSync).observe(fText, { childList: true, characterData: true, subtree: true });
  /* ---------- the two boards as printable sheets, each on its own, in ERUA Open Knowledge style ----------
     The concept board (summary) and the video lesson board never mix: each has its own sheet.
     The sheet is built here, so nothing of the old engine's print layout is left. */
  var LOGO_SVG = '';
  fetch('img/brand/eok-logo-h.svg').then(function (r) { return r.text(); }).then(function (t) { LOGO_SVG = t; }).catch(function () {});
  function sheetDate() { try { return new Date().toLocaleDateString(E.lang || 'en', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (x) { return new Date().toDateString(); } }
  /* items, in the order they were written: {q: underlined text, n: its note, sec: topic} or {f: a free note}
     free: what is still in the writing area at the end ; qs: {topic: [questions]} */
  function sheetBody(items, free, qs) {
    var h = '', n = 0, last = null, checked = {};
    var check = function (sec) { var q = qs && qs[sec]; if (!sec || checked[sec] || !q || !q.length) return ''; checked[sec] = 1; return '<div class="ps-check"><span>' + esc(L('Check Point: answer without looking at your notes')) + '</span>' + q.map(function (x) { return '<p>☐ ' + esc(x) + '</p>'; }).join('') + '</div>'; };
    items.forEach(function (it, i) {
      if (it.f != null) { if (it.f.trim()) h += '<p class="ps-free">' + esc(it.f.trim()) + '</p>'; return; }
      var sec = it.sec || '';
      if (sec && sec !== last) h += '<div class="ps-sec"><span>' + esc(L('Topic')) + '</span><h2>' + esc(sec) + '</h2></div>';
      if (sec) last = sec;
      n++; h += '<div class="ps-item"><b class="ps-n">' + String(n).padStart(2, '0') + '</b><div><p class="ps-q">“' + esc(it.q) + '”</p>' + (it.n ? '<p class="ps-note">↳ ' + esc(it.n) + '</p>' : '') + '</div></div>';
      var nx = items.slice(i + 1).filter(function (x) { return x.f == null; })[0];
      if (!nx || (nx.sec || '') !== sec) h += check(sec);
    });
    if (free && free.trim()) h += '<p class="ps-free">' + esc(free.trim()) + '</p>';
    return h;
  }
  var PRINT_CSS = '@page{margin:18mm 16mm}body{margin:0;font-family:Manrope,Arial,sans-serif;color:#0E1538;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.ps{max-width:760px;margin:0 auto;color:#0E1538;background:#fff}.ps h1,.ps h2{color:#121D4F}.ps-top{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:16px;border-bottom:3px solid #121D4F}.ps-top svg{height:40px;width:auto}' +
    '.ps-top .ps-k{font:800 9px Manrope,Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#2A4396;text-align:right}.ps-top .ps-k b{display:block;font-size:11px;letter-spacing:.12em;color:#0E1538;margin-top:4px}' +
    '.ps h1{font:700 28px/1.08 Outfit,Manrope,Arial,sans-serif;letter-spacing:-.02em;margin:22px 0 6px}.ps-meta{font-size:11.5px;color:#5C6588;margin-bottom:8px}.ps-bar{height:6px;width:64px;background:#48F89B;margin:12px 0 26px}' +
    '.ps-sec{margin:26px 0 12px;break-after:avoid}.ps-sec span{font:800 8.5px Manrope,Arial,sans-serif;letter-spacing:.26em;text-transform:uppercase;color:#2A4396}.ps-sec h2{font:700 17px/1.25 Outfit,Manrope,Arial,sans-serif;margin:4px 0 0;color:#121D4F}' +
    '.ps-item{display:flex;gap:14px;margin:0 0 14px;break-inside:avoid}.ps-n{font:700 18px Outfit,Manrope,sans-serif;color:#2A4396;min-width:28px;text-align:right}.ps-item>div{flex:1;border-left:4px solid #48F89B;padding:0 0 10px 14px;border-bottom:1px solid #E4E8F2}' +
    '.ps-q{font-weight:700;font-size:14.5px;line-height:1.5;margin:0 0 5px;color:#121D4F}.ps-note{font-size:12.5px;line-height:1.6;margin:0;white-space:pre-wrap;color:#3B4468}' +
    '.ps-check{margin:6px 0 10px 42px;padding:12px 16px;border:1px solid #E4E8F2;border-left:4px solid #2A4396;break-inside:avoid}.ps-check span{display:block;font:800 8.5px Manrope,Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#2A4396;margin-bottom:8px}.ps-check p{font-size:12.5px;margin:0 0 5px;line-height:1.5}' +
    '.ps-free{white-space:pre-wrap;font-size:13px;line-height:1.75;background:repeating-linear-gradient(transparent 0 22px,#E4E8F2 22px 23px);padding-top:2px}' +
    '.ps-empty{color:#5C6588;font-size:14px}.ps-foot{margin-top:34px;padding-top:14px;border-top:3px solid #121D4F;display:flex;justify-content:space-between;gap:16px;align-items:center;font-size:9.5px;color:#5C6588}.ps-foot svg{height:22px;width:auto}';
  function sheetHTML(kind, body) {
    var t = $('#eokTitle').textContent || '';
    var kick = kind === 'room' ? L('Video lesson') + ' · ' + L('Board') : L('Concept Board');
    return '<div class="ps"><div class="ps-top">' + (LOGO_SVG || '<b>ERUA Open Knowledge</b>') + '<div class="ps-k">' + esc(kick) + '<b>' + esc(sheetDate()) + '</b></div></div>' +
      '<h1>' + esc(t) + '</h1><div class="ps-meta">' + esc(UNI.course) + ' · ' + esc(UNI.prog) + ' · ' + esc(UNI.name) + '</div><div class="ps-bar"></div>' +
      (body || '<p class="ps-empty">' + esc(L('The board is empty. Underline a sentence or write a note, then open this sheet again.')) + '</p>') +
      '<div class="ps-foot">' + (LOGO_SVG || '') + '<span>' + (CO ? esc(CO.c.teacher + ' · ' + UNI.course) : esc(L('Example lesson')) + ' · Paul Bloom, PSYC 110, Open Yale Courses · CC BY-NC-SA 3.0') + '</span></div></div>';
  }
  function printSheet(kind, html) {
    var fr = document.createElement('iframe'); fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(fr); var d = fr.contentWindow.document;
    d.open(); d.write('<!doctype html><html lang="' + (E.lang || 'en') + '"><head><meta charset="utf-8"><title>' + esc(($('#eokTitle').textContent || '') + ' · ERUA Open Knowledge') + '</title><style>' + PRINT_CSS + '</style></head><body>' + html + '</body></html>'); d.close();
    setTimeout(function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (x) {} }, 400);
    setTimeout(function () { fr.remove(); }, 20000);
  }
  /* the concept board of the summary: underlines grouped by topic, with each topic's questions */
  function conceptData() {
    var secOf = {}, qs = {}, cur = null, cont = $('#dyn-riassuntone-container');
    if (cont) $$('h3, mark.highlighted-text, .cornell-question', cont).forEach(function (el) {
      if (el.tagName === 'H3') { cur = el.textContent.trim(); qs[cur] = qs[cur] || []; }
      else if (el.classList.contains('highlighted-text')) { var id = el.getAttribute('data-hl-id'); if (id && cur) secOf[id] = cur; }
      else if (cur) { var q = el.textContent.trim(); if (q.indexOf('?') >= 0) qs[cur].push(q); }
    });
    var items = $$('#wb-body > .wb-row, #wb-body > .wb-fr').map(function (r) { if (r.classList.contains('wb-fr')) return { f: ($('textarea', r) || {}).value || '' }; return { q: ($('.wb-hl-text', r) || {}).textContent || '', n: (($('.wb-note-input', r) || {}).value || '').trim(), sec: secOf[r.dataset.hlId] || '' }; });
    var ta = $('#smart-whiteboard .notes-area'); return { items: items, free: ta ? ta.value : '', qs: qs };
  }
  E.openSheet = function (kind) {
    var data = kind === 'room' ? (E.roomBoard ? E.roomBoard() : { items: [], free: '' }) : conceptData();
    var body = (data.items.some(function (x) { return x.f == null || x.f.trim(); }) || (data.free || '').trim()) ? sheetBody(data.items, data.free, data.qs) : '';
    var html = sheetHTML(kind, body);
    var ov = document.createElement('div'); ov.id = 'eok-sheet'; ov.className = 'notranslate';
    ov.innerHTML = '<div class="sh-bar"><b>' + esc(kind === 'room' ? L('Video lesson') + ' · ' + L('Board') : L('Concept Board')) + '</b><span class="sh-note">' + esc(L('Printing is blocked inside this preview. On the published site, Print opens the PDF window.')) + '</span><button type="button" data-a="copy">' + esc(L('Copy the text')) + '</button><button type="button" data-a="print" class="go">' + esc(L('Print / PDF')) + '</button><button type="button" data-a="x" aria-label="' + esc(L('Close')) + '">' + ICON.x + '</button></div>' +
      '<div class="sh-scroll"><div class="sh-paper"><style>' + PRINT_CSS.replace(/body\{[^}]*\}/, '').replace('@page{margin:18mm 16mm}', '') + '</style>' + html + '</div></div>';
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    ov.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-a]'); if (!a && ev.target !== ov) return;
      var act = a ? a.dataset.a : 'x';
      if (act === 'x') { ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 350); }
      if (act === 'print') printSheet(kind, html);
      if (act === 'copy') { var t = $('.ps', ov).innerText; try { navigator.clipboard.writeText(t).then(function () { a.textContent = L('Copied'); }, function () {}); } catch (x) {} }
    });
  };
  /* the old engine's own print and sheet are replaced by these */
  window.wbExportPDF = function () { printSheet('concept', sheetHTML('concept', (function (d) { return (d.items.some(function (x) { return x.f == null || x.f.trim(); }) || d.free.trim()) ? sheetBody(d.items, d.free, d.qs) : ''; })(conceptData()))); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.wb-btn-pdf'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); E.openSheet('concept');
  }, true);
  function fcStart() { /* nothing to do until the reader presses start; kept as a hook for the chapter change */ }
  fcSync();

  /* ---------- a strip of ERUA tiles opens the page, as in the catalogue ---------- */
  var strip = document.createElement('div'); strip.id = 'eok-strip'; var cc = $('.content-card');
  if (cc && E.strip) { cc.parentNode.insertBefore(strip, cc); E.strip(strip, 'lesson'); }

  /* ---------- reading settings: the reader chooses font, sizes and spacing ----------
     The same controls reading tools for dyslexia offer: typeface, text size,
     space between letters, words and lines, page colour, a band on every other line. */
  var FONTS = [['Manrope', "'Manrope',Arial,sans-serif"], ['Lexend', "'Lexend','Manrope',sans-serif"], ['Atkinson', "'Atkinson Hyperlegible','Manrope',sans-serif"], ['OpenDyslexic', "'OpenDyslexic','Manrope',sans-serif"]];
  var STEPS = ['Standard', 'Medium', 'Large', 'Very large'];
  var SCALE = { size: ['1.12rem', '1.24rem', '1.38rem', '1.56rem'], ls: ['0em', '.04em', '.08em', '.12em'], ws: ['0em', '.16em', '.3em', '.46em'], lh: ['1.75', '2', '2.3', '2.6'] };
  var PAGES = [['White', '#FFFFFF'], ['Cream', '#FBF6EA'], ['Yellow', '#FFF8C9'], ['Blue', '#EAF2FF'], ['Green', '#EAFBF1']];
  var RD = { font: 0, size: 0, ls: 0, ws: 0, lh: 0, page: 0, bands: 0, letters: 0 };
  try { var sv = JSON.parse(ls.get('eok_read') || '{}'); for (var kk in RD) if (typeof sv[kk] === 'number') RD[kk] = sv[kk]; } catch (e) {}
  var rp = document.createElement('aside'); rp.id = 'eok-read'; rp.setAttribute('aria-label', 'Settings');
  function row(key, label) { return '<label class="r-row"><span>' + label + '</span><input type="range" min="0" max="3" step="1" data-k="' + key + '"><b data-o="' + key + '"></b></label>'; }
  rp.innerHTML = '<div class="r-head"><h2>Settings</h2><button type="button" data-x aria-label="Close">' + ICON.x + '</button></div>' +
    '<p class="r-k r-first">Reading</p><p class="r-lead">Set the page the way you read best. Your choices stay on this device.</p>' +
    '<div class="r-prev" id="eokPrev">The mind is what the brain does: billions of nerve cells, talking to each other.</div>' +
    '<p class="r-k">Typeface</p><div class="r-fonts">' + FONTS.map(function (f, i) { return '<button type="button" data-font="' + i + '" style="font-family:' + f[1].replace(/"/g, "'") + '">' + f[0] + '</button>'; }).join('') + '</div>' +
    '<p class="r-k">Sizes</p>' + row('size', 'Text size') + row('ls', 'Space between letters') + row('ws', 'Space between words') + row('lh', 'Space between lines') +
    '<p class="r-k">Page colour</p><div class="r-pages">' + PAGES.map(function (c, i) { return '<button type="button" data-page="' + i + '" title="' + c[0] + '" aria-label="' + c[0] + '" style="background:' + c[1] + '"></button>'; }).join('') + '</div>' +
    '<label class="r-check"><input type="checkbox" data-bands><span>' + esc(L('A band on every other line')) + '</span></label>' +
    '<label class="r-check"><input type="checkbox" data-letters><span>' + esc(L('Colour the letters b, d, p, q')) + ' <i class="r-bdpq" aria-hidden="true"><b class="lt-b">b</b><b class="lt-d">d</b><b class="lt-p">p</b><b class="lt-q">q</b></i></span></label>' +
    '<button type="button" class="r-reset" data-reset>Back to standard</button>';
  document.body.appendChild(rp);
  /* b, d, p and q in four colours, the letters most often swapped when reading with dyslexia */
  var LT_SEL = '.text-content-box, .obj-list, .factor-card, .flashcard-front h2, .flashcard-back p, .quiz-question, .quiz-option, .quiz-explanation, .rm-tr .tr-p, .ch-desc, .r-prev, #m-body, #m-title';
  var ltOn = false, ltMo = null, ltT = 0;
  function wrapLetters(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; if (!p || p.closest('.lt, script, style, textarea, [contenteditable]')) return NodeFilter.FILTER_REJECT; return /[bdpq]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var f = document.createDocumentFragment(), v = t.nodeValue, last = 0;
      v.replace(/[bdpq]/g, function (ch, i) { if (i > last) f.appendChild(document.createTextNode(v.slice(last, i))); var s2 = document.createElement('span'); s2.className = 'lt lt-' + ch; s2.textContent = ch; f.appendChild(s2); last = i + 1; return ch; });
      if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
      t.parentNode.replaceChild(f, t);
    });
  }
  function unwrapLetters() { $$('span.lt').forEach(function (s2) { var p = s2.parentNode; p.replaceChild(document.createTextNode(s2.textContent), s2); p.normalize(); }); }
  function letters(on) {
    if (on === ltOn) { if (on) $$(LT_SEL).forEach(wrapLetters); return; }
    ltOn = on;
    if (on) {
      $$(LT_SEL).forEach(wrapLetters);
      ltMo = new MutationObserver(function () { clearTimeout(ltT); ltT = setTimeout(function () { if (ltMo) { ltMo.disconnect(); $$(LT_SEL).forEach(wrapLetters); ltMo.observe(document.body, { childList: true, subtree: true, characterData: true }); } }, 120); });
      ltMo.observe(document.body, { childList: true, subtree: true, characterData: true });
    } else { if (ltMo) ltMo.disconnect(); ltMo = null; unwrapLetters(); }
  }
  function applyRead() {
    var b = document.body, on = RD.font || RD.size || RD.ls || RD.ws || RD.lh || RD.page || RD.bands || RD.letters;
    b.classList.toggle('eok-rd', !!on); b.classList.toggle('eok-bands', !!RD.bands);
    letters(!!RD.letters); if (window.EOK_readPill) window.EOK_readPill(!!on);
    b.style.setProperty('--rd-font', FONTS[RD.font][1]); b.style.setProperty('--rd-size', SCALE.size[RD.size]); b.style.setProperty('--rd-ls', SCALE.ls[RD.ls]);
    b.style.setProperty('--rd-ws', SCALE.ws[RD.ws]); b.style.setProperty('--rd-lh', SCALE.lh[RD.lh]); b.style.setProperty('--rd-page', PAGES[RD.page][1]);
    $$('[data-font]', rp).forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.font === RD.font); });
    $$('[data-page]', rp).forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.page === RD.page); });
    $$('input[type=range]', rp).forEach(function (x) { x.value = RD[x.dataset.k]; $('[data-o="' + x.dataset.k + '"]', rp).textContent = STEPS[RD[x.dataset.k]]; });
    $('[data-bands]', rp).checked = !!RD.bands; $('[data-letters]', rp).checked = !!RD.letters; ls.set('eok_read', JSON.stringify(RD));
  }
  rp.addEventListener('input', function (e) { var t = e.target; if (t.dataset.k) RD[t.dataset.k] = +t.value; if (t.hasAttribute('data-bands')) RD.bands = t.checked ? 1 : 0; if (t.hasAttribute('data-letters')) RD.letters = t.checked ? 1 : 0; applyRead(); });
  rp.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.font) RD.font = +t.dataset.font; if (t.dataset.page) RD.page = +t.dataset.page;
    if (t.hasAttribute('data-reset')) RD = { font: 0, size: 0, ls: 0, ws: 0, lh: 0, page: 0, bands: 0, letters: 0 };
    if (t.hasAttribute('data-x')) { closePanels(); return; } applyRead();
  });
  $('#eokRead').addEventListener('click', function () { var on = !document.body.classList.contains('eok-read'); closePanels(); document.body.classList.toggle('eok-read', on); this.setAttribute('aria-expanded', on); });
  applyRead();

  /* ---------- notes by voice ----------
     Inside Claude the page asks the viewer for dictation; on an ordinary website it
     uses the browser's own speech recognition. Where neither exists the button says so. */
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var dict = null, target = null, rec = null, listening = false;
  try { if (window.claude && window.claude.use) window.claude.use('dictation').then(function (d) { dict = d; if (!d) return; d.onFinal(function (e) { add(e.text); live(''); }); d.onPartial(function (e) { live(e.text); }); d.onState(function (e) { setOn(e.state === 'listening' || e.state === 'starting', e.reason); }); }, function () {}); } catch (e) {}
  function add(text) { if (!target || !text) return; var v = target.value; target.value = v + (v && !/\s$/.test(v) ? ' ' : '') + text.trim(); target.dispatchEvent(new Event('input', { bubbles: true })); target.scrollTop = target.scrollHeight; }
  function live(t) { $$('.mic-live').forEach(function (x) { x.textContent = t; }); }
  function say(t) { $$('.mic-msg').forEach(function (x) { x.textContent = t; }); }
  function setOn(on, reason) { listening = on; $$('.eok-mic').forEach(function (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Listening… tap to stop' : 'Dictate'; }); if (!on) live(''); if (reason === 'not_granted') say('The microphone was not allowed, so notes stay typed.'); }
  $$('.notes-widget').forEach(function (w) {
    var tb = $('.notes-toolbar', w), ta = $('.notes-area', w); if (!tb || !ta) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'eok-mic'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = MIC + '<span>Dictate</span><i></i><i></i><i></i>';
    tb.appendChild(b); tb.insertAdjacentHTML('afterend', '<p class="mic-live" aria-live="polite"></p><p class="mic-msg" role="status"></p>');
    b.addEventListener('click', function () {
      target = ta; say('');
      if (dict) { if (listening) dict.stop(); else dict.start({ language: navigator.language || 'en' }).catch(function (err) { setOn(false); say(err && err.code === 'not_granted' ? 'The microphone was not allowed, so notes stay typed.' : 'Dictation could not start. Try again.'); }); return; }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { say('Dictation is not available in this browser. It works in Chrome, Edge and Safari.'); return; }
      if (listening && rec) { rec.stop(); return; }
      try {
        rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.continuous = true; rec.interimResults = true;
        rec.onresult = function (ev) { var part = ''; for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) add(ev.results[i][0].transcript); else part += ev.results[i][0].transcript; } live(part); };
        rec.onend = function () { setOn(false); }; rec.onerror = function (ev) { setOn(false); say(ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'The microphone is blocked here. On the published site the browser asks for permission.' : 'Dictation stopped. Tap to try again.'); };
        rec.start(); setOn(true);
      } catch (x) { say('Dictation could not start in this browser.'); }
    });
  });

  /* ---------- the concept board is also a notepad ----------
     Underline a sentence and it lands on the board with an arrow for your note;
     anywhere else on the board you simply write, as on a page of a notebook. */
  (function () {
    if (!wbd || !nwd) return;
    var wrap = $('.wb-body-wrap', wbd), foot = $('.wb-footer', wbd), ta = $('.notes-area', nwd), tb = $('.notes-toolbar', nwd);
    if (!wrap || !ta) return;
    ta.classList.add('wb-free'); ta.placeholder = L('Write freely here, like on a notepad. Underline a sentence in the text below and it appears above, with an arrow for your note.');
    wrap.appendChild(ta); $$('.mic-live, .mic-msg', nwd).forEach(function (x) { wrap.appendChild(x); });
    var vu = $('#wb-vuota'); if (vu) vu.style.display = 'none';
    if (tb && foot) { tb.classList.add('wb-tools'); foot.insertBefore(tb, foot.firstChild); }
    nwd.style.display = 'none';
    function grow() { ta.style.height = 'auto'; ta.style.height = Math.max(150, ta.scrollHeight) + 'px'; }
    ta.addEventListener('input', grow); setTimeout(grow, 600);

    /* one page, in the order you write: an underline, its note, a free note, the next underline...
       What you write below the last underline stays there; the next underline comes after it. */
    var body = $('#wb-body'); if (!body) return;
    var KF = 'eok_free::' + ((location.search.match(/file=([^&]+)/) || [])[1] || 'lesson');
    var fit = function (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
    function prevId(r) { var p = r.previousElementSibling; while (p && !p.classList.contains('wb-row')) p = p.previousElementSibling; return p ? p.dataset.hlId : ''; }
    function saveF() { ls.set(KF, JSON.stringify($$('#wb-body > .wb-fr').map(function (r) { return { after: prevId(r), x: $('textarea', r).value }; }))); }
    function frRow(text) {
      var r = document.createElement('div'); r.className = 'wb-fr';
      r.innerHTML = '<textarea rows="1" aria-label="' + esc(L('Your notes')) + '"></textarea><button type="button" class="wb-fr-x" aria-label="' + esc(L('Remove')) + '">&times;</button>';
      var t = $('textarea', r); t.value = text;
      t.addEventListener('input', function () { fit(t); saveF(); });
      $('button', r).addEventListener('click', function () { r.remove(); saveF(); });
      setTimeout(function () { fit(t); }, 0); return r;
    }
    var ready = false;
    setTimeout(function () {
      var saved = []; try { saved = JSON.parse(ls.get(KF) || '[]') || []; } catch (x) {}
      var lastAt = {};
      saved.forEach(function (it) {
        var r = frRow(it.x || ''), anchor = it.after ? $('.wb-row[data-hl-id="' + it.after + '"]', body) : null;
        var ref = lastAt[it.after] || anchor;
        if (ref) ref.parentNode.insertBefore(r, ref.nextSibling); else if (it.after) body.appendChild(r); else body.insertBefore(r, body.firstChild && lastAt[''] ? lastAt[''].nextSibling : body.firstChild);
        lastAt[it.after] = r;
      });
      ready = true;
    }, 1500);
    /* as on the video board: Enter at the end of a highlight's note opens a free line below it, outside the highlight */
    body.addEventListener('keydown', function (e) {
      var t = e.target; if (e.key !== 'Enter' || e.shiftKey || !t.classList || !t.classList.contains('wb-note-input')) return;
      if (t.selectionStart !== t.value.length || t.selectionEnd !== t.value.length) return;
      e.preventDefault();
      var row = t.closest('.wb-row'), nx = row.nextElementSibling, r;
      if (nx && nx.classList.contains('wb-fr') && !$('textarea', nx).value.trim()) r = nx; else { r = frRow(''); row.parentNode.insertBefore(r, row.nextSibling); saveF(); }
      $('textarea', r).focus();
    });
    /* Backspace on an empty free line removes it and goes back up */
    body.addEventListener('keydown', function (e) {
      var t = e.target; if (e.key !== 'Backspace' || !t.closest || !t.closest('.wb-fr') || t.value) return;
      e.preventDefault(); var r = t.closest('.wb-fr'), pv = r.previousElementSibling; r.remove(); saveF();
      var f = pv && $('.wb-note-input, textarea', pv); if (f) { f.focus(); f.selectionStart = f.selectionEnd = f.value.length; }
    });
    new MutationObserver(function (list) {
      if (!ready) return;
      list.forEach(function (m) { m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1 || !n.classList.contains('wb-row') || !ta.value.trim()) return;
        body.insertBefore(frRow(ta.value.replace(/\s+$/, '')), n);
        ta.value = ''; try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} grow(); saveF();
      }); });
    }).observe(body, { childList: true });
  })();

  /* ---------- Settings, next to the mind map: only how to read ----------
     "Easy reading" and "High contrast" are gone: the button opens the reading
     settings (typeface, size, spacing, page colour), plus how to view the summary. */
  document.body.classList.remove('ums-facile', 'ums-contrasto'); ls.set('ums_lettura_facile', '0'); ls.set('ums_contrasto', '0');
  function openRead() { closePanels(); document.body.classList.add('eok-read'); var rb = $('#eokRead'); if (rb) rb.setAttribute('aria-expanded', 'true'); views(); }
  function views() {
    var box = $('#eokViews', rp); if (!box) return;
    var vs = $$('#ums-slide-toggle-box .ums-tg-vista');
    box.parentNode.hidden = !vs.length;
    box.innerHTML = vs.map(function (v, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + v.classList.contains('on') + '">' + esc((v.textContent || '').trim()) + '</button>'; }).join('');
  }
  rp.querySelector('.r-first').insertAdjacentHTML('beforebegin', '<div class="r-views" hidden><p class="r-k">' + esc(L('How to view the summary')) + '</p><div class="r-seg" id="eokViews"></div></div>');
  rp.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; var vs = $$('#ums-slide-toggle-box .ums-tg-vista'); if (vs[+b.dataset.v]) vs[+b.dataset.v].click(); setTimeout(views, 60); });
  document.addEventListener('click', function (e) {
    var w = e.target.closest('#ums-menu-imp'); if (!w || e.target.closest('.ums-menu-pop, [class*="pop"]')) return;
    e.preventDefault(); e.stopPropagation(); openRead();
  }, true);
  $('#eokRead').addEventListener('click', views);

  /* ---------- Listen to the summary: what the full version will do ---------- */
  (function hook(n) {
    var tg = $('#ums-slide-toggle-box .ums-slide-toggle'); if (!tg || !$('#ums-menu-imp')) { if (n < 40) setTimeout(function () { hook(n + 1); }, 300); return; }
    if ($('.eok-listen', tg)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'eok-listen notranslate';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>' + esc(L('Listen to the summary')) + '</span>';
    tg.insertBefore(b, tg.firstChild);
    b.addEventListener('click', function () {
      E.modal({ kicker: L('Listening · coming in the full version'), title: L('The summary, read aloud to you'), art: E.waveArt ? E.waveArt(L('Listen to the summary')) : '',
        html: '<p>' + esc(L('In the full version a natural voice reads the summary one paragraph at a time, and each sentence lights up as it is read, so you can follow with your eyes and your ears together.')) + '</p><p>' + esc(L('It will work in every language of the alliance, at the speed you choose. In this demo the button only shows what is coming.')) + '</p>' });
    });
    var old = $('#ums-ascolta-btn'); if (old) old.style.display = 'none';
  })(0);

  /* the flashcard counter comes from the old engine in Italian and marked "do not translate" */
  (function () {
    var c = document.getElementById('fc-counter'); if (!c) return;
    var fix = function () { if (c.classList.contains('notranslate')) c.classList.remove('notranslate'); var m = c.textContent.match(/^(?:Carte da studiare|Cards to study): (\d+)$/); if (m) { var t = L('Cards to study') + ': ' + m[1]; if (t !== c.textContent) c.textContent = t; } };
    new MutationObserver(fix).observe(c, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] }); fix();
  })();

  /* ---------- Take a break: three game cards in ERUA style ---------- */
  (function () {
    var box = $('.pausa-wordsearch'); if (!box || typeof window.pausaSetGame !== 'function') return;
    var G = [['words', 'Word Search', 'Find the key words of this lesson, hidden in the grid.', 'ws-btn-words'],
      ['sudoku', 'Sudoku', 'Only numbers: a pause for your head between two topics.', 'ws-btn-sudoku'],
      ['sol', 'Solitaire', 'The classic card game, to rest for a few minutes.', 'ws-btn-sol']];
    var pick = document.createElement('div'); pick.className = 'eok-games';
    pick.innerHTML = G.map(function (g, i) {
      return '<button type="button" data-g="' + g[0] + '" style="--art:' + (E.artUrl ? E.artUrl('game-' + g[0], i === 0 ? 'blue' : 'navy', 3, 2).replace(/"/g, "'") : 'none') + '"><span class="g-art" aria-hidden="true"></span><span class="g-t"><b>' + esc(L(g[1])) + '</b><small>' + esc(L(g[2])) + '</small></span><i class="g-go" aria-hidden="true">' + ARROW + '</i></button>';
    }).join('');
    box.insertBefore(pick, box.firstChild);
    box.classList.add('eok-games-on');
    function mark() { G.forEach(function (g) { var on = $('#' + g[3]) && $('#' + g[3]).classList.contains('active'); var b = $('[data-g="' + g[0] + '"]', pick); if (b) { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on); } }); }
    pick.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; window.pausaSetGame(b.dataset.g); setTimeout(mark, 30); });
    mark();
  })();

  /* ---------- AI assistant: the button opens what the full version will do ---------- */
  (function () {
    var a = $('#dyn-ia-url'); if (!a) return;
    var pn = $('.ia-privacy-note'); if (pn) pn.style.display = 'none';
    a.classList.add('notranslate'); a.removeAttribute('target');
    function label() { a.innerHTML = esc(L('Ask the lesson')) + ' ' + ARROW; }
    label(); setTimeout(label, 1500);
    a.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      E.modal({ kicker: L('AI assistant · coming in the full version'), title: L('Questions answered from this lesson only'), art: E.waveArt ? E.waveArt(L('Ask the lesson')) : '',
        html: '<p>' + esc(L('The full version will have an assistant that answers your questions using only what is in this lesson, so it does not invent and it does not wander off topic.')) + '</p>' +
          '<p>' + esc(L('How to build it is still open. One way is Google NotebookLM with Gemini: quicker to set up, but it takes the student out of the site. The other is our own assistant, which searches only this lesson and answers inside the page: harder to build, but everything stays here.')) + '</p>' });
    }, true);
  })();

  /* ---------- side panel tools: night mode and the tutorial live here; the old floating buttons go ---------- */
  (function () {
    var nt = $('#eokNight'), tu = $('#eokTut');
    function paintNight() { var on = document.body.classList.contains('night-mode'); $('span', nt).textContent = on ? L('Day mode') : L('Night mode'); nt.setAttribute('aria-pressed', on); }
    nt.addEventListener('click', function () { var b = $('#night-toggle'); if (b) b.click(); else document.body.classList.toggle('night-mode'); setTimeout(paintNight, 30); });
    tu.addEventListener('click', function () { var b = $('#ct-launch'); if (b) b.click(); });
    paintNight(); if (window.MutationObserver) new MutationObserver(paintNight).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  })();

  /* every remaining interface sentence in the chosen language */
  if (E.translate) { E.translate(document.body); setTimeout(function () { E.translate(document.body); }, 1500); }

  /* the word search uses the key words of this lesson, in the lesson's language */
  (function () {
    var KW = { en: ['NEURON', 'SYNAPSE', 'DUALISM', 'CORTEX', 'AXON', 'DENDRITE', 'MIND', 'BRAIN', 'MYELIN', 'APHASIA'],
      it: ['NEURONE', 'SINAPSI', 'DUALISMO', 'CORTECCIA', 'ASSONE', 'DENDRITE', 'MENTE', 'CERVELLO', 'MIELINA', 'AFASIA'],
      fr: ['NEURONE', 'SYNAPSE', 'DUALISME', 'CORTEX', 'AXONE', 'DENDRITE', 'ESPRIT', 'CERVEAU', 'MYELINE', 'APHASIE'],
      es: ['NEURONA', 'SINAPSIS', 'DUALISMO', 'CORTEZA', 'AXON', 'DENDRITA', 'MENTE', 'CEREBRO', 'MIELINA', 'AFASIA'],
      de: ['NEURON', 'SYNAPSE', 'DUALISMUS', 'KORTEX', 'AXON', 'DENDRIT', 'GEIST', 'GEHIRN', 'MYELIN', 'APHASIE'],
      pl: ['NEURON', 'SYNAPSA', 'DUALIZM', 'KORA', 'AKSON', 'DENDRYT', 'UMYSŁ', 'MÓZG', 'MIELINA', 'AFAZJA'],
      lt: ['NEURONAS', 'SINAPSĖ', 'DUALIZMAS', 'ŽIEVĖ', 'AKSONAS', 'DENDRITAS', 'PROTAS', 'SMEGENYS', 'MIELINAS', 'AFAZIJA'],
      bg: ['НЕВРОН', 'СИНАПС', 'ДУАЛИЗЪМ', 'КОРА', 'АКСОН', 'ДЕНДРИТ', 'СЪЗНАНИЕ', 'МОЗЪК', 'МИЕЛИН', 'АФАЗИЯ'],
      el: ['ΝΕΥΡΩΝΑΣ', 'ΣΥΝΑΨΗ', 'ΔΥΙΣΜΟΣ', 'ΦΛΟΙΟΣ', 'ΑΞΟΝΑΣ', 'ΔΕΝΔΡΙΤΗΣ', 'ΝΟΥΣ', 'ΕΓΚΕΦΑΛΟΣ', 'ΜΥΕΛΙΝΗ', 'ΑΦΑΣΙΑ'] };
    function set() {
      try {
        var w = CO ? CO.lesson.words : KW[E.lang] || KW.en;
        /* the engine keeps these lists in its own scope: they are reachable by name */
        wsBaseWords = w.slice(); wsCurrentWords = w.slice();
        if (typeof wsNewGame === 'function') wsNewGame();
      } catch (x) {}
    }
    setTimeout(set, 1200);
    /* in another language the words to find are translated too: single words, capitals, short enough for the grid */
    if (CO && CO.c.lang !== E.lang && window.EOK_TR) window.EOK_TR.data({ w: CO.lesson.words.map(function (w) { return w.charAt(0) + w.slice(1).toLowerCase(); }) }, E.lang, CO.key + '-' + CO.n + '-words').then(function (d) {
      var w = d.w.map(function (x) { return x.toUpperCase().replace(/^(THE|A|AN|DER|DIE|DAS|EL|LA|LOS|LE|LES|L['’]|Η|Ο|ΤΟ)\s+/, '').trim(); }).filter(function (x, i, a) { return /^\p{L}{3,12}$/u.test(x) && a.indexOf(x) === i; });
      if (w.length >= 5) { CO.lesson.words = w; setTimeout(set, 1300); }
    }, function () {});
  })();
})();
