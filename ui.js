/* ui: pieces, gestures, sheets, quick add */
(function (P) {
  'use strict';

  var CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.4 10.5l3.7 3.7 7.6-8.4"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var GRIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7h.01M9 12h.01M9 17h.01M15 7h.01M15 12h.01M15 17h.01"/></svg>';
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h4L19 9a2.2 2.2 0 0 0-3.1-3.1L5.5 16.4l-1 3.1Z"/><path d="M13.6 6.9l3.5 3.5"/></svg>';

  P.icon = { check: CHECK, plus: PLUS, back: BACK, grip: GRIP, pen: PEN };

  /* ---------------- feel ---------------- */
  P.haptic = function (ms) {
    if (!P.set().haptics) return;
    try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) {}
  };

  var toastT = 0;
  P.toast = function (msg, label, fn) {
    var old = document.getElementById('toast'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'toast';
    el.innerHTML = '<div><span>' + P.esc(msg) + '</span>' + (label ? '<button type="button" id="tundo">' + P.esc(label) + '</button>' : '') + '</div>';
    document.body.appendChild(el);
    if (label && fn) {
      document.getElementById('tundo').addEventListener('click', function () { fn(); el.remove(); });
    }
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.remove(); }, 5000);
  };

  /* ---------------- numbers that move ---------------- */
  function animNum(el, to, suffix) {
    if (to % 1) { el.setAttribute('data-v', to); el.textContent = P.num(to) + (suffix || ''); return; }
    var from = parseFloat(el.getAttribute('data-v') || '0') || 0;
    if (from === to) { el.textContent = P.ar(to) + (suffix || ''); return; }
    el.setAttribute('data-v', to);
    var t0 = 0, dur = 420;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = P.ar(Math.round(from + (to - from) * e)) + (suffix || '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  P.animNum = animNum;

  P.countUp = function (root) {
    var els = (root || document).querySelectorAll('[data-count]');
    for (var i = 0; i < els.length; i++) {
      var to = +els[i].getAttribute('data-count');
      animNum(els[i], to, els[i].getAttribute('data-suffix') || '');
    }
  };

  /* the small ring on the day header */
  P.ring = function (done, total) {
    var pct = total ? Math.min(1, done / total) : 0;
    var C = 2 * Math.PI * 15.5;
    return '<svg class="ring" viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle class="rbg" cx="18" cy="18" r="15.5"/>' +
      '<circle class="rfg" cx="18" cy="18" r="15.5" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - pct)).toFixed(1) + '"/>' +
      '</svg><b class="ringn">' + P.num(done) + '</b>';
  };

  /* ---------------- the one tap into the daily entry ---------------- */
  P.logCard = function (k) {
    var d = P.day(k);
    var habits = (d.h || []).filter(Boolean).length;
    var note = (d.note || '').trim();
    var n = (d.mo ? 1 : 0) + (d.en ? 1 : 0) + (d.wh ? 1 : 0) + (habits ? 1 : 0) + (note ? 1 : 0);
    var parts = [];
    if (d.mo) parts.push(P.MOODS[d.mo - 1].k);
    if (d.en) parts.push(P.ENERGIES[d.en - 1].k);
    if (d.wh) parts.push(P.WHERES[d.wh - 1].k);
    if (habits) parts.push(habits === 1 ? 'عادة واحدة' : P.ar(habits) + ' عادات');
    if (note) parts.push('سطر');
    var title = n >= 4 ? 'يومك اتسجل' : (n ? 'كمّل يومك' : 'سجّل يومك');
    return '<a class="logcard' + (n ? ' on' : '') + '" href="#/log/' + k + '">' +
      '<span class="lc-ic">' + (n ? CHECK : PEN) + '</span>' +
      '<span class="lc-tx"><b>' + title + '</b>' +
      '<em>' + (n ? P.esc(parts.join(' · ')) : 'خمس لمسات، أقل من دقيقة') + '</em></span>' +
      '<i class="lc-go">‹</i></a>';
  };

  /* ---------------- header / sections ---------------- */
  P.head = function (o) {
    o = o || {};
    var back = o.back ? '<button type="button" class="back" data-act="back" aria-label="رجوع">' + BACK + '</button>' : '';
    return '<header class="hd' + (o.back ? ' hasback' : '') + '">' +
      '<div class="hmain">' + back + '<div class="htext">' +
      (o.kicker ? '<p class="k">' + o.kicker + '</p>' : '') +
      '<h1>' + o.title + '</h1>' +
      (o.sub ? '<p class="hsub">' + o.sub + '</p>' : '') +
      '</div></div>' +
      (o.side ? '<div class="side">' + o.side + '</div>' : '') +
      '</header>';
  };

  P.sec = function (id, title, body, o) {
    o = o || {};
    var key = 'sec.' + id;
    var open = P.ui[key];
    if (open == null) open = !o.closed;
    return '<section class="blk' + (o.cls ? ' ' + o.cls : '') + '" id="blk-' + id + '">' +
      '<button type="button" class="shead" data-act="sec" data-sec="' + key + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<span>' + title + '</span><i class="chev"></i></button>' +
      '<div class="sbody"' + (open ? '' : ' hidden') + '>' + body + '</div></section>';
  };

  /* ---------------- rows ---------------- */
  P.tick = function (path, on, cls) {
    return '<button type="button" class="tk' + (on ? ' on' : '') + (cls ? ' ' + cls : '') + '" data-tg="' + path + '" aria-label="علّم">' +
      '<i>' + CHECK + '</i></button>';
  };

  /* a task has three states: لسه / خلصت نص / خلصت تمام */
  P.STATE = ['لسه', 'خلصت نص', 'خلصت تمام'];
  P.mark = function (path, it) {
    var s = (it && it.s) || 0;
    return '<button type="button" class="tk st' + s + (s ? ' on' : '') + '" data-st="' + path + '"' +
      ' aria-label="' + P.STATE[s] + '" aria-pressed="' + (s > 0) + '"><i>' + (s === 2 ? CHECK : '') + '</i></button>';
  };

  /* text that turns into an input when you tap it */
  P.tx = function (path, val, ph, cls) {
    val = val == null ? '' : String(val);
    var empty = !val.trim();
    return '<span class="tx' + (empty ? ' empty' : '') + (cls ? ' ' + cls : '') + '" data-edit="' + path + '"' +
      ' data-ph="' + P.esc(ph || '') + '">' + P.esc(empty ? (ph || '') : val) + '</span>';
  };

  /* one line: circle + text you edit in place.
     o = {path, ph, grip, list, i, kind, cls} */
  P.line = function (o) {
    var it = P.getPath(o.path) || { t: '', d: false, s: 0 };
    var grip = o.grip ? '<button type="button" class="grip" data-grip="' + o.path + '" aria-label="حرّك">' + GRIP + '</button>' : '';
    return '<li class="ln' + (it.s === 2 ? ' done' : it.s === 1 ? ' half' : '') + (o.cls ? ' ' + o.cls : '') + '"' +
      ' data-lp="' + o.path + '" data-kind="' + (o.kind || 'day') + '"' +
      (o.list ? ' data-list="' + o.list + '" data-i="' + o.i + '"' : '') + '>' +
      grip + P.mark(o.path, it) + P.tx(o.path + '.t', it.t, o.ph) +
      '</li>';
  };

  /* a line without a circle */
  P.plain = function (o) {
    var it = P.getPath(o.path) || { t: '' };
    var grip = o.grip ? '<button type="button" class="grip" data-grip="' + o.path + '" aria-label="حرّك">' + GRIP + '</button>' : '';
    return '<li class="ln plain" data-lp="' + o.path + '" data-kind="plain"' +
      (o.list ? ' data-list="' + o.list + '" data-i="' + o.i + '"' : '') + '>' + grip +
      P.tx(o.path + '.t', it.t, o.ph) + '</li>';
  };

  P.lines = function (base, n, ph, o) {
    o = o || {};
    var h = '';
    for (var i = 0; i < n; i++) {
      h += P.line({ path: base + '.' + i, ph: ph, grip: o.grip, list: base, i: i, kind: o.kind || 'day' });
    }
    return '<ul class="lines"' + (o.dd ? ' data-dd="' + base + '"' : '') + '>' + h + '</ul>';
  };

  P.plains = function (base, n, ph) {
    var h = '';
    for (var i = 0; i < n; i++) h += P.plain({ path: base + '.' + i, ph: ph, list: base, i: i });
    return '<ul class="lines" data-dd="' + base + '">' + h + '</ul>';
  };

  /* free list: every item that exists + a row to add one */
  P.list = function (base, ph, addPh, kind) {
    var items = P.arr(base), h = '<ul class="lines grow" data-dd="' + base + '">';
    items.forEach(function (it, i) {
      h += P.plain({ path: base + '.' + i, ph: ph, list: base, i: i, kind: kind || 'plain' });
    });
    if (!items.length) h += '<li class="ln ghost"><span>' + P.esc(ph) + '</span></li>';
    h += '</ul>';
    if (addPh) {
      h += '<button type="button" class="addbtn" data-act="addto" data-path="' + base + '" data-ph="' + P.esc(addPh) + '">' +
        '<i>' + PLUS + '</i>' + P.esc(addPh) + '</button>';
    }
    return h;
  };

  /* single-line field with a label on the side */
  P.field = function (label, path, val, ph) {
    return '<div class="fld">' + (label ? '<span class="lab">' + P.esc(label) + '</span>' : '') +
      P.tx(path, val, ph) + '</div>';
  };
  /* five faces, one per mood level: 1 the hardest day -> 5 the best.
     the mouth shape is the difference, so the row still reads in one colour */
  var FACES = {
    1: { brows: '<path d="M6.4 6.6l3 1.6M17.6 6.6l-3 1.6"></path>',
         mouth: '<path d="M7.4 17.8Q12 12.2 16.6 17.8"></path>' },
    2: { mouth: '<path d="M8.2 16.6Q12 13.4 15.8 16.6"></path>' },
    3: { mouth: '<path d="M8.5 15.4H15.5"></path>' },
    4: { mouth: '<path d="M8.2 14.1Q12 17.3 15.8 14.1"></path>' },
    5: { mouth: '<path d="M7.3 13.3h9.4a4.7 4.7 0 0 1-9.4 0z" fill="currentColor" stroke="none"></path>' }
  };
  P.face = function (lvl) {
    var m = FACES[lvl] || FACES[3];
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="8.7" cy="9.9" r="1.45"></circle>' +
      '<circle cx="15.3" cy="9.9" r="1.45"></circle>' +
      (m.brows || '') + m.mouth + '</svg>';
  };

  P.area = function (label, path, val, ph, rows) {
    return '<label class="fld area"><span>' + P.esc(label) + '</span>' +
      '<textarea data-in="' + path + '" rows="' + (rows || 3) + '" placeholder="' + P.esc(ph || '') + '">' + P.esc(val || '') + '</textarea></label>';
  };

  /* ---------------- tap to edit ---------------- */
  function startEdit(el) {
    if (!el || el.tagName === 'INPUT') return;
    var path = el.getAttribute('data-edit');
    if (!path) return;
    var ph = el.getAttribute('data-ph') || '';
    var val = P.getPath(path);
    val = val == null ? '' : String(val);
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'txin';
    inp.setAttribute('data-in', path);
    inp.setAttribute('enterkeyhint', 'done');
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('spellcheck', 'false');
    inp.value = val;
    inp.placeholder = ph;
    el.parentNode.replaceChild(inp, el);
    inp.focus();
    try { inp.setSelectionRange(val.length, val.length); } catch (e) {}
    inp.addEventListener('blur', function () { endEdit(inp); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); inp.blur(); }
      if (e.key === 'Escape') { inp.value = val; inp.blur(); }
    });
  }
  P.startEdit = startEdit;

  function endEdit(inp) {
    if (!inp.parentNode) return;
    var path = inp.getAttribute('data-in');
    var v = inp.value;
    P.setPath(path, v);
    var sp = document.createElement('span');
    var empty = !v.trim();
    sp.className = 'tx' + (empty ? ' empty' : '');
    sp.setAttribute('data-edit', path);
    sp.setAttribute('data-ph', inp.getAttribute('placeholder') || '');
    sp.textContent = empty ? (inp.getAttribute('placeholder') || '') : v;
    inp.parentNode.replaceChild(sp, inp);
    P.saveNow();
    P.dropIndex && P.dropIndex();
  }
  P.endEdit = endEdit;

  /* ---------------- sheet ---------------- */
  P.sheetClose = function () {
    var s = document.getElementById('sheet');
    if (!s) return;
    s.classList.remove('in');
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 180);
  };

  P.sheet = function (o) {
    P.sheetClose();
    var d = document.createElement('div');
    d.id = 'sheet';
    d.className = 'sheetwrap';
    var items = '';
    (o.items || []).forEach(function (it, i) {
      items += '<button type="button" class="sitem' + (it.danger ? ' danger' : '') + '" data-si="' + i + '">' +
        '<span>' + P.esc(it.t) + '</span>' + (it.sub ? '<em>' + P.esc(it.sub) + '</em>' : '') + '</button>';
    });
    d.innerHTML = '<div class="sheetback" data-act="sheetclose"></div>' +
      '<div class="sheet" role="dialog">' + '<div class="grab"></div>' +
      (o.title ? '<p class="stitle">' + P.esc(o.title) + '</p>' : '') +
      '<div class="sitems">' + items + (o.body || '') + '</div>' +
      '<button type="button" class="scancel" data-act="sheetclose">قفل</button></div>';
    document.body.appendChild(d);
    P._sheetBorn = Date.now();
    requestAnimationFrame(function () { d.classList.add('in'); });
    (o.items || []).forEach(function (it, i) {
      var b = d.querySelector('[data-si="' + i + '"]');
      if (b) b.addEventListener('click', function () { P.sheetClose(); setTimeout(function () { it.fn(); }, 120); });
    });
    if (o.after) o.after(d);
    return d;
  };

  P.confirm = function (title, body, okLabel, fn) {
    P.sheet({
      title: title,
      items: [{ t: okLabel, danger: true, fn: fn }, { t: 'لا، سيبه', fn: function () {} }]
    });
    var s = document.getElementById('sheet');
    if (s) {
      var p = document.createElement('p');
      p.className = 'sbody2';
      p.textContent = body;
      s.querySelector('.sitems').insertBefore(p, s.querySelector('.sitems').firstChild);
    }
  };

  /* ---------------- item options ---------------- */
  P.itemSheet = function (row) {
    var path = row.getAttribute('data-lp');
    var kind = row.getAttribute('data-kind');
    var list = row.getAttribute('data-list');
    var i = +row.getAttribute('data-i');
    var items = [];

    if (kind === 'win') {
      var wi = +String(path).split('.')[1];
      P.sheet({
        title: 'مكسب',
        items: [
          { t: 'أضيف وسم', sub: 'وسم بيتفلتر بيه', fn: function () { setTimeout(function () { P.tagSheet(wi); }, 140); } },
          {
            t: 'امسحها', danger: true, fn: function () {
              var w = P.state.wins.splice(wi, 1)[0];
              P.save(); P.render();
              P.toast('اتشالت', 'رجّعها', function () { P.state.wins.splice(wi, 0, w); P.save(); P.render(); });
            }
          }
        ]
      });
      return;
    }

    if (kind === 'day' || kind === 'plain') {
      items.push({
        t: 'أجّلها لبكرة', sub: 'تنقل لبكرة وتفضل زي ما هي',
        fn: function () {
          var it0 = P.getPath(path);
          if (!it0 || !it0.t || !String(it0.t).trim()) { P.toast('مفيش حاجة تتنقل'); return; }
          P.moveToDay(path, P.ymd(P.addDays(new Date(), 1)));
        }
      });
      items.push({
        t: 'أنقلها ليوم تاني', sub: 'هتظهر في اليوم اللي تختاره',
        fn: function () { P.dayPicker(path, list, i, kind); }
      });
      items.push({
        t: 'أنقلها للمؤجل', sub: 'مش النهاردة، ومش ناسيها',
        fn: function () {
          var it = P.getPath(path);
          if (!it || !it.t || !it.t.trim()) { P.toast('مفيش حاجة تتنقل'); return; }
          P.push('parked', { t: it.t, at: Date.now() });
          P.clearItem(path);
          P.render();
          P.toast('راحت للمؤجل');
        }
      });
    }
    items.push({
      t: 'امسحها', danger: true,
      fn: function () {
        var it = P.getPath(path);
        var was = it ? { t: it.t, d: it.d } : null;
        if (!was || !was.t || !was.t.trim()) { P.render(); return; }
        P.clearItem(path);
        P.render();
        P.toast('اتشالت', 'رجّعها', function () {
          P.setPath(path + '.t', was.t);
          P.setPath(path + '.d', !!was.d);
          P.render();
        });
      }
    });
    P.sheet({ title: (P.getPath(path) && P.getPath(path).t) ? String(P.getPath(path).t).slice(0, 60) : 'خيارات', items: items });
  };

  P.clearItem = function (path) {
    P.setPath(path + '.t', '');
    P.setPath(path + '.d', false);
  };

  P.dayPicker = function (path, list, i, kind) {
    var it = P.getPath(path);
    if (!it || !it.t || !it.t.trim()) { P.toast('اكتب حاجة الأول'); return; }
    var today = P.todayKey();
    var d = P.sheet({
      title: 'أنقلها فين؟',
      items: [
        { t: 'بكرة', fn: function () { P.moveToDay(path, P.ymd(P.addDays(new Date(), 1))); } },
        { t: 'بعد بكرة', fn: function () { P.moveToDay(path, P.ymd(P.addDays(new Date(), 2))); } },
        { t: 'السبت اللي جاي', fn: function () { P.moveToDay(path, P.ymd(P.addDays(P.satOf(new Date()), 7))); } }
      ],
      body: '<label class="sfield"><span>أو تاريخ</span><input type="date" id="dpick" min="' + today + '"></label>' +
        '<button type="button" class="sgo" id="dgo">انقل</button>'
    });
    var inp = d.querySelector('#dpick'), go = d.querySelector('#dgo');
    function send() {
      if (!inp.value) { inp.focus(); return; }
      P.sheetClose();
      setTimeout(function () { P.moveToDay(path, inp.value); }, 120);
    }
    go.addEventListener('click', send);
    inp.addEventListener('change', send);
  };

  P.moveToDay = function (src, key) {
    var it = P.getPath(src);
    if (!it || !it.t || !it.t.trim()) return;
    var day = P.day(key);
    day.l.push({ t: it.t, d: it.s === 2, s: it.s || 0 });
    P.clearItem(src);
    P.save();
    P.render();
    P.toast('راحت لـ ' + P.shortLabel(key));
  };

  /* ---------------- quick add ---------------- */
  P.qaTarget = function (r) {
    r = r || P.route();
    if (r.s === 'today') {
      var k = r.a || P.todayKey();
      return { path: 'days.' + k + '.l', ph: 'حاجة تعملها النهاردة', label: 'النهاردة', kind: 'day' };
    }
    if (r.s === 'week') {
      var n = +r.a || P.weekNo(P.todayKey());
      return { path: 'weeks.' + n + '.focus', ph: 'حاجة مهمة الأسبوع ده', label: 'الأسبوع', kind: 'day' };
    }
    if (r.s === 'month') {
      var ym = r.a || P.ym(new Date());
      return { path: 'months.' + ym + '.dates', ph: 'ميعاد أو حاجة', label: P.monthName(ym), kind: 'plain' };
    }
    if (r.s === 'wins') return { path: 'wins', ph: 'حاجة عملتها', label: 'المكاسب', kind: 'win' };
    return null;
  };

  P.fab = function (r) {
    var old = document.getElementById('fab'); if (old) old.remove();
    document.body.classList.remove('hasfab');
    var t = P.qaTarget(r);
    if (!t) { P.qaClose(); return; }
    var b = document.createElement('button');
    b.id = 'fab'; b.type = 'button'; b.className = 'fab';
    b.setAttribute('aria-label', 'زود بسرعة');
    b.innerHTML = PLUS;
    b.addEventListener('click', function () { P.haptic(6); P.qaOpen(t); });
    document.body.appendChild(b);
    document.body.classList.add('hasfab');
  };

  P.qaClose = function () {
    var q = document.getElementById('qadd');
    if (q) { q.classList.remove('in'); setTimeout(function () { if (q.parentNode) q.parentNode.removeChild(q); }, 160); }
    var f = document.getElementById('fab'); if (f) f.classList.remove('idle');
  };

  P.qaOpen = function (t) {
    var q = document.getElementById('qadd');
    if (q) { var i0 = q.querySelector('input'); if (i0) i0.focus(); return; }
    q = document.createElement('div');
    q.id = 'qadd';
    q.innerHTML = '<div class="qwrap"><span class="qwhere">' + P.esc(t.label) + '</span>' +
      '<input type="text" id="qin" placeholder="' + P.esc(t.ph) + '" autocomplete="off" enterkeyhint="done" spellcheck="false">' +
      '<button type="button" class="qgo" id="qgo" aria-label="زود">' + PLUS + '</button></div>';
    document.body.appendChild(q);
    var fb = document.getElementById('fab'); if (fb) fb.classList.add('idle');
    requestAnimationFrame(function () { q.classList.add('in'); });
    var inp = q.querySelector('input');
    inp.focus();
    function add() {
      var v = inp.value.trim();
      if (!v) { inp.focus(); return; }
      if (t.kind === 'win') P.push('wins', { t: v, at: Date.now(), tags: [] });
      else P.push(t.path, { t: v, d: false });
      P.haptic(8);
      inp.value = '';
      var keep = P.route();
      P.render();
      P.qaOpen(t);
      var n = document.getElementById('qin'); if (n) n.focus();
      P.toast('زادت');
    }
    q.querySelector('#qgo').addEventListener('click', add);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); add(); }
      if (e.key === 'Escape') P.qaClose();
    });
  };

  /* ---------------- actions ---------------- */
  function setTheme(name) {
    P.set().theme = name;
    P.save();
    document.documentElement.setAttribute('data-theme', name);
  }
  P.setTheme = setTheme;

  function updateToday() {
    var r = P.route();
    if (r.s !== 'today') return;
    var k = r.a || P.todayKey();
    var d = P.day(k), total = 0;
    d.l.forEach(function (x) { if (x.t && x.t.trim()) total++; });
    d.h.forEach(function (x) { total++; });
    var done = P.pts(k);
    var fg = document.querySelector('.ring .rfg');
    if (fg) {
      var C = 2 * Math.PI * 15.5;
      fg.style.strokeDashoffset = (C * (1 - (total ? Math.min(1, done / total) : 0))).toFixed(1);
    }
    var n = document.querySelector('.ringn');
    if (n) animNum(n, done);
    var mc = document.querySelector('.mcount b');
    if (mc) animNum(mc, done);
    var mt = document.querySelector('.mcount .mtot');
    if (mt) mt.textContent = ' من ' + P.ar(total);
  }
  P.updateToday = updateToday;

  document.addEventListener('click', function (e) {
    var tx = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (tx && Date.now() - (P._lpAt || 0) > 400) { startEdit(tx); return; }
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a === 'back') { P.back(); }
    else if (a === 'sheetclose') { if (Date.now() - (P._sheetBorn || 0) < 320) return; P.sheetClose(); }
    else if (a === 'sec') {
      var key = el.getAttribute('data-sec');
      var body = el.parentNode.querySelector('.sbody');
      var open = body.hasAttribute('hidden');
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
      el.setAttribute('aria-expanded', open ? 'true' : 'false');
      P.ui[key] = open; P.saveUI();
    } else if (a === 'go') { P.go(el.getAttribute('data-href')); }
    else if (a === 'addto') {
      var path = el.getAttribute('data-path');
      var ph = el.getAttribute('data-ph') || '';
      var arr = P.arr(path);
      arr.push({ t: '', at: Date.now() });
      P.save();
      P.render();
      var rows = document.querySelectorAll('[data-list="' + path + '"] .tx');
      if (rows.length) startEdit(rows[rows.length - 1]);
    } else if (a === 'delitem') {
      var p2 = el.getAttribute('data-path'), i = +el.getAttribute('data-i');
      var list = P.getPath(p2);
      if (!Array.isArray(list)) return;
      var gone = list.splice(i, 1)[0];
      P.save(); P.render();
      P.toast('اتشالت', 'رجّعها', function () { list.splice(i, 0, gone); P.save(); P.render(); });
    } else if (a === 'install') {
      if (P.installEvt) { P.installEvt.prompt(); P.installEvt = null; }
      P.state.seen = 1; P.save(); P.render();
    } else if (a === 'hintoff') {
      P.state.seen = 1; P.save(); P.render();
    } else if (a === 'export') { P.exportJSON(); }
    else if (a === 'import') { var f = document.getElementById('file'); if (f) f.click(); }
    else if (a === 'print') { window.print(); }
    else if (a === 'theme') { setTheme(el.getAttribute('data-name')); P.render(); }
    else if (a === 'haptics') {
      P.set().haptics = P.set().haptics ? 0 : 1;
      P.save(); P.haptic(20); P.render();
    } else if (a === 'wheel') {
      var pw = el.getAttribute('data-path'), dd = +el.getAttribute('data-d');
      var v = (P.getPath(pw) || 5) + dd;
      if (v < 1) v = 1; if (v > 10) v = 10;
      P.setPath(pw, v);
      var out = el.parentNode.querySelector('b');
      if (out) animNum(out, v);
      P.haptic(6);
    } else if (a === 'addhabit') {
      if (P.state.habits.length < 5) { P.state.habits.push({ t: '', tiny: '' }); P.save(); P.render(); }
    } else if (a === 'delhabit') {
      var hi = +el.getAttribute('data-i');
      if (P.state.habits.length > 1) { P.state.habits.splice(hi, 1); P.save(); P.render(); }
    } else if (a === 'mood') {
      var mk = el.getAttribute('data-k'), mv = +el.getAttribute('data-v');
      var day = P.day(mk);
      day.mo = day.mo === mv ? 0 : mv;
      P.save(); P.haptic(10);
      var wrap = el.parentNode;
      var bs = wrap.querySelectorAll('[data-act="mood"]');
      for (var bi = 0; bi < bs.length; bi++) bs[bi].classList.toggle('on', +bs[bi].getAttribute('data-v') === day.mo);
      var cell = document.querySelector('[data-moodcell="' + mk + '"]');
      if (cell) {
        cell.className = cell.className.replace(/\bm\d\b/g, '').trim() + (day.mo ? ' m' + day.mo : '');
      }
    } else if (a === 'energy') {
      var ek = el.getAttribute('data-k'), ev = +el.getAttribute('data-v');
      var ed = P.day(ek);
      ed.en = ed.en === ev ? 0 : ev;
      P.save(); P.haptic(10);
      var eb = el.parentNode.querySelectorAll('[data-act="energy"]');
      for (var ej = 0; ej < eb.length; ej++) eb[ej].classList.toggle('on', +eb[ej].getAttribute('data-v') === ed.en);
    } else if (a === 'wh') {
      var wk = el.getAttribute('data-k'), wv = +el.getAttribute('data-v');
      var wd = P.day(wk);
      wd.wh = wd.wh === wv ? 0 : wv;
      P.save(); P.haptic(10);
      var wb = el.parentNode.querySelectorAll('[data-act="wh"]');
      for (var wi = 0; wi < wb.length; wi++) {
        var won = +wb[wi].getAttribute('data-v') === wd.wh;
        wb[wi].classList.toggle('on', won);
        wb[wi].setAttribute('aria-pressed', won ? 'true' : 'false');
      }
    } else if (a === 'tagwin') {
      P.tagSheet(+el.getAttribute('data-i'));
    } else if (a === 'filtertag') {
      P.ui.wintag = el.getAttribute('data-tag');
      P.saveUI(); P.render();
    } else if (a === 'carry') {
      P.carryOver();
    } else if (a === 'twice') {
      var fn = el.getAttribute('data-fn');
      if (fn === 'reset') P.askReset(1);
    } else if (a === 'reset2') { P.askReset(2); }
    else if (a === 'doreset') { P.doReset(); }
  });

  /* the mark: لسه -> تمام -> نص -> لسه. landing on لسه asks where it goes */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-st]') : null;
    if (!el) return;
    var path = el.getAttribute('data-st');
    var it = P.getPath(path);
    if (!it) return;
    var cur = it.s || 0;
    var next = cur === 0 ? 2 : cur === 2 ? 1 : 0;
    it.s = next;
    it.d = next === 2;
    P.save();
    P.haptic(next === 2 ? 12 : 8);
    var row = el.closest('.ln');
    if (row) { row.classList.toggle('done', next === 2); row.classList.toggle('half', next === 1); }
    el.className = 'tk st' + next + (next ? ' on' : '');
    el.setAttribute('aria-pressed', next > 0 ? 'true' : 'false');
    el.setAttribute('aria-label', P.STATE[next]);
    var ic = el.querySelector('i');
    if (ic) ic.innerHTML = next === 2 ? CHECK : '';
    if (P.updateToday) P.updateToday();
    if (next === 0) P.rescheduleSheet(path);
  });

  /* still not done: move it, do not let it rot on today */
  P.rescheduleSheet = function (path) {
    var it = P.getPath(path);
    if (!it || !it.t || !String(it.t).trim()) return;
    P.sheet({
      title: 'مش خلصت. أنقلها فين؟',
      items: [
        { t: 'بكرة', sub: 'تنقل لبكرة وتفضل زي ما هي', fn: function () { P.moveToDay(path, P.ymd(P.addDays(new Date(), 1))); } },
        { t: 'يوم تاني', sub: 'اختار اليوم بنفسك', fn: function () { P.dayPicker(path, null, null, 'day'); } },
        { t: 'سيبها النهاردة', sub: 'تفضل هنا، لسه', fn: function () {} }
      ]
    });
  };

  /* toggles */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-tg]') : null;
    if (!el) return;
    var p = el.getAttribute('data-tg');
    var v = !P.getPath(p);
    P.setPath(p, v);
    if (el.classList.contains('pill') || el.classList.contains('hdot')) {
      el.classList.toggle('on', v);
    } else {
      el.classList.toggle('on', v);
      var li = el.closest('.ln');
      if (li) li.classList.toggle('done', v);
    }
    el.classList.add('pop');
    setTimeout(function () { el.classList.remove('pop'); }, 320);
    if (v) P.haptic(10);
    updateToday();
    var d = el.getAttribute('data-daycount');
    if (d) {
      var k = d, day = P.day(k), done = 0;
      day.l.forEach(function (x) { if (x.d) done++; });
      day.h.forEach(function (x) { if (x) done++; });
      var el2 = document.querySelector('[data-count="' + d + '"]');
      if (el2) animNum(el2, done);
    }
  });

  /* text you edit in place */
  document.addEventListener('input', function (e) {
    var el = e.target, path = el.getAttribute && el.getAttribute('data-in');
    if (!path) return;
    P.setPath(path, el.value);
    if (el.tagName === 'TEXTAREA') grow(el);
  });
  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el.tagName === 'INPUT' && el.hasAttribute('data-in')) {
      el.parentNode.classList.add('editing');
    }
  });
  document.addEventListener('focusout', function (e) {
    var el = e.target;
    if (el.tagName === 'INPUT' && el.hasAttribute('data-in')) {
      el.parentNode.classList.remove('editing');
      P.saveNow();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.hasAttribute('data-in')) {
      e.preventDefault();
      e.target.blur();
    }
  });
  function grow(el) {
    el.style.height = 'auto';
    el.style.height = Math.max(86, el.scrollHeight + 2) + 'px';
  }
  P.grow = grow;

  /* file import */
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'file') return;
    var file = e.target.files && e.target.files[0]; if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var s = JSON.parse(fr.result);
        if (!s || typeof s !== 'object' || !s.v) throw 0;
        localStorage.setItem('planner.v1', JSON.stringify(s));
        P.load(); P.render(); P.toast('اتحمّلت النسخة');
      } catch (err) { P.toast('الملف مش مقروء'); }
    };
    fr.readAsText(file);
    e.target.value = '';
  });

  P.exportJSON = function () {
    P.saveNow();
    var blob = new Blob([JSON.stringify(P.state)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'planner-' + P.todayKey() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    P.toast('الملف نزل على جهازك');
  };

  /* ---------------- carry over yesterday ---------------- */
  P.carryOver = function () {
    var r = P.route();
    var key = (r.s === 'today' && r.a) || P.todayKey();
    var prevKey = P.ymd(P.addDays(P.parse(key), -1));
    var prev = P.dayPeek(prevKey);
    if (!prev) { P.toast('امبارح كان فاضي'); return; }
    var today = P.day(key);
    var moved = [];
    (prev.l || []).forEach(function (it, i) {
      if (it && it.t && it.t.trim() && !it.d) {
        var exists = today.l.some(function (x) { return x.t === it.t; });
        if (!exists) { today.l.push({ t: it.t, d: false }); moved.push(it.t); }
      }
    });
    if (!moved.length) { P.toast('مفيش حاجة ناقصة من امبارح'); return; }
    P.save(); P.render();
    P.haptic(16);
    P.toast('نقلت ' + P.ar(moved.length) + ' من امبارح', 'رجّعهم', function () {
      today.l = today.l.filter(function (x) { return moved.indexOf(x.t) < 0; });
      P.save(); P.render();
    });
  };

  /* ---------------- gestures ---------------- */
  var g = null;

  function findSwipe(el) {
    var n = el;
    while (n && n !== document.body) {
      if (n.hasAttribute && n.hasAttribute('data-swipe')) return n;
      n = n.parentNode;
    }
    return null;
  }

  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    var t = e.touches[0], tgt = e.target;
    if (tgt.closest && tgt.closest('input,textarea')) return;
    var grip = tgt.closest ? tgt.closest('[data-grip]') : null;
    g = {
      x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, mode: '', t0: Date.now(),
      row: tgt.closest ? tgt.closest('[data-lp]') : null,
      grip: grip, sw: findSwipe(tgt), pull: tgt.closest ? tgt.closest('[data-pull]') : null,
      moved: false, el: null
    };
    if (g.row && !g.grip) {
      g.lp = setTimeout(function () {
        if (!g || g.moved || g.mode) return;
        g.mode = 'lp';
        P._lpAt = Date.now();
        P.haptic(18);
        if (g.row.classList) g.row.classList.add('pressed');
        P.itemSheet(g.row);
      }, 470);
    }
    if (g.grip) {
      g.lp = setTimeout(function () {
        if (!g || g.moved || g.mode) return;
        startDrag(g.grip, t.clientX, t.clientY);
      }, 190);
    }
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!g || e.touches.length !== 1) return;
    var t = e.touches[0];
    var dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (Math.abs(dx) > 7 || Math.abs(dy) > 7) {
      g.moved = true;
      if (g.lp) { clearTimeout(g.lp); g.lp = 0; }
    }
    if (g.drag) { dragMove(t.clientX, t.clientY); e.preventDefault(); return; }
    if (g.mode === 'lp') return;
    if (!g.mode) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.3 && g.sw) g.mode = 'swipe';
      else if (dy > 12 && Math.abs(dy) > Math.abs(dx) * 1.3 && g.pull && window.scrollY <= 0) g.mode = 'pull';
      else if (Math.abs(dy) > 12) g.mode = 'scroll';
    }
    if (g.mode === 'swipe') {
      e.preventDefault();
      var damp = 1;
      if ((dx > 0 && !g.sw.getAttribute('data-prev')) || (dx < 0 && !g.sw.getAttribute('data-next'))) damp = 0.28;
      g.sw.style.transition = 'none';
      g.sw.style.transform = 'translateX(' + (dx * damp) + 'px)';
    } else if (g.mode === 'pull') {
      e.preventDefault();
      var el = document.getElementById('pullhint');
      var d = Math.max(0, Math.min(96, dy * 0.55));
      if (el) {
        el.style.height = d + 'px';
        el.style.opacity = Math.min(1, d / 46);
        el.textContent = d > 62 ? 'سيب عشان أنقل اللي ناقص من امبارح' : 'اسحب لتحت';
      }
    }
  }, { passive: false });

  function endTouch() {
    if (!g) return;
    if (g.lp) clearTimeout(g.lp);
    if (g.drag) { dragEnd(); g = null; return; }
    if (g.row && g.row.classList) g.row.classList.remove('pressed');
    if (g.mode === 'swipe' && g.sw) {
      var m = /translateX\(([-\d.]+)px\)/.exec(g.sw.style.transform || '');
      var dx = m ? parseFloat(m[1]) : 0;
      var sw = g.sw;
      var dir = dx > 0 ? 'prev' : 'next';
      var href = sw.getAttribute('data-' + dir);
      if (Math.abs(dx) > 64 && href) {
        sw.style.transition = 'transform .2s ease-out';
        sw.style.transform = 'translateX(' + (dx > 0 ? 1 : -1) * Math.min(360, window.innerWidth) + 'px)';
        setTimeout(function () { P.go(href); }, 150);
      } else {
        sw.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
        sw.style.transform = 'translateX(0)';
        setTimeout(function () { sw.style.transform = ''; sw.style.transition = ''; }, 240);
      }
    }
    if (g.mode === 'pull') {
      var el = document.getElementById('pullhint');
      var h = el ? parseFloat(el.style.height || '0') : 0;
      if (el) { el.style.transition = 'height .2s,opacity .2s'; el.style.height = '0px'; el.style.opacity = 0; setTimeout(function () { if (el) { el.style.transition = ''; } }, 220); }
      if (h > 60) P.carryOver();
    }
    g = null;
  }
  document.addEventListener('touchend', endTouch, { passive: true });
  document.addEventListener('touchcancel', function () {
    if (g && g.lp) clearTimeout(g.lp);
    if (g && g.drag) { dragCancel(); }
    if (g && g.sw) { g.sw.style.transform = ''; g.sw.style.transition = ''; }
    g = null;
  }, { passive: true });

  /* ---------------- drag ---------------- */
  function clearHL() {
    var hot = document.querySelectorAll('.hot');
    for (var i = 0; i < hot.length; i++) hot[i].classList.remove('hot');
  }

  function startDrag(grip, x, y) {
    var row = grip.closest('[data-list]');
    if (!row) return;
    var rect = row.getBoundingClientRect();
    g.drag = {
      row: row, path: grip.getAttribute('data-grip'), list: row.getAttribute('data-list'),
      i: +row.getAttribute('data-i'), y0: y, dy: 0, h: rect.height, top: rect.top
    };
    g.mode = 'drag';
    row.classList.add('lift');
    document.body.classList.add('dragging');
    P.haptic(12);
    var ph = document.createElement('li');
    ph.className = 'ph'; ph.id = 'dragph';
    ph.style.height = rect.height + 'px';
    row.parentNode.insertBefore(ph, row);
    row.style.width = rect.width + 'px';
    row.style.left = rect.left + 'px';
    row.style.top = rect.top + 'px';
  }

  function dragMove(x, y) {
    var d = g.drag;
    d.dy = y - d.y0;
    d.row.style.transform = 'translateY(' + d.dy + 'px)';
    clearHL();

    /* where it would land inside its own list */
    var rows = [].slice.call(d.row.parentNode.children).filter(function (n) {
      return n !== d.row && n.hasAttribute && n.hasAttribute('data-list');
    });
    var idx = rows.length;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i].getBoundingClientRect();
      if (y < r.top + r.height / 2) { idx = i; break; }
    }
    d.idx = idx;

    /* another list under the finger? */
    var under = document.elementFromPoint(x, y);
    var dd = under && under.closest ? under.closest('[data-dd]') : null;
    if (!dd) {
      var cands = document.querySelectorAll('[data-dd]'), best = null, bestD = 1e9;
      for (var j = 0; j < cands.length; j++) {
        var rr = cands[j].getBoundingClientRect();
        if (rr.height < 8 || rr.bottom < 0 || rr.top > window.innerHeight) continue;
        var dist = y < rr.top ? rr.top - y : (y > rr.bottom ? y - rr.bottom : 0);
        if (dist < bestD) { bestD = dist; best = cands[j]; }
      }
      if (best && bestD < 56) dd = best;
    }
    d.target = dd ? dd.getAttribute('data-dd') : d.list;
    if (dd && dd !== d.row.parentNode) dd.classList.add('hot');
    if (dd && dd !== d.row.parentNode) {
      var rows2 = [].slice.call(dd.children).filter(function (n) { return n.hasAttribute && n.hasAttribute('data-list'); });
      d.idx = rows2.length;
      for (var k = 0; k < rows2.length; k++) {
        var r2 = rows2[k].getBoundingClientRect();
        if (y < r2.top + r2.height / 2) { d.idx = k; break; }
      }
    }
  }

  function dragEnd() {
    var d = g.drag;
    document.body.classList.remove('dragging');
    if (d.row) { d.row.classList.remove('lift'); d.row.style.transform = ''; d.row.style.left = ''; d.row.style.top = ''; d.row.style.width = ''; }
    var ph = document.getElementById('dragph'); if (ph) ph.parentNode.removeChild(ph);
    clearHL();
    if (!d.target) { g = null; return; }
    var moved;
    if (d.target === d.list) {
      moved = P.move(d.path, d.list, d.idx);
    } else {
      moved = P.move(d.path, d.target, null);
    }
    g = null;
    if (moved) { P.haptic(10); P.render(); }
  }

  function dragCancel() {
    var d = g && g.drag;
    document.body.classList.remove('dragging');
    if (d && d.row) { d.row.classList.remove('lift'); d.row.style.transform = ''; d.row.style.left = ''; d.row.style.top = ''; d.row.style.width = ''; }
    var ph = document.getElementById('dragph'); if (ph) ph.parentNode.removeChild(ph);
    clearHL();
  }

  P.bind = function () {
    window.addEventListener('hashchange', P.render);
    P.countUp(document);
  };
})(window.P);
