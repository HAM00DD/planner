/* core: state, storage, migration, dates, router */
window.P = (function () {
  'use strict';

  var KEY = 'planner.v1';       /* same key as v1: the old app keeps working */
  var RAW = 'planner.v1.raw';   /* untouched copy of what was on disk before the upgrade */
  var UIK = 'planner.ui.v1';

  var AM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var SD = ['سبت', 'حد', 'اثن', 'ثلث', 'أرب', 'خم', 'جم'];
  var WD = ['صحة', 'بيت', 'عقل ونمو', 'لعب وراحة', 'حب', 'فلوس', 'عيلة وأصحاب', 'شغل'];
  /* mood: pale sand -> rose. never red, never a warning colour */
  /* mood: one warm sand->clay ramp, one face each, and the word under it.
     index 0 is the hardest day, index 4 the best - the stored value (1..5)
     keeps its meaning, so his old entries do not change. never a warning colour */
  var MOODS = [
    { k: 'يوم صعب', c: '#ece0d1', fg: '#2b241d', f: 1 },
    { k: 'تعبان',   c: '#ddc7ae', fg: '#2b241d', f: 2 },
    { k: 'عادي',    c: '#c9a67f', fg: '#241d16', f: 3 },
    { k: 'كويس',    c: '#b0835a', fg: '#ffffff', f: 4 },
    { k: 'ممتاز',   c: '#8f5f38', fg: '#ffffff', f: 5 }
  ];
  var ENERGIES = [{ k: 'هادي' }, { k: 'عادي' }, { k: 'نشيط' }];
  /* "أنا فين في ده": three states, one tap each. a description, never a score */
  var WHERES = [{ k: 'كويس في' }, { k: 'محتاج رعاية' }, { k: 'أضعف حاجة' }];

  var P = { AM: AM, AD: AD, SD: SD, WD: WD, MOODS: MOODS, ENERGIES: ENERGIES, WHERES: WHERES, screens: {}, ui: {}, state: null };

  /* ---------------- text ---------------- */
  P.ar = function (v) {
    return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; })
      .replace(/\./g, '٫');
  };
  /* ٢ / ٢٫٥ / ٣ - the half shows up in the number */
  P.num = function (n) {
    var v = Math.round((+n || 0) * 10) / 10;
    return P.ar((v % 1 === 0 ? String(v) : String(v).replace('.', '٫')));
  };
  P.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------------- dates ---------------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  P.pad = pad;
  P.ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  P.parse = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  P.addDays = function (d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n); return x;
  };
  function dn(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; }
  P.dn = dn;
  function satOf(d) { return P.addDays(d, -((d.getDay() + 1) % 7)); }
  P.satOf = satOf;
  P.todayKey = function () { return P.ymd(new Date()); };
  P.ym = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  P.dateLabel = function (d) { return P.ar(d.getDate()) + ' ' + AM[d.getMonth()]; };
  P.dayLabel = function (k) {
    var d = P.parse(k);
    return P.AD[d.getDay()] + ' ' + P.ar(d.getDate()) + ' ' + AM[d.getMonth()];
  };
  P.shortLabel = function (k) {
    var d = P.parse(k);
    return P.ar(d.getDate()) + ' ' + AM[d.getMonth()];
  };
  P.weekNo = function (key) {
    var n = Math.floor((dn(satOf(P.parse(key))) - dn(satOf(P.parse(P.state.start)))) / 7) + 1;
    return n < 1 ? 1 : n;
  };
  P.weekStart = function (n) { return P.addDays(satOf(P.parse(P.state.start)), 7 * (n - 1)); };
  P.ts = function (k) { var d = P.parse(k); return d.getTime(); };
  P.monthName = function (ym) { return AM[+String(ym).split('-')[1] - 1]; };

  /* ---------------- state ---------------- */
  function blank() {
    return {
      v: 1, gen: 2, start: P.todayKey(), seen: 0,
      setup: { vision: '', wheel: {}, thriving: '', care: '', low: '', letter: '', dates: [], goals: [], money: [], startAt: '', nowAt: '' },
      habits: [{ t: 'بلوك مذاكرة', tiny: '١٠ دقايق بس' }, { t: 'ألماني', tiny: 'جملة واحدة' }],
      weeks: {}, days: {}, months: {}, parked: [], wins: [],
      kit: { mind: '', mind2: '', bucket: [], books: [], media: [], notes: '', notes2: [], sites: [] },
      review: { best: '', hard: '', learn: '', next: '', reply: '' },
      set: { theme: 'cream', haptics: 1 }
    };
  }
  P.blank = blank;

  /* make any older or partial object safe, without touching what is there */
  function fix(s) {
    var b = blank(), x;
    if (!s || typeof s !== 'object') s = b;
    s.v = 1;
    s.gen = 3;
    if (!s.start) s.start = P.todayKey();
    if (s.seen == null) s.seen = 0;
    if (!s.setup) s.setup = b.setup;
    var su = s.setup;
    ['vision', 'thriving', 'care', 'low', 'letter', 'startAt', 'nowAt'].forEach(function (f) { if (su[f] == null) su[f] = ''; });
    if (!su.wheel || typeof su.wheel !== 'object') su.wheel = {};
    ['dates', 'goals', 'money'].forEach(function (f) { if (!Array.isArray(su[f])) su[f] = []; });
    su.goals.forEach(function (g) { ['t', 'q1', 'q2', 'q3', 'q4', 'first'].forEach(function (f) { if (g[f] == null) g[f] = ''; }); });
    su.dates.forEach(function (d) { if (d && d.t == null) d.t = ''; });
    su.money.forEach(function (d) { if (d && d.t == null) d.t = ''; });

    if (!Array.isArray(s.habits) || !s.habits.length) s.habits = b.habits;
    s.habits.forEach(function (h) { if (h.t == null) h.t = ''; if (h.tiny == null) h.tiny = ''; });

    if (!s.weeks || typeof s.weeks !== 'object') s.weeks = {};
    if (!s.days || typeof s.days !== 'object') s.days = {};
    if (!s.months || typeof s.months !== 'object') s.months = {};
    if (!Array.isArray(s.parked)) s.parked = [];
    if (!Array.isArray(s.wins)) s.wins = [];
    s.wins.forEach(function (w) {
      if (w.t == null) w.t = '';
      if (!Array.isArray(w.tags)) w.tags = [];
    });

    if (!s.kit) s.kit = b.kit;
    for (x in b.kit) if (s.kit[x] == null) s.kit[x] = b.kit[x];
    ['bucket', 'books', 'media', 'notes2', 'sites'].forEach(function (f) { if (!Array.isArray(s.kit[f])) s.kit[f] = []; });

    if (!s.review) s.review = b.review;
    for (x in b.review) if (s.review[x] == null) s.review[x] = '';

    if (!s.set) s.set = b.set;
    if (!s.set.theme) s.set.theme = 'cream';
    if (s.set.haptics == null) s.set.haptics = 1;

    /* days: old shape + mood/energy */
    for (x in s.days) {
      var d = s.days[x];
      if (!d || typeof d !== 'object') { delete s.days[x]; continue; }
      if (!Array.isArray(d.l)) d.l = [];
      d.l.forEach(function (it) {
        if (!it) return;
        if (it.t == null) it.t = '';
        /* old entries were a checkbox: checked = done, unchecked = still there */
        if (it.s == null) it.s = it.d ? 2 : 0;
        it.d = it.s === 2;
      });
      while (d.l.length < 3) d.l.push({ t: '', d: false, s: 0 });
    d.l.forEach(function (x) { if (x && x.s == null) x.s = x.d ? 2 : 0; if (x) x.d = x.s === 2; });
      if (!Array.isArray(d.h)) d.h = [];
      if (d.rest == null) d.rest = false;
      if (d.right == null) d.right = '';
      if (d.mo == null) d.mo = 0;
      if (d.en == null) d.en = 0;
      if (d.wh == null) d.wh = 0;
      if (d.note == null) d.note = '';
      if (!Array.isArray(d.extra)) d.extra = [];
    }
    /* weeks */
    for (x in s.weeks) {
      var w = s.weeks[x];
      if (!w || typeof w !== 'object') { delete s.weeks[x]; continue; }
      ['carry', 'focus', 'appts', 'dont', 'waiting'].forEach(function (f) { if (!Array.isArray(w[f])) w[f] = []; });
      if (!w.dump || typeof w.dump !== 'object') w.dump = {};
      ['first', 'later', 'parked', 'letgo'].forEach(function (g) { if (!Array.isArray(w.dump[g])) w.dump[g] = []; });
      if (w.next == null) w.next = '';
      if (!Array.isArray(w.days)) w.days = [];
    }
    /* months */
    for (x in s.months) {
      var m = s.months[x];
      if (!m || typeof m !== 'object') { delete s.months[x]; continue; }
      ['intent', 'done', 'money'].forEach(function (f) { if (m[f] == null) m[f] = ''; });
      if (!Array.isArray(m.goals)) m.goals = [];
      while (m.goals.length < 3) m.goals.push({ t: '' });
      m.goals.forEach(function (g) { if (g.t == null) g.t = ''; });
      if (!Array.isArray(m.dates)) m.dates = [];
      m.dates.forEach(function (d) { if (d && d.t == null) d.t = ''; });
      if (!m.review || typeof m.review !== 'object') m.review = {};
      ['good', 'hard', 'next'].forEach(function (f) { if (m.review[f] == null) m.review[f] = ''; });
    }
    return s;
  }

  P.load = function () {
    var raw = null, s = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (raw) {
      try { s = JSON.parse(raw); } catch (e) { s = null; }
    }
    if (raw && !s) {
      /* unreadable: keep the bytes so nothing is destroyed */
      try { localStorage.setItem(RAW + '.broken', raw); } catch (e) {}
    }
    if (s && raw && !localStorage.getItem(RAW)) {
      try { localStorage.setItem(RAW, raw); } catch (e) {}
    }
    s = fix(s);
    P.state = s;
    try { P.ui = JSON.parse(localStorage.getItem(UIK) || '{}') || {}; } catch (e) { P.ui = {}; }
    return s;
  };
  P.reset = function () {
    try { localStorage.setItem(KEY, JSON.stringify(blank())); } catch (e) {}
    P.load();
  };

  var saveT = 0;
  P._v = 0;
  P.save = function () {
    P._v++;
    clearTimeout(saveT);
    saveT = setTimeout(P.saveNow, 200);
  };
  P.saveNow = function () {
    clearTimeout(saveT);
    try { localStorage.setItem(KEY, JSON.stringify(P.state)); } catch (e) {}
  };
  P.saveUI = function () {
    try { localStorage.setItem(UIK, JSON.stringify(P.ui)); } catch (e) {}
  };

  P.setup = function () { return P.state.setup; };
  P.kit = function () { return P.state.kit; };
  P.review = function () { return P.state.review; };
  P.set = function () { return P.state.set; };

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
      W[n] = {
        carry: carry,
        focus: [{ t: '', d: false }, { t: '', d: false }, { t: '', d: false }],
        dump: {}, appts: [], dont: [], waiting: [], next: ''
      };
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
    if (!D[k]) {
      D[k] = { l: [{ t: '', d: false, s: 0 }, { t: '', d: false, s: 0 }, { t: '', d: false, s: 0 }], h: [], rest: false, right: '', mo: 0, en: 0, wh: 0, note: '', extra: [] };
      P.save();
    }
    var d = D[k];
    d.l = d.l || [];
    while (d.l.length < 3) d.l.push({ t: '', d: false, s: 0 });
    d.l.forEach(function (x) { if (x && x.s == null) x.s = x.d ? 2 : 0; if (x) x.d = x.s === 2; });
    d.h = d.h || [];
    while (d.h.length < P.state.habits.length) d.h.push(false);
    if (d.rest == null) d.rest = false;
    if (d.right == null) d.right = '';
    if (d.mo == null) d.mo = 0;
    if (d.en == null) d.en = 0;
    if (d.wh == null) d.wh = 0;
    if (d.note == null) d.note = '';
    if (!Array.isArray(d.extra)) d.extra = [];
    return d;
  };
  P.dayPeek = function (k) { return P.state.days[k] || null; };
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
  P.monthPeek = function (ym) { return P.state.months[ym] || null; };

  /* ---------------- the year in numbers ---------------- */
  /* every month the 52-week year touches, with the days of each month that are inside it */
  P.yearMonths = function () {
    var a = P.weekStart(1);          /* first day of week 1 */
    var b = P.addDays(a, 363);       /* last day of week 52: 52 x 7 days, so 364 days in all */
    var y = a.getFullYear(), m = a.getMonth(), out = [];
    for (var i = 0; i < 24; i++) {
      var d = new Date(y, m + i, 1);
      if (d.getFullYear() > b.getFullYear() ||
        (d.getFullYear() === b.getFullYear() && d.getMonth() > b.getMonth())) break;
      var dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      var from = (d.getFullYear() === a.getFullYear() && d.getMonth() === a.getMonth()) ? a.getDate() : 1;
      var to = (d.getFullYear() === b.getFullYear() && d.getMonth() === b.getMonth()) ? b.getDate() : dim;
      out.push({ ym: P.ym(d), name: AM[d.getMonth()], year: d.getFullYear(), days: dim, from: from, to: to });
    }
    return out;
  };

  /* days logged, average mood, how much of the habits got done.
     from/to limit the count to the days of the month that are inside his year */
  P.monthStats = function (ym, from, to) {
    var p = String(ym).split('-'), y = +p[0], mo = +p[1] - 1;
    var days = new Date(y, mo + 1, 0).getDate();
    var lo = from || 1, hi = to || days;
    var logged = 0, mood = 0, moodN = 0, ticks = 0, rest = 0, tPts = 0, tCnt = 0;
    for (var i = lo; i <= hi; i++) {
      var k = ym + '-' + P.pad(i), d = P.state.days[k];
      if (!d) continue;
      if (P.touched(k)) logged++;
      if (d.rest) rest++;
      if (d.mo) { mood += +d.mo; moodN++; }
      (d.h || []).forEach(function (x) { if (x) ticks++; });
      tPts += P.taskPts(d);
      tCnt += P.taskCount(d);
    }
    var H = (P.state.habits || []).length || 1;
    var slots = H * logged;
    return {
      days: days, from: lo, to: hi, logged: logged, rest: rest,
      mood: moodN ? mood / moodN : 0, moodN: moodN,
      ticks: ticks, habit: logged ? Math.min(1, ticks / (H * logged)) : 0,
      tasks: tCnt, taskPts: tPts,
      /* everything planned, halves at half */
      done: (tCnt + slots) ? Math.min(1, (tPts + ticks) / (tCnt + slots)) : 0
    };
  };

  /* a full task is 1, a half task is 0.5, a habit is 1 */
  P.pts = function (k) {
    var d = P.state.days[k]; if (!d) return 0;
    var s = 0;
    (d.l || []).forEach(function (x) {
      if (!x || !x.t || !String(x.t).trim()) return;
      s += x.s === 2 ? 1 : x.s === 1 ? 0.5 : 0;
    });
    (d.h || []).forEach(function (x) { if (x) s++; });
    return s;
  };
  P.taskPts = function (d) {
    var s = 0;
    (d.l || []).forEach(function (x) {
      if (!x || !x.t || !String(x.t).trim()) return;
      s += x.s === 2 ? 1 : x.s === 1 ? 0.5 : 0;
    });
    return s;
  };
  P.taskCount = function (d) {
    var n = 0;
    (d.l || []).forEach(function (x) { if (x && x.t && String(x.t).trim()) n++; });
    return n;
  };

  /* how much of the day is marked */
  P.score = function (k) {
    var d = P.state.days[k]; if (!d) return 0;
    if (d.rest) return -1;
    return P.pts(k);
  };
  P.total = function (k) {
    var d = P.state.days[k]; if (!d) return 0;
    var n = 0;
    (d.l || []).forEach(function (x) { if (x.t && x.t.trim()) n++; });
    n += (d.h || []).length;
    return n;
  };
  P.level = function (k) {
    var s = P.score(k);
    if (s === -1) return 'rest';
    if (!s) return 0;
    return s <= 1 ? 1 : s <= 3 ? 2 : 3;
  };
  P.moodOf = function (k) {
    var d = P.state.days[k];
    return d && d.mo ? +d.mo : 0;
  };
  P.touched = function (k) {
    var d = P.state.days[k]; if (!d) return false;
    if (d.rest) return true;
    var any = false;
    (d.l || []).forEach(function (x) { if (x.d || (x.s === 1)) any = true; });
    (d.h || []).forEach(function (x) { if (x) any = true; });
    if (d.mo || d.en || d.wh) any = true;
    if (d.note && String(d.note).trim()) any = true;
    return any;
  };

  /* ---------------- path access ---------------- */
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
    return val;
  };
  P.arr = function (path) {
    var a = P.getPath(path);
    if (!Array.isArray(a)) { P.setPath(path, []); a = P.getPath(path); }
    return a;
  };
  P.push = function (path, obj) {
    var a = P.arr(path);
    a.push(obj);
    P.save();
    return a;
  };

  /* move an item from one list slot to another list */
  P.move = function (src, dstList, dstIdx) {
    var sp = src.split('.'), si = +sp.pop(), sPath = sp.join('.');
    var list = P.getPath(sPath);
    if (!Array.isArray(list) || !list[si]) return false;
    var item = list[si];
    if (sPath === dstList) {
      if (dstIdx == null || dstIdx === si) return false;
      list.splice(si, 1);
      list.splice(Math.max(0, Math.min(list.length, dstIdx)), 0, item);
    } else {
      if (!item.t || !item.t.trim()) return false;
      var d = P.arr(dstList);
      d.push({ t: item.t, d: !!item.d, s: item.s || 0 });
      if (!item.d) list[si] = { t: '', d: false }; else list.splice(si, 1);
    }
    P.save();
    return true;
  };

  /* ---------------- flower ---------------- */
  var PET = [[12, 5.6], [18.1, 10.1], [15.7, 17.2], [8.3, 17.2], [5.9, 10.1]];
  P.flower = function (filled, now, cls) {
    var s = '<svg class="fl' + (now ? ' now' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">';
    for (var i = 0; i < 5; i++) {
      s += '<circle class="' + (i < filled ? 'pf' : 'pe') + '" cx="' + PET[i][0] + '" cy="' + PET[i][1] + '" r="3.6"/>';
    }
    s += '<circle class="' + (filled >= 6 ? 'cf' : 'ce') + '" cx="12" cy="12" r="2.5"/></svg>';
    return s;
  };

  /* ---------------- router ---------------- */
  P.route = function () {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/');
    return { s: p[0] || 'today', a: p[1] || '', b: p[2] || '' };
  };
  var lastScreen = '';
  P.render = function () {
    var r = P.route();
    var fn = P.screens[r.s] || P.screens.today;
    P._after = null;
    var html = fn(r);
    var app = document.getElementById('app');
    app.innerHTML = '<div class="wrap">' + html + '</div>' + P.hint();
    var nav = ['today', 'week', 'month', 'year'].indexOf(r.s) >= 0 ? r.s : (r.s === 'more' || r.s === 'm' || r.s === 'wins' || r.s === 'all' ? 'more' : 'today');
    var as = document.querySelectorAll('#tabs a');
    for (var i = 0; i < as.length; i++) as[i].className = as[i].getAttribute('data-s') === nav ? 'on' : '';
    if (lastScreen !== r.s + '/' + r.a) { window.scrollTo(0, 0); lastScreen = r.s + '/' + r.a; }
    if (P._after) P._after(r);
    P.fab(r);
  };
  P.go = function (h) {
    if (location.hash === h) P.render();
    else location.hash = h;
  };
  P.back = function () {
    if (history.length > 1) history.back();
    else P.go('#/today');
  };

  /* ---------------- install hint ---------------- */
  P.installEvt = null;
  P.hint = function () {
    if (P.state.seen || window.matchMedia('(display-mode: standalone)').matches) return '';
    return '<div class="hintbar" id="hint"><span>تقدر تضيفها للشاشة الرئيسية وتفتح زي أي أبليكيشن.</span>' +
      '<button type="button" data-act="install">ضيفها</button>' +
      '<button type="button" class="x" data-act="hintoff" aria-label="قفل">×</button></div>';
  };

  /* ---------------- boot ---------------- */
  P.start = function () {
    P.load();
    document.documentElement.setAttribute('data-theme', P.set().theme || 'cream');
    P.bind();
    P.render();
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); P.installEvt = e; });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') P.saveNow();
      if (document.visibilityState !== 'visible') return;
      if (P.swWaiting) { P.swWaiting = false; location.reload(); return; }
    });
    window.addEventListener('pagehide', P.saveNow);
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
    }
  };
  return P;
})();
