/* screens: month, year */
(function (P) {
  'use strict';

  P.screens.month = function (r) {
    var ym = r.a || P.ym(new Date());
    var p = ym.split('-'), y = +p[0], mo = +p[1] - 1;
    var m = P.month(ym);
    var first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0);
    var days = last.getDate(), off = (first.getDay() + 1) % 7;
    var prev = P.ym(new Date(y, mo - 1, 1)), nxt = P.ym(new Date(y, mo + 1, 1));
    var tk = P.todayKey();
    var rest = 0, i, k;

    var h = P.head('الشهر', P.AM[mo] + ' <b>' + P.ar(y) + '</b>', P.arrows('#/month/' + prev, '#/month/' + nxt));

    h += '<div class="cal"><div class="calh">';
    for (i = 0; i < 7; i++) h += '<span>' + P.SD[i] + '</span>';
    h += '</div><div class="calg">';
    for (i = 0; i < off; i++) h += '<div class="cell out"></div>';
    for (i = 1; i <= days; i++) {
      k = P.ymd(new Date(y, mo, i));
      var lv = P.level(k);
      if (lv === 'rest') rest++;
      h += '<a class="cell' + (lv === 'rest' ? ' rest' : lv ? ' l' + lv : '') + (k === tk ? ' now' : '') +
        '" href="#/today/' + k + '"><span>' + P.ar(i) + '</span><i></i></a>';
    }
    h += '</div></div>';

    h += '<p class="note">' + (rest ? 'راحة الشهر: ' + P.ar(rest) + ' من ٢' : 'الراحة جزء من الخطة. عندك ٢ كل شهر.') + '</p>';

    h += '<section class="blk">' +
      P.field('نية الشهر', 'months.' + ym + '.intent', m.intent) + '</section>';

    h += '<section class="blk"><h2>٣ أهداف للشهر</h2><ul class="lines">' +
      P.plainRows('months.' + ym + '.goals', m.goals, 3) + '</ul></section>';

    h += '<section class="blk"><h2>مواعيد وحاجات مهمة</h2>' +
      P.editList('months.' + ym + '.dates', m.dates, 'ميعاد أو حاجة', 'زود', 'add-mdate') + '</section>';

    h += '<section class="blk"><h2>متابعة العادات</h2><div class="ht">';
    P.state.habits.forEach(function (hb, hi) {
      h += '<div class="htrow"><div class="htname">' + P.esc(hb.t || 'عادة') + '</div><div class="htcells">';
      for (i = 1; i <= days; i++) {
        k = P.ymd(new Date(y, mo, i));
        var on = !!(P.state.days[k] && P.state.days[k].h && P.state.days[k].h[hi]);
        h += '<button type="button" class="htc' + (on ? ' on' : '') + '" data-act="tg" data-tg="days.' + k + '.h.' + hi +
          '" aria-label="' + P.ar(i) + '">' + P.ar(i) + '</button>';
      }
      h += '</div></div>';
    });
    h += '</div></section>';

    h += '<section class="blk">' + P.field('حاجة خلصتها الشهر ده', 'months.' + ym + '.done', m.done) +
      P.field('فلوس الشهر', 'months.' + ym + '.money', m.money) + '</section>';

    h += '<section class="blk"><h2>مراجعة الشهر</h2>' +
      P.field('اللي مشي حلو', 'months.' + ym + '.review.good', m.review.good) +
      P.field('اللي كان صعب', 'months.' + ym + '.review.hard', m.review.hard) +
      P.field('خطوة الشهر الجاي', 'months.' + ym + '.review.next', m.review.next) + '</section>';

    h += '<section class="blk"><h2>مؤجل / يوم من الأيام</h2>' +
      P.editList('parked', P.state.parked, 'حاجة مؤجلة', 'زود', 'add-parked') + '</section>';
    return h;
  };

  /* ---------- year ---------- */
  P.screens.year = function () {
    var start = P.weekStart(1), groups = [], cur = null, n, i, k;
    var curWeek = P.weekNo(P.todayKey());
    for (n = 1; n <= 52; n++) {
      var wk = P.addDays(start, 7 * (n - 1));
      var label = P.AM[wk.getMonth()];
      if (!cur || cur.label !== label) { cur = { label: label, ym: P.ym(wk), weeks: [] }; groups.push(cur); }
      var done = 0;
      for (i = 0; i < 7; i++) {
        k = P.ymd(P.addDays(wk, i));
        var s = P.score(k);
        if (s > 0 || s === -1) done++;
      }
      cur.weeks.push({ n: n, done: done });
    }

    var h = P.head('السنة', 'الحكاية من أولها', '<span class="chip">' + P.ar(52) + ' أسبوع</span>');
    h += '<p class="lead">كل أسبوع بيزهر لوحده. مفيش حاجة بتفوت، ومفيش حاجة بتترجع من الأول.</p>';
    h += '<div class="garden">';
    groups.forEach(function (g) {
      h += '<div class="mg"><p class="ml">' + g.label + '</p><div class="mf">';
      g.weeks.forEach(function (w) {
        h += P.flower(Math.min(6, Math.round(w.done / 7 * 5) + (w.done >= 7 ? 1 : 0)), w.n === curWeek);
      });
      h += '</div>';
      var line = (P.state.months[g.ym] || {}).done;
      if (line && line.trim()) h += '<p class="mt">' + P.esc(line) + '</p>';
      h += '</div>';
    });
    h += '</div>';

    h += '<section class="blk"><h2>أنا فين</h2>' +
      P.field('بدأت من', 'setup.startAt', P.setup().startAt) +
      P.field('وصلت لـ', 'setup.nowAt', P.setup().nowAt) + '</section>';
    h += '<section class="blk io">' +
      '<button type="button" data-act="go" data-href="#/m/review">مراجعة السنة</button>' +
      '<button type="button" data-act="go" data-href="#/m/setup">إعداد السنة</button></section>';
    return h;
  };
})(window.P);
