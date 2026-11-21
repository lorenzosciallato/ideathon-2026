/* ERUA Open Knowledge — home page behaviour. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  var REDUCE = false; try { REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var ICON = {
    go: '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>'
  };
  var img = function (src, alt, cls) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + src + '" alt="' + esc(alt || '') + '" decoding="async" onload="this.classList.add(\'ld\')" onerror="this.remove()">'; };

  /* logo size by visual weight: wide wordmarks and round seals look equally big */
  function logoBox(r, scale) {
    var k = scale || 1, A = 4700 * k * k, maxW = 150 * k, maxH = 62 * k;
    var w = Math.sqrt(A * r), h = Math.sqrt(A / r);
    if (h > maxH) { h = maxH; w = h * r; }
    if (w > maxW) { w = maxW; h = w / r; }
    return { w: Math.round(w), h: Math.round(h) };
  }
  function coursesOf(f) { return (f.p || []).reduce(function (n, p) { return n + (p.courses ? p.courses.length : 0); }, 0); }
  function countCourses(u) { return u.units.reduce(function (n, f) { return n + coursesOf(f); }, 0); }
  function countProgs(u) { return u.units.reduce(function (n, f) { return n + (f.p ? f.p.length : 0); }, 0) + (u.joint ? 1 : 0); }
  function unitWord(u) { var w = u.unit.split(/,| and /)[0].trim(); return w.charAt(0).toUpperCase() + w.slice(1, -1).replace(/ie$/, 'y'); }

  /* ================= splash: a living poster =================
     Square tiles fill the screen. They arrive in one wave and then stay
     still. The O of "Open" is a porthole onto a campus. Click a campus tile
     to go straight there. */
  (function () {
    var mo = $('#mosaic'), ttl = $('.ttl'), seed = 20261120;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var C = { navy: '#121D4F', deep: '#0E1744', mid: '#1C2D6E', blue: '#2A4396', light: '#5C73C8', green: '#48F89B', white: '#FFFFFF' };
    var PAIRS = [[C.blue, C.navy], [C.navy, C.blue], [C.mid, C.light], [C.light, C.navy], [C.blue, C.mid], [C.navy, C.mid], [C.mid, C.blue]];
    var SH = ['q', 'q', 'q', 'h', 'd', 'w', 'l', 'b'], uniAt = 0, tiles = [];
    function nextUni() { var u = UNIS[uniAt++ % UNIS.length]; return u; }
    function setPhoto(el, u, second) { el.dataset.id = u.id; el.querySelector('.sh').style.setProperty('--fg', "url('img/campus/" + u.id + (second ? '-2' : '') + ".jpg')"); el.querySelector('b').textContent = u.city; el.setAttribute('aria-label', 'Go to ' + u.name); }
    function build() {
      /* tiles are sized so the name, the button and the line under it always fit the screen */
      var vw = window.innerWidth, vh = window.innerHeight, phone = vw < 700;
      var t = Math.floor(Math.min(vw / (phone ? 3.45 : vw < 1100 ? 5 : 6), vh / (phone ? 5.6 : 3.95))), cols = Math.ceil(vw / t), rows = Math.ceil(vh / t);
      var tr = phone ? Math.max(1, Math.round((vh / t - 3.4) / 2)) : 1, tw = phone ? 3 : Math.min(cols, 4);
      mo.style.setProperty('--t', t + 'px'); mo.style.setProperty('--cols', cols); mo.style.setProperty('--tr', tr); mo.style.setProperty('--tw', tw); mo.style.setProperty('--kf', tw === 4 ? .76 : .565);
      $$('.tl', mo).forEach(function (x) { x.remove(); }); tiles = []; seed = 20261120; uniAt = 0;
      var free = [], greens = 0, whites = 0;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        /* the name sits on a calm field: no shapes behind it, nor under the buttons at the top right */
        var quiet = (y >= tr - 1 && y <= tr + 2 && x < tw) || (y === 0 && x >= cols - 2);
        var el = document.createElement(quiet ? 'div' : 'button'); if (!quiet) el.type = 'button';
        el.className = 'tl' + (quiet ? ' dim' : ''); el.style.setProperty('--d', (.12 + (x + y) * .06) + 's'); el.style.setProperty('--x', ((cols - x + rows - y) * .035) + 's');
        var sh = document.createElement('i'), kind = SH[Math.floor(rnd() * SH.length)], rot = Math.floor(rnd() * 4) * 90;
        if (quiet) { el.style.setProperty('--bg', C.navy); sh.style.setProperty('--fg', C.navy); }
        else {
          var p = PAIRS[Math.floor(rnd() * PAIRS.length)], bg = p[0], fg = p[1], roll = rnd();
          if (roll < .14 && greens < 3) { fg = C.green; bg = rnd() < .5 ? C.navy : C.blue; greens++; }
          else if (roll < .22 && whites < 2) { fg = C.white; bg = C.blue; whites++; }
          el.style.setProperty('--bg', bg); sh.style.setProperty('--fg', fg); free.push(el);
        }
        sh.className = 'sh s-' + kind; sh.style.setProperty('--r', rot + 'deg'); el._r = rot; el._kind = kind;
        el.appendChild(sh); mo.insertBefore(el, ttl); tiles.push(el);
      }
      /* some of the free tiles become campuses, one carries the ERUA mark */
      var order = free.slice().sort(function () { return rnd() - .5; }), nPh = Math.min(order.length - 2, cols === 3 ? 4 : 6);
      order.slice(0, nPh).forEach(function (el, k) {
        el.classList.add('ph'); var sh = el.querySelector('.sh'); sh.className = 'sh s-' + ['q', 'd', 'q3', 'h', 'q2', 'd', 'q4'][k % 7]; sh.style.setProperty('--r', '0deg'); el._r = 0;
        el.style.setProperty('--bg', [C.blue, C.navy, C.white, C.mid][k % 4]); el.insertAdjacentHTML('beforeend', '<b></b>'); setPhoto(el, nextUni());
      });
      /* the R already opens the name: no second one in the mosaic */
    }
    build();
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (document.body.classList.contains('splash')) build(); }, 250); });
    function turn(el, dir) { if (el._mark) { var sh0 = el.querySelector('.sh'); sh0.style.setProperty('--s', '.8'); setTimeout(function () { sh0.style.setProperty('--s', '1'); }, 260); return; } el._r += 90 * (dir || 1); el.querySelector('.sh').style.setProperty('--r', el._r + 'deg'); }
    mo.addEventListener('click', function (e) {
      var el = e.target.closest('.tl.ph'); if (!el) return;
      var id = el.dataset.id; enterApp();
      setTimeout(function () { var c = $('.uni[data-id="' + id + '"]'); if (c && !current) openUni(id, c); }, 1500);
    });
    /* the porthole: Macerata, where the first open course lives */
  })();

  /* where each campus is on img/brand/europe.svg (percent) */
  var MAP = {unimc:[58.57,54.24],up8:[42.86,40.14],ulpgc:[8.13,85.34],euv:[58.65,31.56],swps:[66.7,30.59],mru:[70.8,23.22],nbu:[73.27,53.5],uaegean:[79.69,60.98]};
  var LABEL_UP = { mru: 1, swps: 1, up8: 1, nbu: 1 };
  var OPTIC = { mru: .76, euv: 1.18, uaegean: 1.22, ulpgc: 1.05, unimc: 1.06 };   // so wordmarks and seals weigh the same

  /* ================= grid of universities ================= */
  function renderGrid() {
    $('#uniGrid').innerHTML = UNIS.map(function (u, i) {
      var b = logoBox(u.ratio, 1.14 * (OPTIC[u.id] || 1)), n = countCourses(u);
      return '<button class="uni" type="button" style="--i:' + i + '" data-id="' + u.id + '" aria-label="' + esc(u.name) + ', ' + esc(u.city) + ', ' + esc(u.country) + (n ? ', ' + plural(n, 'open course', 'open courses') : '') + '">' +
        '<span class="uni-ph" aria-hidden="true">' + img('img/campus/' + u.id + '.jpg', '') + '</span>' +
        '<span class="uni-top" aria-hidden="true"><span class="uni-flag">' + esc(u.country) + '</span>' + (n ? '<span class="uni-count">' + n + '<em>open ' + (n === 1 ? 'course' : 'courses') + '</em></span>' : '') + '</span>' +
        '<span class="uni-logo" aria-hidden="true"><i class="logo-mask" style="--src:url(\'img/uni/' + u.id + '.png\');width:' + b.w + 'px;height:' + b.h + 'px"></i></span>' +
        '<span class="uni-foot" aria-hidden="true"><span class="uni-place"><b>' + esc(u.city) + '</b><small>' + plural(u.units.length, unitWord(u).toLowerCase(), u.unit) + '</small></span><span class="uni-go">' + ICON.arrow + '</span></span></button>';
    }).join('');
    $$('#uniGrid .uni').forEach(function (c) { c.addEventListener('animationend', function () { c.classList.add('ready'); }, { once: true }); if (REDUCE) c.classList.add('ready'); });
    var fac = UNIS.reduce(function (n, u) { return n + u.units.length; }, 0), crs = UNIS.reduce(function (n, u) { return n + countCourses(u); }, 0);
    var countries = UNIS.map(function (u) { return u.country; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).length;
    $('#pfacts').innerHTML = [[UNIS.length, 'universities'], [fac, 'faculties and departments'], [UNIS.reduce(function (n, u) { return n + countProgs(u); }, 0), 'degree programmes listed']].map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    var first = UNIS.filter(function (u) { return countCourses(u); })[0];
    $('#plive').innerHTML = '<i></i>' + (first ? plural(crs, 'open course', 'open courses') + ' live, starting in ' + esc(first.city) : 'First lessons on the way');
    /* the alliance map: a dot per campus, each tied to its two nearest neighbours */
    var pts = UNIS.map(function (u) { return { id: u.id, x: MAP[u.id][0], y: MAP[u.id][1] * .82 }; }), seen = {}, paths = '', k = 0;
    pts.forEach(function (p) {
      pts.filter(function (q) { return q !== p; }).sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); }).slice(0, p.id === 'ulpgc' ? 1 : 2).forEach(function (q) {
        var key = [p.id, q.id].sort().join('-'); if (seen[key]) return; seen[key] = 1;
        var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y;
        paths += '<path pathLength="100" style="--i:' + (k++) + '" d="M' + p.x + ' ' + p.y + ' Q' + (mx - dy * .16).toFixed(2) + ' ' + (my + dx * .16).toFixed(2) + ' ' + q.x + ' ' + q.y + '"/>';
      });
    });
    var dots = UNIS.map(function (u) { return '<button class="pdot' + (LABEL_UP[u.id] ? ' up' : '') + '" type="button" tabindex="-1" data-id="' + u.id + '" style="left:' + MAP[u.id][0] + '%;top:' + MAP[u.id][1] + '%"><i></i><span>' + esc(u.city) + '</span></button>'; }).join('');
    $('#pmap').insertAdjacentHTML('beforeend', '<svg class="net" viewBox="0 0 100 82" preserveAspectRatio="none">' + paths + '</svg>' + dots);
  }
  /* card and map dot light up together */
  function link(id, on) {
    $$('#pmap .pdot').forEach(function (d) { d.classList.toggle('on', on && d.dataset.id === id); });
    $$('#uniGrid .uni').forEach(function (c) { c.classList.toggle('on', on && c.dataset.id === id); });
  }
  ['mouseover', 'focusin'].forEach(function (ev) { $('#uniGrid').addEventListener(ev, function (e) { var c = e.target.closest('.uni'); link(c && c.dataset.id, !!c); }); });
  $('#uniGrid').addEventListener('mouseleave', function () { link(null, false); });
  $('#pmap').addEventListener('mouseover', function (e) { var d = e.target.closest('.pdot'); link(d && d.dataset.id, !!d); });
  $('#pmap').addEventListener('mouseleave', function () { link(null, false); });
  $('#pmap').addEventListener('click', function (e) { var d = e.target.closest('.pdot'); if (d) { var c = $('.uni[data-id="' + d.dataset.id + '"]'); if (c) openUni(d.dataset.id, c); } });
  $('#uniGrid').addEventListener('click', function (e) { var b = e.target.closest('.uni'); if (b) openUni(b.dataset.id, b); });

  /* ================= one university ================= */
  var current = null, busy = false, chosen = {};   // chosen faculty per university

  function orderedUnits(u) {
    return u.units.map(function (f, i) { return { f: f, i: i } })
      .sort(function (a, b) { return (coursesOf(b.f) ? 1 : 0) - (coursesOf(a.f) ? 1 : 0) || a.i - b.i; })
      .map(function (x) { return x.f; });
  }

  function renderUni(u) {
    var big = logoBox(u.ratio, 1.6 * (OPTIC[u.id] || 1)), nC = countCourses(u), nP = countProgs(u);
    $('#uniTitle').textContent = u.name;
    $('#ulogoBig').innerHTML = '<i class="logo-mask" id="bigLogo" style="--src:url(\'img/uni/' + u.id + '.png\');width:' + big.w + 'px;height:' + big.h + 'px"></i>';
    $('#uheroPhoto').innerHTML = img('img/campus/' + u.id + '.jpg', '');
    var stats = '<span>' + esc(u.city) + ', ' + esc(u.country) + '</span><span>' + u.units.length + ' ' + esc(u.unit) + '</span>';
    if (nP) stats += '<span>' + plural(nP, 'degree programme', 'degree programmes') + '</span>';
    if (nC) stats += '<span class="hl">' + plural(nC, 'open course', 'open courses') + '</span>';
    $('#ustats').innerHTML = stats;
    $('#fnavTitle').innerHTML = esc(u.unit.charAt(0).toUpperCase() + u.unit.slice(1)) + '<small>' + u.units.length + '</small>';
    $('#q').value = ''; $('#qClear').classList.remove('on');
    var list = orderedUnits(u);
    $('#flist').innerHTML = list.map(function (f, k) {
      var n = coursesOf(f), cnt = n ? '<span class="fcount has" title="' + plural(n, 'open course', 'open courses') + '">' + n + '</span>'
        : f.p ? '<span class="fcount" title="' + plural(f.p.length, 'degree programme', 'degree programmes') + '">' + f.p.length + '</span>' : '<span class="fcount none" aria-hidden="true">·</span>';
      var text = norm([f.n, f.s || ''].concat(f.d || []).concat((f.p || []).map(function (p) { return p.c + ' ' + p.n; })).join(' '));
      return '<li role="presentation"><button class="fbtn" type="button" role="tab" id="fb-' + k + '" data-k="' + k + '" aria-selected="false" aria-controls="fdetail" data-text="' + esc(text) + '">' +
        '<span class="fname" data-n="' + esc(f.n) + '" data-s="' + esc(f.s || '') + '">' + esc(f.n) + (f.s ? '<small>' + esc(f.s) + '</small>' : '') + '</span>' + cnt + '</button></li>';
    }).join('');
    u._list = list;
    selectFaculty(chosen[u.id] || 0, false);
  }

  function selectFaculty(k, focus) {
    var u = current || pending; if (!u) return;
    var f = u._list[k]; if (!f) return;
    chosen[u.id] = k;
    $$('#flist .fbtn').forEach(function (b) { var on = +b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    var btn = $('#fb-' + k);
    if (btn && window.innerWidth <= 1020) btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: REDUCE ? 'auto' : 'smooth' });
    renderDetail(u, f, k);
    if (focus && btn) btn.focus();
  }

  function renderDetail(u, f, k) {
    var d = $('#fdetail'), n = coursesOf(f);
    d.setAttribute('aria-labelledby', 'fb-' + k);
    var bits = [];
    if (f.p) bits.push('<b>' + f.p.length + '</b> ' + (f.p.length === 1 ? 'degree programme' : 'degree programmes'));
    if (f.d) bits.push('<b>' + f.d.length + '</b> ' + (f.d.length === 1 ? 'department' : 'departments'));
    bits.push(n ? '<b>' + n + '</b> ' + (n === 1 ? 'open course' : 'open courses') : 'no open courses yet');
    var html = '<div class="fhead anim"><div><p class="eyebrow">' + esc(u.city) + ' · ' + esc(unitWord(u)) + '</p>' +
      '<h2>' + esc(f.n) + (f.s ? '<small>' + esc(f.s) + '</small>' : '') + '</h2><p class="fmeta">' + bits.join(' · ') + '</p></div>' +
      '<div class="fwin" aria-hidden="true"><span class="win" style="--art:' + EOK.artUrl(u.id + '/' + f.n, 'navy', 4, 3).replace(/"/g, "'") + '">' + img('img/topic/' + f.img + '.jpg', '') + '</span></div></div>';

    var items = [];
    if (f.p) items = f.p.map(function (p, i) { return { kind: 'prog', i: i, code: p.c, name: p.n, level: p.l, n: p.courses ? p.courses.length : 0 }; });
    else if (f.d) items = f.d.map(function (x, i) { return { kind: 'dep', i: i, code: 'Dept.', name: x, level: '', n: 0 }; });

    if (items.length) {
      html += '<div class="psec-h anim a2"><h3>' + (f.p ? 'Degree programmes' : 'Departments') + '</h3><span>' + (n ? plural(n, 'open course', 'open courses') : 'Courses on the way') + '</span></div>' +
        '<div class="pgrid anim a3">' + items.sort(function (a, b) { return b.n - a.n; }).map(function (it, j) {
          var lv = (it.level || '').split(' · '), lvl = lv[0], note = lv.slice(1).join(' · ');
          return '<button class="pcard' + (it.n ? ' has' : '') + '" type="button" data-kind="' + it.kind + '" data-i="' + it.i + '">' +
            (it.n ? '<span class="part" aria-hidden="true" style="--art:' + EOK.artUrl(it.name, 'navy', 3, 2).replace(/"/g, "'") + '">' + img('img/topic/' + f.img + '.jpg', '') + '</span>' : '') +
            '<span class="code">' + esc(it.code) + '</span>' +
            '<span class="pname">' + esc(it.name) + (it.level ? '<small>' + esc(it.level) + '</small>' : '') + '</span>' +
            '<span class="pstate">' + (it.n ? plural(it.n, 'open course', 'open courses') : 'No courses yet') + '</span><span class="pgo">' + ICON.arrow + '</span></button>';
        }).join('') + '</div>';
    } else {
      html += '<div class="psec-h anim a2"><h3>Degree programmes</h3><span>On the way</span></div>' +
        '<div class="fempty anim a3"><img src="img/brand/double-r-light.svg" alt=""><div><b>Nothing published here yet.</b><span>Degree programmes and lectures appear on this page as soon as the lecturers share them.</span></div></div>';
    }
    if (u.joint && k === 0) html += '<div class="joint anim a3"><img src="img/brand/erua-mark.svg" alt=""><div><b>' + esc(u.joint.n) + ' · ' + esc(u.joint.c) + '</b><span>' + esc(u.joint.l) + '</span></div></div>';

    d.classList.remove('in');
    d.innerHTML = html;
    void d.offsetWidth;
    requestAnimationFrame(function () { d.classList.add('in'); });
  }

  $('#flist').addEventListener('click', function (e) { var b = e.target.closest('.fbtn'); if (b) selectFaculty(+b.dataset.k, false); });
  $('#flist').addEventListener('keydown', function (e) {
    var keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    var vis = $$('#flist .fbtn').filter(function (b) { return !b.hidden; });
    var i = vis.indexOf(document.activeElement); if (i < 0) return;
    var nb = vis[(i + keys[e.key] + vis.length) % vis.length];
    selectFaculty(+nb.dataset.k, true);
  });
  $('#fdetail').addEventListener('click', function (e) {
    var c = e.target.closest('.pcard'); if (!c) return;
    var f = current._list[chosen[current.id]];
    openSheet(f, c.dataset.kind, +c.dataset.i, c);
  });

  function hl(text, q) {
    if (!q) return esc(text);
    var t = norm(text), i = t.indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function filter() {
    var q = norm($('#q').value.trim()), shown = 0, first = null;
    $$('#flist .fbtn').forEach(function (b) {
      var ok = !q || b.dataset.text.indexOf(q) >= 0;
      b.hidden = !ok; b.parentNode.hidden = !ok; if (ok) { shown++; if (!first) first = b; }
      var nm = $('.fname', b);
      nm.innerHTML = hl(nm.dataset.n, q) + (nm.dataset.s ? '<small>' + hl(nm.dataset.s, q) + '</small>' : '');
    });
    $('#noMatch').classList.toggle('on', shown === 0);
    $('#qClear').classList.toggle('on', q !== '');
    var sel = $('#flist .fbtn[aria-selected="true"]');
    if (q && first && (!sel || sel.hidden)) selectFaculty(+first.dataset.k, false);
  }
  $('#q').addEventListener('input', filter);
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#q').value) { e.stopPropagation(); $('#q').value = ''; filter(); } });
  $('#qClear').addEventListener('click', function () { $('#q').value = ''; filter(); $('#q').focus(); });

  /* ================= open / close flight =================
     The chosen card flies from the grid and grows into the full-width hero;
     its logo flies with it. Going back runs the same flight in reverse. */
  var pending = null;
  function rect(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function flight(u, from, to, logoFrom, logoTo, radFrom, radTo, dur) {
    return new Promise(function (done) {
      if (REDUCE || !Element.prototype.animate) { done(); return; }
      var fly = document.createElement('div'); fly.className = 'fly';
      var lg = document.createElement('div'); lg.className = 'fly-logo'; lg.style.setProperty('--src', "url('img/uni/" + u.id + ".png')");
      document.body.appendChild(fly); document.body.appendChild(lg);
      var ease = 'cubic-bezier(.16,1,.3,1)';
      var box = function (r, rad) { return { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', borderRadius: rad + 'px' }; };
      var a1 = fly.animate([box(from, radFrom), box(to, radTo)], { duration: dur, easing: ease, fill: 'forwards' });
      lg.animate([box(logoFrom, 0), box(logoTo, 0)], { duration: dur, easing: ease, fill: 'forwards' });
      a1.onfinish = function () {
        fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
        lg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).onfinish = function () { fly.remove(); lg.remove(); };
        done();
      };
    });
  }

  function openUni(id, card) {
    if (busy) return; busy = true;
    var u = UNIS.filter(function (x) { return x.id === id; })[0]; if (!u) { busy = false; return; }
    pending = u;
    var from = rect(card), logoFrom = rect($('.logo-mask', card));
    renderUni(u);
    current = u; pending = null;
    var hero = $('#uhero'); hero.classList.remove('shown'); hero.classList.add('ghost');
    $('#viewGrid').classList.add('fade');
    setTimeout(function () {
      $('#viewGrid').hidden = true; $('#viewGrid').classList.remove('fade');
      $('#viewUni').hidden = false; $('.ubody').style.opacity = '0';
      window.scrollTo(0, 0);
      var to = rect(hero), logoTo = rect($('#bigLogo'));
      flight(u, from, to, logoFrom, logoTo, 16, 0, 720).then(function () {
        hero.classList.remove('ghost');
        requestAnimationFrame(function () { hero.classList.add('shown'); });
        var body = $('.ubody'); body.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.16,.84,.44,1)'; body.style.transform = 'translateY(18px)';
        requestAnimationFrame(function () { body.style.opacity = '1'; body.style.transform = 'none'; });
        renderDetail(u, u._list[chosen[u.id] || 0], chosen[u.id] || 0);
        busy = false;
        try { $('#uback').focus({ preventScroll: true }); } catch (e) {}
      });
      try { history.pushState({ uni: id }, '', '#' + id); } catch (e) {}
    }, REDUCE ? 0 : 200);
  }

  function closeUni(fromPop) {
    if (busy || !current) return; busy = true;
    var u = current, hero = $('#uhero');
    window.scrollTo(0, 0);
    var from = rect(hero), logoFrom = rect($('#bigLogo'));
    hero.classList.remove('shown'); hero.classList.add('ghost');
    $('#viewUni').hidden = true;
    $('#viewGrid').hidden = false; $('#viewGrid').classList.add('fade');
    var card = $('.uni[data-id="' + u.id + '"]');
    card.classList.add('leaving');
    var to = rect(card), logoTo = rect($('.logo-mask', card));
    requestAnimationFrame(function () { $('#viewGrid').classList.remove('fade'); });
    flight(u, from, to, logoFrom, logoTo, 0, 16, 620).then(function () {
      card.classList.remove('leaving'); hero.classList.remove('ghost');
      current = null; busy = false;
      try { card.focus({ preventScroll: true }); } catch (e) {}
    });
    if (!fromPop) { try { history.pushState({}, '', location.pathname + location.search); } catch (e) {} }
  }
  $('#uback').addEventListener('click', function () { closeUni(false); });
  window.addEventListener('popstate', function () {
    var id = (location.hash || '').slice(1);
    if (current && !id) closeUni(true);
    else if (!current && id) { var c = $('.uni[data-id="' + id + '"]'); if (c) openUni(id, c); }
  });

  /* ================= programme sheet → course → lessons ================= */
  var lastFocus = null, sheetCtx = null;
  function visits() { try { return JSON.parse(ls.get('ums_visits') || '{}'); } catch (e) { return {}; } }

  function sheetHero(f, crumb, title, meta, step) {
    return '<header class="shero"><div class="shero-bg" aria-hidden="true"><span class="win" style="--art:' + EOK.artUrl(current.id + '/' + f.n, 'blue', 4, 3).replace(/"/g, "'") + '">' + img('img/topic/' + f.img + '.jpg', '') + '</span></div>' +
      '<div class="sheet-nav">' + (step === 2 ? '<button class="sbtn" type="button" data-s="back">' + ICON.back + 'Programme</button>' : '<span></span>') +
      '<button class="sbtn x" type="button" data-s="close" aria-label="Close">' + ICON.x + '</button></div>' +
      '<div class="shero-txt"><p class="scrumb">' + esc(crumb) + '</p><h2 id="sheetTitle" tabindex="-1">' + esc(title) + '</h2><div class="smeta">' + meta + '</div></div></header>';
  }

  function renderProgStep(dir) {
    var c = sheetCtx, f = c.f, html;
    var crumb = current.name + ' · ' + f.n;
    if (c.kind === 'prog') {
      var p = f.p[c.i], lv = p.l.split(' · ');
      var meta = '<span class="code2">' + esc(p.c) + '</span>' + lv.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
      html = sheetHero(f, crumb, p.n, meta, 1) + '<div class="sbody">';
      if (p.courses && p.courses.length) {
        html += '<h3>Open courses</h3>' + p.courses.map(function (co, j) {
          return '<button class="ccard" type="button" data-course="' + j + '"><span class="cic" aria-hidden="true">' + ICON.book + '</span>' +
            '<span><span class="ct">' + esc(co.name) + '</span><span class="cm">' + plural(co.lessons.length, 'lesson', 'lessons') + ' · ' + esc(co.lang) + '</span></span>' + ICON.go + '</button>';
        }).join('');
      } else html += emptyState('No courses in this programme yet.', 'When its lecturers publish a lecture, it appears here in every study format.');
    } else {
      var dname = f.d[c.i];
      html = sheetHero(f, crumb, dname, '<span>Department</span><span>' + esc(f.n) + '</span>', 1) + '<div class="sbody">' +
        emptyState('No courses from this department yet.', 'When its lecturers publish a lecture, it appears here in every study format.');
    }
    html += formats() + '</div>';
    paint(html, dir);
  }
  function renderCourseStep(dir) {
    var c = sheetCtx, f = c.f, p = f.p[c.i], co = p.courses[c.course], v = visits();
    var meta = '<span class="code2">' + esc(p.c) + '</span><span>' + plural(co.lessons.length, 'lesson', 'lessons') + '</span><span>' + esc(co.lang) + '</span>';
    var n = co.lessons.filter(function (_, i) { return v['esempio-2627#' + (i + 1)]; }).length;
    var html = sheetHero(f, current.name + ' · ' + p.n, co.name, meta, 2) + '<div class="sbody">' +
      '<div class="prog-bar"><div class="bar"><i id="progBar"></i></div><span><b>' + n + '</b> of ' + co.lessons.length + ' opened</span></div><h3>Lessons</h3>' +
      co.lessons.map(function (l, i) {
        var seen = !!v['esempio-2627#' + (i + 1)];
        return '<button class="lesson ' + (seen ? 'seen' : '') + '" type="button" data-lesson="' + i + '" style="animation-delay:' + (.06 + i * .05) + 's">' +
          '<span class="lesson-n" aria-hidden="true">' + (i + 1) + '</span><span><span class="lesson-t">' + esc(l.title) + '</span><span class="lesson-m">Lesson ' + (i + 1) + ' · ' + (seen ? 'Opened' : 'Not opened yet') + '</span></span>' + ICON.go + '</button>';
      }).join('') + formats() + '</div>';
    paint(html, dir);
    requestAnimationFrame(function () { var b = $('#progBar'); if (b) b.style.width = (n / co.lessons.length * 100) + '%'; });
  }
  function emptyState(b, s) { return '<div class="sempty"><img src="img/brand/double-r-light.svg" alt=""><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }
  function formats() { return '<div class="formats"><h3>Every lesson includes</h3><ul><li>Summary by topic</li><li>Easy reading</li><li>Mind map</li><li>Flashcards</li><li>Super Quiz</li><li>Concept board</li><li>Podcast and video</li><li>Exam map</li></ul></div>'; }
  function paint(html, dir) {
    var sc = $('#sheetScroll');
    sc.innerHTML = '<div class="sstep' + (dir === 'back' ? ' back' : '') + '">' + html + '</div>';
    sc.scrollTop = 0;
    setTimeout(function () { var t = $('#sheetTitle'); if (t) t.focus({ preventScroll: true }); }, 60);
  }

  function openSheet(f, kind, i, from) {
    lastFocus = from || document.activeElement;
    sheetCtx = { f: f, kind: kind, i: i, course: null };
    renderProgStep();
    $('#veil').classList.add('on'); $('#sheet').classList.add('on'); $('#sheet').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    if (!$('#sheet').classList.contains('on')) return false;
    $('#veil').classList.remove('on'); $('#sheet').classList.remove('on'); $('#sheet').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    return true;
  }
  $('#sheet').addEventListener('click', function (e) {
    var s = e.target.closest('[data-s]');
    if (s) { if (s.dataset.s === 'close') closeSheet(); else { sheetCtx.course = null; renderProgStep('back'); } return; }
    var c = e.target.closest('[data-course]');
    if (c) { sheetCtx.course = +c.dataset.course; renderCourseStep(); return; }
    var l = e.target.closest('[data-lesson]');
    if (l) {
      var i = +l.dataset.lesson, d = new Date();
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var v = visits(); v['esempio-2627#' + (i + 1)] = iso; ls.set('ums_visits', JSON.stringify(v));
      try { sessionStorage.setItem('eok_in', '1'); sessionStorage.setItem('eok_back', current ? current.id : ''); } catch (e2) {}
      var url = sheetCtx.f.p[sheetCtx.i].courses[sheetCtx.course].lessons[i].url;
      EOK.go(url);
    }
  });
  $('#veil').addEventListener('click', closeSheet);

  document.addEventListener('keydown', function (e) {
    if (document.getElementById('eok-ov')) return;
    if (e.key === 'Escape') {
      if (closeLang()) return;
      if ($('#sheet').classList.contains('on')) { if (sheetCtx && sheetCtx.course !== null) { sheetCtx.course = null; renderProgStep('back'); } else closeSheet(); return; }
      if (current && document.activeElement !== $('#q')) closeUni(false);
    }
    if (e.key === 'Tab' && $('#sheet').classList.contains('on')) {
      var f = $$('#sheet button, #sheet [tabindex="-1"]').filter(function (x) { return x.offsetParent !== null; });
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* ================= language menu and sign in ================= */
  var LANGS = [['en', 'English', 'EN'], ['it', 'Italiano', 'IT'], ['fr', 'Français', 'FR'], ['es', 'Español', 'ES'], ['de', 'Deutsch', 'DE'], ['pl', 'Polski', 'PL'],
    ['lt', 'Lietuvių', 'LT'], ['bg', 'Български', 'BG'], ['el', 'Ελληνικά', 'EL'], null, ['da', 'Dansk', 'DA'], ['pt', 'Português', 'PT'], ['ru', 'Русский', 'RU'],
    ['zh-CN', '中文', 'ZH'], ['ja', '日本語', 'JA'], ['ar', 'العربية', 'AR'], ['hi', 'हिन्दी', 'HI']];
  $('#langMenu').innerHTML = LANGS.map(function (l) {
    if (!l) return '<hr>';
    return '<button type="button" role="menuitemradio" aria-checked="' + (l[0] === 'en') + '" data-lang="' + l[0] + '" lang="' + l[0] + '">' + esc(l[1]) + '<small>' + l[2] + '</small></button>';
  }).join('');
  function closeLang() { if (!$('#langMenu').classList.contains('on')) return false; $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded', 'false'); $('#langBtn').focus(); return true; }
  $('#langBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    var on = !$('#langMenu').classList.contains('on');
    $('#langMenu').classList.toggle('on', on); $('#langBtn').setAttribute('aria-expanded', on);
    if (on) $('#langMenu button[aria-checked="true"]').focus();
  });
  $('#langMenu').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lang]'); if (!b) return;
    $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded', 'false');
    if (b.dataset.lang !== 'en') window.EOK.notice('lang', { lang: b.dataset.lang });
  });
  $('#langMenu').addEventListener('keydown', function (e) {
    var items = $$('#langMenu button'), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.lang-wrap')) { $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded', 'false'); } });
  $('#loginBtn').addEventListener('click', function () { window.EOK.notice('login'); });
  /* ================= splash → app, night, tour ================= */
  function enterApp() {
    document.body.classList.remove('splash'); document.body.classList.add('app-mode');
    try { sessionStorage.setItem('eok_in', '1'); } catch (e) {}
  }
  function backToSplash(e) {
    if (e) e.preventDefault();
    if (!document.body.classList.contains('app-mode') || $('#sheet').classList.contains('on')) return;
    document.body.classList.remove('app-mode', 'instant'); document.body.classList.add('splash');
    try { sessionStorage.removeItem('eok_in'); } catch (e2) {}
    window.scrollTo(0, 0);
    setTimeout(function () { $('#inizia').focus({ preventScroll: true }); }, 950);
  }
  $('#inizia').addEventListener('click', enterApp);
  $('#eruaLogo').addEventListener('click', backToSplash);
  $('#brandStage').addEventListener('click', function () { backToSplash(); });
  $('#nightBtn').addEventListener('click', function () { var on = document.body.classList.toggle('night-mode'); ls.set('ums_night_mode', on ? '1' : '0'); });
  [$('#tourBtn'), $('#tourBtn2')].forEach(function (b) { if (b) b.addEventListener('click', function () { var l = document.getElementById('ct-launch'); if (l) l.click(); }); });

  if (window.CREDITS && CREDITS.length) {
    $('#creditList').innerHTML = CREDITS.map(function (c) { return '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.what) + '</a>: ' + esc(c.by) + (c.lic ? ', ' + esc(c.lic) : ''); }).join(' · ');
  } else $('#credits').hidden = true;

  /* the poster starts moving when the curtain lifts */
  function lit() { document.body.classList.add('lit'); }
  if (document.getElementById('eok-cur') && document.getElementById('eok-cur').classList.contains('full')) { document.addEventListener('eok-reveal', function () { setTimeout(lit, 250); }); setTimeout(lit, 4500); } else lit();
  EOK.strip($('#stripGrid'), 'catalogue'); EOK.strip($('#stripUni'), 'university'); EOK.strip($('#stripFoot'), 'foot');
  renderGrid();
  var back = null; try { back = sessionStorage.getItem('eok_back'); sessionStorage.removeItem('eok_back'); } catch (e) {}
  if (!back) back = (location.search.match(/[?&]u=([a-z0-9]+)/) || [])[1] || null;
  var startId = back || (location.hash || '').slice(1);
  var su = UNIS.filter(function (x) { return x.id === startId; })[0];
  if (su && document.body.classList.contains('app-mode')) {
    pending = su; renderUni(su); current = su; pending = null;
    $('#viewGrid').hidden = true; $('#viewUni').hidden = false; $('#uhero').classList.add('shown');
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.remove('instant'); }); });
})();
