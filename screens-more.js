/* screens: more list, setup, habits, reset, wins, lists, review, backup */
(function (P) {
  'use strict';

  var MORE = [
    ['setup', 'إعداد السنة', 'السنة دي ليه، عجلة الحياة، رسالة للمستقبل، خريطة الأهداف'],
    ['habits', 'العادات', 'خمسة بالكتير، وكل واحدة ليها نسخة صغيرة لليوم الوحش'],
    ['reset', 'صندوق الراحة الذهني', 'لما الدنيا تبقى كتير'],
    ['wins', 'جرة المكاسب', 'كل حاجة عملتها، الأحدث الأول'],
    ['bucket', 'قائمة الأمنيات', 'حاجات نفسك تعملها'],
    ['books', 'كتب قريتها', ''],
    ['media', 'أفلام ومسلسلات وبودكاست', ''],
    ['notes', 'ملاحظات', ''],
    ['sites', 'كلمات مواقع', 'أسماء المواقع بس، من غير باسوردات'],
    ['review', 'مراجعة السنة', 'السنة في مراجعة، وبداية السنة الجاية، ورد على نفسك'],
    ['backup', 'نسخة احتياطية', 'صدّر ملف، أو استورد ملف']
  ];

  P.screens.more = function () {
    var h = P.head('المزيد', 'كل حاجة تانية', '');
    h += '<ul class="mlist">';
    MORE.forEach(function (it) {
      h += '<li><a href="#/m/' + it[0] + '"><span>' + P.esc(it[1]) + '</span>' +
        (it[2] ? '<em>' + P.esc(it[2]) + '</em>' : '') + '<i>‹</i></a></li>';
    });
    h += '</ul>';
    h += '<p class="fine">كل حاجة على جهازك. مفيش حساب، مفيش سيرفر، ومفيش حاجة بتطلع من التليفون.</p>';
    return h;
  };

  function back() { return '<p class="lead"><a href="#/more">رجوع</a></p>'; }

  /* ---------- setup ---------- */
  function setupScreen() {
    var s = P.setup();
    var h = P.head('إعداد', 'السنة دي ليه', '') + back();
    h += '<section class="blk">' + P.area('السنة دي ليه', 'setup.vision', s.vision) + '</section>';

    h += '<section class="blk"><h2>عجلة الحياة</h2><p class="sub">من ١ لـ ١٠، إنت فين دلوقتي في كل حاجة</p>';
    P.WD.forEach(function (name, i) {
      var v = s.wheel[i] || 5;
      h += '<div class="wrow"><span>' + P.esc(name) + '</span>' +
        '<button type="button" class="wbtn" data-act="wheel" data-path="setup.wheel.' + i + '" data-d="-1" aria-label="أقل">−</button>' +
        '<b>' + P.ar(v) + '</b>' +
        '<button type="button" class="wbtn" data-act="wheel" data-path="setup.wheel.' + i + '" data-d="1" aria-label="أكتر">+</button></div>';
    });
    h += '</section>';

    h += '<section class="blk">' +
      P.field('أنا كويس في', 'setup.thriving', s.thriving) +
      P.field('محتاج رعاية', 'setup.care', s.care) +
      P.field('خطوة واحدة لأضعف حاجة', 'setup.low', s.low) + '</section>';

    h += '<section class="blk">' + P.area('رسالة ليا في المستقبل', 'setup.letter', s.letter) + '</section>';

    h += '<section class="blk"><h2>مواعيد مهمة</h2>' + P.editList('setup.dates', s.dates, 'ميعاد', 'زود ميعاد', 'add-sdate') + '</section>';

    h += '<section class="blk"><h2>خريطة الأهداف</h2><p class="sub">كل هدف متقسم على أربع أرباع، وأول خطوة واحدة</p>';
    s.goals.forEach(function (g, i) {
      var b = 'setup.goals.' + i;
      h += '<div class="goal">' +
        '<div class="ghead"><input type="text" data-in="' + b + '.t" value="' + P.esc(g.t || '') + '" placeholder="الهدف" autocomplete="off">' +
        '<button type="button" class="del" data-act="del" data-path="setup.goals" data-i="' + i + '" aria-label="شيل">×</button></div>' +
        '<div class="gq">' +
        P.field('ق١', b + '.q1', g.q1) + P.field('ق٢', b + '.q2', g.q2) +
        P.field('ق٣', b + '.q3', g.q3) + P.field('ق٤', b + '.q4', g.q4) + '</div>' +
        P.field('أول خطوة', b + '.first', g.first) + '</div>';
    });
    h += '<div class="addrow"><input id="add-goal" placeholder="هدف جديد" autocomplete="off">' +
      '<button type="button" class="plus" data-act="add" data-path="setup.goals" data-from="#add-goal" aria-label="زود">+</button></div>';
    h += '</section>';

    h += '<section class="blk"><h2>فلوس السنة</h2>' + P.editList('setup.money', s.money, 'سطر', 'زود سطر', 'add-money') + '</section>';
    return h;
  }

  /* ---------- habits ---------- */
  function habitsScreen() {
    var hs = P.state.habits;
    var h = P.head('إعداد', 'العادات', '') + back();
    h += '<p class="lead">خمسة بالكتير. وكل عادة ليها نسخة صغيرة تنفع في اليوم الوحش، وبتتحسب برضه.</p>';
    h += '<ul class="plist">';
    hs.forEach(function (hb, i) {
      h += '<li class="hbit"><div class="hrow"><input type="text" data-in="habits.' + i + '.t" value="' + P.esc(hb.t || '') + '" placeholder="اسم العادة" autocomplete="off">' +
        (hs.length > 1 ? '<button type="button" class="del" data-act="delhabit" data-i="' + i + '" aria-label="شيل">×</button>' : '') + '</div>' +
        '<input class="tiny" type="text" data-in="habits.' + i + '.tiny" value="' + P.esc(hb.tiny || '') + '" placeholder="النسخة الصغيرة" autocomplete="off"></li>';
    });
    h += '</ul>';
    if (hs.length < 5) h += '<button type="button" class="io-btn" data-act="addhabit">زود عادة</button>';
    h += '<p class="fine">العادات دي هي اللي بتظهر في النهاردة وفي متابعة الشهر.</p>';
    return h;
  }

  /* ---------- reset ---------- */
  function resetScreen() {
    var k = P.kit();
    var h = P.head('راحة', 'صندوق الراحة الذهني', '') + back();
    h += '<p class="lead">خد نفس. مفيش حاجة لازم تتحل دلوقتي.</p>';
    h += '<section class="blk">' + P.area('إيه اللي في دماغك دلوقتي؟', 'kit.mind', k.mind) + '</section>';
    h += '<section class="blk">' + P.area('حاجة واحدة بس هتعملها بعد كده', 'kit.mind2', k.mind2) + '</section>';
    return h;
  }

  /* ---------- wins ---------- */
  P.screens.wins = function () {
    var w = P.state.wins;
    var h = P.head('مكاسب', 'اللي عملته', '<span class="chip">' + P.ar(w.length) + '</span>') + back();
    h += '<div class="addrow"><input id="add-win" placeholder="حاجة عملتها" autocomplete="off">' +
      '<button type="button" class="plus" data-act="add" data-path="wins" data-from="#add-win" aria-label="زود">+</button></div>';
    if (!w.length) {
      h += '<p class="empty">أول حاجة تكتبها هنا هتفضل.</p>';
    } else {
      h += '<ul class="wins">';
      w.forEach(function (it, i) {
        var d = new Date(it.at || Date.now());
        h += '<li class="witem"><p>' + P.esc(it.t) + '</p><span class="when">' + P.ar(d.getDate()) + ' ' + P.AM[d.getMonth()] + '</span>' +
          '<button type="button" class="del" data-act="del" data-path="wins" data-i="' + i + '" aria-label="شيل">×</button></li>';
      });
      h += '</ul>';
    }
    return h;
  };

  /* ---------- plain lists ---------- */
  var LISTS = {
    bucket: ['قائمة الأمنيات', 'حاجة نفسك تعملها', 'kit.bucket', 'زود حاجة'],
    books: ['كتب قريتها', 'اسم الكتاب', 'kit.books', 'زود كتاب'],
    media: ['أفلام ومسلسلات وبودكاست', 'اسم العمل', 'kit.media', 'زود'],
    sites: ['كلمات مواقع', 'اسم الموقع', 'kit.sites', 'زود موقع'],
    notes: ['ملاحظات', 'ملاحظة', 'kit.notes2', 'زود ملاحظة']
  };

  /* ---------- review ---------- */
  function reviewScreen() {
    var r = P.review();
    var h = P.head('السنة', 'مراجعة السنة', '') + back();
    h += '<section class="blk"><h2>السنة في مراجعة</h2>' +
      P.area('أحلى حاجة حصلت', 'review.best', r.best) +
      P.area('أصعب حاجة عدت', 'review.hard', r.hard) +
      P.area('اللي اتعلمته', 'review.learn', r.learn) + '</section>';
    h += '<section class="blk">' + P.area('بداية السنة الجاية', 'review.next', r.next) + '</section>';
    h += '<section class="blk">' + P.area('رد على نفسك اللي في أول السنة', 'review.reply', r.reply) + '</section>';
    return h;
  }

  function backupScreen() {
    var h = P.head('نسخة', 'نسخة احتياطية', '') + back();
    h += '<p class="lead">ملف واحد فيه سنتك كلها. نزّله كل فترة، وتقدر ترجّعه على أي تليفون.</p>';
    h += '<section class="blk io"><button type="button" data-act="export">نزّل ملف</button>' +
      '<button type="button" data-act="import">استورد ملف</button></section>';
    h += '<p class="fine">الاستيراد بيستبدل اللي على الجهاز باللي في الملف.</p>';
    return h;
  }

  /* ---------- router for /m/<key> ---------- */
  P.screens.m = function (r) {
    var k = r.a;
    if (k === 'setup') return setupScreen();
    if (k === 'habits') return habitsScreen();
    if (k === 'reset') return resetScreen();
    if (k === 'review') return reviewScreen();
    if (k === 'backup') return backupScreen();
    if (LISTS[k]) {
      var L = LISTS[k];
      var items = k === 'notes' ? (P.state.kit.notes || []) : P.getPath(L[2]);
      if (!Array.isArray(items)) { P.setPath(L[2], []); items = P.getPath(L[2]); }
      var h = P.head('المزيد', L[0], '') + back();
      if (k === 'sites') h += '<p class="lead">أسماء المواقع بس. الباسوردات مكانها مدير الباسوردات، مش هنا.</p>';
      h += '<section class="blk">' + P.editList(L[2], items, L[1], L[3], 'add-' + k) + '</section>';
      return h;
    }
    return P.screens.more(r);
  };

  /* ---------- extra actions ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a === 'go') {
      P.go(el.getAttribute('data-href'));
    } else if (a === 'wheel') {
      var p = el.getAttribute('data-path'), d = +el.getAttribute('data-d');
      var v = (P.getPath(p) || 5) + d;
      if (v < 1) v = 1; if (v > 10) v = 10;
      P.setPath(p, v); P.render();
    } else if (a === 'addhabit') {
      if (P.state.habits.length < 5) { P.state.habits.push({ t: '', tiny: '' }); P.save(); P.render(); }
    } else if (a === 'delhabit') {
      var i = +el.getAttribute('data-i');
      if (P.state.habits.length > 1) { P.state.habits.splice(i, 1); P.save(); P.render(); }
    }
  });
})(window.P);
