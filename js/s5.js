/* =====================================================================
   s5.js — الخطوة ٥: الربط (النخلة وشجرة الخوخ)          owner: SCREEN agent 5
   Problem-based learning, step ٥: the pupil links the palm to the peach tree
   of the lesson (book p.32/34). No pollination anywhere on this screen.
     1) w14 asks: «بماذا تشبه… وبماذا تختلف…؟ اضغط على بطاقة الشبه، ثم…»
        Ring + arrow on the two «شبه» cards (the «اختلاف» group waits, faded).
          right  «كلتاهما تكوّن ثمارًا فيها بذور.»  -> api.ok + w09
          wrong  «كلتاهما تتكاثر بالفسائل.»          -> api.no, then the card turns into a hint
                 + peach tree pulses + pc04 (why), then ring + arrow on the right card
     2) Ring + arrow on the two «اختلاف» cards; pc08 says what to do now (caption-only until recorded).
          right  «النخلة تتكاثر أيضًا بالفسائل، وفي النخيل نخلة ذكر ونخلة أنثى.»
          wrong  «شجرة الخوخ لا تكوّن ثمارًا.»       -> same, with pc03 (why)
        A right card keeps a ✔ in its dot.
     3) Both right: a short summary line appears and «التالي» is guided -> api.next().
   v3: a TEACH panel comes first (js/stations.js kit, art/teach/peach/*): the pupil opens a date
   and a peach and sees the seed in each (pc01–pc03, «=»), then the palm with offshoots and the
   peach tree without (pc04, «≠»), then a self-scored check (pc05, pc06 as the wrong-answer hint). Only then w14.
   After the difference card is right, pc07 is spoken over the summary and «التالي» is guided.
   Voice: pc01–pc08, w14, w09. Art: teach/peach/tree_palm.png + tree_peach.png
   (fallback art/cards/offshoot_card.png + peach_tree_card.png, Blender renders).
   ===================================================================== */
(function () {
  window.SCREENS = window.SCREENS || [];

  var GROUPS = [
    {
      key: 'same', title: 'شبه', sign: '=',
      cards: [
        { ok: false, t: 'كلتاهما تتكاثر بالفسائل.',
          hint: 'انظر إلى أسفل جذع شجرة الخوخ: لا توجد فسائل.', voice: 'pc04' },
        { ok: true,  t: 'كلتاهما تكوّن ثمارًا فيها بذور.' }
      ]
    },
    {
      key: 'diff', title: 'اختلاف', sign: '≠',
      cards: [
        { ok: true,  t: 'النخلة تتكاثر أيضًا بالفسائل، وفي النخيل نخلة ذكر ونخلة أنثى.' },
        { ok: false, t: 'شجرة الخوخ لا تكوّن ثمارًا.',
          hint: 'تذكّر الخوخة التي فتحتها: فيها ثمرة وبذرة.', voice: 'pc03' }
      ]
    }
  ];

  /* phase-2 instruction; caption-only until audio/pc08.mp3 is recorded */

  var CSS = [
    '.sim-s5{justify-content:flex-start;gap:12px;padding-top:12px}',
    '.s5-wrap{flex:1 1 auto;min-height:0;width:100%;max-width:1000px;align-self:center;display:flex;flex-direction:column;gap:12px}',
    /* the two trees */
    '.s5-trees{flex:0 1 30%;min-height:110px;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch;gap:12px}',
    '.s5-tree{position:relative;display:flex;flex-direction:column;align-items:center;min-height:0;margin:0;padding:6px 8px 8px;border-radius:26px;',
    ' border:4px solid #FFFFFF;background:radial-gradient(90% 80% at 50% 10%,#FFFFFF 0%,#EEF7FF 55%,#D7ECFB 100%);',
    ' box-shadow:0 0 0 2px #A9D2F0,0 6px 0 rgba(63,127,181,.25),0 14px 20px -12px rgba(10,40,60,.5)}',
    '.s5-tree::after{content:"";position:absolute;left:0;right:0;bottom:0;height:30%;border-radius:0 0 22px 22px;pointer-events:none;',
    ' background:linear-gradient(180deg,rgba(233,217,180,0),rgba(214,190,140,.45))}',
    '.s5-tree img{flex:1 1 auto;min-height:0;width:100%;object-fit:contain;position:relative;z-index:1;pointer-events:none;',
    ' filter:drop-shadow(0 8px 8px rgba(10,40,25,.25))}',
    '.s5-tree figcaption{position:relative;z-index:2;flex:none;margin-top:-6px}',
    '.s5-vs{align-self:center;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    ' font-size:var(--fs-title);font-weight:700;color:var(--honey-900);border:3px solid #FFFFFF;',
    ' background:radial-gradient(circle at 50% 30%,#FFFFFF,var(--honey-400));box-shadow:0 4px 0 var(--honey-700)}',
    /* the two groups */
    '.s5-groups{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:1fr;grid-auto-rows:minmax(0,1fr);gap:14px}',
    '.s5-group{display:flex;flex-direction:column;gap:10px;min-height:0;padding:10px 12px 12px;border-radius:26px;',
    ' border:3px solid #FFFFFF;background:linear-gradient(180deg,#FFFFFF,var(--cream));',
    ' box-shadow:0 0 0 2px var(--green-200),0 5px 0 rgba(32,91,69,.2),0 14px 20px -12px rgba(10,40,25,.45);transition:opacity .3s,filter .3s}',
    '.s5-group.is-wait{opacity:.45;filter:grayscale(.6)}',
    '.s5-group.is-done{box-shadow:0 0 0 3px var(--ok),0 5px 0 rgba(32,91,69,.25),0 14px 20px -12px rgba(10,40,25,.45)}',
    '.s5-head{display:flex;align-items:center;justify-content:center;gap:10px}',
    '.s5-sign{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    ' font-size:28px;font-weight:700;line-height:1;color:#FFFFFF;background:linear-gradient(180deg,var(--green-400),var(--green-800));',
    ' border:3px solid #FFFFFF;box-shadow:0 3px 0 var(--green-900)}',
    '.s5-group.diff .s5-sign{background:linear-gradient(180deg,var(--honey-500),var(--honey-700));box-shadow:0 3px 0 var(--honey-900)}',
    '.s5-cards{flex:1 1 auto;min-height:0;display:flex;flex-direction:row;gap:14px}',
    '.s5-card{position:relative;flex:1 1 0;min-height:var(--touch);display:flex;align-items:center;gap:12px;padding:10px 16px;',
    ' border-radius:22px;border:3px solid #F2C45A;cursor:pointer;text-align:right;font:700 var(--fs-body)/1.4 var(--font);color:var(--green-800);',
    ' background:linear-gradient(180deg,#FFFDF4,var(--honey-100));',
    ' box-shadow:0 5px 0 rgba(201,130,30,.45),0 12px 18px -12px rgba(90,58,5,.5);transition:transform .15s}',
    '.s5-card:active{transform:translateY(3px)}',
    '.s5-card .s5-dot{flex:none;width:22px;height:22px;border-radius:50%;border:3px solid #FFFFFF;',
    ' background:radial-gradient(circle at 50% 35%,#FFF6D6 0 25%,var(--honey-400) 55%,var(--honey-600));box-shadow:0 0 0 2px rgba(201,130,30,.5)}',
    '.s5-card.sim-ok{border-color:var(--ok);background:linear-gradient(180deg,#FFFFFF,var(--green-100))}',
    '.s5-card.sim-ok .s5-dot{width:30px;height:30px;display:flex;align-items:center;justify-content:center;font:700 18px/1 var(--font);color:#FFFFFF;background:var(--ok)}',
    '.s5-card.is-out{opacity:.4;filter:grayscale(.7);pointer-events:none}',
    '.s5-card.is-gone{display:none}',
    /* wrong card: after the red shake it turns into the hint (why it is wrong), so no extra row is needed */
    '.s5-card.is-why{opacity:1;filter:none;pointer-events:none;border:3px dashed var(--honey-600);color:var(--honey-900);',
    ' background:linear-gradient(180deg,#FFFFFF,var(--honey-100));box-shadow:none}',
    '.s5-card.is-why .s5-dot{width:30px;height:30px;display:flex;align-items:center;justify-content:center;font:700 18px/1 var(--font);',
    ' color:#FFFFFF;background:var(--honey-600);box-shadow:none}',
    '.s5-tree.is-pulse{animation:s5-pulse .55s ease 3}',
    '@keyframes s5-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05);box-shadow:0 0 0 5px var(--honey-400),0 6px 0 rgba(63,127,181,.25)}}',
    /* end: summary + next */
    '.s5-end{flex:none;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:nowrap;margin-top:58px}',
    '.s5-end .btn{flex:none}',
    /* end: each group becomes one row (head beside its right card), so the arrow over «التالي» has room */
    '.s5-wrap.is-end .s5-groups{flex:0 1 auto;grid-auto-rows:auto}',
    '.s5-wrap.is-end .s5-group{flex-direction:row;align-items:center;padding:8px 12px}',
    '.s5-wrap.is-end .s5-head{flex:none;min-width:150px}',
    '.s5-end[hidden]{display:none}',
    '.s5-sum{flex:0 1 auto;min-width:0;font-size:var(--fs-body);font-weight:700;color:var(--green-800);text-align:center;line-height:1.4;',
    ' padding:6px 18px;border-radius:20px;background:rgba(255,255,255,.85);display:flex;gap:18px;align-items:center}',
    '.s5-sum b{color:var(--honey-800);font-size:1.15em;margin-inline-end:6px}',
    '@media (orientation:portrait){',
    ' .s5-trees{flex-basis:28%}',
    '}',
    '@media (orientation:landscape){',
    ' .s5-trees{flex-basis:27%}',
    ' .s5-tree{flex-direction:row;justify-content:center;gap:14px;padding:6px 14px}',
    ' .s5-tree img{flex:0 1 auto;height:100%;width:auto;max-width:58%}',
    ' .s5-tree figcaption{margin:0}',
    ' .s5-vs{width:52px;height:52px}',
    '}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('s5-css')) return;
    var st = document.createElement('style');
    st.id = 's5-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- the teach panel «طاولة المزارع» ---------- */
  function teach(root, api) {
    var Kit = window.P3_KIT, P = (window.P3_POS || {}).peach || { stone: [50, 54], kernel: [50, 52], offshoots: [42, 86], peachBase: [50, 88] };
    if (!Kit) return Promise.resolve();
    var h = api.h;
    function portrait() { return window.innerHeight > window.innerWidth; }
    var k = Kit(api, root, { name: 'peach', title: 'طاولة المزارع: ماذا في داخل الثمرة؟', aspect: function () { return portrait() ? 0.8 : 3.2; } });
    var img = new Image();
    img.onload = function () { k.stage.style.backgroundImage = 'url("' + img.src + '")'; k.stage.classList.add('has-table'); };
    img.src = api.art('teach/peach/table.png');
    var duo = h('div', { class: 'p3-st-duo' });
    k.stage.appendChild(duo);
    var fD = k.fig(duo, 'is-date', 'تمرة من النخلة'), fP = k.fig(duo, 'is-peach', 'خوخة من شجرة الخوخ');
    k.show(fD, 'peach/date_whole.png', 'تمرة', 300);
    k.show(fP, 'peach/peach_whole.png', 'خوخة', 300);
    var pD = k.pin(fD, [50, 50], 'التمرة'), pP = k.pin(fP, [50, 50], 'الخوخة');
    var eq = h('div', { class: 'p3-st-sign', text: '=' });
    var tries = 0;
    return k.press(pD, 'pc01').then(function () {
      return k.show(fD, 'peach/date_open.png', 'التمرة مفتوحة والنواة فيها', 700);
    }).then(function () {
      var m = h('div', { class: 'p3-st-mark is-still' }); m.style.left = P.stone[0] + '%'; m.style.top = P.stone[1] + '%'; fD.appendChild(m);
      k.chip(fD, [P.stone[0], P.stone[1] - 22], 'نواة = بذرة', 'is-tag');
      return k.press(pP, 'pc02');
    }).then(function () {
      return k.show(fP, 'peach/peach_open.png', 'الخوخة مفتوحة والنواة فيها', 700);
    }).then(function () {
      var lens = h('div', { class: 'p3-st-lens' });
      var lf = k.fig(lens, 'is-lens');
      k.show(lf, 'peach/peach_kernel.png', 'البذرة داخل نواة الخوخ', 300);
      fP.appendChild(lens);
      k.chip(fP, [P.kernel[0], 12], 'في النواة بذرة', 'is-tag');
      duo.appendChild(eq);
      return api.say('pc03');
    }).then(function () {
      /* the two trees: offshoots at the palm's base, none at the peach */
      duo.innerHTML = '';
      var tP = k.fig(duo, 'is-palm', 'النخلة'), tQ = k.fig(duo, 'is-peachtree', 'شجرة الخوخ');
      k.show(tP, 'peach/tree_palm.png', 'نخلة وفسائلها', 600);
      k.show(tQ, 'peach/tree_peach.png', 'شجرة الخوخ', 600);
      var m2 = h('div', { class: 'p3-st-mark' }); m2.style.left = P.offshoots[0] + '%'; m2.style.top = P.offshoots[1] + '%'; tP.appendChild(m2);
      k.chip(tP, [P.offshoots[0], P.offshoots[1] - 16], 'فسائل', 'is-tag');
      k.chip(tQ, [P.peachBase[0], P.peachBase[1] - 16], '✕ فسائل', 'is-honey');
      eq.textContent = '≠';
      duo.appendChild(eq);
      return api.say('pc04').then(function () {
        m2.remove();
        Array.prototype.slice.call(duo.querySelectorAll('.p3-st-chip')).forEach(function (c) { c.remove(); });
        eq.remove();
        var a = k.pin(tP, [50, 45], 'النخلة', 'is-choice'), b = k.pin(tQ, [50, 45], 'شجرة الخوخ', 'is-choice');
        return k.choice([{ el: a, right: true }, { el: b, right: false, wrong: 'pc06' }], { prompt: 'pc05', hint: 'pc06', out: true });
      });
    }).then(function (r) {
      tries = r ? r.tries : 1;
      api.store.set('p3_peach', { tries: tries });
      return k.close();
    });
  }

  window.SCREENS[5] = {
    mount: function (root, api) {
      injectCss();
      var h = api.h;

      /* trees: palm (right in RTL) and peach */
      /* the same pair as the teach panel (palm WITH offshoots, peach without);
         until teach/peach/tree_*.png are rendered, the card renders are used */
      function tree(src, fallback, name) {
        var im = h('img', { alt: name, draggable: 'false' });
        im.onerror = function () { im.onerror = null; im.src = api.art(fallback); };
        im.src = api.art(src);
        return h('figure', { class: 's5-tree' }, [im, h('figcaption', { class: 'chip green', text: name })]);
      }
      var palmFig = tree('teach/peach/tree_palm.png', 'cards/offshoot_card.png', 'النخلة');
      var peachFig = tree('teach/peach/tree_peach.png', 'cards/peach_tree_card.png', 'شجرة الخوخ');
      var trees = h('div', { class: 's5-trees' }, [palmFig, h('div', { class: 's5-vs', text: '؟' }), peachFig]);

      /* the two groups of cards */
      var groupEls = GROUPS.map(function (g) {
        var cards = g.cards.map(function (c) {
          return h('button', { class: 's5-card', type: 'button', 'data-ok': c.ok ? '1' : '0' }, [
            h('span', { class: 's5-dot' }),
            h('span', { class: 's5-t', text: c.t })
          ]);
        });
        var el = h('section', { class: 's5-group ' + g.key }, [
          h('div', { class: 's5-head' }, [
            h('span', { class: 's5-sign', text: g.sign }),
            h('span', { class: 'chip white', text: g.title })
          ]),
          h('div', { class: 's5-cards' }, cards)
        ]);
        return { g: g, el: el, cards: cards };
      });

      var nextBtn = h('button', { class: 'btn honey big', type: 'button' }, [
        h('span', { text: 'التالي' }),
        h('img', { src: api.art('ui/next_g.svg'), alt: '' })
      ]);
      var end = h('div', { class: 's5-end', hidden: '' }, [
        h('div', { class: 's5-sum' }, [
          h('span', {}, [h('b', { text: '=' }), h('span', { text: 'ثمار فيها بذور' })]),
          h('span', {}, [h('b', { text: '≠' }), h('span', { text: 'فسائل، نخلة ذكر ونخلة أنثى' })])
        ]),
        nextBtn
      ]);

      var wrap;
      root.appendChild(wrap = h('div', { class: 's5-wrap' }, [
        trees,
        h('div', { class: 's5-groups' }, groupEls.map(function (x) { return x.el; })),
        end
      ]));

      var phase = 0, busy = false;

      function startPhase(i, speak) {
        phase = i;
        groupEls.forEach(function (x, j) { x.el.classList.toggle('is-wait', j > i); });
        var open = groupEls[i].cards.filter(function (c) { return !c.classList.contains('is-out'); });
        /* every choice card: ring + bouncing arrow (same look on both, gives nothing away) */
        api.guide(open, { shape: 'box', pad: 6, arrow: 'down' });
        if (!speak) return;
        if (i === 0) api.say('w14');
        else api.say('pc08');
      }

      /* the summary has no recording: the pupil reads it while «التالي» is
         guided; if he does not press, the step moves on by itself after 6.5 s
         (no silent dead end, QA guidance #5). */
      var leaving = false;
      function goNext() {
        if (leaving || !api.alive()) return;
        leaving = true;
        api.unguide();
        api.next();
      }
      function finish() {
        api.unguide();
        wrap.classList.add('is-end');
        end.hidden = false;
        api.timeout(function () { api.guide(nextBtn); }, 60);
        api.say('pc07').then(function (ok) { if (ok !== false && api.alive()) api.timeout(goNext, 6000); });
      }

      groupEls.forEach(function (x, gi) {
        x.cards.forEach(function (card) {
          api.tap(card, function () {
            if (busy || gi !== phase || card.classList.contains('sim-ok')) return;
            if (card.getAttribute('data-ok') === '1') {
              busy = true;
              api.unguide();
              x.cards.forEach(function (c) { if (c !== card) c.classList.add('is-out'); });
              /* keep only the right statement, full width, after the feedback */
              api.timeout(function () { x.cards.forEach(function (c) { if (c !== card) c.classList.add('is-gone'); }); }, 900);
              x.el.classList.add('is-done');
              api.ok(card);
              card.querySelector('.s5-dot').textContent = '✔';   /* the check stays */
              api.say('w09').then(function (ended) {
                busy = false;
                if (!api.alive()) return;
                if (gi === 0) startPhase(1, ended);
                else finish();
              });
            } else {
              /* wrong: red shake + why (the card turns into the hint, the peach tree pulses, the
                 teach line that explains it plays); then only the right card stays guided */
              var c = x.g.cards[x.cards.indexOf(card)];
              busy = true;
              api.unguide();
              api.no(card);
              card.classList.add('is-out');
              api.timeout(function () {
                card.classList.add('is-why');
                card.querySelector('.s5-dot').textContent = '!';
                card.querySelector('.s5-t').textContent = c.hint;
              }, 650);
              peachFig.classList.remove('is-pulse');
              void peachFig.offsetWidth;
              peachFig.classList.add('is-pulse');
              api.say(c.voice).then(function () {
                busy = false;
                peachFig.classList.remove('is-pulse');
                if (api.alive()) startPhase(phase, false);
              });
            }
          });
        });
      });

      api.tap(nextBtn, goNext);

      /* start: the teach panel first, then the similarity group guided + w14 */
      groupEls.forEach(function (x) { x.el.classList.add('is-wait'); });
      teach(root, api).then(function () {
        if (!api.alive()) return;
        startPhase(0, false);
        api.say('w14');
      });
    },
    unmount: function () {}
  };
})();
