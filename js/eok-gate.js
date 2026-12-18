/* ERUA Open Knowledge — courses behind an access code.
   The files of a protected course are stored encrypted (AES-256-GCM). The code typed by the reader
   opens them in the browser; it is never written in the site. On this device it is asked once. */
(function () {
  var m = location.search.match(/[?&]file=([a-z0-9\-]+)(?:\/|%2F)/i), key = m && m[1], LOCKED = { 'pedagogia-generale': 1 };
  if (!key || !LOCKED[key]) return;
  /* in another language the lesson is the same file, translated: lezione-5.en.json. Notes and underlines stay apart, one set per language */
  var lg = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1]; if (!lg) try { lg = localStorage.getItem('eok_lang'); } catch (e) {}
  if (!/^(en|it|fr|es|de|pl|lt|bg|el)$/.test(lg || '')) lg = 'en';
  var qs = location.search.replace(/(lezione-\d+)(?:\.[a-z]{2})?\.json/i, '$1' + (lg === 'it' ? '' : '.' + lg) + '.json');
  if (qs !== location.search) try { history.replaceState(history.state, '', location.pathname + qs + location.hash); } catch (e) {}
  var E = window.EOK = window.EOK || {}, SK = 'eok_key_' + key, real = window.fetch.bind(window), dir = key + '/';
  var saved = null; try { saved = localStorage.getItem(SK); } catch (e) {} if (!saved) try { saved = sessionStorage.getItem(SK); } catch (e) {}
  var unb = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var imp = function (raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); };
  var open = function (k, buf) { var b = new Uint8Array(buf); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)); };
  var K = saved ? imp(unb(saved)) : null;
  window.fetch = function (u, o) {
    var p = typeof u === 'string' ? u : (u && u.url) || '', q = p.match(new RegExp('(?:^|/)' + dir + '([\\w\\-]+)(?:\\.([a-z]{2}))?\\.json(?:$|\\?)'));
    if (!q || q[1] === 'chiave') return real(u, o);
    if (!K) return new Promise(function () {});   /* nothing loads until the code is given */
    if (q[2]) return translated(q[1], q[2]);
    return plain(q[1]);
  };
  var asked = {};
  function translated(name, to) {
    var id = name + '.' + to;
    asked[id] = asked[id] || plain(name).then(function (r) { return r.json(); }).then(function (d) {
      return window.EOK_TR.data(d, to, name).then(function (t) { if (t.titolo_lezione) window.EOK_LT = t.titolo_lezione; return JSON.stringify(t); },
        function (e) { if (/trascrizione/.test(name)) throw e; return JSON.stringify(d); });   /* Google unreachable: the lesson opens in Italian */
    });
    return asked[id].then(function (t) { return new Response(t, { status: 200, headers: { 'Content-Type': 'application/json' } }); });
  }
  function plain(name) {
    return real(dir + name + '.enc', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) return r;
      return Promise.all([K, r.arrayBuffer()]).then(function (a) { return open(a[0], a[1]); }).then(function (t) { return new Response(t, { status: 200, headers: { 'Content-Type': 'application/json' } }); },
        function (e) { try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); } catch (x) {} location.reload(); throw e; });
    });
  }
  if (K) return;

  function tryCode(code) {
    code = code.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return real(dir + 'chiave.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
      return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']).then(function (b) {
        return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb(c.salt), iterations: c.iter }, b, 256);
      }).then(function (raw) {
        return imp(raw).then(function (k) { return open(k, unb(c.check).buffer); }).then(function () {
          var s = btoa(String.fromCharCode.apply(null, new Uint8Array(raw)));
          try { localStorage.setItem(SK, s); } catch (e) { sessionStorage.setItem(SK, s); } return true;
        }, function () { return false; });
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    E = window.EOK || E;
    var L = E.L || function (k) { return k; }, co = E.course, art = E.artUrl ? E.artUrl(key, 'navy', 6, 4).replace(/"/g, "'") : 'none';
    var g = document.createElement('div'); g.id = 'eok-gate'; g.className = 'notranslate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'gateT');
    g.innerHTML = '<div class="gt-art" style="background-image:' + art + '"></div><form class="gt-box" novalidate><img src="img/brand/eok-logo-h-dark.svg" alt="ERUA Open Knowledge"><p class="gt-k"></p><h1 id="gateT"></h1>' +
      '<label for="gateI"></label><div class="gt-row"><input id="gateI" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit"></button></div><p class="gt-err" role="alert"></p><a href="index.html?u=unimc"></a></form>';
    var q = function (s) { return g.querySelector(s); };
    q('.gt-k').textContent = co ? co.c.teacher : ''; q('h1').textContent = co ? L(co.c.name) : ''; q('label').textContent = L('Password'); q('button').textContent = L('Enter'); q('a').textContent = L('All courses');
    document.documentElement.appendChild(g); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add('on'); q('input').focus(); }); });
    q('form').addEventListener('submit', function (e) {
      e.preventDefault(); var b = q('button'), i = q('input'); if (!i.value.trim() || b.disabled) return; b.disabled = true; g.classList.add('busy'); q('.gt-err').textContent = '';
      tryCode(i.value).then(function (ok) {
        if (ok) { g.classList.add('out'); setTimeout(function () { location.reload(); }, 450); return; }
        b.disabled = false; g.classList.remove('busy'); q('.gt-err').textContent = L('Wrong password. Try again.'); i.select();
      }, function () { b.disabled = false; g.classList.remove('busy'); q('.gt-err').textContent = L('The connection failed. Try again.'); });
    });
    /* the keyboard stays inside the gate */
    document.addEventListener('keydown', function (e) { if (!g.contains(e.target)) { e.stopPropagation(); if (e.key === 'Tab') { e.preventDefault(); q('input').focus(); } } }, true);
  });
})();
