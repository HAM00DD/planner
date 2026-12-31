/* screens: month, year */
(function (P) {
  'use strict';

  function monthDays(ym) {
    var p = String(ym).split('-'), y = +p[0], mo = +p[1] - 1;
    return new Date(y, mo + 1, 0).getDate();
  }
  function daysUsed(ym) {
    var n = monthDays(ym), used = 0, mood = 0, cnt = 0;
    for (var i = 1; i <= n; i++) {
      var k = ym + '-' + P.pad(i);
      if (P.touched(k)) used++;
      var m = P.moodOf(k);
      if (m) { mood += m; cnt++; }
    }
    return { used: used, days: n, mood: cnt ? mood / cnt : 0 };
  }
  function winsIn(ym) {
    var list = P.state.wins.filter(function (w) {
      var d = new Date(w.at || 0);
      return P.ym(d) === ym;
    });
    return list.length;
  }
  P.daysUsed = daysUsed;

  /* ---------------- month ---------------- */
  P.screens.month = function (r) {
    var ym = r.a || P.ym(new Date());
    var p = ym.split('-'), y = +p[0], mo = +p[1] - 1;
    var m = P.month(ym);
    var days = monthDays(ym);
    var first = new Date(y, mo, 1), off = (first.getDay() + 1) % 7;
    var prev = P.ym(new Date(y, mo - 1, 1)), nxt = P.ym(new Date(y, mo + 1, 1));
    var tk = P.todayKey();
    var stats = daysUsed(ym), wins = winsIn(ym), i, k;

    var h = '<div class="screen" data-swipe data-prev="#/month/' + prev + '" data-next="#/month/' + nxt + '">';
    h += '<header class="hd"><div class="hmain"><div class="htext">' +
      '<p class="k">الشهر</p><h1>' + P.AM[mo] + ' <b>' + P.ar(y) + '</b></h1>' +
      '</div></div><div class="side"><div class="arrows">' +
      '<button type="button" data-act="go" data-href="#/month/' + prev + '" aria-label="الشهر اللي فات">›</button>' +
      '<button type="button" data-act="go" data-href="#/month/' + nxt + '" aria-label="الشهر الجاي">‹</button>' +
      '</div></div></header>';

    /* summary */
    h += '<div class="mcard">' +
      '<div class="mstat"><b data-count="' + stats.used + '">' + P.ar(stats.used) + '</b><span>يوم فيهم حاجة</span></div>' +
      '<div class="mstat"><b data-count="' + wins + '">' + P.ar(wins) + '</b><span>مكسب</span></div>' +
      '<div class="mstat wide"><b>' + P.esc((m.done || '').slice(0, 34) || '—') + '</b><span>حاجة الشهر</span></div>' +
      '</div>';

    /* calendar */
    h += '<div class="cal"><div class="calh">';
    for (i = 0; i < 7; i++) h += '<span>' + P.SD[i] + '</span>';
    h += '</div><div class="calg">';
    for (i = 0; i < off; i++) h += '<div class="cell out"></div>';
    for (i = 1; i <= days; i++) {
      k = ym + '-' + P.pad(i);
      var lv = P.level(k), mood = P.moodOf(k);
      var dot = mood ? P.MOODS[mood - 1].c : (lv === 'rest' ? 'transparent' : (lv === 3 ? '#b5727a' : lv === 2 ? '#c9938f' : lv === 1 ? '#e2bdb6' : 'transparent'));
      h += '<a class="cell' + (lv === 'rest' ? ' rest' : '') + (k === tk ? ' now' : '') + '" data-moodcell="' + k + '" href="#/today/' + k + '">' +
        '<span>' + P.ar(i) + '</span><i style="background:' + dot + '"></i></a>';
    }
    h += '</div></div>';

    h += P.sec('mo-intent', 'نية الشهر', P.field('', 'months.' + ym + '.intent', m.intent, 'الشهر ده عايز إيه'), { closed: false });

    h += P.sec('mo-goals', '٣ أهداف للشهر',
      '<ul class="lines">' + m.goals.map(function (g, gi) {
        return P.plain({ path: 'months.' + ym + '.goals.' + gi, ph: 'هدف', list: 'months.' + ym + '.goals', i: gi });
      }).join('') + '</ul>');

    h += P.sec('mo-dates', 'مواعيد وحاجات مهمة', P.list('months.' + ym + '.dates', 'ميعاد أو حاجة', 'زود'), { closed: true });

    /* habit tracker */
    var ht = '<div class="ht">';
    P.state.habits.forEach(function (hb, hi) {
      ht += '<div class="htrow"><div class="htname">' + P.esc(hb.t || 'عادة') + '</div><div class="htcells">';
      for (i = 1; i <= days; i++) {
        k = ym + '-' + P.pad(i);
        var on = !!(P.state.days[k] && P.state.days[k].h && P.state.days[k].h[hi]);
        ht += '<button type="button" class="htc' + (on ? ' on' : '') + '" data-tg="days.' + k + '.h.' + hi + '" aria-label="' + P.ar(i) + '">' + P.ar(i) + '</button>';
      }
      ht += '</div></div>';
    });
    ht += '</div>';
    h += P.sec('mo-habits', 'متابعة العادات', ht, { closed: true });

    h += P.sec('mo-done', 'حاجة خلصتها الشهر ده وفلوس الشهر',
      P.field('خلصت', 'months.' + ym + '.done', m.done) +
      P.field('فلوس', 'months.' + ym + '.money', m.money), { closed: false });

    h += P.sec('mo-review', 'مراجعة الشهر',
      P.field('مشي حلو', 'months.' + ym + '.review.good', m.review.good) +
      P.field('كان صعب', 'months.' + ym + '.review.hard', m.review.hard) +
      P.field('خطوة الجاي', 'months.' + ym + '.review.next', m.review.next), { closed: true });

    h += P.sec('mo-parked', 'مؤجل / يوم من الأيام', P.list('parked', 'حاجة مؤجلة', 'زود'), { closed: true });

    h += '</div>';
    P._after = function () { P.countUp(document); };
    return h;
  };

  /* ---------------- year ---------------- */
  P.screens.year = function () {
    var start = P.weekStart(1);
    var curWeek = P.weekNo(P.todayKey());
    var groups = [], cur = null, n, i, k;

    for (n = 1; n <= 52; n++) {
      var wk = P.addDays(start, 7 * (n - 1));
      var label = P.AM[wk.getMonth()];
      if (!cur || cur.label !== label) { cur = { label: label, ym: P.ym(wk), year: wk.getFullYear(), weeks: [] }; groups.push(cur); }
      var done = 0;
      for (i = 0; i < 7; i++) {
        k = P.ymd(P.addDays(wk, i));
        if (P.touched(k)) done++;
      }
      cur.weeks.push({ n: n, done: done });
    }

    var h = '<header class="hd"><div class="hmain"><div class="htext">' +
      '<p class="k">السنة</p><h1>الحكاية من أولها</h1>' +
      '<p class="hsub">' + P.ar(52) + ' أسبوع من ' + P.ar(start.getDate()) + ' ' + P.AM[start.getMonth()] + '</p>' +
      '</div></div></header>';

    /* the honest chart: one small block per month, twelve labels that fit */
    var totalUsed = 0;
    groups.forEach(function (g) { g.used = daysUsed(g.ym).used; totalUsed += g.used; });
    h += '<section class="blk"><div class="mhead"><h2>السنة في نظرة</h2>' +
      '<span class="mcount"><b data-count="' + totalUsed + '">' + P.ar(totalUsed) + '</b> يوم</span></div>';
    h += '<div class="ygrid">';
    groups.forEach(function (g, gi) {
      var pct = Math.min(100, Math.round(g.used / 31 * 100));
      var lbl = g.label + ((gi === 0 || g.label === 'يناير') ? ' ' + P.ar(g.year) : '');
      h += '<div class="ycell' + (g.used ? ' on' : '') + '">' +
        '<div class="yhead"><span class="yname">' + lbl + '</span>' +
        '<span class="ynum">' + (g.used ? P.ar(g.used) : '') + '</span></div>' +
        '<div class="ybar"><i style="width:' + Math.max(0, pct) + '%"></i></div>' +
        '</div>';
    });
    h += '</div><p class="fine">كل شهر بشريط: قد إيه فيه أيام اتعلمت فيها حاجة أو عملت عادة. مش يوم مثالي، ومش درجة.</p></section>';

    /* garden + month cards */
    h += '<section class="blk"><h2>الحديقة</h2><div class="garden">';
    groups.forEach(function (g, gi) {
      var st = daysUsed(g.ym), wins = winsIn(g.ym), mm = P.monthPeek(g.ym) || {};
      var glabel = g.label + ((gi === 0 || g.label === 'يناير') ? ' ' + P.ar(g.year) : '');
      h += '<div class="mg">';
      h += '<div class="mghead"><p class="ml">' + glabel + '</p>' +
        '<span class="mgnum">' + P.ar(st.used) + ' يوم · ' + P.ar(wins) + ' مكسب</span></div>';
      h += '<div class="mf">';
      g.weeks.forEach(function (w) {
        h += P.flower(Math.min(6, Math.round(w.done / 7 * 5) + (w.done >= 7 ? 1 : 0)), w.n === curWeek);
      });
      h += '</div>';
      if (mm.done && mm.done.trim()) h += '<p class="mt">' + P.esc(mm.done) + '</p>';
      h += '</div>';
    });
    h += '</div></section>';

    h += '<section class="blk"><h2>أنا فين</h2>' +
      P.field('بدأت من', 'setup.startAt', P.setup().startAt) +
      P.field('وصلت لـ', 'setup.nowAt', P.setup().nowAt) + '</section>';

    h += '<section class="blk io">' +
      '<button type="button" data-act="go" data-href="#/m/review">مراجعة السنة</button>' +
      '<button type="button" data-act="go" data-href="#/m/setup">إعداد السنة</button></section>';

    P._after = function () { P.countUp(document); };
    return h;
  };
})(window.P);
