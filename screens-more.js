/* screens: more, setup, habits, wins, lists, review, backup, settings, everything */
(function (P) {
  'use strict';

  /* ---------------- search over everything he wrote ---------------- */
  var SEARCHIC = '<svg class="sic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4"/><path d="M15.6 15.6l4.4 4.4"/></svg>';

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .toLowerCase().trim();
  }
  P.norm = norm;

  var IDX = null, IDXv = -1;
  P.index = function () {
    if (IDX && IDXv === P._v) return IDX;
    IDXv = P._v;
    var S = P.state, out = [];
    function add(t, where, href, ts, kind) {
      if (!t || !String(t).trim()) return;
      out.push({ t: String(t).trim(), w: where, h: href, ts: ts || 0, k: kind || '' });
    }
    Object.keys(S.days).forEach(function (k) {
      var d = S.days[k], ts = P.ts(k), lbl = P.dayLabel(k);
      (d.l || []).forEach(function (it) { add(it.t, lbl, '#/today/' + k, ts, 'day'); });
      (d.extra || []).forEach(function (it) { add(it.t, lbl, '#/today/' + k, ts, 'day'); });
      add(d.right, 'حاجة عدت حلو · ' + lbl, '#/today/' + k, ts + 1, 'day');
    });
    Object.keys(S.weeks).forEach(function (n) {
      var w = S.weeks[n], ws = P.weekStart(+n), ts = ws.getTime(), lbl = 'أسبوع ' + P.ar(n);
      (w.focus || []).forEach(function (it) { add(it.t, lbl, '#/week/' + n, ts, 'week'); });
      (w.carry || []).forEach(function (it) { add(it.t, lbl, '#/week/' + n, ts, 'week'); });
      ['first', 'later', 'parked', 'letgo'].forEach(function (g) {
        (w.dump[g] || []).forEach(function (it) { add(it.t, lbl + ' · تفريغ الدماغ', '#/week/' + n, ts, 'week'); });
      });
      (w.appts || []).forEach(function (it) { add(it.t, lbl + ' · مواعيد', '#/week/' + n, ts + 2, 'week'); });
      (w.dont || []).forEach(function (it) { add(it.t, lbl + ' · متنساش', '#/week/' + n, ts + 2, 'week'); });
      (w.waiting || []).forEach(function (it) { add(it.t, lbl + ' · مستني', '#/week/' + n, ts + 2, 'week'); });
      add(w.next, lbl + ' · أول حاجة', '#/week/' + n, ts + 3, 'week');
    });
    Object.keys(S.months).forEach(function (ym) {
      var m = S.months[ym], ts = P.parse(ym + '-01').getTime(), lbl = P.monthName(ym);
      add(m.intent, lbl + ' · نية الشهر', '#/month/' + ym, ts, 'month');
      (m.goals || []).forEach(function (g) { add(g.t, lbl + ' · هدف', '#/month/' + ym, ts, 'month'); });
      (m.dates || []).forEach(function (it) { add(it.t, lbl + ' · ميعاد', '#/month/' + ym, ts + 2, 'month'); });
      add(m.done, lbl + ' · حاجة خلصتها', '#/month/' + ym, ts + 3, 'month');
      add(m.money, lbl + ' · فلوس', '#/month/' + ym, ts + 3, 'month');
      add(m.review.good, lbl + ' · مشي حلو', '#/month/' + ym, ts + 4, 'month');
      add(m.review.hard, lbl + ' · كان صعب', '#/month/' + ym, ts + 4, 'month');
      add(m.review.next, lbl + ' · خطوة الجاي', '#/month/' + ym, ts + 4, 'month');
    });
    var su = S.setup;
    add(su.vision, 'السنة دي ليه', '#/m/setup', 1, 'setup');
    add(su.letter, 'رسالة ليا في المستقبل', '#/m/setup', 1, 'setup');
    add(su.thriving, 'أنا كويس في', '#/m/setup', 1, 'setup');
    add(su.care, 'محتاج رعاية', '#/m/setup', 1, 'setup');
    add(su.low, 'خطوة لأضعف حاجة', '#/m/setup', 1, 'setup');
    add(su.startAt, 'أنا فين · بدأت من', '#/year', 1, 'setup');
    add(su.nowAt, 'أنا فين · وصلت لـ', '#/year', 1, 'setup');
    (su.dates || []).forEach(function (it) { add(it.t, 'مواعيد مهمة', '#/m/setup', 2, 'setup'); });
    (su.goals || []).forEach(function (g) {
      add(g.t, 'خريطة الأهداف', '#/m/setup', 2, 'setup');
      add(g.q1, 'هدف · ق١', '#/m/setup', 2, 'setup');
      add(g.q2, 'هدف · ق٢', '#/m/setup', 2, 'setup');
      add(g.q3, 'هدف · ق٣', '#/m/setup', 2, 'setup');
      add(g.q4, 'هدف · ق٤', '#/m/setup', 2, 'setup');
      add(g.first, 'هدف · أول خطوة', '#/m/setup', 2, 'setup');
    });
    (su.money || []).forEach(function (it) { add(it.t, 'فلوس السنة', '#/m/setup', 2, 'setup'); });
    (S.wins || []).forEach(function (w) {
      var d = new Date(w.at || 0);
      add(w.t, 'مكسب · ' + P.ar(d.getDate()) + ' ' + P.AM[d.getMonth()], '#/wins', w.at || 0, 'win');
    });
    var kit = S.kit;
    (kit.bucket || []).forEach(function (it) { add(it.t, 'قائمة الأمنيات', '#/m/bucket', it.at || 0, 'kit'); });
    (kit.books || []).forEach(function (it) { add(it.t, 'كتب قريتها', '#/m/books', it.at || 0, 'kit'); });
    (kit.media || []).forEach(function (it) { add(it.t, 'أفلام ومسلسلات', '#/m/media', it.at || 0, 'kit'); });
    (kit.notes2 || []).forEach(function (it) { add(it.t, 'ملاحظات', '#/m/notes', it.at || 0, 'kit'); });
    (kit.sites || []).forEach(function (it) { add(it.t, 'كلمات مواقع', '#/m/sites', it.at || 0, 'kit'); });
    add(kit.mind, 'صندوق الراحة', '#/m/reset', 1, 'kit');
    add(kit.mind2, 'صندوق الراحة · حاجة واحدة', '#/m/reset', 1, 'kit');
    add(kit.notes, 'ملاحظات', '#/m/notes', 1, 'kit');
    var rv = S.review;
    add(rv.best, 'مراجعة السنة · أحلى حاجة', '#/m/review', 2, 'review');
    add(rv.hard, 'مراجعة السنة · أصعب حاجة', '#/m/review', 2, 'review');
    add(rv.learn, 'مراجعة السنة · اتعلمته', '#/m/review', 2, 'review');
    add(rv.next, 'مراجعة السنة · بداية الجاية', '#/m/review', 2, 'review');
    add(rv.reply, 'مراجعة السنة · رد على نفسك', '#/m/review', 2, 'review');
    out.sort(function (a, b) { return b.ts - a.ts; });
    IDX = out;
    return out;
  };
  P.dropIndex = function () { IDX = null; };

  function results(q, limit) {
    var nq = norm(q);
    if (!nq) return [];
    var all = P.index(), hits = [];
    for (var i = 0; i < all.length && hits.length < (limit || 60); i++) {
      if (norm(all[i].t).indexOf(nq) >= 0) hits.push(all[i]);
    }
    return hits;
  }
  P.search = results;

  function resultRow(it) {
    return '<a class="rrow" href="' + it.h + '"><span class="rt">' + P.esc(it.t) + '</span><span class="rw">' + P.esc(it.w) + '</span></a>';
  }

  /* ---------------- more ---------------- */
  P.screens.more = function () {
    var h = '<header class="hd"><div class="hmain"><div class="htext"><p class="k">المزيد</p><h1>كل حاجة تانية</h1></div></div>' +
      '<div class="side"><a class="chip" href="#/m/settings">إعدادات</a></div></header>';

    h += '<label class="searchbar">' + SEARCHIC +
      '<input id="msearch" type="search" placeholder="دوّر على أي حاجة كتبتها" autocomplete="off"></label>';
    h += '<div id="mres" hidden></div>';

    var rows = function (list) {
      var s = '<ul class="mlist">';
      list.forEach(function (it) {
        s += '<li><a href="' + it[2] + '"><div class="mtxt"><span>' + P.esc(it[0]) + '</span>' +
          (it[1] ? '<em>' + P.esc(it[1]) + '</em>' : '') + '</div><i>‹</i></a></li>';
      });
      return s + '</ul>';
    };

    h += '<div id="mlist">';
    h += P.sec('more-every', 'كل يوم', rows([
      ['المكاسب', 'كل حاجة عملتها، بوسوم تفلتر بيها', '#/wins'],
      ['كل اللي كتبته', 'كل كلمة في السنة، الأحدث الأول', '#/all']
    ]));
    h += P.sec('more-year', 'السنة', rows([
      ['إعداد السنة', 'السنة دي ليه، عجلة الحياة، رسالة للمستقبل، خريطة الأهداف', '#/m/setup'],
      ['مراجعة السنة', 'السنة في مراجعة، وبداية الجاية، ورد على نفسك', '#/m/review'],
      ['العادات', 'خمسة بالكتير، ولكل واحدة نسخة صغيرة', '#/m/habits']
    ]));
    h += P.sec('more-lists', 'قوائم', rows([
      ['قائمة الأمنيات', 'حاجات نفسك تعملها', '#/m/bucket'],
      ['كتب قريتها', '', '#/m/books'],
      ['أفلام ومسلسلات وبودكاست', '', '#/m/media'],
      ['ملاحظات', '', '#/m/notes'],
      ['كلمات مواقع', 'أسماء المواقع بس، من غير باسوردات', '#/m/sites']
    ]), { closed: true });
    h += P.sec('more-calm', 'راحة', rows([
      ['صندوق الراحة الذهني', 'لما الدنيا تبقى كتير', '#/m/reset']
    ]), { closed: true });
    h += P.sec('more-device', 'على الجهاز', rows([
      ['الإعدادات', 'الشكل، الاهتزاز، نسخة، والبداية من جديد', '#/m/settings'],
      ['نسخة احتياطية', 'صدّر ملف أو استورد ملف', '#/m/backup']
    ]));
    h += '</div>';

    h += '<p class="fine end">كل حاجة على جهازك. مفيش حساب، مفيش سيرفر، ومفيش حاجة بتطلع من التليفون.</p>';

    P._after = function () {
      var inp = document.getElementById('msearch');
      if (!inp) return;
      var list = document.getElementById('mlist'), res = document.getElementById('mres'), t = 0;
      inp.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var q = inp.value.trim();
          if (!q) { res.hidden = true; res.innerHTML = ''; list.hidden = false; return; }
          var hits = results(q, 60);
          res.hidden = false; list.hidden = true;
          res.innerHTML = '<p class="rhead">' + (hits.length ? P.ar(hits.length) + ' نتيجة' : 'مفيش حاجة بالكلمة دي') + '</p>' +
            hits.map(resultRow).join('');
        }, 110);
      });
    };
    return h;
  };

  /* ---------------- everything, newest first ---------------- */
  P.screens.all = function () {
    var all = P.index();
    var h = P.head({
      kicker: 'المزيد', title: 'كل اللي كتبته', back: true,
      sub: P.ar(all.length) + ' حاجة محفوظة'
    });
    h += '<label class="searchbar">' + SEARCHIC +
      '<input id="asearch" type="search" placeholder="فلتر" autocomplete="off"></label>';
    h += '<div id="alist">' + (all.length ? all.map(resultRow).join('') : '<p class="empty">لسه مفيش حاجة.</p>') + '</div>';
    P._after = function () {
      var inp = document.getElementById('asearch');
      if (!inp) return;
      var t = 0;
      inp.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var q = inp.value.trim();
          var rows = q ? results(q, 300) : P.index();
          document.getElementById('alist').innerHTML = rows.length ? rows.map(resultRow).join('') : '<p class="empty">مفيش حاجة بالكلمة دي.</p>';
        }, 110);
      });
    };
    return h;
  };

  /* ---------------- setup ---------------- */
  function setupScreen() {
    var s = P.setup();
    var h = P.head({ kicker: 'إعداد', title: 'السنة دي ليه', back: true });

    h += P.sec('su-vision', 'السنة دي ليه', P.area('', 'setup.vision', s.vision, 'اكتب بحريتك', 4), { closed: false });

    var wheel = '<div class="wheel">';
    P.WD.forEach(function (name, i) {
      var v = s.wheel[i] || 5;
      wheel += '<div class="wrow"><span>' + P.esc(name) + '</span>' +
        '<button type="button" class="wbtn" data-act="wheel" data-path="setup.wheel.' + i + '" data-d="-1" aria-label="أقل">−</button>' +
        '<b>' + P.ar(v) + '</b>' +
        '<button type="button" class="wbtn" data-act="wheel" data-path="setup.wheel.' + i + '" data-d="1" aria-label="أكتر">+</button></div>';
    });
    wheel += '</div><p class="sub">من ١ لـ ١٠، إنت فين دلوقتي في كل حاجة.</p>';
    h += P.sec('su-wheel', 'عجلة الحياة', wheel, { closed: true });

    h += P.sec('su-about', 'أنا فين في ده',
      P.field('كويس في', 'setup.thriving', s.thriving) +
      P.field('محتاج رعاية', 'setup.care', s.care) +
      P.field('خطوة لأضعف حاجة', 'setup.low', s.low), { closed: false });

    h += P.sec('su-letter', 'رسالة ليا في المستقبل', P.area('', 'setup.letter', s.letter, 'هتقراها آخر السنة', 4), { closed: true });

    h += P.sec('su-dates', 'مواعيد مهمة', P.list('setup.dates', 'ميعاد', 'زود ميعاد'), { closed: true });

    var goals = '';
    (s.goals || []).forEach(function (g, i) {
      var b = 'setup.goals.' + i;
      goals += '<div class="goal">' +
        '<div class="ghead">' + P.tx(b + '.t', g.t, 'الهدف') +
        '<button type="button" class="del" data-act="delitem" data-path="setup.goals" data-i="' + i + '" aria-label="شيل">×</button></div>' +
        '<div class="gq">' +
        P.field('ق١', b + '.q1', g.q1) + P.field('ق٢', b + '.q2', g.q2) +
        P.field('ق٣', b + '.q3', g.q3) + P.field('ق٤', b + '.q4', g.q4) + '</div>' +
        P.field('أول خطوة', b + '.first', g.first) + '</div>';
    });
    h += P.sec('su-goals', 'خريطة الأهداف', goals +
      '<button type="button" class="addbtn" data-act="addto" data-path="setup.goals" data-ph="هدف جديد"><i>' + P.icon.plus + '</i>هدف جديد</button>' +
      '<p class="fine">كل هدف متقسم على أربع أرباع، وأول خطوة واحدة.</p>', { closed: true });

    h += P.sec('su-money', 'فلوس السنة', P.list('setup.money', 'سطر', 'زود سطر'), { closed: true });
    return h;
  }

  /* ---------------- habits ---------------- */
  function habitsScreen() {
    var hs = P.state.habits;
    var h = P.head({ kicker: 'إعداد', title: 'العادات', back: true, sub: 'خمسة بالكتير، ولكل واحدة نسخة صغيرة' });
    h += '<ul class="hlist">';
    hs.forEach(function (hb, i) {
      h += '<li class="hbit"><div class="hrow"><input type="text" data-in="habits.' + i + '.t" value="' + P.esc(hb.t || '') + '" placeholder="اسم العادة" autocomplete="off" spellcheck="false">' +
        (hs.length > 1 ? '<button type="button" class="del" data-act="delhabit" data-i="' + i + '" aria-label="شيل">×</button>' : '') + '</div>' +
        '<input class="tiny" type="text" data-in="habits.' + i + '.tiny" value="' + P.esc(hb.tiny || '') + '" placeholder="النسخة الصغيرة لليوم الوحش" autocomplete="off" spellcheck="false"></li>';
    });
    h += '</ul>';
    if (hs.length < 5) h += '<button type="button" class="io-btn" data-act="addhabit">زود عادة</button>';
    h += '<p class="fine">دي اللي بتظهر في النهاردة وفي متابعة الشهر.</p>';
    return h;
  }

  /* ---------------- calm box ---------------- */
  function resetScreen() {
    var k = P.kit();
    var h = P.head({ kicker: 'راحة', title: 'صندوق الراحة الذهني', back: true, sub: 'خد نفس. مفيش حاجة لازم تتحل دلوقتي.' });
    h += P.sec('rs-1', 'إيه اللي في دماغك دلوقتي؟', P.area('', 'kit.mind', k.mind, 'اكتبها وخلاص', 4), { closed: false });
    h += P.sec('rs-2', 'حاجة واحدة بس هتعملها بعد كده', P.area('', 'kit.mind2', k.mind2, 'حاجة صغيرة', 3), { closed: false });
    return h;
  }

  /* ---------------- wins ---------------- */
  P.screens.wins = function () {
    var w = P.state.wins;
    var tags = {};
    w.forEach(function (x) { (x.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var tagList = Object.keys(tags);
    var cur = P.ui.wintag || '';

    var h = P.head({
      kicker: 'مكاسب', title: 'اللي عملته', back: true,
      sub: P.ar(w.length) + ' مكسب'
    });

    if (tagList.length) {
      h += '<div class="tagbar">';
      h += '<button type="button" class="tg' + (cur ? '' : ' on') + '" data-act="filtertag" data-tag="">الكل</button>';
      tagList.forEach(function (t) {
        h += '<button type="button" class="tg' + (cur === t ? ' on' : '') + '" data-act="filtertag" data-tag="' + P.esc(t) + '">' + P.esc(t) + ' <em>' + P.ar(tags[t]) + '</em></button>';
      });
      h += '</div>';
    }

    var shown = w.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) {
      return !cur || (o.x.tags || []).indexOf(cur) >= 0;
    }).reverse();

    if (!shown.length) {
      h += '<p class="empty">' + (cur ? 'مفيش مكاسب بالوسم ده.' : 'أول حاجة تكتبها هنا هتفضل.') + '</p>';
    } else {
      h += '<ul class="wins">';
      shown.forEach(function (o) {
        var it = o.x, d = new Date(it.at || Date.now());
        h += '<li class="witem" data-lp="wins.' + o.i + '" data-kind="win">' +
          '<div class="wbody"><p>' + P.esc(it.t) + '</p>' +
          '<span class="when">' + P.ar(d.getDate()) + ' ' + P.AM[d.getMonth()] + '</span>' +
          ((it.tags || []).length ? '<span class="wtags">' + it.tags.map(function (t) { return '<i>' + P.esc(t) + '</i>'; }).join('') + '</span>' : '') +
          '</div>' +
          '<button type="button" class="wtag" data-act="tagwin" data-i="' + o.i + '" aria-label="وسوم">#</button></li>';
      });
      h += '</ul>';
    }
    h += '<p class="fine">اضغط مطوّل على أي مكسب عشان تمسحه، و# عشان تزود وسم.</p>';
    return h;
  };

  P.tagSheet = function (i) {
    var w = P.state.wins[i];
    if (!w) return;
    var tags = w.tags || (w.tags = []);
    var body = '<div class="tagwrap">';
    body += tags.length ? tags.map(function (t, ti) {
      return '<button type="button" class="tg on" data-rm="' + ti + '">' + P.esc(t) + ' ×</button>';
    }).join('') : '<p class="fine">مفيش وسوم لسه.</p>';
    body += '</div>' +
      '<div class="addrow"><input id="tagin" placeholder="وسم جديد" autocomplete="off"><button type="button" class="plus" id="tagadd" aria-label="زود">+</button></div>';
    var d = P.sheet({ title: 'وسوم', items: [], body: body });
    function addTag() {
      var inp = d.querySelector('#tagin');
      var v = inp.value.trim();
      if (!v) { inp.focus(); return; }
      if (tags.indexOf(v) < 0) tags.push(v);
      P.save(); P.dropIndex(); P.render(); P.sheetClose();
      setTimeout(function () { P.tagSheet(i); }, 140);
    }
    d.querySelector('#tagadd').addEventListener('click', addTag);
    d.querySelector('#tagin').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addTag(); } });
    var rms = d.querySelectorAll('[data-rm]');
    for (var ri = 0; ri < rms.length; ri++) {
      rms[ri].addEventListener('click', function () {
        var idx = +this.getAttribute('data-rm');
        tags.splice(idx, 1);
        P.save(); P.dropIndex(); P.render(); P.sheetClose();
        setTimeout(function () { P.tagSheet(i); }, 140);
      });
    }
  };

  /* ---------------- plain lists ---------------- */
  var LISTS = {
    bucket: ['قائمة الأمنيات', 'حاجة نفسك تعملها', 'kit.bucket', 'زود حاجة'],
    books: ['كتب قريتها', 'اسم الكتاب', 'kit.books', 'زود كتاب'],
    media: ['أفلام ومسلسلات وبودكاست', 'اسم العمل', 'kit.media', 'زود'],
    sites: ['كلمات مواقع', 'اسم الموقع', 'kit.sites', 'زود موقع'],
    notes: ['ملاحظات', 'ملاحظة', 'kit.notes2', 'زود ملاحظة']
  };

  function listScreen(k) {
    var L = LISTS[k];
    var items = P.arr(L[2]);
    var h = P.head({ kicker: 'المزيد', title: L[0], back: true, sub: P.ar(items.length) + ' حاجة' });
    if (k === 'sites') h += '<p class="lead">أسماء المواقع بس. الباسوردات مكانها مدير الباسوردات، مش هنا.</p>';
    h += P.list(L[2], L[1], L[3]);
    if (k === 'notes') {
      h += P.sec('nt-long', 'ملاحظة طويلة', P.area('', 'kit.notes', P.kit().notes, 'اكتب هنا', 5), { closed: true });
    }
    return h;
  }

  /* ---------------- year review ---------------- */
  function reviewScreen() {
    var r = P.review();
    var h = P.head({ kicker: 'السنة', title: 'مراجعة السنة', back: true });
    h += P.sec('rv-1', 'السنة في مراجعة',
      P.area('أحلى حاجة', 'review.best', r.best, '', 3) +
      P.area('أصعب حاجة', 'review.hard', r.hard, '', 3) +
      P.area('اللي اتعلمته', 'review.learn', r.learn, '', 3), { closed: false });
    h += P.sec('rv-2', 'بداية السنة الجاية', P.area('', 'review.next', r.next, '', 4), { closed: true });
    h += P.sec('rv-3', 'رد على نفسك اللي في أول السنة', P.area('', 'review.reply', r.reply, '', 4), { closed: true });
    return h;
  }

  /* ---------------- backup ---------------- */
  function backupScreen() {
    var h = P.head({ kicker: 'نسخة', title: 'نسخة احتياطية', back: true });
    h += '<p class="lead">ملف واحد فيه سنتك كلها. نزّله كل فترة، وتقدر ترجّعه على أي تليفون.</p>';
    h += '<section class="blk io"><button type="button" data-act="export">نزّل ملف</button>' +
      '<button type="button" data-act="import">استورد ملف</button></section>';
    h += '<p class="fine">الاستيراد بيستبدل اللي على الجهاز باللي في الملف.</p>';
    return h;
  }

  /* ---------------- settings ---------------- */
  function settingsScreen() {
    var st = P.set();
    var h = P.head({ kicker: 'الجهاز', title: 'الإعدادات', back: true });

    h += P.sec('st-look', 'الشكل',
      '<div class="themes">' +
      [['cream', 'نهار', '#ffffff'], ['warm', 'دافئ', '#fbf8f3'], ['night', 'مسائي', '#161a20']].map(function (t) {
        return '<button type="button" class="theme' + (st.theme === t[0] ? ' on' : '') + '" data-act="theme" data-name="' + t[0] + '">' +
          '<i style="background:' + t[2] + '"></i><span>' + t[1] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="togglerow"><span>اهتزاز خفيف مع اللمس</span>' +
      '<button type="button" class="switch' + (st.haptics ? ' on' : '') + '" data-act="haptics" aria-pressed="' + !!st.haptics + '"><i></i></button></div>',
      { closed: false });

    h += P.sec('st-data', 'النسخ',
      '<section class="blk io"><button type="button" data-act="export">نزّل ملف</button>' +
      '<button type="button" data-act="import">استورد ملف</button></section>', { closed: false });

    h += P.sec('st-reset', 'البداية من جديد',
      '<p class="lead">ده بيمسح كل حاجة على الجهاز ويرجّعك لصفحة بيضاء. مش بيرجع بعد كده.</p>' +
      '<button type="button" class="io-btn danger" data-act="twice" data-fn="reset">امسح كل حاجة</button>', { closed: true });

    h += P.sec('st-about', 'عن التطبيق',
      '<p class="lead">مفكرتي · النسخة ٥٫١ · شغالة أوفلاين وكل حاجة على جهازك.</p>' +
      '<p class="fine">مساحة البيانات: ' + P.ar(Math.round((JSON.stringify(P.state).length / 1024) * 10) / 10) + ' كيلوبايت</p>', { closed: true });
    return h;
  }

  /* ---------------- start over ---------------- */
  P.askReset = function (step) {
    if (step === 1) {
      P.sheet({
        title: 'امسح كل حاجة؟',
        items: [
          { t: 'أيوه، اسألني تاني', fn: function () { setTimeout(function () { P.askReset(2); }, 140); } },
          { t: 'لا', fn: function () {} }
        ]
      });
      var s1 = document.getElementById('sheet');
      if (s1) {
        var p1 = document.createElement('p');
        p1.className = 'sbody2';
        p1.textContent = 'ده هيمسح كل الأيام والأسابيع والشهور والمكاسب اللي على الجهاز.';
        s1.querySelector('.sitems').insertBefore(p1, s1.querySelector('.sitems').firstChild);
      }
    } else {
      P.sheet({
        title: 'آخر تأكيد',
        items: [
          { t: 'نزّل نسخة الأول', fn: function () { P.exportJSON(); } },
          { t: 'امسح خلاص', danger: true, fn: function () { P.doReset(); } },
          { t: 'لا، سيبه', fn: function () {} }
        ]
      });
      var s2 = document.getElementById('sheet');
      if (s2) {
        var p2 = document.createElement('p');
        p2.className = 'sbody2';
        p2.textContent = 'مفيش رجوع بعد دي. لو مش متأكد، نزّل نسخة.';
        s2.querySelector('.sitems').insertBefore(p2, s2.querySelector('.sitems').firstChild);
      }
    }
  };

  P.doReset = function () {
    P.reset();
    P.dropIndex();
    document.documentElement.setAttribute('data-theme', P.set().theme || 'cream');
    P.go('#/today');
    P.render();
    P.toast('بقيت صفحة بيضا');
  };

  /* ---------------- router for /m/<key> ---------------- */
  P.screens.m = function (r) {
    var k = r.a;
    if (k === 'setup') return setupScreen();
    if (k === 'habits') return habitsScreen();
    if (k === 'reset') return resetScreen();
    if (k === 'review') return reviewScreen();
    if (k === 'backup') return backupScreen();
    if (k === 'settings') return settingsScreen();
    if (LISTS[k]) return listScreen(k);
    return P.screens.more(r);
  };
})(window.P);
