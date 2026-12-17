/* تقويم المسار الثالث: مع مزارع النخيل في البحرين — منطق الصفحة (بلا مكتبات، يعمل دون اتصال ومن file://) */
(function () {
  'use strict';

  var QUIZ_SECONDS = 5 * 60;
  var PASS = 4;

  /* ---------- أدوات ---------- */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function show(id) {
    ['cover', 'instr', 'quiz', 'result', 'teacher'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); });
    var s = $(id); s.classList.remove('screen-in'); void s.offsetWidth; s.classList.add('screen-in');
    window.scrollTo(0, 0);
  }
  var LEVEL_NAMES = ['', 'المستوى الأول', 'المستوى الثاني', 'المستوى الثالث'];

  /* ---------- الأسئلة ---------- */
  var ORDER_CARDS = [
    { id: 'kimri', t: 'الكمري' },
    { id: 'khalal', t: 'الخلال' },
    { id: 'rutab', t: 'الرطب' },
    { id: 'tamr', t: 'التمر' }
  ];
  var N_ORDER = ORDER_CARDS.length;
  var QUESTIONS = [
    {
      n: 1, level: 1, type: 'pics', neutral: true, row: 'نخلة ذكر ونخلة أنثى', stations: ['الدليل ١', 'الدليل ٢'],
      stem: 'أي صورة تبين نخلة أنثى؟ <span class="q-verb">اضغط على</span> الصورة الصحيحة.',
      plain: 'أي صورة تبين نخلة أنثى؟',
      options: [
        { id: 'female', t: 'نخلة تحمل عذوق التمر', img: 'img/q1_female.png', correct: true,
          fb: 'أحسنت! هذه نخلة أنثى؛ تتدلى عذوق التمر تحت سعفها.' },
        { id: 'male', t: 'نخلة بلا عذوق تمر', img: 'img/q1_male.png',
          fb: 'هذه نخلة ذكر؛ لا عذوق ولا تمر تحت سعفها. النخلة الأنثى هي التي تحمل عذوق التمر.' },
        { id: 'peach', t: 'شجرة خوخ', img: 'img/q1_peach.png',
          fb: 'هذه شجرة خوخ، وليست نخلة. النخلة الأنثى هي التي تتدلى عذوق التمر تحت سعفها.' }
      ]
    },
    {
      n: 2, level: 1, type: 'pics', row: 'فوائد النخلة', stations: ['الدليل ٦'],
      stem: 'أي صورة تبين شيئًا يصنعه الناس من خوص النخلة؟ <span class="q-verb">اضغط على</span> الصورة الصحيحة.',
      plain: 'أي صورة تبين شيئًا يصنعه الناس من خوص النخلة؟',
      options: [
        { id: 'basket', t: 'سلة', img: 'img/q2_basket.jpg', correct: true,
          fb: 'أحسنت! يجفف الناس الخوص، ثم يضفرونه؛ فيصير سلة وحصيرًا.' },
        { id: 'arish', t: 'عريش', img: 'img/q2_arish.jpg',
          fb: 'العريش يصنع من الجريد، وهو عود السعفة الطويل. أما الخوص فيضفره الناس؛ فيصير سلة.' },
        { id: 'tamr', t: 'تمر', img: 'img/q2_tamr.jpg',
          fb: 'التمر ثمر النخلة يأكله الناس، ولا يصنع من الخوص. الخوص يضفره الناس؛ فيصير سلة.' },
        { id: 'offshoot', t: 'فسيلة', img: 'img/q2_offshoot.jpg',
          fb: 'الفسيلة نخلة صغيرة تنمو عند جذع أمها، ولا يصنعها الناس. الخوص يضفره الناس؛ فيصير سلة.' }
      ]
    },
    {
      n: 3, level: 2, type: 'tf', row: 'حاجات النخلة في البحرين', stations: ['الدليل ٥'],
      stem: 'اقرأ الجملة، ثم <span class="q-verb">اضغط على</span> «صح» أو «خطأ»:<br><span style="color:var(--green-700)">«تحتاج النخلة إلى ضوء الشمس وإلى ماء كثير.»</span>',
      plain: 'تحتاج النخلة إلى ضوء الشمس وإلى ماء كثير. (صح أو خطأ)',
      noShuffle: true,
      options: [
        { id: 'true', t: 'صح', correct: true,
          fb: 'أحسنت! تحتاج النخلة إلى الشمس والحر، وإلى ماء كثير يصل إلى جذورها.' },
        { id: 'false', t: 'خطأ',
          fb: 'الجملة صحيحة: تحتاج النخلة إلى الشمس والحر، وإلى ماء كثير يصل إلى جذورها.' }
      ]
    },
    {
      n: 4, level: 2, type: 'order', row: 'مراحل ثمرة النخلة', stations: ['الدليل ٣'],
      stem: '<span class="q-verb">اسحب</span> البطاقات إلى الأماكن المرقمة لترتيب مراحل ثمرة النخلة من أول مرحلة (١) إلى آخر مرحلة (٤)، ثم <span class="q-verb">اضغط على</span> «تحقق».',
      plain: 'رتّب مراحل ثمرة النخلة من ١ إلى ٤.',
      okFb: 'أحسنت! الكمري الأخضر الصلب أولًا، ثم الخلال المقرمش، ثم الرطب الطري، ثم التمر المجعد.',
      badFb: 'الترتيب الصحيح: الكمري، ثم الخلال، ثم الرطب، ثم التمر.'
    },
    {
      n: 5, level: 3, type: 'text', row: 'الفسائل', stations: ['الدليل ٣', 'الدليل ٤'],
      stem: 'يريد مزارع في البحرين أن يزرع نخيلًا جديدًا يحمل التمر، وأن يقطف الرطب في وقته. ماذا يفعل؟ ولماذا؟ <span class="q-verb">اضغط على</span> الإجابة الصحيحة.',
      plain: 'يريد مزارع في البحرين أن يزرع نخيلًا جديدًا يحمل التمر، وأن يقطف الرطب في وقته. ماذا يفعل؟ ولماذا؟',
      options: [
        { id: 'a', t: 'يأخذ الفسائل من نخلة أنثى، ويقطف الرطب بعد الخلال؛ لأن الفسيلة تصير نخلة مثل أمها.', correct: true,
          fb: 'أحسنت! فسيلة النخلة الأنثى تصير نخلة أنثى تحمل التمر، والرطب يأتي بعد الخلال.' },
        { id: 'b', t: 'يأخذ الفسائل من نخلة ذكر، ويقطف الرطب بعد الخلال؛ لأن كل نخلة تحمل التمر.',
          fb: 'النخلة الذكر لا تحمل تمرًا، وفسيلتها تصير نخلة ذكرًا. يأخذ المزارع الفسائل من نخلة أنثى.' },
        { id: 'c', t: 'يزرع نوى التمر، ويقطف الرطب بعد الخلال؛ لأن كل نواة تصير نخلة أنثى.',
          fb: 'إذا زرع المزارع نواة، فلا يعرف: هل تصير نخلة ذكرًا أم نخلة أنثى؟ لذلك يأخذ الفسائل من نخلة أنثى.' },
        { id: 'd', t: 'يأخذ الفسائل من نخلة أنثى، ويقطف الرطب قبل الخلال؛ لأن الرطب أول مرحلة.',
          fb: 'الرطب لا يأتي قبل الخلال: الكمري أولًا، ثم الخلال، ثم الرطب. يقطف المزارع الرطب بعد الخلال.' }
      ]
    }
  ];
  function correctOf(q) {
    if (q.type === 'order') return ORDER_CARDS.map(function (c) { return c.t; }).join('، ');
    for (var i = 0; i < q.options.length; i++) if (q.options[i].correct) return q.options[i].t;
  }
  function stationsText(list) { return 'ارجع إلى ' + list.join(' و') + ' في الجولة.'; }

  /* ---------- الحالة ---------- */
  var S;
  function resetState() {
    S = { name: '', klass: '', idx: 0, answers: [], started: null, finished: null, left: QUIZ_SECONDS, tick: null, timeUp: false };
  }

  /* ---------- المؤقت ---------- */
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return ar(m + ':' + (r < 10 ? '0' : '') + r); }
  function startTimer() {
    stopTimer();
    var end = Date.now() + S.left * 1000;
    renderTimer();
    S.tick = setInterval(function () {
      S.left = Math.max(0, Math.round((end - Date.now()) / 1000));
      renderTimer();
      if (S.left <= 0) { stopTimer(); S.timeUp = true; finish(); }
    }, 250);
  }
  function stopTimer() { if (S && S.tick) { clearInterval(S.tick); S.tick = null; } }
  function renderTimer() { $('timerTxt').textContent = fmt(S.left); $('timer').classList.toggle('low', S.left <= 30); }

  /* ---------- رسم سؤال ---------- */
  function headFor(q) {
    $('qNum').textContent = ar(q.n);
    $('qOf').textContent = 'السؤال ' + ar(q.n) + ' من ' + ar(QUESTIONS.length);
    $('qLevel').textContent = LEVEL_NAMES[q.level];
    var d = $('qDots'); d.innerHTML = '';
    QUESTIONS.forEach(function (_, i) { d.appendChild(el('i', i < S.idx ? 'done' : (i === S.idx ? 'cur' : ''))); });
  }

  function renderQuestion() {
    var q = QUESTIONS[S.idx];
    headFor(q);
    var card = $('qCard'); card.innerHTML = ''; card.classList.remove('locked');
    S.shownAt = performance.now();
    var head = el('div', 'q-head');
    head.appendChild(el('span', 'chip green', LEVEL_NAMES[q.level]));
    head.appendChild(el('span', 'chip white', q.type === 'pics' ? 'صور' : q.type === 'tf' ? 'صح أو خطأ' : q.type === 'order' ? 'ترتيب' : 'موقف'));
    card.appendChild(head);
    card.appendChild(el('p', 'q-stem', q.stem));
    if (q.type === 'order') return renderOrder(q, card);

    var opts = el('div', 'opts ' + (q.type === 'pics' ? 'pics n' + q.options.length : q.type === 'tf' ? 'two' : 'text'));
    var list = q.noShuffle ? q.options : shuffle(q.options);
    var keys = 'أبجد';
    list.forEach(function (o, i) {
      var b = el('button', 'opt' + (q.type === 'pics' ? ' pic' : '') + (q.type === 'tf' ? ' tf' : ''));
      b.type = 'button'; b.dataset.id = o.id;
      if (q.type === 'pics') { var lab = q.neutral ? 'الصورة ' + ar(i + 1) : o.t; b.innerHTML = '<img src="' + o.img + '" alt="' + lab + '"><span>' + lab + '</span>'; }
      else if (q.type === 'tf') b.textContent = o.t;
      else b.innerHTML = '<span class="key">' + keys[i] + '</span><span>' + o.t + '</span>';
      b.addEventListener('click', function () { answerChoice(q, o, b, opts); });
      opts.appendChild(b);
    });
    card.appendChild(opts);
  }

  function answerChoice(q, o, btn, opts) {
    if ($('qCard').classList.contains('locked')) return;
    if (performance.now() - S.shownAt < 400) return; // ضغطة مزدوجة على «التالي» لا تُحسب إجابة
    $('qCard').classList.add('locked');
    var ok = !!o.correct;
    btn.classList.add(ok ? 'ok' : 'no');
    if (!ok) { var c = opts.querySelector('[data-id="' + q.options.filter(function (x) { return x.correct; })[0].id + '"]'); if (c) c.classList.add('ok'); }
    record(q, o.t, ok);
    feedback(q, ok, o.fb);
  }

  function record(q, chosen, ok) { S.answers[q.n - 1] = { q: q.n, level: q.level, chosen: chosen, correct: ok }; }

  function feedback(q, ok, text) {
    var card = $('qCard');
    var fb = el('div', 'fb ' + (ok ? 'good' : 'bad'));
    fb.setAttribute('role', 'status');
    fb.innerHTML = '<img src="img/' + (ok ? 'check' : 'cross') + '.svg" alt=""><div>' + text +
      (ok ? '' : '<br><span class="st">' + stationsText(q.stations) + '</span>') + '</div>';
    card.appendChild(fb);
    var act = el('div', 'q-actions');
    var nx = el('button', 'btn leaf', S.idx < QUESTIONS.length - 1 ? 'التالي' : 'عرض النتيجة'); nx.type = 'button'; nx.id = 'btnNext';
    nx.addEventListener('click', next);
    act.appendChild(nx); card.appendChild(act);
    setTimeout(function () { act.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 60);
  }

  function next() {
    if (S.idx < QUESTIONS.length - 1) { S.idx++; renderQuestion(); window.scrollTo(0, 0); }
    else finish();
  }

  /* ---------- سؤال الترتيب: سحب بالفأرة واللمس (Pointer Events) + ضغط ثم ضغط ---------- */
  function renderOrder(q, card) {
    var box = el('div', 'order');
    var slots = el('div', 'slots n' + N_ORDER);
    for (var i = 0; i < N_ORDER; i++) {
      var s = el('div', 'slot'); s.dataset.i = i;
      s.innerHTML = '<span class="n">' + ar(i + 1) + '</span>' + (i < N_ORDER - 1 ? '<span class="arrow" aria-hidden="true">←</span>' : '');
      slots.appendChild(s);
    }
    var pool = el('div', 'pool'); pool.id = 'pool';
    var order;
    do { order = shuffle(ORDER_CARDS); } while (order.map(function (c) { return c.id; }).join() === ORDER_CARDS.map(function (c) { return c.id; }).join());
    order.forEach(function (c) {
      var d = el('div', 'card-drag', c.t); d.dataset.id = c.id; d.setAttribute('role', 'button'); d.tabIndex = 0;
      pool.appendChild(d); makeDraggable(d);
    });
    box.appendChild(slots);
    box.appendChild(el('p', 'order-hint', 'يمكنك أيضًا الضغط على بطاقة ثم الضغط على المكان المناسب لها.'));
    box.appendChild(pool);
    card.appendChild(box);
    var act = el('div', 'q-actions');
    var chk = el('button', 'btn honey', 'تحقق'); chk.type = 'button'; chk.id = 'btnCheck'; chk.disabled = true;
    chk.addEventListener('click', function () { checkOrder(q, slots, act); });
    // بعد السحب باللمس مباشرة قد يكتم المتصفح أول «click»؛ نستجيب لرفع الإصبع أيضًا (الحماية من التكرار في checkOrder)
    chk.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch' && !chk.disabled) checkOrder(q, slots, act); });
    act.appendChild(chk); card.appendChild(act);

    // ضغط ثم ضغط
    slots.addEventListener('click', function (e) {
      var s = e.target.closest('.slot'); var sel = document.querySelector('.card-drag.sel');
      if (s && sel && !s.contains(sel)) { placeIn(sel, s); }
    });
    pool.addEventListener('click', function (e) {
      var sel = document.querySelector('.card-drag.sel');
      if (e.target === pool && sel) { pool.appendChild(sel); sel.classList.remove('sel'); updateCheck(); }
    });
  }

  function updateCheck() {
    var filled = document.querySelectorAll('.slot .card-drag').length;
    var b = $('btnCheck'); if (b) b.disabled = filled < N_ORDER;
  }
  function placeIn(card, slot) {
    var pool = $('pool');
    var existing = slot.querySelector('.card-drag');
    var from = card.parentElement;
    if (existing && existing !== card) {
      if (from && from.classList.contains('slot')) from.appendChild(existing); else pool.appendChild(existing);
    }
    slot.appendChild(card);
    card.classList.remove('sel');
    updateCheck();
  }

  function makeDraggable(card) {
    var drag = null;
    card.addEventListener('pointerdown', function (e) {
      if ($('qCard').classList.contains('locked')) return;
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      var r = card.getBoundingClientRect();
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, moved: false, ph: null };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < 8) return;
        drag.moved = true;
        drag.ph = el('div', 'card-drag'); drag.ph.style.visibility = 'hidden'; drag.ph.style.width = drag.w + 'px'; drag.ph.textContent = card.textContent;
        card.parentElement.insertBefore(drag.ph, card);
        card.style.width = drag.w + 'px';
        card.classList.add('dragging');
        document.body.appendChild(card);
      }
      card.style.left = (e.clientX - drag.dx) + 'px';
      card.style.top = (e.clientY - drag.dy) + 'px';
      var over = slotAt(e.clientX, e.clientY);
      document.querySelectorAll('.slot.over').forEach(function (s) { if (s !== over) s.classList.remove('over'); });
      if (over) over.classList.add('over');
    }
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (!d.moved) { // ضغطة: تحديد البطاقة
        var was = card.classList.contains('sel');
        document.querySelectorAll('.card-drag.sel').forEach(function (c) { c.classList.remove('sel'); });
        if (!was) card.classList.add('sel');
        return;
      }
      var over = e.type === 'pointercancel' ? null : slotAt(e.clientX, e.clientY);
      document.querySelectorAll('.slot.over').forEach(function (s) { s.classList.remove('over'); });
      card.classList.remove('dragging'); card.style.left = card.style.top = card.style.width = '';
      var home = d.ph.parentElement;
      if (!home || !card.isConnected) { card.remove(); d.ph.remove(); return; }
      home.insertBefore(card, d.ph); d.ph.remove();
      if (over) placeIn(card, over);
      else if (overPool(e.clientX, e.clientY)) { $('pool').appendChild(card); updateCheck(); }
    }
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('sel'); } });
  }
  function slotAt(x, y) {
    var ss = document.querySelectorAll('.slot');
    for (var i = 0; i < ss.length; i++) { var r = ss[i].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return ss[i]; }
    return null;
  }
  function overPool(x, y) { var p = $('pool'); if (!p) return false; var r = p.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }

  function checkOrder(q, slots, act) {
    if ($('qCard').classList.contains('locked')) return;
    $('qCard').classList.add('locked');
    var got = [], ok = true;
    slots.querySelectorAll('.slot').forEach(function (s, i) {
      var c = s.querySelector('.card-drag'); var id = c ? c.dataset.id : '';
      got.push(c ? c.textContent : '');
      var good = id === ORDER_CARDS[i].id; if (!good) ok = false;
      s.classList.add(good ? 'ok' : 'no');
    });
    act.remove();
    record(q, got.join('، '), ok);
    feedback(q, ok, ok ? q.okFb : q.badFb);
  }

  /* ---------- النهاية والنتيجة ---------- */
  function finish() {
    if (S.finished) return; // مرة واحدة فقط (لا إرسال مكرر)
    stopTimer();
    document.querySelectorAll('body > .card-drag').forEach(function (c) { c.remove(); }); // بطاقة كانت تُسحب عند انتهاء الوقت
    S.finished = new Date();
    QUESTIONS.forEach(function (q) { if (!S.answers[q.n - 1]) S.answers[q.n - 1] = { q: q.n, level: q.level, chosen: '', correct: false }; });
    var score = S.answers.filter(function (a) { return a.correct; }).length;
    var lv = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
    S.answers.forEach(function (a) { lv[a.level][1]++; if (a.correct) lv[a.level][0]++; });
    renderResult(score, lv);
    sendResults(score, lv);
    show('result');
  }

  function renderResult(score, lv) {
    var w = $('resWrap'); w.innerHTML = '';
    var hb = el('div', 'headbar', '<div class="hex">★</div><div class="ttl"><b>نتيجتي في التقويم</b><small>' + escapeHtml(S.name) + (S.klass ? ' — ' + escapeHtml(S.klass) : '') + '</small></div>');
    w.appendChild(hb);
    var p = el('div', 'panel');
    p.style.display = 'flex'; p.style.flexDirection = 'column'; p.style.gap = '16px';
    if (S.timeUp) p.appendChild(el('p', 'timeup', 'انتهى الوقت، والأسئلة التي لم تُجب عنها لا تُحسب.'));
    var stars = el('div', 'stars'); var nStars = score >= 5 ? 3 : score >= 4 ? 2 : score >= 2 ? 1 : 0;
    for (var i = 0; i < 3; i++) stars.appendChild(el('i', i < nStars ? '' : 'off'));
    p.appendChild(stars);
    p.appendChild(el('div', 'score-ring', '<b>' + ar(score) + '</b><small>من ' + ar(QUESTIONS.length) + '</small>'));
    var t = el('div', 'lvl-table');
    [1, 2, 3].forEach(function (k) {
      var full = lv[k][0] === lv[k][1];
      t.appendChild(el('div', 'lvl-res ' + (full ? 'full' : 'part'),
        '<b>' + LEVEL_NAMES[k] + '</b><span><img src="img/' + (full ? 'check' : 'cross') + '.svg" alt="' + (full ? 'صحيح' : 'يحتاج إلى مراجعة') + '">' + ar(lv[k][0]) + ' من ' + ar(lv[k][1]) + '</span>'));
    });
    p.appendChild(t);
    if (score >= PASS) {
      p.appendChild(el('p', 'verdict pass', 'أحسنت! انتقل إلى واجهة الهدف في الكتاب الإلكتروني.'));
    } else {
      var v = el('div', 'verdict fail', 'ارجع إلى الدليل الذي أخطأت فيه في الجولة، ثم أعد التقويم.');
      var st = [];
      S.answers.forEach(function (a) { if (!a.correct) QUESTIONS[a.q - 1].stations.forEach(function (x) { if (st.indexOf(x) < 0) st.push(x); }); });
      st.sort();
      var ul = el('ul', 'st-list'); st.forEach(function (x) { ul.appendChild(el('li', '', x)); });
      v.appendChild(ul); p.appendChild(v);
    }
    p.appendChild(el('p', 'sent hidden', 'تم إرسال نتيجتك إلى المعلم')).id = 'sentMsg';
    var row = el('div', 'btn-row');
    var again = el('button', 'btn honey', 'أعد التقويم'); again.type = 'button';
    again.addEventListener('click', function () { var n = S.name, k = S.klass; resetState(); S.name = n; S.klass = k; beginQuiz(); });
    row.appendChild(again); p.appendChild(row);
    w.appendChild(p);
    var g = el('div', 'guide', '<img src="img/guide_palm.png" alt=""><div class="bubble">' + (score >= PASS ? 'رائع! لقد ساعدت مزارع النخيل.' : 'لا بأس، راجع الدليل في الجولة ثم حاول مرة أخرى. أنت تستطيع!') + '</div>');
    w.appendChild(g);
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- إرسال النتيجة إلى المعلم (لا يعطل التلميذ أبدًا) ---------- */
  function sendResults(score, lv) {
    var url = window.RESULTS_URL;
    if (!url || typeof fetch !== 'function') return;
    var payload = {
      sheet: 'المسار الثالث',
      name: S.name, klass: S.klass, score: score,
      answers: S.answers.map(function (a) { return { q: a.q, chosen: a.chosen, correct: a.correct }; }),
      level_scores: { "1": lv[1][0], "2": lv[2][0], "3": lv[3][0] },
      started: S.started ? S.started.toISOString() : null,
      finished: S.finished.toISOString(),
      duration_s: S.started ? Math.round((S.finished - S.started) / 1000) : null
    };
    try {
      fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) })
        .then(function () { var m = $('sentMsg'); if (m) m.classList.remove('hidden'); })
        ['catch'](function () { /* بلا رسالة: لا نعطل التلميذ */ });
    } catch (_) { /* تجاهل */ }
  }

  /* ---------- البدء ---------- */
  function beginQuiz() {
    S.started = new Date(); S.idx = 0; S.answers = []; S.left = QUIZ_SECONDS; S.timeUp = false;
    show('quiz'); renderQuestion(); startTimer();
  }

  /* ---------- عرض المعلم ---------- */
  function renderTeacher() {
    var w = $('tWrap');
    w.appendChild(el('div', 'headbar', '<div class="hex">✓</div><div class="ttl"><b>عرض تصميم التقويم (للمعلم)</b><small>تقويم المسار الثالث: مع مزارع النخيل في البحرين — ٥ أسئلة، ٣ مستويات، الزمن ٥ دقائق، النجاح ٤ من ٥</small></div>'));
    QUESTIONS.forEach(function (q) {
      var p = el('div', 'panel t-item');
      p.appendChild(el('div', 'q-head', '<span class="chip green">السؤال ' + ar(q.n) + '</span><span class="chip honey">' + LEVEL_NAMES[q.level] + '</span><span class="t-meta">صف الجدول الإثرائي: ' + q.row + ' — الدليل المرتبط في الجولة: ' + q.stations.join(' و') + '</span>'));
      p.appendChild(el('p', 'q-stem', q.stem));
      if (q.type === 'order') {
        var sl = el('div', 'slots n' + N_ORDER);
        ORDER_CARDS.forEach(function (c, i) { sl.appendChild(el('div', 'slot ok', '<span class="n">' + ar(i + 1) + '</span><div class="card-drag">' + c.t + '</div>')); });
        p.appendChild(sl);
        p.appendChild(el('div', 'fb good', '<img src="img/check.svg" alt=""><div>' + q.okFb + '</div>'));
      } else {
        var opts = el('div', 'opts ' + (q.type === 'pics' ? 'pics n' + q.options.length : q.type === 'text' ? 'text' : 'two'));
        q.options.forEach(function (o) {
          var b = el('div', 'opt' + (q.type === 'pics' ? ' pic' : '') + (o.correct ? ' ok' : ''));
          b.innerHTML = q.type === 'pics' ? '<img src="' + o.img + '" alt="' + o.t + '"><span>' + o.t + '</span>' : '<span>' + o.t + '</span>';
          opts.appendChild(b);
        });
        p.appendChild(opts);
        var fbl = el('div', 't-meta', 'التغذية الراجعة لكل بديل:');
        p.appendChild(fbl);
        var ul = el('ul', ''); ul.style.margin = '0';
        q.options.forEach(function (o) { ul.appendChild(el('li', '', '<b>' + o.t + (o.correct ? ' ✔' : '') + ':</b> ' + o.fb)); });
        p.appendChild(ul);
      }
      p.appendChild(el('div', 't-ans', 'الإجابة الصحيحة: ' + correctOf(q)));
      w.appendChild(p);
    });
  }

  /* ---------- ربط الأحداث ---------- */
  function init() {
    resetState();
    if (/[?&]teacher=1\b/.test(location.search)) { renderTeacher(); show('teacher'); return; }
    $('btnCover').addEventListener('click', function () { show('instr'); });
    $('btnStart').addEventListener('click', function () {
      var n = $('inName').value.trim();
      if (n.length < 2) { $('fName').classList.add('err'); $('nameErr').textContent = 'اكتب اسمك أولًا، ثم اضغط على «ابدأ التقويم».'; $('inName').focus(); return; }
      $('fName').classList.remove('err'); $('nameErr').textContent = '';
      S.name = n; S.klass = $('inClass').value.trim();
      beginQuiz();
    });
    $('inName').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnStart').click(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.__assess = { QUESTIONS: QUESTIONS, state: function () { return S; } };
})();
