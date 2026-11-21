/* ERUA Open Knowledge — notices for the two features that live only in the
   full service: sign-in with ERUA-iD and live translation. Used on the home
   page and on the lesson page. */
(function () {
  'use strict';
  var LANGS = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', bg: 'Български', pl: 'Polski', el: 'Ελληνικά',
    lt: 'Lietuvių', da: 'Dansk', pt: 'Português', 'zh-CN': '中文', ar: 'العربية', hi: 'हिन्दी', ru: 'Русский', ja: '日本語' };
  var MARK = '<img src="img/brand/erua-mark.svg" alt="" width="34" height="49">';

  var css = [
    '.eok-ov{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;padding:20px;background:rgba(12,18,48,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .25s ease}',
    '.eok-ov.on{opacity:1}',
    '.eok-dlg{position:relative;width:min(460px,100%);max-height:calc(100vh - 40px);overflow:auto;background:#fff;color:#3A4166;border-radius:24px;box-shadow:0 30px 80px rgba(12,18,48,.35);font-family:"Manrope",Arial,sans-serif;transform:translateY(14px) scale(.98);transition:transform .35s cubic-bezier(.16,.84,.44,1)}',
    '.eok-ov.on .eok-dlg{transform:none}',
    '.eok-top{position:relative;height:118px;background:#2A4396;overflow:hidden;border-radius:24px 24px 0 0}',
    '.eok-top .r1,.eok-top .r2{position:absolute;width:96px;height:auto}',
    '.eok-top .r1{left:28px;top:34px;width:34px}','.eok-top .r1 img{display:block;width:34px;height:auto}',
    '.eok-top .big{position:absolute;right:-40px;top:-30px;width:230px;opacity:.18}',
    '.eok-top .lbl{position:absolute;left:78px;top:36px;color:#fff;font-weight:800;font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;line-height:1.5}',
    '.eok-top .lbl b{display:block;font-size:1.05rem;letter-spacing:-.01em;text-transform:none;font-weight:800}',
    '.eok-top .lbl span{font-weight:300}',
    '.eok-in{padding:24px 26px 24px}',
    '.eok-in h2{font-size:1.45rem;font-weight:800;letter-spacing:-.015em;color:#141A38;line-height:1.2;margin:0 0 10px;text-wrap:balance}',
    '.eok-in p{margin:0 0 12px;font-size:.96rem;line-height:1.6}',
    '.eok-list{list-style:none;margin:6px 0 16px;padding:0;display:grid;gap:10px}',
    '.eok-list li{display:grid;grid-template-columns:28px 1fr;gap:10px;align-items:start;font-size:.92rem;line-height:1.5}',
    '.eok-list i{width:28px;height:28px;border-radius:9px;background:#DAFEEB;display:grid;place-items:center;font-style:normal;color:#2A4396;font-weight:800;font-size:.8rem}',
    '.eok-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 16px}',
    '.eok-chips span{font-size:.78rem;font-weight:700;color:#2A4396;background:#EAEDF5;border-radius:999px;padding:5px 10px}',
    '.eok-note{display:flex;gap:10px;align-items:flex-start;font-size:.84rem;line-height:1.5;color:#5F6788;background:#F1F4FA;border-radius:14px;padding:12px 14px;margin:4px 0 20px}',
    '.eok-note svg{flex:none;width:18px;height:18px;margin-top:1px;stroke:#2A4396;fill:none;stroke-width:2;stroke-linecap:round}',
    '.eok-btn{width:100%;min-height:50px;border:0;border-radius:999px;background:#48F89B;color:#2A4396;font:800 .82rem/1 "Manrope",Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;box-shadow:0 10px 24px rgba(72,248,155,.35);transition:transform .2s ease}',
    '.eok-btn:hover{transform:translateY(-1px)}',
    '.eok-btn:focus-visible,.eok-x:focus-visible{outline:3px solid #2A4396;outline-offset:3px}',
    '.eok-x{position:absolute;right:14px;top:14px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:1.25rem;line-height:1;cursor:pointer}',
    '.eok-x:hover{background:rgba(255,255,255,.26)}',
    'body.night-mode .eok-dlg{background:#141C42;color:#CDD4EC}',
    'body.night-mode .eok-in h2{color:#F1F4FC}',
    'body.night-mode .eok-note{background:#1A2350;color:#9FA9CF}',
    'body.night-mode .eok-note svg{stroke:#48F89B}',
    'body.night-mode .eok-chips span{background:#26316A;color:#fff}',
    'body.night-mode .eok-list i{background:rgba(72,248,155,.16);color:#48F89B}',
    '@media (prefers-reduced-motion:reduce){.eok-ov,.eok-dlg{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'eok-ui-style'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function content(kind, opt) {
    if (kind === 'login') return {
      title: 'Sign in with ERUA-iD',
      body: '<p>One sign-in with your own university account, recognised by all eight universities of the alliance.</p>' +
        '<ul class="eok-list">' +
        '<li><i>1</i><span>Your underlines, notes and concept boards follow you to every course and every device.</span></li>' +
        '<li><i>2</i><span>Flashcards come back at the right moment, wherever you studied them.</span></li>' +
        '<li><i>3</i><span>Lecturers see which parts their class found unclear, never who you are.</span></li>' +
        '</ul>',
      note: 'Sign-in is switched off in this demo. What you do here stays in this browser.'
    };
    var name = (opt && opt.lang && LANGS[opt.lang]) || 'your language';
    return {
      title: 'Read this lesson in ' + esc(name),
      body: '<p>In the full service every lesson, summary, mind map and quiz is translated for you, so a student in Vilnius and one in Las Palmas study the same lecture in their own language.</p>' +
        '<div class="eok-chips"><span>English</span><span>Italiano</span><span>Français</span><span>Español</span><span>Deutsch</span><span>Polski</span><span>Lietuvių</span><span>Български</span><span>Ελληνικά</span></div>',
      note: 'This demo speaks the nine languages of the alliance. More languages come with the full service.'
    };
  }

  var last = null;
  function open(kind, opt) {
    close(true);
    last = document.activeElement;
    var c = content(kind, opt);
    var ov = document.createElement('div');
    ov.className = 'eok-ov'; ov.id = 'eok-ov';
    ov.innerHTML = '<div class="eok-dlg" role="dialog" aria-modal="true" aria-labelledby="eok-t">' +
      '<div class="eok-top" aria-hidden="true"><img class="big" src="img/brand/double-r-light.svg" alt=""><span class="r1">' + MARK + '</span>' +
      '<span class="lbl">ERUA<b>Open <span>Knowledge</span></b></span></div>' +
      '<button class="eok-x" type="button" aria-label="Close">&times;</button>' +
      '<div class="eok-in"><h2 id="eok-t" tabindex="-1">' + c.title + '</h2>' + c.body +
      '<div class="eok-note">' + INFO + '<span>' + c.note + '</span></div>' +
      '<button class="eok-btn" type="button">Got it</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.eok-x,.eok-btn')) close(); });
    requestAnimationFrame(function () { ov.classList.add('on'); var b = ov.querySelector('.eok-btn'); if (b) b.focus(); });
  }
  function close(now) {
    var ov = document.getElementById('eok-ov'); if (!ov) return;
    if (now === true) { ov.remove(); return; }
    ov.classList.remove('on');
    setTimeout(function () { ov.remove(); }, 260);
    if (last && last.focus) try { last.focus({ preventScroll: true }); } catch (e) {}
  }
  document.addEventListener('keydown', function (e) {
    var ov = document.getElementById('eok-ov'); if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      var f = ov.querySelectorAll('button'); var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }, true);
  window.EOK = { notice: open };

  /* lesson page: the flags in the language menu and the Sign in button */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var flag = t.closest && t.closest('#lang-options-menu button');
    if (flag) {
      e.preventDefault(); e.stopPropagation();
      var m = (flag.getAttribute('onclick') || '').match(/triggerTranslation\('([^']+)'/);
      var lang = m ? m[1] : null;
      var menu = document.getElementById('lang-options-menu'); if (menu) menu.classList.remove('show');
      if (lang === 'en') return;
      open('lang', { lang: lang });
      return;
    }
    var login = t.closest && t.closest('#ums-inav-login, [data-eok="login"]');
    if (login) { e.preventDefault(); e.stopPropagation(); open('login'); }
  }, true);

  function readyLesson() {
    var sel = document.getElementById('custom-lang-selector');
    if (sel) sel.classList.add('loaded');
    var menu = document.getElementById('lang-options-menu');
    if (menu) {
      menu.querySelectorAll('button').forEach(function (b) {
        var m = (b.getAttribute('onclick') || '').match(/triggerTranslation\('([^']+)'/);
        b.classList.toggle('active-lang', !!(m && m[1] === 'en'));
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', readyLesson); else readyLesson();
  window.addEventListener('load', readyLesson);
})();

/* =====================================================================
   ERUA Open Knowledge — shared geometry.
   1. EOK.art(seed, palette): a bold composition built only from the
      shapes of the ERUA mark (quarter circle, half circle, wedge, block).
      The same seed always gives the same picture.
   2. The curtain: a navy plane cut on the diagonal of the R sweeps across
      the screen when you move between the catalogue and a lesson, with the
      R assembling in the middle while things load.
===================================================================== */
(function () {
  var E = window.EOK = window.EOK || {};
  var R_PATH = 'M 403.914062 532.914062 L 441.601562 596.953125 L 339.328125 596.953125 L 339.328125 559.515625 L 389.222656 532.914062 L 344.226562 532.914062 L 344.226562 448.703125 L 399.496094 448.703125 C 410.136719 448.703125 419.851562 452.648438 427.261719 459.15625 C 436.054688 466.871094 441.601562 478.191406 441.601562 490.808594 C 441.601562 503.425781 436.054688 514.75 427.261719 522.464844 C 420.863281 528.085938 412.738281 531.796875 403.789062 532.699219 Z';
  E.R_PATH = R_PATH;

  function rng(seed) {
    var h = 2166136261; seed = String(seed);
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  var PAL = {
    navy: { bg: '#121D4F', c: ['#2A4396', '#2A4396', '#1C2D6E', '#FFFFFF', '#5C73C8'], hi: '#48F89B' },
    blue: { bg: '#2A4396', c: ['#121D4F', '#1C2D6E', '#5C73C8', '#FFFFFF', '#121D4F'], hi: '#48F89B' },
    card: { bg: '#121D4F', c: ['#2A4396', '#1C2D6E', '#5C73C8', '#2A4396', '#0A1238'], hi: '#48F89B' },
    white: { bg: '#F3F5FA', c: ['#2A4396', '#121D4F', '#B9C6EE', '#2A4396', '#DCE2F4'], hi: '#48F89B' }
  };
  /* one cell, 100 x 100, drawn from the corner (0,0) */
  function cell(kind, rot, fill) {
    var d;
    if (kind === 0) d = 'M0 0H100A100 100 0 0 1 0 100Z';                 // quarter circle
    else if (kind === 1) d = 'M0 0H100V50A50 50 0 0 1 0 50Z';            // block with a round end
    else if (kind === 2) d = 'M0 0H100L0 100Z';                          // wedge
    else if (kind === 3) d = 'M0 0H100V100H0Z';                          // block
    else if (kind === 4) d = 'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z'; // disc
    else if (kind === 5) d = 'M0 0H100A100 100 0 0 1 0 100ZM0 0H52A52 52 0 0 1 0 52Z'; // ring quarter
    else return '';
    return '<path fill-rule="evenodd" transform="rotate(' + (rot * 90) + ' 50 50)" fill="' + fill + '" d="' + d + '"/>';
  }
  E.art = function (seed, pal, cols, rows) {
    var P = PAL[pal] || PAL.navy, r = rng(seed); cols = cols || 3; rows = rows || 2;
    var out = '', green = 0, mark = Math.floor(r() * cols * rows), k = 0;
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++, k++) {
      var g = '<g transform="translate(' + (x * 100) + ' ' + (y * 100) + ')">';
      if (k === mark) {
        g += '<rect width="100" height="100" fill="' + P.c[Math.floor(r() * 2)] + '"/><path transform="translate(22 12) scale(.513) translate(-339.33 -448.7)" fill="' + P.hi + '" d="' + R_PATH + '"/>'; green++;
      } else {
        var kind = Math.floor(r() * 7), fill = P.c[Math.floor(r() * P.c.length)];
        if (green < 2 && r() < .16) { fill = P.hi; green++; }
        if (r() < .45) g += '<rect width="100" height="100" fill="' + P.c[Math.floor(r() * 3)] + '" opacity="' + (pal === 'white' ? .5 : .55) + '"/>';
        g += cell(kind, Math.floor(r() * 4), fill);
      }
      out += g + '</g>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (cols * 100) + ' ' + (rows * 100) + '" preserveAspectRatio="xMidYMid slice"><rect width="100%" height="100%" fill="' + P.bg + '"/>' + out + '</svg>';
  };
  E.artUrl = function (seed, pal, cols, rows) { return 'url("data:image/svg+xml,' + encodeURIComponent(E.art(seed, pal, cols, rows)) + '")'; };

  /* ---------- the strip: a row of ERUA tiles that opens every page ---------- */
  var sc = document.createElement('style');
  sc.textContent = '.eok-strip{display:flex;height:var(--ts,56px);overflow:hidden;background:#121D4F;position:relative;z-index:1}' +
    '.eok-strip i{flex:none;width:var(--ts,56px);height:var(--ts,56px);position:relative;background:var(--bg);animation:eokTile .7s cubic-bezier(.34,1.3,.64,1) backwards;animation-delay:calc(var(--k)*26ms + .2s)}' +
    '.eok-strip i::before{content:"";position:absolute;inset:0;background:var(--fg);clip-path:var(--cp);transform:rotate(var(--r,0deg))}' +
    '@keyframes eokTile{from{transform:scale(.2) rotate(-90deg);opacity:0}}' +
    '@media (max-width:700px){.eok-strip{--ts:40px}}@media (prefers-reduced-motion:reduce){.eok-strip i{animation:none}}';
  document.head.appendChild(sc);
  E.strip = function (el, seed) {
    if (!el) return; var r = rng(seed || 'strip'), h = '', green = 0;
    var CP = ['circle(100% at 0 0)', 'circle(100% at 0 0)', 'circle(50% at 50% 100%)', 'circle(43% at 50% 50%)', 'polygon(0 0,100% 0,0 100%)', 'inset(0 50% 0 0)', 'circle(100% at 100% 100%)'];
    var PR = [['#2A4396', '#121D4F'], ['#121D4F', '#2A4396'], ['#1C2D6E', '#5C73C8'], ['#2A4396', '#1C2D6E'], ['#121D4F', '#1C2D6E'], ['#5C73C8', '#121D4F']];
    for (var k = 0; k < 48; k++) {
      var p = PR[Math.floor(r() * PR.length)], bg = p[0], fg = p[1], roll = r();
      if (roll < .12 && green < 5) { fg = '#48F89B'; bg = '#121D4F'; green++; } else if (roll < .17) { fg = '#FFFFFF'; bg = '#2A4396'; }
      h += '<i style="--k:' + k + ';--bg:' + bg + ';--fg:' + fg + ';--cp:' + CP[Math.floor(r() * CP.length)] + ';--r:' + (Math.floor(r() * 4) * 90) + 'deg"></i>';
    }
    el.classList.add('eok-strip'); el.setAttribute('aria-hidden', 'true'); el.innerHTML = h;
  };

  /* ---------- the curtain ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#eok-cur{position:fixed;inset:0;z-index:2147483600;background:#121D4F;display:grid;place-items:center;pointer-events:none;clip-path:polygon(0 0,-40% 0,0 100%,0 100%)}' +
    '#eok-cur.in{clip-path:polygon(0 0,100% 0,140% 100%,0 100%);transition:clip-path .7s cubic-bezier(.7,0,.2,1);pointer-events:auto}' +
    '#eok-cur.full{clip-path:polygon(0 0,100% 0,140% 100%,0 100%);pointer-events:auto}' +
    '#eok-cur.out{clip-path:polygon(100% 0,100% 0,140% 100%,140% 100%);transition:clip-path .8s cubic-bezier(.7,0,.2,1)}' +
    '#eok-cur svg{width:min(34vw,170px);overflow:visible}' +
    '#eok-cur .g{transform-box:fill-box;transform-origin:center;animation:eokGearA 2.6s cubic-bezier(.65,0,.35,1) infinite;animation-delay:var(--eok-ph,0s)}' +
    '#eok-cur .g2{animation-name:eokGearB}' +
    '@keyframes eokGearA{0%{transform:translate(0) rotate(0)}9%{transform:translate(-56px) rotate(0)}38%{transform:translate(-56px) rotate(180deg)}47%,50%{transform:translate(0) rotate(180deg)}59%{transform:translate(-56px) rotate(180deg)}88%{transform:translate(-56px) rotate(360deg)}97%,100%{transform:translate(0) rotate(360deg)}}' +
    '@keyframes eokGearB{0%{transform:translate(0) rotate(180deg)}9%{transform:translate(56px) rotate(180deg)}38%{transform:translate(56px) rotate(0deg)}47%,50%{transform:translate(0) rotate(0deg)}59%{transform:translate(56px) rotate(0deg)}88%{transform:translate(56px) rotate(-180deg)}97%,100%{transform:translate(0) rotate(-180deg)}}' +
    '@media (prefers-reduced-motion:reduce){#eok-cur,#eok-cur.in,#eok-cur.out{transition:none}#eok-cur .g{animation:none}}';
  document.head.appendChild(css);
  function make() {
    var c = document.getElementById('eok-cur'); if (c) return c;
    c = document.createElement('div'); c.id = 'eok-cur'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="339.33 448.7 186.14 148.25"><path class="g" fill="#48F89B" d="' + R_PATH + '"/><g transform="translate(83.87 0)"><path class="g g2" fill="#48F89B" d="' + R_PATH + '"/></g></svg>';
    /* keep the turning in step across the two pages, so it reads as one loading */
    try { var t0 = +sessionStorage.getItem('eok_cur_t') || 0; if (t0) c.style.setProperty('--eok-ph', '-' + ((Date.now() - t0) % 2600) + 'ms'); } catch (e) {}
    document.documentElement.appendChild(c); return c;
  }
  /* leave this page: cover, then go */
  E.go = function (url) {
    var c = make(); c.className = ''; void c.offsetWidth; c.classList.add('in');
    try { sessionStorage.setItem('eok_cur', '1'); if (!sessionStorage.getItem('eok_cur_t')) sessionStorage.setItem('eok_cur_t', String(Date.now())); } catch (e) {}
    var h = url.split('#'), u2 = h[0] + (h[0].indexOf('?') < 0 ? '?' : '&') + 'cur=1' + (h[1] ? '#' + h[1] : '');
    setTimeout(function () { location.href = u2; }, 640);
  };
  /* arrive: the curtain is already across the screen and sweeps away when the page is ready */
  var arriving = /[?&]cur=1/.test(location.search); try { arriving = arriving || sessionStorage.getItem('eok_cur') === '1'; sessionStorage.removeItem('eok_cur'); } catch (e) {}
  E.arriving = arriving;
  var revealed = false;
  E.reveal = function () { var c = document.getElementById('eok-cur'); if (!c || revealed || c.classList.contains('out')) return; revealed = true; try { sessionStorage.removeItem('eok_cur_t'); } catch (e) {} document.documentElement.style.background = ''; c.classList.remove('in'); c.classList.add('full'); void c.offsetWidth; c.classList.add('out'); try { document.dispatchEvent(new Event('eok-reveal')); } catch (e) {} setTimeout(function () { c.className = ''; }, 900); };
  E.cover = function () { var c = make(); c.className = 'full'; revealed = false; return c; };
  if (arriving || document.documentElement.hasAttribute('data-eok-intro')) {
    E.cover(); var t0 = Date.now(), lesson = /lezione/.test(location.pathname);
    var done = function () { setTimeout(E.reveal, Math.max(0, (arriving ? 800 : 1100) - (Date.now() - t0))); };
    /* a lesson lifts the curtain itself, once its text has arrived: no second wait behind it */
    E.pageReady = done;
    /* the home lifts it as soon as its text and typefaces are there: photos keep loading behind */
    if (!lesson) {
      var ready = function () { var f = document.fonts && document.fonts.ready; Promise.race([f || Promise.resolve(), new Promise(function (r) { setTimeout(r, 1200); })]).then(done); };
      if (document.readyState !== 'loading') ready(); else document.addEventListener('DOMContentLoaded', ready);
    }
    setTimeout(E.reveal, lesson ? 5000 : 4000);
  } else E.pageReady = function () {};
  window.addEventListener('pageshow', function (e) { if (e.persisted) E.reveal(); });
})();
