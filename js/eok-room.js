/* ERUA Open Knowledge — the video lesson room.
   One screen with three panels: the lecture (cut into chapters), its transcript
   (lit up line by line as the lecture plays) and a board for notes.
   Panels swap places when dragged by their header and can be hidden;
   the layout and the notes stay on this device.
   Also here: the shared pop-up used across the lesson (EOK.modal). */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var E = window.EOK = window.EOK || {};
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mmss = function (s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var L = (E.L = E.L || function (k) { return k; });

  /* ---------- the shared pop-up ---------- */
  E.modal = function (o) {
    var old = $('#eok-modal'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'eok-modal'; m.className = 'notranslate'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'eokModalT');
    m.innerHTML = '<div class="md-card' + (o.wide ? ' wide' : '') + '">' +
      (o.art ? '<div class="md-art">' + o.art + '</div>' : '') +
      '<div class="md-txt"><p class="md-k">' + esc(o.kicker || '') + '</p><h2 id="eokModalT">' + esc(o.title) + '</h2><div class="md-body">' + o.html + '</div>' +
      '<button type="button" class="md-ok">' + esc(o.ok || L('Got it')) + '</button></div>' +
      '<button type="button" class="md-x" aria-label="' + esc(L('Close')) + '">' + X + '</button></div>';
    document.body.appendChild(m);
    var last = document.activeElement;
    requestAnimationFrame(function () { m.classList.add('on'); $('.md-ok', m).focus(); });
    function close() { m.classList.remove('on'); setTimeout(function () { m.remove(); }, 380); document.removeEventListener('keydown', key); if (last && last.focus) last.focus(); if (o.onClose) o.onClose(); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.md-ok, .md-x')) close(); });
    return m;
  };
  /* small sound wave used by the "coming in the full version" pop-ups */
  E.waveArt = function (label) {
    var bars = ''; for (var i = 0; i < 28; i++) bars += '<i style="--h:' + (22 + Math.round(Math.abs(Math.sin(i * 1.3) * Math.cos(i * .37)) * 70)) + '%;--d:' + (i * 0.05).toFixed(2) + 's"></i>';
    return '<div class="wv"><span class="wv-tag">' + esc(label) + '</span><div class="wv-bars">' + bars + '</div><img src="img/brand/double-r-light.svg" alt=""></div>';
  };

  /* ---------- the room ---------- */
  var host = null;
  E.mountRoom = function (target) { host = target; build(); };

  function build() {
    if (!host || host._room) return; host._room = 1;
    var CO = E.course || null, BASE = CO ? CO.c.lang : 'en';   /* a real course, or the example lesson */
    var SRC = host.dataset.src || 'esempio-2627/brain-transcript.json', VID = host.dataset.video || 'video/brain-', END = +(host.dataset.end || 3198);
    var TR = null, CH = [], cur = 0, kc = -1, kp = -1, manual = 0, auto = 0;
    var KEY = 'eok_room_' + VID.replace(/\W/g, '');
    var board = []; try { board = JSON.parse(ls.get(KEY + '_board') || '[]') || []; } catch (e) {}
    var LG = (E.lang && E.lang !== BASE) ? E.lang : '', ORIG = ls.get('eok_tr_orig') === '1', TREN = null, TRL = null, WTEN = null;
    var hlKey = function () { return KEY + '_hl' + (LG && !ORIG && TRL ? '_' + LG : ''); };
    var marks = {};
    var WT = null;   /* when each word is spoken, per chapter, measured on the audio */
    var watched = {}; try { watched = JSON.parse(ls.get(KEY + '_w') || '{}') || {}; } catch (e) {}

    var EYE = '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
    var EYE0 = '<svg viewBox="0 0 24 24"><path d="M4 4l16 16"/><path d="M9.9 5.9A9.4 9.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-3.2 3.9M6 8.3A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5c1 0 2-.2 2.9-.5"/></svg>';
    var GRIP = '<span class="grip" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>';
    var NAMES = { video: L('Video lesson'), tr: L('Transcript'), board: L('Board') };

    host.innerHTML =
      '<div class="rm-bar">' +
        '<div class="rm-dock" role="group" aria-label="' + esc(L('Panels')) + '"></div>' +
        '<div class="rm-acts"><button type="button" class="rm-dub" data-a="dub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>' + esc(L('Dub')) + '</span><select aria-label="' + esc(L('Dubbing language')) + '">' +
          (CO ? [['it', 'Italiano · originale'], ['en', 'English']] : [['en', 'English · original'], ['it', 'Italiano']]).concat([['fr', 'Français'], ['es', 'Español'], ['de', 'Deutsch'], ['pl', 'Polski'], ['lt', 'Lietuvių'], ['bg', 'Български'], ['el', 'Ελληνικά']]).map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('') + '</select></button>' +
        '<button type="button" class="rm-ghost" data-a="tidy">' + esc(L('Tidy up')) + '</button><button type="button" class="rm-help" data-a="help" aria-label="' + esc(L('How the room works')) + '">?</button></div>' +
      '</div>' +
      '<nav class="rm-chapters" aria-label="' + esc(L('Chapters')) + '"><div class="rc-head"><b>' + esc(L('Chapters')) + '</b><span class="rc-now"></span>' + (CO ? '<span class="rc-arr"><button type="button" data-go="-1" aria-label="' + esc(L('Previous')) + '"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><button type="button" data-go="1" aria-label="' + esc(L('Next')) + '"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></span>' : '') + '</div><div class="rc-line" aria-hidden="true"></div><ol class="rm-chaps"></ol></nav>' +
      '<div class="rm-desk" data-slots="3">' +
        '<section class="pann" data-pann="video"><div class="pann-h">' + GRIP + '<b>' + esc(NAMES.video) + '</b><span class="pann-sub" data-chn></span></div>' +
          '<div class="pann-b rm-vbody"><div class="rm-player" tabindex="-1"><video preload="metadata" playsinline controlslist="nodownload"></video>' +
          '<div class="vc" role="group" aria-label="' + esc(L('Video lesson')) + '">' +
            '<button type="button" class="vc-b" data-v="play" aria-label="' + esc(L('Play')) + '"><svg viewBox="0 0 24 24"><path class="i-play" d="M8 5.5v13l10.5-6.5z"/><path class="i-pause" d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg></button>' +
            '<span class="vc-t" data-v="time">0:00</span>' +
            '<input type="range" class="vc-seek" data-v="seek" min="0" max="1000" value="0" step="1" aria-label="' + esc(L('Position')) + '">' +
            '<span class="vc-t" data-v="dur">0:00</span>' +
            '<span class="vc-vol"><button type="button" class="vc-b" data-v="mute" aria-label="' + esc(L('Volume')) + '"><svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="i-wave" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="i-mute" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button><input type="range" class="vc-volr" data-v="vol" min="0" max="1" step="0.05" value="1" aria-label="' + esc(L('Volume')) + '"></span>' +
            '<span class="vc-sp"><button type="button" class="vc-b vc-txt" data-v="speed" aria-haspopup="true" aria-label="' + esc(L('Playback speed')) + '">1×</button><span class="vc-menu" hidden>' + [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(function (r) { return '<button type="button" data-r="' + r + '"' + (r === 1 ? ' class="on"' : '') + '>' + r + '×</button>'; }).join('') + '</span></span>' +
            '<button type="button" class="vc-b" data-v="full" aria-label="' + esc(L('Full screen')) + '"><svg viewBox="0 0 24 24"><path class="i-full" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="i-exit" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg></button>' +
          '</div></div>' +
          '</div></section>' +
        '<section class="pann" data-pann="tr"><div class="pann-h">' + GRIP + '<b>' + esc(NAMES.tr) + '</b><span class="pann-sub">' + esc(L('Select a passage to highlight it')) + '</span><button type="button" class="pann-btn rm-orig" hidden></button></div>' +
          '<div class="pann-b rm-tr" tabindex="0"></div></section>' +
        '<section class="pann" data-pann="board"><div class="pann-h">' + GRIP + '<b>' + esc(NAMES.board) + '</b><span class="pann-sub" data-cnt></span><button type="button" class="pann-btn" data-a="copy">' + esc(L('Copy')) + '</button><button type="button" class="pann-btn go" data-a="print">' + esc(L('Print / PDF')) + '</button></div>' +
          '<div class="pann-b rm-sheet" contenteditable="true" spellcheck="true" data-ph="' + esc(L('Write freely, like on a notepad. Highlight a passage of the transcript and it lands here, with an arrow for your note.')) + '"></div></section>' +
      '</div>' +
      '<div class="rm-src"></div>' +
      '<div class="rm-float" role="toolbar"><button type="button" data-a="hl">' + esc(L('Highlight')) + '</button><button type="button" data-a="unhl" class="sec">' + esc(L('Remove')) + '</button></div>';

    if (CO) { var vf = $('video', host), pv = E.panoptoVideo(CO.c.server); vf.parentNode.replaceChild(pv, vf); }
    var desk = $('.rm-desk', host), video = CO ? pv : $('video', host), trBox = $('.rm-tr', host), sheet = $('.rm-sheet', host), chaps = $('.rm-chaps', host), flt = $('.rm-float', host);

    /* --- transcript: every word knows when it is spoken --- */
    /* the player's own controls: they work the same inside the page, in full screen and on a phone */
    (function () {
      var pl = $('.rm-player', host), vc = $('.vc', pl), q = function (k) { return $('[data-v="' + k + '"]', vc); };
      var fmt = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
      if (CO) video.classList.add('pv');
      var seeking = false, hideT = 0;
      function sync() { pl.classList.toggle('playing', !video.paused); q('play').setAttribute('aria-label', L(video.paused ? 'Play' : 'Pause')); }
      function time() { q('time').textContent = fmt(video.currentTime); q('dur').textContent = fmt(video.duration); if (!seeking && video.duration) q('seek').value = Math.round(video.currentTime / video.duration * 1000); q('seek').style.setProperty('--p', (q('seek').value / 10) + '%'); }
      function vol() { pl.classList.toggle('muted', video.muted || video.volume === 0); q('vol').value = video.muted ? 0 : video.volume; q('vol').style.setProperty('--p', (q('vol').value * 100) + '%'); }
      ['play', 'pause', 'ended'].forEach(function (e) { video.addEventListener(e, sync); });
      ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(function (e) { video.addEventListener(e, time); });
      video.addEventListener('volumechange', vol);
      function toggle() { if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause(); }
      q('play').addEventListener('click', toggle);
      video.addEventListener('click', toggle);
      q('seek').addEventListener('input', function () { seeking = true; if (video.duration) { q('time').textContent = fmt(this.value / 1000 * video.duration); this.style.setProperty('--p', (this.value / 10) + '%'); } });
      q('seek').addEventListener('change', function () { seeking = false; if (video.duration) video.currentTime = this.value / 1000 * video.duration; });
      q('mute').addEventListener('click', function () { if (video.muted || video.volume === 0) { video.muted = false; if (!video.volume) video.volume = .8; } else video.muted = true; });
      q('vol').addEventListener('input', function () { video.volume = +this.value; video.muted = +this.value === 0; });
      var menu = $('.vc-menu', vc);
      q('speed').addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
      menu.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; video.playbackRate = +b.dataset.r; q('speed').textContent = b.dataset.r + '×'; $$('[data-r]', menu).forEach(function (x) { x.classList.toggle('on', x === b); }); menu.hidden = true; });
      video.addEventListener('ratechange', function () { q('speed').textContent = video.playbackRate + '×'; });
      document.addEventListener('click', function (e) { if (!e.target.closest('.vc-sp')) menu.hidden = true; });
      /* full screen where the browser allows it; inside the Claude app, the player fills the window instead */
      function isFull() { return document.fullscreenElement === pl || pl.classList.contains('big-screen'); }
      var home = null; function setBig(on) { if (on && !home) { home = pl.parentNode; document.body.appendChild(pl); } else if (!on && home) { home.appendChild(pl); home = null; } pl.classList.toggle('big-screen', on); if (on) pl.focus({ preventScroll: true }); document.body.classList.toggle('rm-big', on); q('full').setAttribute('aria-label', L(on ? 'Exit full screen' : 'Full screen')); pl.classList.toggle('full', on); }
      q('full').addEventListener('click', function () {
        if (isFull()) { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); setBig(false); return; }
        var r = pl.requestFullscreen ? pl.requestFullscreen() : null;
        if (r && r.then) r.then(function () { pl.classList.add('full'); }, function () { setBig(true); }); else setBig(true);
      });
      document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) pl.classList.remove('full'); q('full').setAttribute('aria-label', L(document.fullscreenElement ? 'Exit full screen' : 'Full screen')); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pl.classList.contains('big-screen')) setBig(false); });
      pl.addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT') return; if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); } if (e.key === 'ArrowRight') video.currentTime += 5; if (e.key === 'ArrowLeft') video.currentTime -= 5; if (e.key === 'f') q('full').click(); });
      /* the bar shows while the pointer moves or the video is paused */
      function wake() { pl.classList.add('awake'); clearTimeout(hideT); hideT = setTimeout(function () { if (!video.paused) pl.classList.remove('awake'); }, 2600); }
      pl.addEventListener('pointermove', wake); pl.addEventListener('pointerdown', wake); vc.addEventListener('focusin', wake);
      sync(); time(); vol(); wake();
    })();
    var WRE_EN = /[A-Za-z][A-Za-z'\-]*|\d+/g, WRE_U = /[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu, WRE = CO ? WRE_U : WRE_EN;
    function nWords(text, re) { re.lastIndex = 0; var n = 0; while (re.exec(text)) n++; return n; }
    function words(text, ci, start) {   /* wraps each word in a span numbered within its chapter */
      var out = '', last = 0, k = start, m; WRE.lastIndex = 0;
      while ((m = WRE.exec(text))) { out += esc(text.slice(last, m.index)) + '<span class="w" data-w="' + k + '">' + esc(m[0]) + '</span>'; last = m.index + m[0].length; k++; }
      return { html: out + esc(text.slice(last)), next: k };
    }
    /* the transcript in the lesson's language. The audio is English, so in other languages each paragraph
       is timed on its English original and the karaoke moves through it at the speaker's pace. */
    function timesFor(d) {
      return d.cap.map(function (c, ci) {
        var en = TREN.cap[ci], T = WTEN && WTEN[ci], out = [], w0 = 0, dur = (ci + 1 < TREN.cap.length ? TREN.cap[ci + 1].s : END) - TREN.cap[ci].s;
        var starts = en.par.map(function (p) { var s0 = w0; w0 += nWords(p, CO ? WRE_U : WRE_EN); return s0; });
        c.par.forEach(function (p, pi) {
          var t0 = T && T[starts[pi]] != null ? T[starts[pi]] : dur * starts[pi] / Math.max(1, w0);
          var t1 = pi + 1 < starts.length ? (T && T[starts[pi + 1]] != null ? T[starts[pi + 1]] : dur * starts[pi + 1] / Math.max(1, w0)) : (T && T.length ? Math.min(dur, T[T.length - 1] + 1.5) : dur);
          var n = Math.max(1, nWords(p, WRE_U));
          for (var k = 0; k < n; k++) out.push(t0 + (t1 - t0) * k / n);
        });
        return out;
      });
    }
    function show() {
      var useL = !!(LG && TRL && !ORIG), d = useL ? TRL : TREN;
      WRE = useL || CO ? WRE_U : WRE_EN; WT = useL ? timesFor(TRL) : WTEN;
      try { marks = JSON.parse(ls.get(hlKey()) || '{}') || {}; } catch (e) { marks = {}; }
      CH = d.cap.map(function (c, i) { return { t: c.t, v: c.v, o: c.o, s: TREN.cap[i].s, e: i + 1 < TREN.cap.length ? TREN.cap[i + 1].s : END, par: c.par }; });
      trBox.setAttribute('lang', useL ? LG : BASE); trBox.classList.toggle('notranslate', true);
      trBox.innerHTML = CH.map(function (c, ci) {
        var k = 0;
        return '<button type="button" class="tr-cap" data-ci="' + ci + '"><span>' + String(ci + 1).padStart(2, '0') + ' · ' + mmss(c.s) + '</span><b>' + esc(c.t) + '</b></button>' +
          c.par.map(function (p, pi) { var r = words(p, ci, k); var h = '<p class="tr-p" data-c="' + ci + '" data-p="' + pi + '" data-w0="' + k + '" data-w1="' + (r.next - 1) + '">' + r.html + '</p>'; k = r.next; return h; }).join('');
      }).join('');
      Object.keys(marks).forEach(function (ci) { (marks[ci] || []).forEach(function (w) { var el = $('.tr-p[data-c="' + ci + '"] .w[data-w="' + w + '"]', trBox); if (el) el.classList.add('hl'); }); });
      var ob = $('.rm-orig', host);
      if (LG && TRL) { ob.hidden = false; ob.textContent = useL ? L(CO ? 'Original (Italian)' : 'Original (English)') : (E.langName || LG.toUpperCase()); ob.setAttribute('aria-pressed', String(!useL)); }
      curW = null; curP = null;
    }
    $('.rm-orig', host).addEventListener('click', function () { ORIG = !ORIG; ls.set('eok_tr_orig', ORIG ? '1' : '0'); show(); karaoke(true); });
    Promise.all([
      fetch(SRC).then(function (r) { return r.json(); }),
      fetch(host.dataset.words || 'esempio-2627/brain-words.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      LG && !CO ? fetch(SRC.replace(/\.json$/, '.' + LG + '.json')).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null)
    ]).then(function (res) {
      var d = res[0]; WTEN = res[1]; if (d.fine) END = d.fine; TREN = d; TR = d;
      var fits = function (t) { return t && t.cap && t.cap.length === d.cap.length && t.cap.every(function (c, i) { return c.par.length === d.cap[i].par.length; }) ? t : null; };
      TRL = fits(res[2]); if (LG && CO) translateRoom(fits);
      $('.rm-src', host).innerHTML = CO ? '<span class="rs-tag">Panopto</span><span class="rs-t">' + esc(L('Recording on the university\'s Panopto. Automatic transcript.')) + (LG ? ' ' + esc(L('Translated automatically by Google.')) : '') + '</span>' : '<span class="rs-tag">' + esc(L('Example lesson')) + '</span><span class="rs-t">' + esc(L('Paul Bloom, Introduction to Psychology (PSYC 110), lecture 2.')) + ' ' + esc(d.fonte) + '.</span>';
      show();
      chaps.innerHTML = CH.map(function (c, ci) {
        return '<li style="--w:' + (c.e - c.s) + '"><button type="button" data-ci="' + ci + '"><span class="cn">' + String(ci + 1).padStart(2, '0') + '</span><b class="ct">' + esc(c.t) + '</b><small>' + mmss(c.e - c.s) + '</small><i class="cbar"><i style="width:' + Math.round((watched[ci] || 0) * 100) + '%"></i></i><i class="cplay" aria-hidden="true"></i></button></li>';
      }).join('');
      /* one line for the whole lecture: a segment per chapter, as long as the chapter */
      $('.rc-line', host).innerHTML = CH.map(function (c, ci) { return '<span style="flex:' + (c.e - c.s) + '" data-ci="' + ci + '"><i></i></span>'; }).join('');
      var last = +(ls.get(KEY + '_ch') || 0); load(Math.min(CH.length - 1, last), false);
    }).catch(function (err) { try { console.error('room ' + (err && err.stack || err)); } catch (x) {} trBox.innerHTML = '<p class="tr-p">' + esc(L('The transcript could not be loaded.')) + '</p>'; });

    /* a real course: the lecture opens at once in its own language, and the translation takes its place as soon as it is ready */
    function translateRoom(fits) {
      var note = $('.pann[data-pann="tr"] .pann-sub', host), was = note.textContent; note.textContent = L('Translating…'); trBox.classList.add('tr-wait');
      var done = function () { note.textContent = was; trBox.classList.remove('tr-wait'); };
      fetch(SRC.replace(/\.json$/, '.' + LG + '.json')).then(function (r) { return r.json(); }).then(function (t) {
        done(); TRL = fits(t); if (!TRL) return; var keep = ORIG; show();
        TRL.cap.forEach(function (c, i) { CH[i].t = c.t; var b = $$('.ct', chaps)[i]; if (b) b.textContent = c.t; });
        $('[data-chn]', host).textContent = L('Chapter') + ' ' + (cur + 1) + ' / ' + CH.length + ' · ' + CH[cur].t; var pt = $('.pv-t b', host); if (pt) pt.textContent = CH[cur].t;
        ORIG = keep; karaoke(true);
      }).catch(done);
    }

    /* --- chapters: one file each; the strip, the line and the transcript follow the one playing --- */
    function load(ci, play, at) {
      cur = ci; ls.set(KEY + '_ch', ci);
      if (CO) { host.classList.toggle('rm-audio', !!TR.audio); video.clip({ v: CH[ci].v, o: CH[ci].o, d: CH[ci].e - CH[ci].s }, cover(ci)); }
      else { video.src = VID + (ci + 1) + '.mp4'; video.poster = VID + (ci + 1) + '.jpg'; }
      if (at) video.addEventListener('loadedmetadata', function f() { video.removeEventListener('loadedmetadata', f); try { video.currentTime = Math.max(0, at - .15); } catch (e) {} }, { once: true });
      if (play) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
      $('[data-chn]', host).textContent = L('Chapter') + ' ' + (ci + 1) + ' / ' + CH.length + ' · ' + CH[ci].t;
      $$('button', chaps).forEach(function (b, k) { b.classList.toggle('on', k === ci); b.setAttribute('aria-current', k === ci ? 'true' : 'false'); });
      $('.rc-now', host).textContent = mmss(CH[ci].s) + ' – ' + mmss(CH[ci].e) + ' · ' + L('Chapter') + ' ' + (ci + 1) + ' / ' + CH.length;
      $$('.rc-line span', host).forEach(function (sp, k) { sp.classList.toggle('on', k === ci); sp.classList.toggle('past', k < ci); });
      var li = $$('button', chaps)[ci]; if (li && chaps.scrollWidth > chaps.clientWidth) li.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      manual = 0; curW = null; karaoke(true);
    }
    /* a real course opens on an ERUA cover: the recording is fetched only when the reader presses play */
    function cover(ci) {
      return '<span class="pv-art" style="background-image:' + (E.artUrl ? E.artUrl(CO.key + CO.n, 'navy', 5, 3).replace(/"/g, "'") : 'none') + '"></span>' +
        '<span class="pv-t">' + (TR.audio ? '<small>' + esc(L('Audio recording')) + '</small>' : '') + '<b>' + esc(CH[ci].t) + '</b></span>' +
        '<span class="pv-wave" aria-hidden="true">' + new Array(25).join('<i></i>') + '</span><span class="pv-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>';
    }
    $('.rc-line', host).addEventListener('click', function (e) { var sp = e.target.closest('[data-ci]'); if (sp) load(+sp.dataset.ci, true); });
    if (CO) $('.rc-arr', host).addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) chaps.scrollBy({ left: +b.dataset.go * chaps.clientWidth * .8, behavior: 'smooth' }); });
    chaps.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) load(+b.dataset.ci, true); });
    video.addEventListener('ended', function () { watched[cur] = 1; ls.set(KEY + '_w', JSON.stringify(watched)); paintW(); if (cur < CH.length - 1) load(cur + 1, true); });
    var lastSave = 0;
    video.addEventListener('timeupdate', function () {
      karaoke();
      var d = video.duration; if (d && Date.now() - lastSave > 2500) { lastSave = Date.now(); watched[cur] = Math.max(watched[cur] || 0, video.currentTime / d); ls.set(KEY + '_w', JSON.stringify(watched)); paintW(); }
    });
    function paintW() { $$('.cbar i', chaps).forEach(function (b, k) { if (k !== cur) b.style.width = Math.round((watched[k] || 0) * 100) + '%'; }); }

    /* time of a word: measured when available, otherwise spread evenly over its paragraph */
    function wordTime(ci, w) {
      var T = WT && WT[ci]; if (T && T[w] != null) return T[w];
      var c = CH[ci], p = $$('.tr-p[data-c="' + ci + '"]', trBox).filter(function (x) { return +x.dataset.w0 <= w && +x.dataset.w1 >= w; })[0];
      var total = +$$('.tr-p[data-c="' + ci + '"]', trBox).slice(-1)[0].dataset.w1 + 1;
      return (c.e - c.s) * w / Math.max(1, total);
    }
    function wordAt(ci, t) {   /* the last word that has started by time t */
      var T = WT && WT[ci];
      if (T) { var lo = 0, hi = T.length - 1, best = 0; while (lo <= hi) { var mid = (lo + hi) >> 1; if (T[mid] <= t) { best = mid; lo = mid + 1; } else hi = mid - 1; } return best; }
      var c = CH[ci], ps = $$('.tr-p[data-c="' + ci + '"]', trBox), total = +ps[ps.length - 1].dataset.w1 + 1;
      return Math.min(total - 1, Math.floor(t / (c.e - c.s) * total));
    }
    var fresh = false, curW = null, curP = null, raf = 0;
    video.addEventListener('emptied', function () { fresh = true; });
    video.addEventListener('loadedmetadata', function () { fresh = false; karaoke(); });
    function karaoke(force) {
      if (!CH.length || !trBox.firstChild) return;
      var c = CH[cur], dur = (!fresh && video.duration) || (c.e - c.s), t = fresh ? 0 : video.currentTime;
      var seg = $$('.rc-line span i', host)[cur]; if (seg) seg.style.width = Math.min(100, t / dur * 100) + '%';
      var live = $$('.cbar i', chaps)[cur]; if (live && !fresh) live.style.width = Math.max(watched[cur] || 0, t / dur) * 100 + '%';
      var w = wordAt(cur, t + .05), we = $('.tr-p[data-c="' + cur + '"] .w[data-w="' + w + '"]', trBox);
      if (we !== curW) {
        $$('.w.say', trBox).forEach(function (x) { x.classList.remove('say'); });
        if (we) we.classList.add('say');
        /* the words already spoken in this paragraph stay lit */
        var pe = we && we.closest('.tr-p');
        if (pe) $$('.w', pe).forEach(function (x) { x.classList.toggle('said', +x.dataset.w < w); });
        curW = we;
        /* the transcript follows the voice word by word: when the spoken word leaves the reading band, it glides back up */
        if (we && !force && Date.now() - manual > 4000) {
          var br = trBox.getBoundingClientRect(), wr = we.getBoundingClientRect(), h = trBox.clientHeight, y = wr.top - br.top;
          if (y > h * .62 || y < h * .08) trBox.scrollTo({ top: Math.max(0, trBox.scrollTop + y - h * .32), behavior: 'smooth' });
        }
        if (pe !== curP || force) {
          $$('.tr-p.now', trBox).forEach(function (x) { if (x !== pe) { x.classList.remove('now'); $$('.said', x).forEach(function (y) { y.classList.remove('said'); }); } });
          $$('.tr-cap.now', trBox).forEach(function (x) { x.classList.remove('now'); }); var ce = $('.tr-cap[data-ci="' + cur + '"]', trBox); if (ce) ce.classList.add('now');
          if (pe) { pe.classList.add('now'); if (force || Date.now() - manual > 4000) { var top = trBox.scrollTop + pe.getBoundingClientRect().top - trBox.getBoundingClientRect().top - trBox.clientHeight / 3; trBox.scrollTo({ top: Math.max(0, top), behavior: force ? 'auto' : 'smooth' }); } }
          curP = pe;
        }
      }
    }
    function tick() { karaoke(); raf = video.paused ? 0 : requestAnimationFrame(tick); }
    /* when the transcript moves or changes size, it scrolls back to the word being spoken */
    function refind() { manual = 0; curP = null; curW = null; karaoke(true); }
    if (window.ResizeObserver) { var rsT = 0, lastW = 0, lastH = 0; new ResizeObserver(function (en) { var r = en[0].contentRect; if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 2) return; lastW = r.width; lastH = r.height; clearTimeout(rsT); rsT = setTimeout(refind, 180); }).observe(trBox); }
    video.addEventListener('play', function () { if (!raf) raf = requestAnimationFrame(tick); });
    /* only the reader's own scrolling pauses the follow-along */
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { trBox.addEventListener(ev, function () { manual = Date.now(); }, { passive: true }); });
    video.addEventListener('seeked', function () { manual = 0; curW = null; karaoke(true); });
    function jump(ci, at) {
      manual = 0;
      if (ci !== cur) { load(ci, true, at); return; }
      try { video.currentTime = Math.max(0, at - .15); } catch (x) {}
      var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    trBox.addEventListener('click', function (e) {
      var cap = e.target.closest('.tr-cap'); if (cap) { load(+cap.dataset.ci, true); return; }
      var sel = window.getSelection(); if (sel && sel.toString().trim()) return;
      var w = e.target.closest('.w'), p = e.target.closest('.tr-p'); if (!p) return;
      var ci = +p.dataset.c, wi = w ? +w.dataset.w : +p.dataset.w0;
      jump(ci, wordTime(ci, wi));
    });

    /* --- highlighter on the transcript: marks whole words, across as many as you select --- */
    var selInfo = null;
    function selWords() {
      var sel = window.getSelection(); if (!sel || !sel.rangeCount) return [];
      var rg = sel.getRangeAt(0);
      return $$('.w', trBox).filter(function (w) { return rg.intersectsNode(w); });
    }
    function place() {
      var sel = window.getSelection(), txt = sel && sel.toString().trim();
      document.body.classList.remove('rm-sel');
      if (!txt || !sel.rangeCount) { flt.classList.remove('on'); selInfo = null; return; }
      var rg = sel.getRangeAt(0), a = rg.startContainer.nodeType === 3 ? rg.startContainer.parentElement : rg.startContainer;
      if (!trBox.contains(a)) { flt.classList.remove('on'); selInfo = null; return; }
      document.body.classList.add('rm-sel');   /* the summary's own underline button stays away from the transcript */
      var ws = selWords(); if (!ws.length) return;
      var r = rg.getBoundingClientRect();
      flt.style.top = Math.max(8, r.top - 52) + 'px'; flt.style.left = Math.max(8, Math.min(innerWidth - 220, r.left + r.width / 2 - 90)) + 'px';
      flt.classList.toggle('can-rm', ws.some(function (w) { return w.classList.contains('hl'); }));
      flt.classList.add('on'); selInfo = { ws: ws, txt: txt };
    }
    document.addEventListener('mouseup', function (e) { if (!flt.contains(e.target)) setTimeout(place, 10); });
    document.addEventListener('touchend', function (e) { if (!flt.contains(e.target)) setTimeout(place, 150); }, { passive: true });
    document.addEventListener('selectionchange', function () { var s2 = window.getSelection(); if (!s2 || !s2.toString().trim()) document.body.classList.remove('rm-sel'); });
    flt.addEventListener('mousedown', function (e) { e.preventDefault(); });
    function saveMarks() { var m = {}; $$('.w.hl', trBox).forEach(function (w) { var ci = w.closest('.tr-p').dataset.c; (m[ci] = m[ci] || []).push(+w.dataset.w); }); marks = m; ls.set(hlKey(), JSON.stringify(m)); }
    flt.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !selInfo) return; var sel = window.getSelection();
      if (b.dataset.a === 'hl') { selInfo.ws.forEach(function (w) { w.classList.add('hl', 'pulse'); setTimeout(function () { w.classList.remove('pulse'); }, 1000); }); addChip(selInfo.txt); }
      if (b.dataset.a === 'unhl') selInfo.ws.forEach(function (w) { w.classList.remove('hl'); });
      saveMarks(); sel.removeAllRanges(); document.body.classList.remove('rm-sel');
      flt.classList.remove('on'); selInfo = null;
    });

    /* --- the board: one sheet, always writable; highlights land on it with an arrow --- */
    function chipRow(text, note) {
      var r = document.createElement('div'); r.className = 'zn-row';
      var c = document.createElement('span'); c.className = 'zn-q'; c.contentEditable = 'false';
      var f = document.createElement('span'); f.className = 'zn-f'; f.textContent = text; c.appendChild(f);
      var x = document.createElement('button'); x.type = 'button'; x.className = 'zn-x'; x.setAttribute('aria-label', L('Remove from the board')); x.innerHTML = X; c.appendChild(x);
      var a = document.createElement('span'); a.className = 'zn-a'; a.contentEditable = 'false'; a.textContent = '↳';
      r.appendChild(c); r.appendChild(a); r.appendChild(document.createTextNode(note || ' ')); return r;
    }
    function render() {
      sheet.innerHTML = '';
      board.forEach(function (c) {
        if (c.t === 'q') { sheet.appendChild(chipRow(c.q, c.n)); return; }
        String(c.x || '').split('\n').forEach(function (ln) { var d = document.createElement('div'); if (ln) d.textContent = ln; else d.appendChild(document.createElement('br')); sheet.appendChild(d); });
      });
      count();
    }
    /* the text of a node as lines: a line break or a new block starts a new line */
    function lines(node) {
      var out = [''], BLOCK = /^(DIV|P|LI|UL|OL|H\d|BLOCKQUOTE)$/;
      (function walk(n) {
        if (n.nodeType === 3) { out[out.length - 1] += n.textContent.replace(/\u00a0/g, ' '); return; }
        if (n.nodeType !== 1 || (n.classList && (n.classList.contains('zn-q') || n.classList.contains('zn-a')))) return;
        if (n.tagName === 'BR') { out.push(''); return; }
        var bl = BLOCK.test(n.tagName); if (bl && out[out.length - 1] !== '') out.push('');
        n.childNodes.forEach(walk);
        if (bl && out[out.length - 1] !== '') out.push('');
      })(node);
      return out;
    }
    /* what you write beside the arrow belongs to that highlight; what you write below it, on a new line, stands on its own */
    function serialise() {
      var out = [], buf = null;
      function push(ls2) { ls2.forEach(function (l) { (buf = buf || []).push(l); }); }
      function flush() { if (buf) { while (buf.length && !buf[buf.length - 1].trim()) buf.pop(); while (buf.length && !buf[0].trim()) buf.shift(); if (buf.length) out.push({ t: 'x', x: buf.join('\n') }); buf = null; } }
      sheet.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { push([n.textContent.replace(/\u00a0/g, ' ')]); return; }
        if (n.nodeType !== 1) return;
        var q = n.classList.contains('zn-q') ? n : n.querySelector && n.querySelector('.zn-q');
        if (q) {
          flush();
          var ls2 = q !== n ? lines(n) : [''];
          out.push({ t: 'q', q: $('.zn-f', q).textContent, n: (ls2[0] || '').trim() });
          if (ls2.length > 1) push(ls2.slice(1));
        } else {
          var ln = lines(n); if (n.tagName === 'BR') ln = ['']; push(ln.length > 1 && ln[ln.length - 1] === '' ? ln.slice(0, -1) : ln);
        }
      });
      flush(); board = out.filter(function (c) { return c.t === 'q' || (c.x && c.x.trim()); });
      ls.set(KEY + '_board', JSON.stringify(board)); count();
    }
    function count() { var n = board.filter(function (c) { return c.t === 'q'; }).length; $('[data-cnt]', host).textContent = n ? n + ' ' + (n === 1 ? L('highlight') : L('highlights')) : ''; sheet.classList.toggle('empty', !sheet.textContent.trim() && !$('.zn-q', sheet)); }
    function addChip(text) {
      var r = chipRow(text, ''); if (sheet.classList.contains('empty')) sheet.innerHTML = ''; sheet.appendChild(r); serialise();
      if (SCR.off.indexOf('board') >= 0) { SCR.off.splice(SCR.off.indexOf('board'), 1); apply(true); }
      try { sheet.focus(); var t = r.lastChild, rg = document.createRange(); rg.setStart(t, t.textContent.length); rg.collapse(true); var s = getSelection(); s.removeAllRanges(); s.addRange(rg); r.scrollIntoView({ block: 'nearest' }); } catch (x) {}
      r.classList.add('in');
    }
    var st = null;
    sheet.addEventListener('input', function () { clearTimeout(st); st = setTimeout(serialise, 300); count(); });
    sheet.addEventListener('blur', serialise);
    sheet.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text'); if (t) document.execCommand('insertText', false, t); });
    /* Enter at the end of a highlight's note opens a free line below it, outside the highlight */
    sheet.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.shiftKey) return;
      var sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return;
      var row = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode).closest('.zn-row'); if (!row || !sheet.contains(row)) return;
      var rest = document.createRange(); rest.setStart(sel.anchorNode, sel.anchorOffset); rest.setEndAfter(row.lastChild);
      if (rest.toString().trim()) return;   /* in the middle of the note: a normal line break */
      e.preventDefault();
      var d = document.createElement('div'); d.appendChild(document.createElement('br')); row.parentNode.insertBefore(d, row.nextSibling);
      var r2 = document.createRange(); r2.setStart(d, 0); r2.collapse(true); sel.removeAllRanges(); sel.addRange(r2); serialise();
    });
    sheet.addEventListener('click', function (e) { var x = e.target.closest('.zn-x'); if (!x) return; var row = x.closest('.zn-row'), q = x.closest('.zn-q'); if (q) { var a = row && $('.zn-a', row); q.remove(); if (a) a.remove(); if (row && !row.textContent.trim()) row.remove(); serialise(); } });
    render();

    /* --- panels: swap by dragging the header, hide with the eyes --- */
    var ALL = CO ? ['video', 'tr', 'board'] : ['tr', 'video', 'board'], LAY = CO ? 'eok_room_layout_co' : 'eok_room_layout2', AREAS = { 3: ['a', 'b', 'c'], 2: ['a', 'b'], 1: ['a'] };
    var SCR = { order: ALL.slice(), off: [] };
    try { var sv = JSON.parse(ls.get(LAY) || 'null'); if (sv && sv.order && sv.order.length === 3) SCR = { order: sv.order, off: (sv.off || []).filter(function (x) { return ALL.indexOf(x) >= 0; }) }; } catch (e) {}
    if (SCR.off.length >= 3) SCR.off = [];
    function save() { ls.set(LAY, JSON.stringify(SCR)); }
    function snap() { var f = {}; $$('.pann', desk).forEach(function (p) { if (!p.classList.contains('off')) f[p.dataset.pann] = p.getBoundingClientRect(); }); return f; }
    function apply(anim) {
      var vis = SCR.order.filter(function (id) { return SCR.off.indexOf(id) < 0; }), before = anim ? snap() : null;
      desk.dataset.slots = vis.length;
      $$('.pann', desk).forEach(function (p) { var id = p.dataset.pann, on = vis.indexOf(id) >= 0; p.classList.toggle('off', !on); p.style.gridArea = on ? AREAS[vis.length][vis.indexOf(id)] : ''; p.classList.toggle('big', on && vis.indexOf(id) === 0); });
      setTimeout(refind, anim ? 470 : 60);
      $('.rm-dock', host).innerHTML = SCR.order.map(function (id) { var off = SCR.off.indexOf(id) >= 0; return '<button type="button" data-dk="' + id + '" aria-pressed="' + !off + '" class="' + (off ? 'off' : '') + '">' + (off ? EYE0 : EYE) + '<span>' + esc(NAMES[id]) + '</span></button>'; }).join('');
      if (before && !matchMedia('(prefers-reduced-motion: reduce)').matches) $$('.pann', desk).forEach(function (p) {
        var a = before[p.dataset.pann]; if (!a || p.classList.contains('off') || !p.animate) return; var b = p.getBoundingClientRect(); if (!b.width) return;
        var dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height; if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
        p.style.transformOrigin = 'top left'; p.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
    }
    $('.rm-dock', host).addEventListener('click', function (e) {
      var b = e.target.closest('[data-dk]'); if (!b) return; var id = b.dataset.dk, i = SCR.off.indexOf(id);
      if (i >= 0) SCR.off.splice(i, 1); else { if (3 - SCR.off.length <= 1) { if (E.toast) E.toast(L('One panel always stays on.')); return; } SCR.off.push(id); }
      save(); apply(true);
    });
    var narrow = function () { return matchMedia('(max-width:900px)').matches; };
    desk.addEventListener('pointerdown', function (e) {
      if (narrow()) return; var hd = e.target.closest('.pann-h'); if (!hd || e.target.closest('button')) return;
      var p = hd.closest('.pann'), ghost = document.createElement('div'), dest = null;
      ghost.className = 'rm-ghostcard'; ghost.textContent = NAMES[p.dataset.pann]; document.body.appendChild(ghost);
      p.classList.add('held'); desk.classList.add('dragging');
      function mv(ev) {
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ghost.style.opacity = 1;
        var u = document.elementFromPoint(ev.clientX, ev.clientY), d = u && u.closest('.rm-desk .pann:not(.off)');
        if (dest && dest !== d) dest.classList.remove('target'); dest = d && d !== p ? d : null; if (dest) dest.classList.add('target');
      }
      function up() {
        removeEventListener('pointermove', mv); desk.classList.remove('dragging'); p.classList.remove('held'); ghost.remove();
        if (dest) { dest.classList.remove('target'); var a = SCR.order.indexOf(p.dataset.pann), b = SCR.order.indexOf(dest.dataset.pann), t = SCR.order[a]; SCR.order[a] = SCR.order[b]; SCR.order[b] = t; save(); apply(true); }
      }
      addEventListener('pointermove', mv); addEventListener('pointerup', up, { once: true }); e.preventDefault();
    });
    apply(false);

    /* --- bar actions --- */
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || b.closest('.rm-float')) return; var a = b.dataset.a;
      if (a === 'tidy') { SCR = { order: ALL.slice(), off: [] }; save(); apply(true); }
      if (a === 'help') tutorial();
      if (a === 'print') { serialise(); if (E.openSheet) E.openSheet('room'); }
      if (a === 'copy') { serialise(); var t = board.map(function (c) { return c.t === 'q' ? '“' + c.q + '”' + (c.n ? '\n→ ' + c.n : '') : c.x; }).join('\n\n'); try { navigator.clipboard.writeText(t).then(function () { b.textContent = L('Copied'); setTimeout(function () { b.textContent = L('Copy'); }, 1600); }, function () {}); } catch (x) {} }
    });
    var dubSel = $('.rm-dub select', host);
    dubSel.addEventListener('change', function () { var v = dubSel.value, name = dubSel.options[dubSel.selectedIndex].text; if (v !== BASE) { dubOpen(name); dubSel.value = BASE; } });
    $('.rm-dub', host).addEventListener('click', function (e) { if (e.target.tagName !== 'SELECT' && e.target.tagName !== 'OPTION') dubOpen(null); });
    function dubOpen(name) {
      E.modal({ kicker: L('Dubbing · coming in the full version'), title: name ? L('This lecture in') + ' ' + name : L('Every lecture, in every language of the alliance'), art: E.waveArt(name || 'IT · FR · ES · DE · PL · LT · BG · EL'),
        html: '<p>' + esc(L('The goal of the full version is dubbing: you hear the lecture in your language, read by one standard voice, the same for every language, at the pace of the original, so the transcript and the chapters still match.')) + '</p><p>' + esc(CO ? L('In this demo you hear the original Italian.') : L('In this demo you hear the original English. The lesson texts are already translated into the nine languages of the alliance.')) + '</p>' });
    }

    /* --- the tutorial, in ERUA colours --- */
    function tutArt() {
      var S = { a: [8, 8, 180, 224], b: [196, 8, 116, 121], c: [196, 137, 116, 95] }, C = { a: [98, 128], b: [254, 74], c: [254, 190] };
      var seq = { video: ['a', 'a', 'a', 'b', 'b', 'a', 'a', 'c', 'c', 'a', 'a'], tr: ['b', 'b', 'b', 'a', 'a', 'b', 'b', 'b', 'b', 'b', 'b'], board: ['c', 'c', 'c', 'c', 'c', 'c', 'c', 'a', 'a', 'c', 'c'] };
      var D = 8.4, kt = '0;0.119;0.190;0.310;0.405;0.476;0.548;0.667;0.762;0.833;1', KS = new Array(10).fill('.2 .7 .2 1').join(';');
      var A = function (at, v) { return '<animate attributeName="' + at + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keyTimes="' + kt + '" keySplines="' + KS + '" values="' + v + '"/>'; };
      var T = function (ty, v) { return '<animateTransform attributeName="transform" type="' + ty + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keyTimes="' + kt + '" keySplines="' + KS + '" values="' + v + '"/>'; };
      var map = function (id, f) { return seq[id].map(f).join(';'); };
      var col = { video: '#2A4396', tr: '#121D4F', board: '#48F89B' };
      var panel = function (id) { var s = S[seq[id][0]];
        return '<rect rx="14" fill="#fff" stroke="#DDE3F1" x="' + s[0] + '" y="' + s[1] + '" width="' + s[2] + '" height="' + s[3] + '">' + A('x', map(id, function (k) { return S[k][0]; })) + A('y', map(id, function (k) { return S[k][1]; })) + A('width', map(id, function (k) { return S[k][2]; })) + A('height', map(id, function (k) { return S[k][3]; })) + '</rect>' +
          '<rect rx="7" height="15" fill="' + col[id] + '" x="' + s[0] + '" y="' + s[1] + '" width="' + s[2] + '">' + A('x', map(id, function (k) { return S[k][0]; })) + A('y', map(id, function (k) { return S[k][1]; })) + A('width', map(id, function (k) { return S[k][2]; })) + '</rect>'; };
      var glyph = function (id, g) { var c = C[seq[id][0]], s0 = seq[id][0] === 'a' ? 1.25 : .6;
        return '<g transform="translate(' + c[0] + ' ' + c[1] + ')">' + T('translate', map(id, function (k) { return C[k].join(' '); })) + '<g transform="scale(' + s0 + ')">' + T('scale', map(id, function (k) { return k === 'a' ? '1.25' : '.6'; })) + g + '</g></g>'; };
      var play = '<circle r="17" fill="#2A4396"/><path d="M-5,-8 L9,0 L-5,8Z" fill="#48F89B"/><rect x="-18" y="25" width="36" height="3" rx="1.5" fill="#2A4396" opacity=".2"/><rect x="-18" y="25" width="14" height="3" rx="1.5" fill="#48F89B"/>';
      var lines = '<g fill="#121D4F" opacity=".55"><rect x="-17" y="-14" width="34" height="3" rx="1.5"/><rect x="-17" y="-7" width="28" height="3" rx="1.5"/><rect x="-17" y="0" width="31" height="3" rx="1.5" fill="#48F89B" opacity="1"/><rect x="-17" y="7" width="22" height="3" rx="1.5"/><rect x="-17" y="14" width="26" height="3" rx="1.5"/></g>';
      var bd = '<rect x="-18" y="-12" width="30" height="8" rx="4" fill="#48F89B" opacity=".45"/><path d="M-14,-2 q-2,7 6,8" fill="none" stroke="#2A4396" stroke-width="2.4" stroke-linecap="round"/><rect x="-2" y="4" width="20" height="3" rx="1.5" fill="#121D4F" opacity=".5"/><rect x="-2" y="10" width="14" height="3" rx="1.5" fill="#121D4F" opacity=".35"/>';
      var ring = '<rect rx="14" fill="none" stroke="#48F89B" stroke-width="3" stroke-dasharray="6 5" x="196" y="8" width="116" height="121" opacity="0">' + A('y', '8;8;8;8;8;8;137;137;137;137;137') + A('height', '121;121;121;121;121;121;95;95;95;95;95') + A('opacity', '0;0;1;1;0;0;1;1;0;0;0') + '</rect>';
      return '<svg viewBox="0 0 320 240" role="img" aria-label="' + esc(L('Panels swap places when you drag them')) + '">' + panel('board') + panel('tr') + panel('video') + glyph('board', bd) + glyph('tr', lines) + glyph('video', play) + ring + '</svg>';
    }
    function tutorial() {
      var steps = [[L('Drag to swap.'), L('Grab a panel by its header and drop it on another: they change places.')], [L('Show or hide.'), L('The eyes above the panels turn one off; the others grow to fill the space.')], [L('Chapters.'), L('The lecture is cut into short chapters: pick one and jump straight to that part.')], [L('Highlight and note.'), L('Select a passage of the transcript and press Highlight: it lands on the board with an arrow for your note.')], [L('It saves itself.'), L('Layout and notes stay on this device.')]];
      E.modal({ kicker: L('Your study room'), title: L('Build it the way you like'), wide: true, art: '<div class="tut-art">' + tutArt() + '</div>',
        html: '<ul class="tut-list">' + steps.map(function (s, i) { return '<li><i>' + String(i + 1).padStart(2, '0') + '</i><span><b>' + esc(s[0]) + '</b> ' + esc(s[1]) + '</span></li>'; }).join('') + '</ul>',
        onClose: function () { ls.set('eok_room_tut', '1'); } });
    }
    E.roomBoard = function () { serialise(); return { items: board.map(function (c) { return c.t === 'q' ? { q: c.q, n: c.n, sec: '' } : { f: c.x || '' }; }), free: '' }; };
    E.roomTutorial = function () { if (!ls.get('eok_room_tut') && !narrow()) tutorial(); };
    E.roomPause = function () { try { video.pause(); } catch (e) {} };
  }
})();
