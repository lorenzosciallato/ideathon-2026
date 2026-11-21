/* ERUA Open Knowledge — the site in the nine languages of the alliance.
   The language is chosen once (landing, lesson, anywhere) and remembered.
   E.L(text) gives a sentence in the chosen language; E.translate(root) translates
   the visible text of a page, leaving names of places, faculties and lessons alone. */
(function () {
  var E = window.EOK = window.EOK || {};
  E.LANGS = [['en', 'English'], ['it', 'Italiano'], ['fr', 'Français'], ['es', 'Español'], ['de', 'Deutsch'], ['pl', 'Polski'], ['lt', 'Lietuvių'], ['bg', 'Български'], ['el', 'Ελληνικά']];
  var ok = function (l) { return E.LANGS.some(function (x) { return x[0] === l; }); };
  var m = location.search.match(/[?&]lang=([a-z]{2})/) || location.search.match(/brain\.([a-z]{2})\.json/);
  var saved = null; try { saved = localStorage.getItem('eok_lang'); } catch (e) {}
  var lang = m ? m[1] : (saved || 'en');
  if (!ok(lang)) lang = 'en';
  try { localStorage.setItem('eok_lang', lang); } catch (e) {}
  E.lang = lang; E.langName = E.LANGS.filter(function (l) { return l[0] === lang; })[0][1];
  try { document.documentElement.lang = lang; } catch (e) {}
  var D = window.EOK_DICT || {}, S = window.EOK_S || {};
  function look(k) { if (lang === 'en') return null; var d = D[lang], s = S[lang]; return (d && d[k]) || (s && s[k]) || null; }
  E.L = function (k) { return look(k) || k; };
  /* sentences with a number or a name inside */
  var P = [
    [/^(\d+) open courses?$/, function (a) { return a[1] + ' ' + E.L(+a[1] === 1 ? 'open course' : 'open courses'); }],
    [/^(\d+) degree programmes?$/, function (a) { return a[1] + ' ' + E.L(+a[1] === 1 ? 'degree programme' : 'degree programmes'); }],
    [/^(.+) · (Department|Faculty|School)$/, function (a) { return a[1] + ' · ' + E.L(a[2]); }],
    [/^Lesson (\d+) · (.+)$/, function (a) { return a[1] + ' · ' + E.L(a[2]); }],
    [/^(.+): (\d+)$/, function (a) { var w = look(a[1]); return w ? w + ': ' + a[2] : null; }],
    [/^(\d+) ([a-z][a-z ,]+)$/, function (a) { var w = look(a[2]); return w ? a[1] + ' ' + w : null; }]
  ];
  E.X = function (s) {
    if (lang === 'en' || s == null) return null;
    var k = String(s).replace(/\s+/g, ' ').trim(); if (!k) return null;
    var t = look(k); if (t) return t;
    for (var i = 0; i < P.length; i++) { var a = k.match(P[i][0]); if (a) { var r = P[i][1](a); if (r != null) return r; } }
    return null;
  };
  /* translate a page in place: exact sentences only, never inside .notranslate */
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  var SEEN = new WeakMap();
  function fixText(n) {
    var v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
    var p = n.parentNode; if (!p || (p.closest && p.closest('.notranslate, script, style'))) return;
    var t = E.X(v); if (t === null) return;
    var out = v.match(/^\s*/)[0] + t + v.match(/\s*$/)[0]; if (out === v) return;
    var c = (SEEN.get(n) || 0) + 1; if (c > 4) return; SEEN.set(n, c);   /* never fight another script over the same words */
    n.nodeValue = out;
  }
  function fixAttrs(el) {
    if (!el.getAttribute || (el.closest && el.closest('.notranslate'))) return;
    ATTRS.forEach(function (a) { var v = el.getAttribute(a); if (v) { var t = E.X(v); if (t !== null && t !== v) el.setAttribute(a, t); } });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    fixAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) fixText(n); else fixAttrs(n); }
  }
  E.translate = function (root) {
    if (lang === 'en') return;
    walk(root || document.body);
    if (E._mo) return;
    E._mo = new MutationObserver(function (list) {
      list.forEach(function (r) { if (r.type === 'characterData') fixText(r.target); else if (r.type === 'attributes') fixAttrs(r.target); else r.addedNodes.forEach(walk); });
    });
    E._mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  /* change language anywhere: remember it and reload the page in that language */
  E.setLang = function (l) {
    if (!ok(l)) return; try { localStorage.setItem('eok_lang', l); } catch (e) {}
    var q = location.search.replace(/([?&])file=esempio-2627\/brain\.[a-z]{2}\.json/, '$1file=esempio-2627/brain.' + l + '.json').replace(/[?&]lang=[a-z]{2}/, '').replace(/[?&]cur=1/, '');
    q += (q ? '&' : '?') + 'lang=' + l; q = q.replace(/^&/, '?');
    var url = location.pathname + q + location.hash;
    if (E.go) E.go(url); else location.href = url;
  };
})();
