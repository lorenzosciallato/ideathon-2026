/* ERUA Open Knowledge — the study material in the reader's language, translated by Google.
   EOK_TR.list([...], 'en') translates sentences; EOK_TR.data(object, 'en', name) translates every text of a lesson file.
   What has been translated once stays on the device, so the second time it opens at once. */
(function () {
  var URL_ = 'https://translate.googleapis.com/translate_a/t?client=gtx&sl=it&format=html&tl=', SKIP = { id: 1, url: 1, v: 1, podcast_url: 1, video_sintesi_url: 1, ascolto_tempi: 1 };
  /* surnames that are also common Italian words: Google leaves them as they are */
  var NAMES = /(^|[^\p{L}])(Corsi|Gentile|Marcia|Boffo|Bruni|Fabbri|Gennari|Laneve|Massa|Codeluppi|Morin)(?![\p{L}])/gu;
  var enc = function (s) { return s.replace(/&(?![a-z]+;|#)/gi, '&amp;').replace(/<(?!\/?[a-z])/gi, '&lt;'); };
  var guard = function (s) { return enc(s).replace(NAMES, '$1<span class="notranslate">$2</span>'); };
  var dec = document.createElement('textarea');
  function clean(t, html) {
    t = t.replace(/<span class="notranslate">([^<]*)<\/span>(\s+(?=[,.;:!?)’”»]))?/g, '$1');
    if (!html) { dec.innerHTML = t.replace(/<[^>]*>/g, ''); t = dec.value; } return t;
  }
  function post(qs, to, left) {
    var b = new URLSearchParams(); qs.forEach(function (q) { b.append('q', q); });
    return fetch(URL_ + to, { method: 'POST', body: b }).then(function (r) { if (!r.ok) throw new Error('google ' + r.status); return r.json(); })
      .then(function (a) { if (!Array.isArray(a) || a.length !== qs.length) throw new Error('google: wrong answer'); return a.map(function (x) { return Array.isArray(x) ? x[0] : x; }); })
      .catch(function (e) { if (!left) throw e; return new Promise(function (ok) { setTimeout(ok, 900 * (4 - left)); }).then(function () { return post(qs, to, left - 1); }); });
  }
  function list(src, to) {
    if (!src.length) return Promise.resolve([]);
    var out = new Array(src.length), jobs = [], cur = null, i = 0;
    src.forEach(function (s, k) { if (!/\p{L}/u.test(s)) { out[k] = s; return; } if (!cur || cur.n + s.length > 4500 || cur.k.length >= 60) { cur = { k: [], n: 0 }; jobs.push(cur); } cur.k.push(k); cur.n += s.length; });
    function next() {
      if (i >= jobs.length) return Promise.resolve(); var j = jobs[i++];
      return post(j.k.map(function (k) { return guard(src[k]); }), to, 3).then(function (a) { a.forEach(function (t, n) { out[j.k[n]] = clean(t, /<[a-z][^>]*>/i.test(src[j.k[n]])); }); return next(); });
    }
    return Promise.all([next(), next(), next(), next(), next()]).then(function () { return out; });
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; }
  function store() { return window.caches ? caches.open('eok-translations').catch(function () { return null; }) : Promise.resolve(null); }
  function data(obj, to, name) {
    var txt = JSON.stringify(obj), req = location.origin + '/eok-tr/' + to + '/' + encodeURIComponent(name) + '/' + hash(txt);
    return store().then(function (c) {
      return (c ? c.match(req) : Promise.resolve(null)).catch(function () { return null; }).then(function (hit) {
        if (hit) return hit.json();
        var o = JSON.parse(txt), refs = [];
        (function walk(x) { Object.keys(x).forEach(function (k) { var v = x[k]; if (typeof v === 'string') { if (v && !SKIP[k]) refs.push([x, k]); } else if (v && typeof v === 'object') walk(v); }); })(o);
        return list(refs.map(function (r) { return r[0][r[1]]; }), to).then(function (t) {
          refs.forEach(function (r, i) { r[0][r[1]] = t[i]; });
          if (c) c.put(req, new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } })).catch(function () {});
          return o;
        });
      });
    });
  }
  window.EOK_TR = { list: list, data: data };
})();
