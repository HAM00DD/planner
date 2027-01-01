/* screens: today, the daily entry, week */
(function (P) {
  'use strict';

  /* a full task is 1, a half task is 0.5, a habit is 1 */
  function dayStats(k) {
    var d = P.day(k), total = 0;
    (d.l || []).forEach(function (x) { if (x.t && x.t.trim()) total++; });
    (d.h || []).forEach(function (x) { total++; });
    return { done: P.pts(k), total: total };
  }
  P.dayStats = dayStats;

  /* the counter beside حاجات النهاردة counts only what that list holds:
     tasks with a text, halves at half - the habits have their own section */
  function listStats(k) {
    var d = P.day(k);
    return { done: P.taskPts(d), total: P.taskCount(d) };
  }
  P.listStats = listStats;

  function moodRow(k) {
    var day = P.day(k);
    var h = '<div class="moodbar">';
    h += '<div class="mrow stack"><span class="mlab">مزاجك</span><div class="moods">';
    P.MOODS.forEach(function (m, i) {
      var v = i + 1;
      h += '<button type="button" class="mood' + (day.mo === v ? ' on' : '') + '" data-act="mood" data-k="' + k + '" data-v="' + v +
        '" style="--mc:' + m.c + ';--mfg:' + m.fg + '" aria-label="' + P.esc(m.k) + '" aria-pressed="' + (day.mo === v) + '">' +
        '<i class="mf">' + P.face(m.f) + '</i><span>' + P.esc(m.k) + '</span></button>';
    });
    h += '</div></div>';
    h += '<div class="mrow"><span class="mlab">طاقتك</span><div class="echips">';
    P.ENERGIES.forEach(function (m, i) {
      var v = i + 1;
      h += '<button type="button" class="echip' + (day.en === v ? ' on' : '') + '" data-act="energy" data-k="' + k + '" data-v="' + v + '">' +
        P.esc(m.k) + '</button>';
    });
    h += '</div></div></div>';
    return h;
  }
  P.moodRow = moodRow;

  /* "أنا فين في ده": three states, one tap, tap again to clear */
  function whereRow(k) {
    var day = P.day(k);
    var h = '<div class="whgrid">';
    P.WHERES.forEach(function (w, i) {
      var v = i + 1;
      h += '<button type="button" class="wh' + (day.wh === v ? ' on' : '') + '" data-act="wh" data-k="' + k + '" data-v="' + v +
        '" aria-pressed="' + (day.wh === v) + '"><span>' + P.esc(w.k) + '</span></button>';
    });
    return h + '</div>';
  }
  P.whereRow = whereRow;

  /* the habits he set, one tap each, plus a rest day */
  function habitPills(k) {
    var day = P.day(k);
    var hb = '<div class="habits">';
    P.state.habits.forEach(function (x, i) {
      var on = !!day.h[i];
      hb += '<button type="button" class="pill' + (on ? ' on' : '') + '" data-tg="days.' + k + '.h.' + i + '" aria-pressed="' + on + '">' +
        '<i class="pd"></i><span>' + P.esc(x.t || 'عادة') + '</span></button>';
    });
    hb += '<button type="button" class="pill rest' + (day.rest ? ' on' : '') + '" data-tg="days.' + k + '.rest">راحة</button>';
    hb += '</div>';
    return hb;
  }
  P.habitPills = habitPills;

  /* ---------------- today ---------------- */
  P.screens.today = function (r) {
    var key = r.a || P.todayKey();
    var d = P.parse(key), n = P.weekNo(key), w = P.week(n), day = P.day(key);
    var isT = key === P.todayKey();
    var st = dayStats(key), ls = listStats(key);
    var prev = P.ymd(P.addDays(d, -1)), next = P.ymd(P.addDays(d, 1));

    var h = '<div class="screen" data-swipe data-prev="#/today/' + prev + '" data-next="#/today/' + next + '" data-pull="1">';
    h += '<div id="pullhint" class="pullhint"></div>';

    h += '<header class="hd">' +
      '<div class="hmain"><div class="htext">' +
      '<p class="k">' + (isT ? 'النهاردة' : 'يوم') + '</p>' +
      '<h1>' + P.AD[d.getDay()] + ' <b>' + P.ar(d.getDate()) + '</b> ' + P.AM[d.getMonth()] + '</h1>' +
      '</div></div>' +
      '<div class="side"><div class="ringbox" data-daycount="' + key + '">' + P.ring(st.done, st.total) + '</div></div>' +
      '</header>';

    if (!isT) {
      h += '<div class="crumbs"><a href="#/today">النهاردة</a><span>·</span><a href="#/week/' + n + '">أسبوع ' + P.ar(n) + '</a></div>';
    }

    /* yesterday leftovers, discoverable without the gesture */
    var yk = P.ymd(P.addDays(d, -1)), yd = P.dayPeek(yk), left = 0;
    if (yd) (yd.l || []).forEach(function (x) { if (x.t && x.t.trim() && !x.d) left++; });
    if (left && isT) {
      h += '<button type="button" class="carry" data-act="carry"><span>' + P.ar(left) + ' من امبارح لسه</span><em>انقلهم</em></button>';
    }

    /* one tap into the daily entry */
    h += P.logCard(key);

    h += moodRow(key);

    /* today */
    var items = '';
    day.l.forEach(function (it, i) {
      items += P.line({ path: 'days.' + key + '.l.' + i, ph: i === 0 ? 'أول حاجة' : (i === 1 ? 'تاني حاجة' : 'تالت حاجة'), list: 'days.' + key + '.l', i: i });
    });
    h += '<section class="blk main">' +
      '<div class="mhead"><h2>حاجات النهاردة</h2>' + (ls.total ? '<span class="mcount"><b>' + P.num(ls.done) + '</b><span class="mtot"> من ' + P.ar(ls.total) + '</span></span>' : '') + '</div>' +
      '<ul class="lines grow" data-dd="days.' + key + '.l">' + items + '</ul>' +
      '<button type="button" class="addbtn" data-act="addto" data-path="days.' + key + '.l" data-ph="حاجة كمان"><i>' + P.icon.plus + '</i>حاجة كمان</button>' +
      '<p class="fine">دوس على الدايرة: خلصت تمام، وبعدها نص، وبعدها لسه - ولو لسه بتسألك تنقلها فين.</p>' +
      '</section>';

    /* habits */
    h += P.sec('today-habits', 'العادات', habitPills(key), { closed: false });

    /* something good */
    h += '<section class="blk">' +
      '<div class="fld one"><span class="lab">حاجة عدت حلو</span>' +
      P.tx('days.' + key + '.right', day.right, 'ولو صغيرة') + '</div>' +
      '</section>';

    /* the week's three */
    var focusBody = '<ul class="lines compact">' +
      P.line({ path: 'weeks.' + n + '.focus.0', ph: 'أهم حاجة الأسبوع', lp: true }) +
      P.line({ path: 'weeks.' + n + '.focus.1', ph: 'التانية' }) +
      P.line({ path: 'weeks.' + n + '.focus.2', ph: 'التالتة' }) + '</ul>';
    var focusSec = P.sec('today-focus', '٣ حاجات مهمة الأسبوع ده', focusBody, { cls: 'soft', closed: true });
    h += focusSec;

    h += '</div>';

    P._after = function () {
      P.countUp(document);
    };
    return h;
  };

  /* ---------------- the daily entry: under a minute ---------------- */
  P.screens.log = function (r) {
    var key = r.a || P.todayKey();
    var isT = key === P.todayKey();
    var day = P.day(key);

    var h = '<div class="screen log">';
    h += P.head({
      kicker: isT ? 'النهاردة' : P.dayLabel(key),
      title: 'اليوم في دقيقة',
      sub: 'كل حاجة اختيارية. اللي تعمله بس هو اللي هيتسجل.',
      back: true
    });

    h += '<section class="blk">' + moodRow(key) + '</section>';

    h += P.sec('log-where', 'أنا فين في ده',
      whereRow(key) + '<p class="fine">دي مش درجة. دي وصف ليومك.</p>', { closed: false });

    h += P.sec('log-habits', 'العادات', habitPills(key), { closed: false });

    h += P.sec('log-note', 'سطر عن اليوم',
      '<label class="fld area"><span></span>' +
      '<textarea data-in="days.' + key + '.note" rows="2" placeholder="سطر واحد، ولو كلمة">' + P.esc(day.note || '') + '</textarea></label>', { closed: false });

    /* the finish button rides above the tab bar, so it is always in reach */
    h += '<div class="donegap"></div>';
    h += '</div>';
    h += '<div class="donebar"><button type="button" class="donebtn" data-act="go" data-href="#/today/' + key + '">خلصت</button></div>';
    return h;
  };

  /* ---------------- week ---------------- */
  P.screens.week = function (r) {
    var n = +r.a || P.weekNo(P.todayKey());
    if (n < 1) n = 1;
    var w = P.week(n), ws = P.weekStart(n), tk = P.todayKey();
    var we = P.addDays(ws, 6);

    var h = '<div class="screen" data-swipe data-prev="#/week/' + (n - 1) + '" data-next="#/week/' + (n + 1) + '">';
    h += '<header class="hd"><div class="hmain"><div class="htext">' +
      '<p class="k">أسبوع ' + P.ar(n) + '</p>' +
      '<h1>من ' + P.ar(ws.getDate()) + ' ' + P.AM[ws.getMonth()] + '</h1>' +
      '<p class="hsub">لـ ' + P.ar(we.getDate()) + ' ' + P.AM[we.getMonth()] + '</p>' +
      '</div></div>' +
      '<div class="side"><div class="arrows">' +
      '<button type="button" data-act="go" data-href="#/week/' + (n - 1) + '" aria-label="الأسبوع اللي فات">›</button>' +
      '<button type="button" data-act="go" data-href="#/week/' + (n + 1) + '" aria-label="الأسبوع الجاي">‹</button>' +
      '</div></div></header>';

    /* carry */
    h += P.sec('w-carry', 'جاي من الأسبوع اللي فات',
      P.lines('weeks.' + n + '.carry', Math.max(3, w.carry.length), 'حاجة كملتها', { dd: true }),
      { closed: w.carry.every(function (x) { return !x.t; }) });

    /* three that matter — draggable */
    h += P.sec('w-focus', '٣ حاجات مهمة الأسبوع ده',
      '<ul class="lines" data-dd="weeks.' + n + '.focus">' +
      w.focus.map(function (it, i) {
        return P.line({ path: 'weeks.' + n + '.focus.' + i, ph: i === 0 ? 'الأهم' : 'وبعدين', grip: true, list: 'weeks.' + n + '.focus', i: i });
      }).join('') + '</ul>' +
      '<p class="fine">اسحب من المقبض عشان ترتبهم.</p>');

    /* the seven days */
    var daysHtml = '';
    for (var i = 0; i < 7; i++) {
      var k = P.ymd(P.addDays(ws, i));
      var day = P.day(k);
      var st = dayStats(k);
      var any = day.l.some(function (x) { return x.t && x.t.trim(); }) || day.mo || day.en || day.wh || (day.note || '').trim();
      var isToday = k === tk;
      var open = isToday || any;
      daysHtml += '<div class="daycard' + (isToday ? ' now' : '') + (open ? '' : ' closed') + '" data-dd="days.' + k + '.l" data-moodcell="' + k + '">' +
        '<button type="button" class="dhead" data-act="sec" data-sec="dc.' + k + '" aria-expanded="' + open + '">' +
        '<span class="dname">' + P.SD[i] + ' <b>' + P.ar(P.parse(k).getDate()) + '</b></span>' +
        '<span class="ddots">' +
        (day.mo ? '<i class="md" style="background:' + P.MOODS[day.mo - 1].c + '"></i>' : '') +
        (st.done || isToday ? '<i class="pd' + (st.done ? ' on' : '') + '">' + P.num(st.done) + '</i>' : '') +
        '</span>' +
        '<i class="chev"></i></button>' +
        '<div class="dbody"' + (open ? '' : ' hidden') + '>' +
        '<ul class="lines" data-dd="days.' + k + '.l">' +
        day.l.map(function (it, j) {
          return P.line({ path: 'days.' + k + '.l.' + j, ph: 'حاجة', grip: true, list: 'days.' + k + '.l', i: j, cls: 'sm' });
        }).join('') + '</ul>' +
        '<a class="dlink" href="#/log/' + k + '">سجّل اليوم</a>' +
        '<a class="dlink" href="#/today/' + k + '">افتح اليوم</a>' +
        '</div></div>';
    }
    h += P.sec('w-days', 'الأيام', '<div class="daycards">' + daysHtml + '</div><p class="fine">اسحب أي حاجة من المقبض وحطها على يوم تاني.</p>');

    /* brain dump */
    var dump = '<p class="sub">أول ٣ أعملهم الأول</p>' + P.plains('weeks.' + n + '.dump.first', Math.max(3, w.dump.first.length), 'حاجة في دماغك') +
      '<p class="sub">بعدين</p>' + P.plains('weeks.' + n + '.dump.later', Math.max(3, w.dump.later.length), 'حاجة تانية') +
      '<p class="sub">مؤجل</p>' + P.plains('weeks.' + n + '.dump.parked', Math.max(3, w.dump.parked.length), 'بعدين خالص') +
      '<p class="sub">مش بتاعي، سيبه</p>' + P.plains('weeks.' + n + '.dump.letgo', Math.max(3, w.dump.letgo.length), 'مش شغلك');
    h += P.sec('w-dump', 'تفريغ الدماغ', dump, { closed: true });

    h += P.sec('w-appts', 'مواعيد الأسبوع', P.list('weeks.' + n + '.appts', 'ميعاد', 'زود ميعاد'), { closed: true });
    h += P.sec('w-dont', 'متنساش', P.list('weeks.' + n + '.dont', 'حاجة متتنسيش', 'زود'), { closed: true });
    h += P.sec('w-waiting', 'مستني حاجة', P.list('weeks.' + n + '.waiting', 'من مين أو إيه', 'زود'), { closed: true });
    h += P.sec('w-next', 'أول حاجة الأسبوع الجاي',
      P.field('', 'weeks.' + n + '.next', w.next, 'حاجة واحدة'), { closed: true });

    h += '</div>';
    P._after = function () { P.countUp(document); };
    return h;
  };
})(window.P);
