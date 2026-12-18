/* ERUA Open Knowledge — the Panopto player, dressed as an ordinary <video>.
   The room talks to it as it talks to a video file (play, pause, currentTime, duration, events...),
   while the picture comes from the university's own Panopto through its official embed API.
   Each chapter is a clip: a recording, where it starts and how long it lasts.
   Nothing is loaded until the reader presses play, and Panopto itself asks who is watching. */
(function () {
  var E = window.EOK = window.EOK || {}, API = 'https://developers.panopto.com/scripts/embedapi.min.js', loading = null, uid = 0;
  function api() {
    if (window.EmbedApi) return Promise.resolve();
    return loading || (loading = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = API; s.onload = ok; s.onerror = function () { loading = null; no(); }; document.head.appendChild(s); }));
  }
  E.panoptoVideo = function (server) {
    var el = document.createElement('div'); el.className = 'pv'; el.innerHTML = '<div class="pv-host"></div><div class="pv-cover"></div><p class="pv-msg" role="status" hidden></p>';
    var host = el.firstChild, cover = el.children[1], msg = el.children[2];
    var p = null, sid = '', ready = false, clip = { v: '', o: 0, d: 0 };
    var want = false, paused = true, at = 0, stamp = 0, rate = 1, vol = 1, muted = false, hold = 0, ended = false, last = -1;
    var fire = function (n) { el.dispatchEvent(new Event(n)); };
    var say = function (t) { msg.textContent = t || ''; msg.hidden = !t; el.classList.toggle('hands', !!t); };
    var now = function () { return performance.now(); };
    /* between one report of the player and the next the time is carried forward, so the transcript moves smoothly */
    function abs() { return paused || !stamp ? at : at + Math.min(1.2, (now() - stamp) / 1000) * rate; }
    function setPaused(v) { if (paused === v) return; if (v) at = abs(); paused = v; stamp = now(); el.classList.toggle('playing', !v); fire(v ? 'pause' : 'play'); }
    function finish() { if (ended) return; ended = true; at = clip.o + clip.d; setPaused(true); fire('timeupdate'); fire('ended'); if (ended && p) { want = false; p.pauseVideo(); } }
    function report() {
      if (!p || !ready) return;
      var t = p.getCurrentTime(), st = p.getState(); if (typeof t !== 'number') return;
      if (hold) { if (Math.abs(t - hold.t) > 3 && now() < hold.until) return; hold = 0; }
      if (t !== last) { last = t; at = t; stamp = now(); }
      var pl = st === 1;
      if (pl && !want && now() > quiet) want = true;                 /* started from inside the player */
      if (pl) { say(''); if (!want) { p.pauseVideo(); return; } ended = false; }
      setPaused(!pl);
      if (pl && abs() >= clip.o + clip.d - .15) finish(); else if (st === 0) finish();
    }
    var quiet = 0;
    setInterval(function () { report(); if (!paused) { fire('timeupdate'); } }, 250);
    function open(start) {
      ready = false; last = -1; host.innerHTML = ''; var id = 'pv-' + (++uid), box = document.createElement('div'); box.id = id; box.className = 'pv-box'; host.appendChild(box); sid = clip.v; var mine = uid;
      el.classList.add('busy');
      api().then(function () {
        if (mine !== uid) return;
        p = new window.EmbedApi(id, { width: '100%', height: '100%', serverName: server, sessionId: sid,
          videoParams: { interactivity: 'none', showtitle: 'false', showbrand: 'false', offerviewer: 'false', start: Math.max(0, Math.floor(start)) },
          events: {
            onIframeReady: function () { el.classList.remove('busy'); if (want) p.loadVideo(); },
            onReady: function () { ready = true; el.classList.add('live'); p[muted ? 'muteVideo' : 'unmuteVideo'](); if (p.setVolume) p.setVolume(vol); if (rate !== 1) p.setPlaybackRate(rate); if (!want) p.pauseVideo(); fire('loadedmetadata'); },
            onStateChange: report,
            onLoginShown: function () { el.classList.remove('busy'); el.classList.add('live'); say(E.L('Sign in to Panopto with your university account to watch the lecture.')); },
            onError: function (e) { el.classList.remove('busy'); if (/NotAllowed/i.test(e)) { el.classList.add('live'); say(E.L('Press play in the player to start.')); } }
          } });
      }, function () { el.classList.remove('busy'); want = false; setPaused(true); });
    }
    el.clip = function (c, coverHtml) {
      var same = c.v === sid && p, follow = same && ended && Math.abs(c.o - (clip.o + clip.d)) < 1;
      clip = { v: c.v, o: c.o, d: c.d }; ended = false; cover.innerHTML = coverHtml || ''; fire('emptied');
      if (follow) { at = c.o; stamp = now(); } else { seek(c.o); }
      if (!same && p) { p = null; sid = ''; ready = false; host.innerHTML = ''; uid++; el.classList.remove('live'); setPaused(true); }
      setTimeout(function () { fire('loadedmetadata'); }, 0);
    };
    function seek(t) { at = t; stamp = now(); last = -1; ended = false; if (p && ready) { hold = { t: t, until: now() + 4000 }; p.seekTo(t); } }
    el.play = function () { want = true; ended = false; if (!p || sid !== clip.v) open(at); else if (ready) p.playVideo(); else p.loadVideo(); return Promise.resolve(); };
    el.pause = function () { want = false; quiet = now() + 1500; if (p && ready) p.pauseVideo(); setPaused(true); };
    var prop = function (n, g, s) { Object.defineProperty(el, n, { get: g, set: s || function () {} }); };
    prop('currentTime', function () { return Math.max(0, Math.min(clip.d, abs() - clip.o)); }, function (t) { seek(clip.o + Math.max(0, Math.min(clip.d - .5, t))); fire('timeupdate'); setTimeout(function () { fire('seeked'); }, 0); });
    prop('duration', function () { return clip.d; });
    prop('paused', function () { return paused; });
    prop('muted', function () { return muted; }, function (v) { muted = !!v; if (p && ready) p[muted ? 'muteVideo' : 'unmuteVideo'](); fire('volumechange'); });
    prop('volume', function () { return vol; }, function (v) { vol = +v; if (p && ready && p.setVolume) p.setVolume(vol); fire('volumechange'); });
    prop('playbackRate', function () { return rate; }, function (v) { at = abs(); stamp = now(); rate = +v; if (p && ready) p.setPlaybackRate(rate); fire('ratechange'); });
    return el;
  };
})();
