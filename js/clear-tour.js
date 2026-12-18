/* Open Knowledge — guided tour.
   Home page: a five-card story (the need, the numbers, the idea, the proof,
   the invitation). Lesson page: a spotlight tour on the real interface,
   feature by feature, with who each one helps. Esc closes, arrows move. */
(function () {
  'use strict';
  var LESSON_URL = 'lezione-template.html?file=esempio-2627/brain.en.json';
  var KEY_GO = 'clear_tour_go', KEY_SEEN = 'clear_intro_seen';
  var isLesson = !!document.getElementById('master-toggle-btn');
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------------- styles ---------------- */
  var css = [
    ':root{--ct-ivory:#F7F9FD;--ct-paper:#FFFFFF;--ct-ink:#141A38;--ct-body:#3A4166;--ct-sub:#5F6788;--ct-navy:#2A4396;--ct-gold:#48F89B;--ct-gold-dk:#2A4396;--ct-line:rgba(42,67,150,.14);--ct-veil:rgba(12,18,34,.66)}',
    'body.night-mode{--ct-ivory:#0C1230;--ct-paper:#141C42;--ct-ink:#EEF1FA;--ct-body:#CDD4EC;--ct-sub:#9FA9CF;--ct-navy:#C8FCDF;--ct-gold:#48F89B;--ct-gold-dk:#7CF9B9;--ct-line:rgba(72,248,155,.18);--ct-veil:rgba(0,0,0,.72)}',
    '.ct-root,.ct-root *{box-sizing:border-box}',
    '.ct-root{font-family:"Manrope",Arial,sans-serif;color:var(--ct-body)}',
    /* story */
    '#ct-story{position:fixed;inset:0;z-index:2147483000;background:var(--ct-ivory);display:flex;flex-direction:column;overflow-y:auto;padding:env(safe-area-inset-top,0px) max(16px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(16px,env(safe-area-inset-left,0px))}',
    '#ct-story[hidden]{display:none!important}',
    '#ct-story .ct-top{display:flex;align-items:center;justify-content:space-between;max-width:980px;width:100%;margin:0 auto;padding-block:20px 0}',
    '#ct-story .ct-brand{font-family:"Manrope",Arial,sans-serif;font-weight:800;font-size:1.25rem;letter-spacing:.06em;color:var(--ct-ink)}',
    '#ct-story .ct-skip{background:none;border:0;font:inherit;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ct-sub);cursor:pointer;padding:10px 4px}',
    '#ct-story .ct-skip:hover{color:var(--ct-ink)}',
    '#ct-story .ct-stage{flex:1;display:flex;align-items:center;max-width:980px;width:100%;margin:0 auto;padding-block:28px}',
    '.ct-slide{width:100%;animation:ctIn .45s ease both}',
    '@keyframes ctIn{from{opacity:.001;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '.ct-kicker{font-size:.74rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--ct-gold-dk);margin:0 0 14px}',
    '.ct-h{font-family:"Manrope",Arial,sans-serif;font-weight:800;color:var(--ct-ink);font-size:clamp(2.1rem,5.4vw,4.1rem);line-height:1.04;letter-spacing:-.01em;margin:0 0 22px;text-wrap:balance}',
    '.ct-h:focus,.ct-h:focus-visible,#ct-card h3:focus,#ct-card h3:focus-visible{outline:none!important;box-shadow:none!important}','.ct-h em{font-style:normal;font-weight:300;color:var(--ct-navy)}',
    '.ct-p{font-size:clamp(1.02rem,1.6vw,1.2rem);line-height:1.6;max-width:62ch;margin:0 0 14px;color:var(--ct-body)}',
    '.ct-p strong{color:var(--ct-ink)}',
    '.ct-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;margin:8px 0 22px}',
    '.ct-stat{border-top:2px solid var(--ct-gold);padding-top:14px;min-width:0}',
    '.ct-num{font-family:"Manrope",Arial,sans-serif;font-weight:800;font-size:clamp(2.2rem,4.6vw,3.3rem);color:var(--ct-navy);line-height:1;font-variant-numeric:tabular-nums}',
    '.ct-num small{font-size:.45em;font-weight:700;color:var(--ct-sub);margin-left:6px}',
    '.ct-lbl{font-size:.96rem;line-height:1.45;margin-top:8px}',
    '.ct-src{font-size:.74rem;color:var(--ct-sub);margin-top:6px;letter-spacing:.02em}',
    '.ct-flow{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1.6fr);gap:20px;align-items:center;margin:6px 0 24px}',
    '.ct-box{background:var(--ct-paper);border:1px solid var(--ct-line);border-radius:14px;padding:18px;min-width:0}',
    '.ct-box b{display:block;font-family:"Manrope",Arial,sans-serif;font-size:1.15rem;color:var(--ct-ink);margin-bottom:6px}',
    '.ct-arrow{font-size:1.8rem;color:var(--ct-gold-dk);text-align:center}',
    '.ct-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.ct-chip{font-size:.85rem;padding:6px 11px;border-radius:999px;background:var(--ct-ivory);border:1px solid var(--ct-line);color:var(--ct-ink);white-space:nowrap}',
    '.ct-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:0 0 10px;padding:0;list-style:none;counter-reset:s}',
    '.ct-steps li{counter-increment:s;font-size:.95rem;line-height:1.45;padding-left:34px;position:relative}',
    '.ct-steps li::before{content:counter(s);position:absolute;left:0;top:0;width:24px;height:24px;border-radius:50%;background:var(--ct-navy);color:var(--ct-ivory);font-size:.78rem;font-weight:700;display:grid;place-items:center}',
    '.ct-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}',
    '.ct-btn{font:inherit;font-weight:700;font-size:.86rem;letter-spacing:.1em;text-transform:uppercase;border-radius:999px;padding:15px 26px;cursor:pointer;border:1px solid transparent;transition:transform .15s ease,box-shadow .15s ease}',
    '.ct-btn:focus-visible,.ct-skip:focus-visible,.ct-x:focus-visible,.ct-dot:focus-visible{outline:3px solid var(--ct-gold);outline-offset:3px}',
    '.ct-btn-p{background:var(--ct-navy);color:var(--ct-ivory);box-shadow:0 10px 24px rgba(42,67,150,.22)}',
    'body.night-mode .ct-btn-p{color:#0C1230}',
    '.ct-btn-p:hover{transform:translateY(-1px)}',
    '.ct-btn-g{background:transparent;color:var(--ct-ink);border-color:var(--ct-line)}',
    '.ct-btn-g:hover{border-color:var(--ct-gold)}',
    '#ct-story .ct-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:980px;width:100%;margin:0 auto;padding-block:0 22px}',
    '.ct-dots{display:flex;gap:8px}',
    '.ct-dot{width:28px;height:4px;border-radius:2px;border:0;background:var(--ct-line);cursor:pointer;padding:0}',
    '.ct-dot[aria-current="step"]{background:var(--ct-gold)}',
    '.ct-nav{display:flex;gap:10px}',
    '.ct-note{font-size:.84rem;color:var(--ct-sub);max-width:62ch;margin-top:18px;line-height:1.5}',
    '@media (max-width:720px){.ct-flow{grid-template-columns:1fr}.ct-arrow{transform:rotate(90deg)}}','@media (max-width:520px){.ct-dot{width:16px}.ct-dots{gap:6px}#ct-story .ct-foot .ct-btn{padding:13px 20px}}',
    /* coach marks */
    '#ct-spot{position:fixed;z-index:2147483001;border-radius:14px;box-shadow:0 0 0 200vmax var(--ct-veil),0 0 0 3px var(--ct-gold);pointer-events:none;transition:all .35s ease}',
    '#ct-spot.ct-none{left:50%!important;top:50%!important;width:0!important;height:0!important;box-shadow:0 0 0 200vmax var(--ct-veil)}',
    '#ct-card{position:fixed;z-index:2147483002;width:min(400px,calc(100vw - 32px));background:var(--ct-paper);color:var(--ct-body);border-radius:16px;border-top:3px solid var(--ct-gold);box-shadow:0 24px 60px rgba(0,0,0,.28);padding:20px 20px 16px;transition:top .35s ease,left .35s ease}',
    '#ct-card .ct-step{font-size:.72rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ct-gold-dk);margin:0 0 8px;display:flex;justify-content:space-between;align-items:center}',
    '#ct-card h3{font-family:"Manrope",Arial,sans-serif;font-weight:800;font-size:1.4rem;line-height:1.15;color:var(--ct-ink);margin:0 0 10px;text-wrap:balance}',
    '#ct-card p{font-size:.97rem;line-height:1.55;margin:0 0 10px}',
    '#ct-card ul{margin:0 0 10px;padding-left:18px;font-size:.93rem;line-height:1.5}',
    '#ct-card .ct-for{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}',
    '#ct-card .ct-for span{font-size:.76rem;font-weight:700;padding:4px 9px;border-radius:999px;background:var(--ct-ivory);border:1px solid var(--ct-line);color:var(--ct-ink)}',
    '#ct-card .ct-row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}',
    '#ct-card .ct-row .ct-btn{padding:11px 18px;font-size:.76rem}',
    '#ct-card .ct-try{background:var(--ct-gold);color:#141A38}',
    '.ct-x{background:none;border:0;font-size:1.2rem;line-height:1;color:var(--ct-sub);cursor:pointer;padding:4px 6px}',
    '#ct-card .ct-grid3{display:grid;grid-template-columns:1fr;gap:10px;margin:0 0 12px}',
    '#ct-card .ct-grid3 div{border-left:2px solid var(--ct-gold);padding-left:10px;font-size:.9rem;line-height:1.45}',
    '#ct-card .ct-grid3 b{display:block;color:var(--ct-ink);font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}',
    '#ct-card.ct-wide{width:min(560px,calc(100vw - 32px))}',
    '@media (max-width:640px){#ct-card{left:16px!important;right:16px;width:auto!important;top:auto!important;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-height:62vh;overflow-y:auto}}',
    /* launcher */
    '#ct-launch{position:fixed;z-index:2147482000;left:calc(18px + env(safe-area-inset-left,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));font-family:"Manrope",Arial,sans-serif;font-weight:700;font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;padding:11px 16px;border-radius:999px;border:1px solid var(--ct-gold);background:var(--ct-paper);color:var(--ct-ink);cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.12)}',
    '#ct-launch:hover{background:var(--ct-gold);color:#141A38}',
    '@media (min-width:901px){#ct-launch{left:calc(96px + env(safe-area-inset-left,0px))}}','@media (max-width:900px){#ct-launch{bottom:calc(84px + env(safe-area-inset-bottom,0px))}}',
    '#ct-hero-tour{font-family:"Manrope",Arial,sans-serif;font-weight:700;font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;padding:0 26px;min-height:50px;border-radius:999px;border:0;background:var(--ct-gold);color:#141A38;cursor:pointer;box-shadow:0 10px 24px rgba(72,248,155,.35)}',
    '@media (prefers-reduced-motion:reduce){.ct-slide{animation:none}#ct-spot,#ct-card{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'ct-style'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* ================= HOME: STORY ================= */
  var SLIDES = [
    function () { return '' +
      '<p class="ct-kicker">ERUA iDeaThon 2026 · Challenge 3.2 · Disability inclusion and accessibility</p>' +
      '<h1 class="ct-h">Tomorrow is the exam.<br><em>Twelve lectures to review.</em></h1>' +
      '<p class="ct-p">Picture a second-year student with dyslexia. Each lecture lasts ninety minutes. She has the recordings, a few slides and notes she could not finish, because listening and writing at the same speed is exactly what she finds hard.</p>' +
      '<p class="ct-p">To review one lecture she has to hear all of it again. <strong>That is eighteen hours before she has studied a single idea.</strong></p>'; },
    function () { return '' +
      '<p class="ct-kicker">She is one of many</p>' +
      '<h1 class="ct-h">The right exists.<br><em>The hours do not.</em></h1>' +
      '<div class="ct-stats">' +
        '<div class="ct-stat"><div class="ct-num">23.9%</div><div class="ct-lbl">of people aged 16 and over in the EU report a disability.</div><div class="ct-src">Eurostat, 2024</div></div>' +
        '<div class="ct-stat"><div class="ct-num">24.6%<small>vs 8.0%</small></div><div class="ct-lbl">of young people with an activity limitation leave education early, against 8.0% of their peers.</div><div class="ct-src">European Parliament Research Service, 2024 data</div></div>' +
        '<div class="ct-stat"><div class="ct-num">7.1%</div><div class="ct-lbl">of Italian upper-secondary students have a certified learning disorder. Every year, many of them reach university.</div><div class="ct-src">Italian Ministry of Education, 2022/23</div></div>' +
      '</div>' +
      '<p class="ct-p">Italian law already grants compensatory tools (Law 170/2010, Law 17/1999). Turning one lecture into a summary, a map, an audio version and practice questions takes an afternoon. Nobody has that afternoon for every lecture.</p>'; },
    function () { return '' +
      '<p class="ct-kicker">The idea</p>' +
      '<h1 class="ct-h">One lecture in.<br><em>Every format out.</em></h1>' +
      '<div class="ct-flow">' +
        '<div class="ct-box"><b>A recorded lecture</b>The lecturer teaches as usual and uploads their own recording.</div>' +
        '<div class="ct-arrow" aria-hidden="true">→</div>' +
        '<div class="ct-box"><b>A complete accessible study set</b><div class="ct-chips">' +
          ['Easy reading', 'One paragraph at a time', 'Mind map + screen-reader list', 'Check Points', 'Flashcards with spaced repetition', 'Super Quiz', 'Podcast and video', 'Human-voice reader', 'Exam map (Law 170)', '16 languages'].map(function (c) { return '<span class="ct-chip">' + c + '</span>'; }).join('') +
        '</div></div>' +
      '</div>' +
      '<ol class="ct-steps"><li>The lecturer uploads the recording.</li><li>Open Knowledge builds the whole study set, topic by topic.</li><li>The lecturer checks it. Nothing is published unchecked.</li><li>Every student picks the format that works for them.</li></ol>'; },
    function () { return '' +
      '<p class="ct-kicker">The proof</p>' +
      '<h1 class="ct-h">Already in use.<br><em>Not a mock-up.</em></h1>' +
      '<div class="ct-stats">' +
        '<div class="ct-stat"><div class="ct-num">≈300</div><div class="ct-lbl">students in the Primary Education community of the University of Macerata.</div></div>' +
        '<div class="ct-stat"><div class="ct-num">20+</div><div class="ct-lbl">courses converted, lecture by lecture, since July 2026.</div></div>' +
        '<div class="ct-stat"><div class="ct-num">≈€7</div><div class="ct-lbl">a month to run, because costs grow with lectures, not with students.</div></div>' +
      '</div>' +
      '<p class="ct-p">Built and run by one student training to become a teacher. What you are about to open is one real lesson from it, translated into English.</p>'; },
    function () { return '' +
      '<p class="ct-kicker">See it, do not read about it</p>' +
      '<h1 class="ct-h">Take the<br><em>two-minute tour.</em></h1>' +
      '<p class="ct-p">The tour opens the lesson and highlights each feature on the real interface, with who it helps. You can try every tool yourself as you go.</p>' +
      '<div class="ct-actions"><button type="button" class="ct-btn ct-btn-p" data-ct="go">Start the tour</button><button type="button" class="ct-btn ct-btn-g" data-ct="close">Explore on my own</button></div>' +
      '<p class="ct-note">This demo runs everything a browser can run on its own. The podcast, the video syntheses, the human-voice reader, printable exam maps and live translation work on the full service and are described in the tour.</p>'; }
  ];
  var sIdx = 0, story = null;
  function goLesson() {
    lsSet(KEY_GO, '1');
    location.href = LESSON_URL + '#tour';
  }
  function renderStory() {
    var stage = $('.ct-stage', story);
    stage.innerHTML = '<div class="ct-slide">' + SLIDES[sIdx]() + '</div>';
    var dots = $('.ct-dots', story); dots.innerHTML = '';
    SLIDES.forEach(function (_, i) {
      var d = el('button', 'ct-dot'); d.type = 'button'; d.setAttribute('aria-label', 'Card ' + (i + 1) + ' of ' + SLIDES.length);
      if (i === sIdx) d.setAttribute('aria-current', 'step');
      d.addEventListener('click', function () { sIdx = i; renderStory(); });
      dots.appendChild(d);
    });
    $('[data-ct="prev"]', story).style.display = sIdx === 0 ? 'none' : '';
    $('[data-ct="next"]', story).style.display = sIdx === SLIDES.length - 1 ? 'none' : '';
    story.scrollTop = 0;
    var h = $('.ct-h', story); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function openStory(at) {
    if (!story) {
      story = el('div', 'ct-root'); story.id = 'ct-story';
      story.setAttribute('role', 'dialog'); story.setAttribute('aria-modal', 'true'); story.setAttribute('aria-label', 'About Open Knowledge');
      story.innerHTML = '<div class="ct-top"><span class="ct-brand">ERUA Open Knowledge</span><button type="button" class="ct-skip" data-ct="close">Skip intro ✕</button></div>' +
        '<div class="ct-stage"></div>' +
        '<div class="ct-foot"><div class="ct-dots"></div><div class="ct-nav"><button type="button" class="ct-btn ct-btn-g" data-ct="prev">Back</button><button type="button" class="ct-btn ct-btn-p" data-ct="next">Next</button></div></div>';
      document.body.appendChild(story);
      story.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-ct]'); if (!a) return;
        var k = a.getAttribute('data-ct');
        if (k === 'next' && sIdx < SLIDES.length - 1) { sIdx++; renderStory(); }
        else if (k === 'prev' && sIdx > 0) { sIdx--; renderStory(); }
        else if (k === 'close') closeStory();
        else if (k === 'go') goLesson();
      });
    }
    sIdx = at || 0; story.hidden = false; lsSet(KEY_SEEN, '1'); renderStory();
  }
  function closeStory() { if (story) story.hidden = true; var b = $('#inizia'); if (b) { try { b.focus(); } catch (e) {} } }

  /* ================= LESSON: SPOTLIGHT TOUR ================= */
  function openSectionOf(target) {
    var mt = $('#master-toggle-btn');
    if (mt && !mt.classList.contains('active')) mt.click();
    var item = target && target.closest && target.closest('.accordion-item');
    if (item) {
      var h = $('.accordion-header', item);
      if (h && !h.classList.contains('active')) h.click();
    }
  }
  function headerOf(sel) {
    var t = $(sel); if (!t) return null;
    var item = t.closest('.accordion-item'); return item ? ($('.ums-acc-h', item) || item) : t;
  }
  var STEPS = [
    { center: true, wide: true, title: 'This is one lesson in Open Knowledge.',
      body: '<p>Everything you will see was generated from a single recorded university lecture, about design cases in instructional design. Every student in the course gets the same lesson and chooses how to study it.</p><p>Follow the highlights, try the tools as you go, or press Esc to explore freely.</p>' },
    { sel: function () { return headerOf('#dyn-obiettivi'); }, title: 'First, the map of the lesson.',
      body: '<p>Objectives, the one core idea, and self-check questions before the content starts. Students know where they are going before they begin.</p>', who: ['ADHD', 'Anxiety', 'Everyone'] },
    { sel: '#dyn-punti-chiave .factor-card', title: 'Key points open as short cards.',
      body: '<p>Four ideas, each a single tap away. A short way in for students who freeze in front of a long text.</p>', who: ['ADHD', 'Dyslexia'] },
    { sel: '#ums-facile-btn', title: 'Easy reading, in one tap.',
      body: '<p>A typeface designed for legibility, larger text, wider spacing and shorter lines, on every part of the lesson. The choice is remembered.</p>', who: ['Dyslexia', 'Low vision', 'Reading fatigue'], tryLabel: 'Try it', tryFn: function () { var b = $('#ums-facile-btn'); if (b) b.click(); } },
    { sel: function () { return $('#dyn-riassuntone-container > p') || headerOf('#dyn-riassuntone-container'); }, title: 'The whole lecture, organised by topic.',
      body: '<p>The Summary rewrites ninety minutes of speech as five readable topics. Each ends with Check Point questions and their answers, so students test themselves as they read.</p>', who: ['Everyone', 'International students'] },
    { sel: '#ums-para-btn', title: 'One paragraph at a time.',
      body: '<p>The rest of the text disappears. Arrow keys move forward and back; Esc brings the full text back. It turns a wall of text into small, finishable steps.</p>', who: ['ADHD', 'Dyslexia', 'Reading fatigue'] },
    { sel: '#ums-btn-mappa', title: 'The structure at a glance.',
      body: '<p>A mind map of the lecture opens over the page. Behind it sits a list version that screen readers read aloud, so blind students get the same structure.</p>', who: ['Blind students', 'Visual learners', 'Dyslexia'], tryLabel: 'Open the map', tryFn: function () { var b = $('#ums-btn-mappa'); if (b) b.click(); } },
    { sel: function () { return $('.pann[data-pann="sboard"]') || $('#hl-palette'); }, title: 'Underline, and build your own board.',
      body: '<p>Select a sentence in the summary and press Underline. It lands on the Concept Board above, in the colour you chose, next to notes written in the Cornell method.</p>', who: ['Students who learn by writing', 'Everyone'] },
    { sel: '.ums-fb-btn', title: 'Every part asks: is this clear?',
      body: '<p>One anonymous tap per topic. Lecturers see which parts the class marked unclear and can start the next lecture there. For students who would never raise their hand, this is their voice.</p>', who: ['Lecturers', 'Shy students'] },
    { sel: function () { return $('.btn-start') || headerOf('#flashcard-deck'); }, title: 'Flashcards that know when to come back.',
      body: '<p>Straight to the Point turns the lesson into cards. Cards you know return later, cards you miss return soon. This is spaced repetition, one of the best-supported study methods in learning research.</p>', who: ['Memory difficulties', 'Exam preparation'] },
    { sel: function () { return $('#ws-grid') || headerOf('#ws-grid'); }, title: 'A break that still teaches.',
      body: '<p>Word search, Sudoku and Solitaire. In the word search, the hidden words are the lesson\'s key ideas, so even the break is a light review.</p>', who: ['ADHD', 'Everyone'] },
    { sel: function () { return $('#dyn-super-quiz .quiz-question, #dyn-super-quiz > *') || headerOf('#dyn-super-quiz'); }, title: 'Every answer explains itself.',
      body: '<p>Ten exam-style questions. After each answer, students read why the right option is right and why each wrong option was tempting. The quiz teaches; it does not just score.</p>', who: ['Anxious test-takers', 'Everyone'] },
    { sel: '#night-toggle', title: 'Accessible by default.',
      body: '<p>Night mode, full keyboard navigation (Tab from section to section, Enter to open), unlocked zoom, reduced motion and large touch targets come as standard, with no settings to find.</p>', who: ['Low vision', 'Motor impairments', 'Keyboard users'] },
    { center: true, wide: true, title: 'What the full service adds.',
      body: '<p>Some tools need media files or a server, which this demo frame cannot run. On the live service each lesson also has:</p><ul><li><strong>A narrated podcast</strong> and <strong>video syntheses</strong>, for the whole lecture and for each topic.</li><li><strong>The summary read in a natural human voice</strong>, with each word highlighted as it is spoken.</li><li><strong>A printable black-and-white exam map</strong>, in the format used as a compensatory tool under Law 170/2010.</li><li><strong>Translation into 16 languages</strong> for international and exchange students.</li><li><strong>An AI assistant</strong> that answers questions using only this lesson.</li></ul><p><strong>Next step:</strong> the lecturer area (upload, check, publish) and a connection to Moodle and Blackboard through the open LTI standard, so Open Knowledge appears inside the course students already use.</p>' },
    { center: true, wide: true, final: true, title: 'Why it can last.',
      body: '<div class="ct-grid3"><div><b>Impact we measure</b>Lecturer time per accessible lecture, sections marked clear, return to the materials, study effort reported by students with disability, SLD and ADHD, against a baseline.</div><div><b>Feasible now</b>The student side works and is in daily use. It runs for about €7 a month on available technology and open standards.</div><div><b>Sustainable</b>Free for students, always. Universities pay a yearly licence from the support budgets they already hold for students with disabilities and SLD.</div></div><p>One lecture in. Every learner reached.</p>' }
  ];
  var tIdx = 0, spot = null, card = null, active = false;
  function resolve(step) {
    var t = typeof step.sel === 'function' ? step.sel() : (step.sel ? $(step.sel) : null);
    if (t) openSectionOf(t);
    return t;
  }
  function place(t, step) {
    var vw = window.innerWidth, vh = window.innerHeight;
    if (!t || step.center) {
      spot.classList.add('ct-none');
      card.style.left = Math.max(16, (vw - card.offsetWidth) / 2) + 'px';
      card.style.top = Math.max(16, (vh - card.offsetHeight) / 2) + 'px';
      return;
    }
    spot.classList.remove('ct-none');
    var r = t.getBoundingClientRect(), pad = 8;
    var top = Math.max(6, r.top - pad), left = Math.max(6, r.left - pad);
    var w = Math.min(vw - 12, r.width + pad * 2), h = Math.min(vh - 12, r.height + pad * 2);
    spot.style.left = left + 'px'; spot.style.top = top + 'px'; spot.style.width = w + 'px'; spot.style.height = h + 'px';
    if (vw <= 640) return; /* card docks to the bottom on phones */
    var cw = card.offsetWidth, ch = card.offsetHeight, gap = 16;
    var cy = (top + h + gap + ch < vh) ? top + h + gap : (top - gap - ch > 0 ? top - gap - ch : Math.max(16, vh - ch - 16));
    var cx = Math.min(Math.max(16, left + w / 2 - cw / 2), vw - cw - 16);
    if (cy !== top + h + gap && cy !== top - gap - ch) { cx = left + w + gap + cw < vw ? left + w + gap : Math.max(16, left - gap - cw); }
    card.style.left = cx + 'px'; card.style.top = cy + 'px';
  }
  async function show(i) {
    tIdx = i; var step = STEPS[i];
    var t = step.center ? null : resolve(step);
    if (t) {
      await wait(250);
      try { t.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { t.scrollIntoView(); }
      await wait(reduce ? 60 : 520);
    }
    var who = step.who ? '<div class="ct-for">' + step.who.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' : '';
    var isLast = i === STEPS.length - 1;
    card.classList.toggle('ct-wide', !!step.wide);
    card.innerHTML = '<div class="ct-step"><span>' + (i + 1) + ' / ' + STEPS.length + '</span><button type="button" class="ct-x" data-t="close" aria-label="Close the tour">✕</button></div>' +
      '<h3 tabindex="-1">' + step.title + '</h3>' + step.body + who +
      '<div class="ct-row"><div style="display:flex;gap:8px">' +
        (i > 0 ? '<button type="button" class="ct-btn ct-btn-g" data-t="prev">Back</button>' : '') +
        (step.tryLabel ? '<button type="button" class="ct-btn ct-try" data-t="try">' + step.tryLabel + '</button>' : '') +
      '</div>' +
      (isLast ? '<div style="display:flex;gap:8px"><button type="button" class="ct-btn ct-btn-g" data-t="restart">Restart</button><button type="button" class="ct-btn ct-btn-p" data-t="close">Explore the lesson</button></div>'
              : '<button type="button" class="ct-btn ct-btn-p" data-t="next">Next</button>') +
      '</div>';
    place(t, step);
    var hh = $('h3', card); try { hh.focus({ preventScroll: true }); } catch (e) {}
  }
  function startTour() {
    if (active) return;
    active = true;
    var mt = $('#master-toggle-btn');
    if (mt && !mt.classList.contains('active')) mt.click();
    spot = el('div'); spot.id = 'ct-spot'; spot.className = 'ct-none';
    card = el('div', 'ct-root'); card.id = 'ct-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Guided tour');
    document.body.appendChild(spot); document.body.appendChild(card);
    card.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-t]'); if (!a) return;
      var k = a.getAttribute('data-t'), step = STEPS[tIdx];
      if (k === 'next' && tIdx < STEPS.length - 1) show(tIdx + 1);
      else if (k === 'prev' && tIdx > 0) show(tIdx - 1);
      else if (k === 'restart') show(0);
      else if (k === 'close') endTour();
      else if (k === 'try' && step.tryFn) { step.tryFn(); setTimeout(function () { if (active) place(resolve(step), step); }, 400); }
    });
    window.addEventListener('resize', onMove); window.addEventListener('scroll', onMove, true);
    show(0);
  }
  var raf = 0;
  function onMove() { if (!active || raf) return; raf = requestAnimationFrame(function () { raf = 0; var s = STEPS[tIdx]; place(s.center ? null : resolve(s), s); }); }
  function endTour() {
    active = false;
    window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, true);
    if (spot) spot.remove(); if (card) card.remove(); spot = card = null;
  }
  document.addEventListener('keydown', function (e) {
    if (story && !story.hidden) {
      if (e.key === 'Escape') { closeStory(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'ArrowRight' && sIdx < SLIDES.length - 1) { sIdx++; renderStory(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'ArrowLeft' && sIdx > 0) { sIdx--; renderStory(); e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (!active) return;
    if (document.querySelector('#ums-mappa-overlay.show, .ums-mappa-overlay.show')) return; /* let the map close first */
    if (e.key === 'Escape') { endTour(); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'ArrowRight' && tIdx < STEPS.length - 1) { show(tIdx + 1); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'ArrowLeft' && tIdx > 0) { show(tIdx - 1); e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ================= boot ================= */
  function launcher(label, fn) {
    var b = el('button', 'ct-root'); b.id = 'ct-launch'; b.type = 'button'; b.textContent = label;
    b.addEventListener('click', fn); document.body.appendChild(b);
  }
  function boot() {
    if (isLesson) {
      launcher('Guided tour', function () { if (active) endTour(); startTour(); });
      var go = lsGet(KEY_GO) === '1' || /#tour\b/.test(location.hash);
      if (go) { lsDel(KEY_GO); setTimeout(startTour, 1400); }
    }
    /* home: no explainer story; the project is presented in the application itself */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
