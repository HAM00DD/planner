/* screens: shared pieces, today, week */
(function (P) {
  'use strict';
  var CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.6 10.4l3.5 3.6 7.3-8"/></svg>';

  P.row = function (base, item, ph) {
    item = item || { t: '', d: false };
    return '<li class="ln' + (item.d ? ' done' : '') + '">' +
      '<button type="button" class="tk' + (item.d ? ' on' : '') + '" data-act="tg" data-tg="' + base + '.d" aria-label="علّم">' +
      '<i>' + CHECK + '</i></button>' +
      '<input type="text" data-in="' + base + '.t" value="' + P.esc(item.t) + '" placeholder="' + P.esc(ph || '') + '" autocomplete="off" enterkeyhint="done">' +
      '</li>';
  };
  P.rows = function (base, items, n, ph) {
    var h = '';
    for (var i = 0; i < n; i++) h += P.row(base + '.' + i, items[i], ph);
    return h;
  };
  P.plain = function (base, item, ph) {
    item = item || { t: '' };
    return '<li class="ln"><input type="text" data-in="' + base + '.t" value="' + P.esc(item.t) + '" placeholder="' + P.esc(ph || '') + '" autocomplete="off"></li>';
  };
  P.plainRows = function (base, items, n, ph) {
    var h = '';
    for (var i = 0; i < n; i++) h += P.plain(base + '.' + i, items[i], ph);
    return h;
  };
  P.field = function (label, path, val, ph) {
    return '<label class="fld"><span>' + P.esc(label) + '</span>' +
      '<input type="text" data-in="' + path + '" value="' + P.esc(val || '') + '" placeholder="' + P.esc(ph || '') + '" autocomplete="off"></label>';
  };
  P.area = function (label, path, val, ph) {
    return '<label class="fld area"><span>' + P.esc(label) + '</span>' +
      '<textarea data-in="' + path + '" rows="3" placeholder="' + P.esc(ph || '') + '">' + P.esc(val || '') + '</textarea></label>';
  };
  P.editList = function (path, items, ph, addPh, id) {
    var h = '<ul class="plist">';
    items.forEach(function (it, i) {
      h += '<li class="pitem"><input type="text" data-in="' + path + '.' + i + '.t" value="' + P.esc(it.t) + '" placeholder="' + P.esc(ph) + '" autocomplete="off">' +
        '<button type="button" class="del" data-act="del" data-path="' + path + '" data-i="' + i + '" aria-label="شيل">×</button></li>';
    });
    h += '</ul>';
    if (addPh) {
      h += '<div class="addrow"><input id="' + id + '" placeholder="' + P.esc(addPh) + '" autocomplete="off">' +
        '<button type="button" class="plus" data-act="add" data-path="' + path + '" data-from="#' + id + '" aria-label="زود">+</button></div>';
    }
    return h;
  };
  P.head = function (kicker, title, side) {
    return '<header class="hd"><div><p class="k">' + kicker + '</p><h1>' + title + '</h1></div>' +
      '<div class="side">' + (side || '') + '</div></header>';
  };
  P.arrows = function (backHref, fwdHref) {
    return '<div class="arrows">' +
      '<button type="button" data-act="go" data-href="' + backHref + '" aria-label="اللي فات">‹</button>' +
      '<button type="button" data-act="go" data-href="' + fwdHref + '" aria-label="الجاي">›</button></div>';
  };

  /* ---------- today ---------- */
  P.screens.today = function (r) {
    var key = r.a || P.todayKey();
    var d = P.parse(key), n = P.weekNo(key), w = P.week(n), day = P.day(key);
    var isT = key === P.todayKey();
    var h = P.head(isT ? 'النهاردة' : 'يوم', P.AD[d.getDay()] + ' <b>' + P.ar(d.getDate()) + '</b> ' + P.AM[d.getMonth()],
      P.flower(0) + '<a class="chip" href="#/week">أسبوع ' + P.ar(n) + '</a>');
    if (!isT) h += '<p class="lead"><a href="#/today">رجوع للنهاردة</a></p>';
    h += '<section class="blk"><h2>٣ حاجات مهمة الأسبوع ده</h2><ul class="lines">' +
      P.rows('weeks.' + n + '.focus', w.focus, 3) + '</ul></section>';
    h += '<section class="blk"><h2>النهاردة</h2><ul class="lines">' +
      P.rows('days.' + key + '.l', day.l, 3) + '</ul></section>';
    h += '<section class="blk habits">';
    P.state.habits.forEach(function (hb, i) {
      h += '<button type="button" class="pill' + (day.h[i] ? ' on' : '') + '" data-act="tg" data-tg="days.' + key + '.h.' + i + '">' +
        P.esc(hb.t || 'عادة') + '</button>';
    });
    h += '<button type="button" class="pill rest' + (day.rest ? ' on' : '') + '" data-act="tg" data-tg="days.' + key + '.rest">راحة</button>';
    h += '</section>';
    h += '<section class="blk"><div class="fld"><span>حاجة عدت حلو</span>' +
      '<input type="text" data-in="days.' + key + '.right" value="' + P.esc(day.right) + '" autocomplete="off"></div></section>';
    return h;
  };

  /* ---------- week ---------- */
  P.screens.week = function (r) {
    var n = +r.a || P.weekNo(P.todayKey());
    if (n < 1) n = 1;
    var w = P.week(n), ws = P.weekStart(n), tk = P.todayKey();
    var h = P.head('أسبوع ' + P.ar(n), 'من ' + P.dateLabel(ws), P.arrows('#/week/' + (n - 1), '#/week/' + (n + 1)));

    h += '<section class="blk"><h2>جاي من الأسبوع اللي فات</h2><ul class="lines">' +
      P.rows('weeks.' + n + '.carry', w.carry, 3) + '</ul></section>';

    h += '<section class="blk"><h2>٣ حاجات مهمة الأسبوع ده</h2><ul class="lines">' +
      P.rows('weeks.' + n + '.focus', w.focus, 3) + '</ul></section>';

    h += '<section class="blk"><h2>الأيام</h2><div class="strip">';
    for (var i = 0; i < 7; i++) {
      var k = P.ymd(P.addDays(ws, i)), lv = P.level(k);
      h += '<a class="dc' + (lv ? ' l' + lv : '') + (lv === 'rest' ? ' rest' : '') + (k === tk ? ' now' : '') +
        '" href="#/today/' + k + '"><span>' + P.SD[i] + '</span><i></i></a>';
    }
    h += '</div></section>';

    h += '<section class="blk"><h2>تفريغ الدماغ</h2>' +
      '<p class="sub">أول ٣ أعملهم الأول</p><ul class="lines">' + P.plainRows('weeks.' + n + '.dump.first', w.dump.first, 3) + '</ul>' +
      '<p class="sub">بعدين</p><ul class="lines">' + P.plainRows('weeks.' + n + '.dump.later', w.dump.later, 3) + '</ul>' +
      '<p class="sub">مؤجل</p><ul class="lines">' + P.plainRows('weeks.' + n + '.dump.parked', w.dump.parked, 3) + '</ul>' +
      '<p class="sub">مش بتاعي، سيبه</p><ul class="lines">' + P.plainRows('weeks.' + n + '.dump.letgo', w.dump.letgo, 3) + '</ul></section>';

    h += '<section class="blk"><h2>مواعيد الأسبوع</h2>' + P.editList('weeks.' + n + '.appts', w.appts, 'ميعاد', 'زود ميعاد', 'add-appt') + '</section>';
    h += '<section class="blk"><h2>متنساش</h2>' + P.editList('weeks.' + n + '.dont', w.dont, 'حاجة متتنسيش', 'زود', 'add-dont') + '</section>';
    h += '<section class="blk"><h2>مستني حاجة</h2>' + P.editList('weeks.' + n + '.waiting', w.waiting, 'من مين أو إيه', 'زود', 'add-wait') + '</section>';
    h += '<section class="blk"><h2>أول حاجة الأسبوع الجاي</h2><ul class="lines">' +
      '<li class="ln"><input type="text" data-in="weeks.' + n + '.next" value="' + P.esc(w.next) + '" placeholder="حاجة واحدة" autocomplete="off"></li></ul></section>';
    return h;
  };
})(window.P);
