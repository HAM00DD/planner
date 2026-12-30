/* core: state, storage, dates, helpers, router */
window.P = (function () {
  'use strict';
  var KEY = 'planner.v1';
  var AM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var SD = ['سبت', 'حد', 'اثن', 'ثلث', 'أرب', 'خم', 'جم'];
  var WD = ['صحة', 'بيت', 'عقل ونمو', 'لعب وراحة', 'حب', 'فلوس', 'عيلة وأصحاب', 'شغل'];
  var P = { AM: AM, AD: AD, SD: SD, WD: WD, screens: {} };

  /* ---------- text ---------- */
  P.ar = function (v) {
    return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  };
  P.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- dates ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  P.ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  P.parse = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  P.addDays = function (d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n); return x;
  };
  function dn(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; }
  function satOf(d) { return P.addDays(d, -((d.getDay() + 1) % 7)); }
  P.todayKey = function () { return P.ymd(new Date()); };
  P.ym = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  P.dateLabel = function (d) { return P.ar(d.getDate()) + ' ' + AM[d.getMonth()]; };
  P.weekNo = function (key) {
    var n = Math.floor((dn(satOf(P.parse(key))) - dn(satOf(P.parse(P.state.start)))) / 7) + 1;
    return n < 1 ? 1 : n;
  };
  P.weekStart = function (n) { return P.addDays(satOf(P.parse(P.state.start)), 7 * (n - 1)); };

  /* ---------- state ---------- */
  function blank() {
    return {
      v: 1, start: P.todayKey(), seen: 0,
      setup: { vision: '', wheel: {}, thriving: '', care: '', low: '', letter: '', dates: [], goals: [], money: [], startAt: '', nowAt: '' },
      habits: [{ t: 'بلوك مذاكرة', tiny: '١٠ دقايق بس' }, { t: 'ألماني', tiny: 'جملة واحدة' }],
      weeks: {}, days: {}, months: {}, parked: [], wins: [],
      kit: { mind: '', mind2: '', bucket: [], books: [], media: [], notes: '', notes2: [], sites: [] },
      review: { best: '', hard: '', learn: '', next: '', reply: '' }
    };
  }
  P.save = function () { try { localStorage.setItem(KEY, JSON.stringify(P.state)); } catch (e) {} };
  P.load = function () {
    var s = null;
    try { var r = localStorage.getItem(KEY); if (r) s = JSON.parse(r); } catch (e) {}
    if (!s || s.v !== 1) s = blank();
    if (!s.start) s.start = P.todayKey();
    if (!s.setup) s.setup = blank().setup;
    if (!s.habits || !s.habits.length) s.habits = blank().habits;
    s.weeks = s.weeks || {}; s.days = s.days || {}; s.months = s.months || {};
    s.parked = s.parked || []; s.wins = s.wins || [];
    s.kit = s.kit || blank().kit; s.review = s.review || blank().review;
    var k = blank().kit; for (var x in k) if (s.kit[x] == null) s.kit[x] = k[x];
    P.state = s;
    return s;
  };
  P.setup = function () { return P.state.setup; };
  P.kit = function () { return P.state.kit; };
  P.review = function () { return P.state.review; };

  P.week = function (n) {
    n = +n;
    var W = P.state.weeks;
    if (!W[n]) {
      var carry = [], prev = W[n - 1];
      if (prev) {
        (prev.focus || []).concat(prev.carry || []).forEach(function (it) {
          if (carry.length < 3 && it && it.t && it.t.trim() && !it.d) carry.push({ t: it.t, d: false });
        });
      }
      W[n] = { carry: carry, focus: [{ t: '', d: false }, { t: '', d: false }, { t: '', d: false }], dump: {}, appts: [], dont: [], waiting: [], next: '' };
      P.save();
    }
    var w = W[n];
    w.carry = w.carry || []; w.focus = w.focus || [];
    w.dump = w.dump || {}; w.appts = w.appts || []; w.dont = w.dont || []; w.waiting = w.waiting || [];
    if (w.next == null) w.next = '';
    while (w.focus.length < 3) w.focus.push({ t: '', d: false });
    ['first', 'later', 'parked', 'letgo'].forEach(function (g) {
      w.dump[g] = w.dump[g] || [];
      while (w.dump[g].length < 3) w.dump[g].push({ t: '' });
    });
    return w;
  };
  P.day = function (k) {
    var D = P.state.days;
    if (!D[k]) { D[k] = { l: [{ t: '', d: false }, { t: '', d: false }, { t: '', d: false }], h: [], rest: false, right: '' }; P.save(); }
    var d = D[k];
    d.l = d.l || [];
    while (d.l.length < 3) d.l.push({ t: '', d: false });
    d.h = d.h || [];
    while (d.h.length < P.state.habits.length) d.h.push(false);
    if (d.rest == null) d.rest = false;
    if (d.right == null) d.right = '';
    return d;
  };
  P.month = function (ym) {
    var M = P.state.months;
    if (!M[ym]) { M[ym] = { intent: '', goals: [{ t: '' }, { t: '' }, { t: '' }], dates: [], review: {}, done: '', money: '' }; P.save(); }
    var m = M[ym];
    m.goals = m.goals || [];
    while (m.goals.length < 3) m.goals.push({ t: '' });
    m.dates = m.dates || []; m.review = m.review || {};
    ['intent', 'done', 'money'].forEach(function (f) { if (m[f] == null) m[f] = ''; });
    return m;
  };
  P.score = function (k) {
    var d = P.state.days[k]; if (!d) return 0;
    if (d.rest) return -1;
    var s = 0;
    (d.l || []).forEach(function (x) { if (x.d) s++; });
    (d.h || []).forEach(function (x) { if (x) s++; });
    return s;
  };
  P.level = function (k) {
    var s = P.score(k);
    if (s === -1) return 'rest';
    if (!s) return 0;
    return s <= 1 ? 1 : s <= 3 ? 2 : 3;
  };

  /* ---------- path access ---------- */
  P.getPath = function (path) {
    var p = path.split('.'), o = P.state;
    for (var i = 0; i < p.length; i++) { if (o == null) return; o = o[p[i]]; }
    return o;
  };
  P.setPath = function (path, val) {
    var p = path.split('.'), o = P.state;
    for (var i = 0; i < p.length - 1; i++) {
      var k = p[i];
      if (o[k] == null) o[k] = /^\d+$/.test(p[i + 1]) ? [] : {};
      o = o[k];
    }
    o[p[p.length - 1]] = val;
    P.save();
  };

  /* ---------- flower ---------- */
  var PET = [[12, 5.6], [18.1, 10.1], [15.7, 17.2], [8.3, 17.2], [5.9, 10.1]];
  P.flower = function (filled, now) {
    var s = '<svg class="fl' + (now ? ' now' : '') + '" viewBox="0 0 24 24" aria-hidden="true">';
    for (var i = 0; i < 5; i++) {
      s += '<circle class="' + (i < filled ? 'pf' : 'pe') + '" cx="' + PET[i][0] + '" cy="' + PET[i][1] + '" r="3.6"/>';
    }
    s += '<circle class="' + (filled >= 6 ? 'cf' : 'ce') + '" cx="12" cy="12" r="2.5"/></svg>';
    return s;
  };

  /* ---------- toast ---------- */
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
    toastT = setTimeout(function () { el.remove(); }, 4500);
  };

  /* ---------- router ---------- */
  P.route = function () {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/');
    return { s: p[0] || 'today', a: p[1] || '', b: p[2] || '' };
  };
  var lastScreen = '';
  P.render = function () {
    var r = P.route();
    var fn = P.screens[r.s] || P.screens.today;
    var html = fn(r);
    var app = document.getElementById('app');
    app.innerHTML = '<div class="wrap">' + html + '</div>' + P.hint();
    var nav = ['today', 'week', 'month', 'year'].indexOf(r.s) >= 0 ? r.s : (r.s === 'more' || r.s === 'm' || r.s === 'wins' ? 'more' : 'today');
    var as = document.querySelectorAll('#tabs a');
    for (var i = 0; i < as.length; i++) {
      as[i].className = as[i].getAttribute('data-s') === nav ? 'on' : '';
    }
    if (lastScreen !== r.s + r.a) { window.scrollTo(0, 0); lastScreen = r.s + r.a; }
  };
  P.go = function (h) { if (location.hash === h) P.render(); else location.hash = h; };

  /* ---------- install hint ---------- */
  P.installEvt = null;
  P.hint = function () {
    if (P.state.seen || window.matchMedia('(display-mode: standalone)').matches) return '';
    return '<div class="hintbar" id="hint"><span>تقدر تضيفها للشاشة الرئيسية وتفتح زي أي أبليكيشن.</span>' +
      '<button type="button" data-act="install">ضيفها</button>' +
      '<button type="button" class="x" data-act="hintoff" aria-label="قفل">×</button></div>';
  };

  /* ---------- events ---------- */
  P.bind = function () {
    document.addEventListener('input', function (e) {
      var el = e.target, path = el.getAttribute('data-in');
      if (!path) return;
      P.setPath(path, el.value);
      if (el.getAttribute('data-mirror')) {
        var m = document.querySelector(el.getAttribute('data-mirror'));
        if (m && m !== el) m.value = el.value;
      }
    });
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var a = el.getAttribute('data-act');
      if (a === 'tg') {
        var p = el.getAttribute('data-tg');
        P.setPath(p, !P.getPath(p));
        P.render();
      } else if (a === 'add') {
        var path = el.getAttribute('data-path'), from = el.getAttribute('data-from');
        var inp = from ? document.querySelector(from) : null;
        var v = inp ? inp.value.trim() : '';
        if (!v) { if (inp) inp.focus(); return; }
        var arr = P.getPath(path);
        if (!Array.isArray(arr)) { P.setPath(path, []); arr = P.getPath(path); }
        arr.push({ t: v, at: Date.now() });
        P.save(); P.render();
        var again = document.querySelector(from); if (again) again.focus();
      } else if (a === 'del') {
        var p2 = el.getAttribute('data-path'), i = +el.getAttribute('data-i');
        var list = P.getPath(p2);
        if (!Array.isArray(list)) return;
        var gone = list.splice(i, 1)[0];
        P.save(); P.render();
        P.toast('اتشالت', 'رجّعها', function () {
          var l2 = P.getPath(p2); if (Array.isArray(l2)) { l2.splice(i, 0, gone); P.save(); P.render(); }
        });
      } else if (a === 'install') {
        if (P.installEvt) { P.installEvt.prompt(); P.installEvt = null; }
        P.state.seen = 1; P.save(); P.render();
      } else if (a === 'hintoff') {
        P.state.seen = 1; P.save(); P.render();
      } else if (a === 'export') {
        P.exportJSON();
      } else if (a === 'import') {
        var f = document.getElementById('file'); if (f) f.click();
      } else if (a === 'print') {
        window.print();
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target.id !== 'file') return;
      var file = e.target.files && e.target.files[0]; if (!file) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var s = JSON.parse(fr.result);
          if (!s || typeof s !== 'object' || !s.v) throw 0;
          localStorage.setItem(KEY, JSON.stringify(s));
          P.load(); P.render(); P.toast('اتحمّلت النسخة');
        } catch (err) { P.toast('الملف مش مقروء'); }
      };
      fr.readAsText(file);
      e.target.value = '';
    });
    window.addEventListener('hashchange', P.render);
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); P.installEvt = e; });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      if (P.swWaiting) { P.swWaiting = false; location.reload(); return; }
      var r = P.route();
      if (r.s === 'today' && !r.a) P.render();
    });
  };
  P.exportJSON = function () {
    var blob = new Blob([JSON.stringify(P.state)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'planner-' + P.todayKey() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    P.toast('الملف نزل على جهازك');
  };

  P.start = function () {
    P.load();
    P.bind();
    P.render();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) P.swWaiting = true;
          });
        });
      }).catch(function () {});
      navigator.serviceWorker.addEventListener('controllerchange', function () { P.swWaiting = true; });
    }
  };
  return P;
})();
