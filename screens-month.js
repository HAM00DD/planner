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
    var ms = P.monthStats(ym);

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
      '<div class="mstat"><b>' + (ms.moodN ? P.ar(ms.mood.toFixed(1)) : '—') + '</b><span>متوسط المزاج من ٥</span></div>' +
      '<div class="mstat"><b>' + (ms.logged ? P.ar(Math.round(ms.done * 100)) + '%' : '—') + '</b><span>الإنجاز</span></div>' +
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
      var dot = mood ? P.MOODS[mood - 1].c : (lv === 'rest' ? 'transparent' : (lv === 3 ? '#2f5bff' : lv === 2 ? '#6f8fff' : lv === 1 ? '#9db3ff' : 'transparent'));
      h += '<a class="cell' + (lv === 'rest' ? ' rest' : '') + (k === tk ? ' now' : '') + '" data-moodcell="' + k + '" href="#/today/' + k + '">' +
        '<span>' + P.ar(i) + '</span><i style="background:' + dot + '"></i></a>';
    }
    h += '</div><p class="calleg"><i></i>حلقة فاضية = يوم راحة، والنقطة لون مزاجك</p></div>';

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

  /* ---------------- the year: one map, three numbers a month ---------------- */
  function dayColor(k) {
    var d = P.state.days[k];
    if (!d) return '';
    if (d.mo) return P.MOODS[+d.mo - 1].c;
    var lv = P.level(k);
    return lv === 3 ? '#6f8fff' : lv === 2 ? '#9db3ff' : '#c9d5ff';
  }

  function yearMap(months, tk) {
    var h = '<div class="ymap">';
    months.forEach(function (m) {
      h += '<div class="ymrow"><span class="ymname">' + m.name + '</span><div class="ymcells">';
      for (var di = 1; di <= 31; di++) {
        if (di < m.st.from || di > m.st.to) { h += '<i class="ymc pad"></i>'; continue; }
        var kk = m.ym + '-' + P.pad(di);
        var d = P.state.days[kk];
        var cls = 'ymc', st = '';
        if (d && d.rest && !P.touched(kk)) cls += ' rest';
        else if (d && P.touched(kk)) {
          cls += ' on';
          st = ' style="background:' + dayColor(kk) + '"';
        }
        if (kk === tk) cls += ' now';
        h += '<i class="' + cls + '"' + st + '></i>';
      }
      h += '</div></div>';
    });
    return h + '</div>';
  }

  function spark(months) {
    var W = 328, H = 62, PAD = 8;
    var pts = [], i;
    for (i = 0; i < months.length; i++) {
      var st = months[i].st;
      if (!st.moodN) { pts.push(null); continue; }
      var x = W - PAD - (i * (W - PAD * 2) / 11);
      var y = PAD + (5 - st.mood) / 4 * (H - PAD * 2);
      pts.push([x, y]);
    }
    var s = '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-label="متوسط المزاج كل شهر">';
    s += '<line class="spl" x1="' + PAD + '" y1="' + (H - PAD) + '" x2="' + (W - PAD) + '" y2="' + (H - PAD) + '"/>';
    for (i = 1; i < pts.length; i++) {
      if (!pts[i] || !pts[i - 1]) continue;
      s += '<line class="spl2" x1="' + pts[i - 1][0].toFixed(1) + '" y1="' + pts[i - 1][1].toFixed(1) +
        '" x2="' + pts[i][0].toFixed(1) + '" y2="' + pts[i][1].toFixed(1) + '"/>';
    }
    pts.forEach(function (p) {
      if (p) s += '<circle class="spd" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.1"/>';
    });
    s += '</svg>';
    s += '<div class="spaxis"><span>' + months[0].name + '</span><span>' + months[months.length - 1].name + '</span></div>';
    return s;
  }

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

    var months = P.yearMonths();
    var tk = P.todayKey();
    var totalLogged = 0;
    months.forEach(function (m) {
      m.st = P.monthStats(m.ym, m.from, m.to);
      totalLogged += m.st.logged;
    });

    var h = '<header class="hd"><div class="hmain"><div class="htext">' +
      '<p class="k">السنة</p><h1>الحكاية من أولها</h1>' +
      '<p class="hsub">' + P.ar(52) + ' أسبوع من ' + P.ar(start.getDate()) + ' ' + P.AM[start.getMonth()] + '</p>' +
      '</div></div></header>';

    /* 1 · the map: every day is one small cell */
    h += '<section class="blk"><div class="mhead"><h2>خريطة السنة</h2>' +
      '<span class="mcount"><b data-count="' + totalLogged + '">' + P.ar(totalLogged) + '</b> يوم مسجل</span></div>';
    h += yearMap(months, tk);
    h += '<p class="fine">كل مربع يوم. لونه من مزاجك، ولو مفيش مزاج بيغمق على قد اللي عملته. المربع اللي حواليه خط هو النهاردة.</p></section>';

    /* 2 · three numbers a month */
    h += '<section class="blk"><h2>الشهور</h2><div class="mtab">' +
      '<div class="mhrow"><span class="mr-n">الشهر</span><span class="mr-v">يوم</span>' +
      '<span class="mr-v">مزاج</span><span class="mr-v">إنجاز</span></div>';
    months.forEach(function (m) {
      var st = m.st;
      h += '<a class="mrow2" href="#/month/' + m.ym + '">' +
        '<span class="mr-n">' + m.name + '</span>' +
        '<span class="mr-v"><b>' + P.ar(st.logged) + '</b></span>' +
        '<span class="mr-v"><b>' + (st.moodN ? P.ar(st.mood.toFixed(1)) : '·') + '</b></span>' +
        '<span class="mr-v"><b>' + (st.logged ? P.ar(Math.round(st.done * 100)) + '%' : '·') + '</b></span>' +
        '</a>';
    });
    h += '</div><p class="fine">مزاج = متوسط من ٥. إنجاز = المهام والعادات اللي عملتها على كل اللي كان مخطط، والمهمة النص بنص.</p></section>';

    /* 3 · one trend, nothing else */
    h += '<section class="blk"><h2>المزاج شهر بشهر</h2>' + spark(months) +
      '<p class="fine">متوسط كل شهر على مقياس ٥. الشهور اللي مفيش فيها مزاج مش بتتحسب.</p></section>';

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
