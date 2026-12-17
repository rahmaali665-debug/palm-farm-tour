/* =====================================================================
   s1.js — الخطوة ١: عرض المشكلة                     owner: SCREEN agent 1
   Phase A  'problem' : farmer-hands card + the problem text, glowing (CSS, no ring) while w01 plays.
   Phase B  'reveal'  : the three hypothesis cards pop in one at a time (no ring: not tappable yet).
   Phase C  'pick'    : w02 + a glowing circle above every card (all three ringed, each with its own bouncing
                        arrow pointing down at it from the empty band above the cards, all tappable:
                        the pupil chooses freely; no right / wrong here, he checks it in step ٤).
   Phase D  'saved'   : chosen card = honey «فرضيتي» tag, the others fade, a saved strip, next.
   Store: 'hypothesis'     = 0|1|2 (DOM / screen order, the agreed key, read by s4)
          'hypothesisText' = the chosen sentence (so s4 can show it without copying these strings)
   Hypotheses use the same order and wording as the three solutions of step ٤, so index i of
   the hypothesis = index i of the matching solution (1 = the correct one).
   Uses only the engine API. Art: art/cards/*.png, art/dates/*.png (Blender renders).
   ===================================================================== */
(function () {
  window.SCREENS = window.SCREENS || [];

  var HYPS = [
    /* a = the planting picture, b = the picking picture(s) in reading order (RTL: first one on the right,
       '←' between them), the same pictures as the matching solution rows of step ٤. Each picture has a
       small text tag under it, so the pupil does not have to read tiny details (flowers, fruit colour). */
    { t: 'يأخذ الفسائل من نخلة ذكر، ويقطف الرطب قبل الخلال.', a: ['cards/male_palm_card.png', 'نخلة ذكر'],
      b: [['dates/rutab.png', 'رطب'], ['dates/khalal.png', 'خلال']] },
    { t: 'يأخذ الفسائل من نخلة أنثى، ويقطف الرطب بعد الخلال.', a: ['cards/female_palm_card.png', 'نخلة أنثى'],
      b: [['dates/khalal.png', 'خلال'], ['dates/rutab.png', 'رطب']] },
    { t: 'يزرع نواة تمر، ويقطف الثمرة وهي كمري.', a: [null, 'نواة تمر'],
      b: [['dates/kimri.png', 'كمري']] }
  ];

  /* a date seed (نواة): no seed render exists in art/ yet, so it is drawn here as an SVG —
     an elongated pale-brown seed with its long groove and a small round germ pore. */
  var SEED_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
    '<defs><radialGradient id="g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#E9D3B0"/>' +
    '<stop offset=".55" stop-color="#C49A6C"/><stop offset="1" stop-color="#8A6038"/></radialGradient>' +
    '<linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E4A28"/><stop offset=".5" stop-color="#4A2F17"/>' +
    '<stop offset="1" stop-color="#7A5430"/></linearGradient></defs>' +
    '<ellipse cx="62" cy="104" rx="40" ry="7" fill="rgba(60,40,15,.22)"/>' +
    '<g transform="rotate(-28 60 60)">' +
    '<ellipse cx="60" cy="60" rx="20" ry="47" fill="url(#g)" stroke="#7A5430" stroke-width="1.5"/>' +
    '<path d="M60 17 C57 35 57 85 60 103 C63 85 63 35 60 17 Z" fill="url(#v)" opacity=".9"/>' +
    '<path d="M52 24 C46 40 46 80 52 96" fill="none" stroke="#F6E7CC" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
    '<circle cx="71" cy="64" r="2.6" fill="#6E4A28"/>' +
    '</g></svg>');

  var CSS = [
    '.sim-s1{justify-content:flex-start;gap:14px;padding-top:12px}',
    /* ---- problem card ---- */
    '.s1-prob{position:relative;align-self:center;width:100%;max-width:900px;display:flex;align-items:center;gap:16px;',
    ' padding:10px 20px 10px 16px;border-radius:28px;border:3px solid #F2C45A;',
    ' background:radial-gradient(120% 140% at 100% 0%,#FFFFFF 0%,#FFFDF4 45%,var(--honey-100) 100%);',
    ' box-shadow:0 5px 0 rgba(201,130,30,.35),0 14px 22px -14px rgba(90,58,5,.5);',
    ' animation:s1-up .45s ease-out both}',
    '.s1-farmer{flex:none;width:150px;height:150px;border-radius:24px;overflow:hidden;',
    ' background:radial-gradient(circle at 50% 35%,#FFFFFF 0%,#EAF6E2 60%,#CFE9BE 100%);border:3px solid #FFFFFF;',
    ' box-shadow:0 0 0 2px #87C76B,0 6px 12px -6px rgba(10,40,25,.45)}',
    '.s1-farmer img{display:block;width:100%;height:100%;object-fit:contain;transform:scale(1.08);transform-origin:50% 60%;',
    ' animation:s1-bob 3.2s ease-in-out infinite;pointer-events:none}',
    '@keyframes s1-bob{0%,100%{translate:0 0}50%{translate:0 -4px}}',
    '.s1-ptext{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:8px}',
    '.s1-ptext .chip{font-size:var(--fs-body);padding:4px 18px 3px}',
    '.s1-say{margin:0;font-size:var(--fs-big);font-weight:700;line-height:1.35;color:var(--green-800)}',
    '.s1-qs{display:flex;flex-wrap:wrap;gap:8px 10px}',
    '.s1-qq{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 4px 16px;border-radius:20px;',
    ' font-size:var(--fs-body);font-weight:700;line-height:1.25;color:var(--honey-900);background:#FFFFFF;',
    ' border:2px solid var(--honey-500);box-shadow:0 3px 0 rgba(201,130,30,.35)}',
    '.s1-qq b{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    ' font-size:20px;color:#FFFFFF;background:linear-gradient(180deg,var(--honey-500),var(--honey-700))}',
    /* ---- hypotheses ---- */
    '.s1-hyps{flex:1 1 auto;min-height:0;width:100%;max-width:940px;align-self:center;display:grid;',
    ' grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding-top:34px;box-sizing:border-box}',
    '.s1-card{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:6px;min-height:0;',
    ' padding:30px 12px 10px;border-radius:24px;border:3px solid #87C76B;cursor:pointer;touch-action:manipulation;',
    ' font-family:inherit;color:var(--green-800);text-align:center;',
    ' background:linear-gradient(180deg,#FFFFFF 0%,#F3FBEE 100%);',
    ' box-shadow:0 5px 0 rgba(32,91,69,.32),0 14px 18px -10px rgba(10,40,25,.4);',
    ' opacity:0;transform:translateY(26px) scale(.94);pointer-events:none;',
    ' transition:opacity .4s ease,transform .45s cubic-bezier(.3,1.4,.5,1),box-shadow .25s,filter .3s}',
    '.s1-card.is-in{opacity:1;transform:none}',
    '.sim-s1 .s1-card:not(.is-in){opacity:0;visibility:hidden}',
    '.sim-s1.is-pick .s1-card{pointer-events:auto}',
    '.s1-card:active{transform:translateY(3px)}',
    '.s1-pics{flex:1 1 auto;min-height:70px;position:relative;display:flex;align-items:flex-end;justify-content:center;gap:4px;',
    ' border-radius:18px;background:radial-gradient(90% 80% at 50% 30%,#FFFFFF 0%,#EAF6E2 70%,#D7EEC9 100%)}',
    /* each picture = a figure: the image + a small text tag under it */
    '.s1-fig{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding-bottom:4px}',
    '.s1-fig img{display:block;width:100%;flex:1 1 0;min-height:0;object-fit:contain;pointer-events:none}',
    '.s1-fig.s1-a{flex:1 1 0}',
    '.s1-fig.s1-b{flex:.74 1 0}',
    '.s1-fig.s1-b img{flex:0 1 auto;max-height:84px}',
    '.s1-fig.s1-b.solo{flex:.9 1 0}.s1-fig.s1-b.solo img{max-height:104px}',
    '.s1-fig.s1-seed img{flex:0 1 auto;max-height:110px}',
    '.s1-tag{flex:none;padding:1px 9px 0;border-radius:12px;font-size:var(--fs-small);font-weight:700;line-height:1.3;white-space:nowrap;',
    ' color:var(--green-800);background:#FFFFFF;border:2px solid #87C76B}',
    '.s1-then{flex:none;align-self:flex-end;margin:0 -2px 50px;font-size:24px;line-height:1;font-weight:700;color:var(--honey-700)}',
    '.s1-txt{font-size:var(--fs-body);font-weight:700;line-height:1.32;min-height:2.64em;display:flex;align-items:center;justify-content:center}',
    /* the glowing circle above each hypothesis (sits on the card top edge) */
    '.s1-dot{position:absolute;top:-31px;left:50%;margin-left:-30px;width:60px;height:60px;border-radius:50%;z-index:2;',
    ' display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:var(--honey-900);',
    ' background:radial-gradient(circle at 50% 35%,#FFFFFF 0%,#FFF3C4 40%,var(--honey-400) 75%,var(--honey-600) 100%);',
    ' border:3px solid #FFFFFF;box-shadow:0 0 0 2px var(--honey-600),0 0 18px 6px rgba(255,209,102,.85),0 4px 0 var(--honey-700)}',
    '.sim-s1.is-pick .s1-dot{animation:s1-glow 1.3s ease-in-out infinite}',
    '@keyframes s1-glow{0%,100%{box-shadow:0 0 0 2px var(--honey-600),0 0 12px 4px rgba(255,209,102,.7),0 4px 0 var(--honey-700)}',
    ' 50%{box-shadow:0 0 0 2px var(--honey-600),0 0 28px 12px rgba(255,209,102,1),0 4px 0 var(--honey-700)}}',
    '.s1-card.is-chosen{border-color:var(--honey-500);background:linear-gradient(180deg,#FFFDF4,var(--honey-100));',
    ' box-shadow:0 0 0 6px var(--honey-400),0 5px 0 var(--honey-700),0 16px 22px -12px rgba(90,58,5,.5)}',
    '.s1-card.is-chosen .s1-dot{animation:none;color:#FFFFFF;background:linear-gradient(180deg,var(--green-400),var(--green-800));',
    ' box-shadow:0 0 0 2px var(--green-900),0 4px 0 var(--green-900)}',
    '.s1-card.is-off{opacity:.4;filter:grayscale(.6)}',
    '.s1-mine{position:absolute;top:-16px;right:-6px;z-index:3;padding:4px 14px 3px;border-radius:16px;',
    ' font-size:var(--fs-small);font-weight:700;color:#FFFFFF;background:linear-gradient(180deg,var(--honey-500),var(--honey-700));',
    ' border:2px solid #FFFFFF;box-shadow:0 3px 0 var(--honey-800);animation:s1-pop .4s cubic-bezier(.3,1.6,.5,1) both}',
    '@keyframes s1-pop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}',
    /* phase A: the problem card glows (not a ring: it is not a button) */
    '.s1-prob.is-lit{animation:s1-up .45s ease-out both,s1-lit 1.6s ease-in-out .45s infinite}',
    '@keyframes s1-lit{0%,100%{box-shadow:0 5px 0 rgba(201,130,30,.35),0 0 0 0 rgba(255,209,102,0)}',
    ' 50%{box-shadow:0 5px 0 rgba(201,130,30,.35),0 0 22px 8px rgba(255,209,102,.9)}}',
    /* phase B: each card pops in (no ring: the cards cannot be pressed yet) */
    '.sim-s1.is-reveal .s1-card.is-in{animation:s1-pop .45s cubic-bezier(.3,1.5,.5,1) both}',
    '@keyframes s1-up{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}',
    /* saved strip (replaces the problem card in phase D) */
    '.s1-saved{display:none;align-self:center;align-items:center;gap:14px;width:100%;max-width:900px;box-sizing:border-box;',
    ' padding:12px 22px;border-radius:24px;font-size:var(--fs-body);font-weight:700;color:var(--green-800);line-height:1.35;',
    ' background:linear-gradient(180deg,#FFFFFF,var(--green-100));border:3px solid #87C76B;',
    ' box-shadow:0 5px 0 rgba(32,91,69,.3),0 14px 22px -14px rgba(10,40,25,.5)}',
    '.s1-saved .s1-tick{flex:none;width:52px;height:52px;background:center/contain no-repeat}',
    '.sim-s1.is-saved .s1-prob{display:none}',
    '.sim-s1.is-saved .s1-saved{display:flex;animation:s1-pop .45s cubic-bezier(.3,1.4,.5,1) both}',
    /* phase D keeps the pick-phase layout (no jump): the cards keep their measured height (set in pick()) */
    '.sim-s1.is-saved .s1-hyps{padding-top:112px}',
    /* in the pick phase the problem card gets compact, so the arrows above the circles have room */
    /* (the «مشكلة المزارع» chip goes in the pick phase: the band above the circles must fit the whole arrow) */
    '.sim-s1.is-reveal .s1-farmer,.sim-s1.is-pick .s1-farmer{width:112px;height:112px}.sim-s1.is-reveal .s1-ptext .chip,.sim-s1.is-pick .s1-ptext .chip{display:none}',
    '.sim-s1.is-pick .s1-hyps{padding-top:112px}',
    '.sim-s1.is-reveal .s1-hyps{padding-top:112px}',
    '@media (orientation:landscape) and (max-height:700px){.s1-farmer{width:120px;height:120px}',
    ' .sim-s1.is-reveal .s1-farmer,.sim-s1.is-pick .s1-farmer{width:92px;height:92px}',
    ' .sim-s1.is-pick .s1-hyps,.sim-s1.is-reveal .s1-hyps,.sim-s1.is-saved .s1-hyps{padding-top:96px}}',
    '@media (orientation:portrait){.sim-s1{gap:16px}.s1-farmer{width:170px;height:170px}.s1-hyps{gap:14px}',
    ' .s1-card{padding:32px 8px 10px}.s1-pics{min-height:150px}.s1-fig.s1-b img{max-height:70px}.s1-fig.s1-b.solo img{max-height:110px}',
    ' .s1-then{font-size:20px;margin-bottom:46px}.s1-tag{padding:1px 4px 0;font-size:17px}.s1-pics{gap:2px}',
    ' .s1-fig.s1-a{flex:.8 1 0}.s1-fig.s1-b{flex:.85 1 0}.s1-fig.s1-b img{max-height:80px}',
    ' .s1-txt{min-height:3.96em}.sim-s1.is-reveal .s1-farmer,.sim-s1.is-pick .s1-farmer{width:120px;height:120px}',
    ' .s1-pics{min-height:104px}.sim-s1.is-pick .s1-hyps,.sim-s1.is-reveal .s1-hyps,.sim-s1.is-saved .s1-hyps{padding-top:104px}}',
    /* 1024x768: a little more room for the pictures */
    '@media (orientation:landscape) and (max-height:800px){.s1-txt{font-size:calc(var(--fs-body) - 2px)}.sim-s1.is-pick .s1-hyps,.sim-s1.is-reveal .s1-hyps,.sim-s1.is-saved .s1-hyps{padding-top:100px}}',
    '@media (prefers-reduced-motion:reduce){.s1-farmer img,.sim-s1.is-pick .s1-dot,.s1-prob.is-lit,.sim-s1.is-reveal .s1-card.is-in{animation:none}}'
  ].join('\n');

  function addCss() {
    if (document.getElementById('s1-css')) return;
    var st = document.createElement('style');
    st.id = 's1-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  window.SCREENS[1] = {
    mount: function (root, api) {
      addCss();
      var h = api.h;
      var phase = 'problem';           // problem -> reveal -> pick -> saved

      /* ---- the problem: farmer hands (no face) holding an offshoot + the problem text ---- */
      var prob = h('div', { class: 's1-prob' }, [
        h('div', { class: 's1-farmer' }, h('img', { src: api.art('cards/farmer_hands.png'), alt: 'يدا المزارع تحملان فسيلة نخلة', draggable: 'false' })),
        h('div', { class: 's1-ptext' }, [
          h('span', { class: 'chip', text: 'مشكلة المزارع' }),
          h('p', { class: 's1-say', text: 'يريد المزارع في البحرين أن يزرع نخيلًا جديدًا يحمل التمر.' }),
          h('div', { class: 's1-qs' }, [
            h('span', { class: 's1-qq' }, [h('b', { text: '؟' }), h('span', { text: 'أي نخلة يأخذ منها الفسائل؟' })]),
            h('span', { class: 's1-qq' }, [h('b', { text: '؟' }), h('span', { text: 'ومتى يقطف الرطب؟' })])
          ])
        ])
      ]);

      function fig(cls, src, tag) {
        return h('div', { class: 's1-fig ' + cls }, [
          h('img', { src: src, alt: tag, draggable: 'false' }),
          h('span', { class: 's1-tag', text: tag })
        ]);
      }
      function pics(hy) {
        var out = [fig(hy.a[0] ? 's1-a' : 's1-a s1-seed', hy.a[0] ? api.art(hy.a[0]) : SEED_SVG, hy.a[1])];
        var solo = hy.b.length === 1 ? ' solo' : '';
        hy.b.forEach(function (im, j) {
          if (j) out.push(h('span', { class: 's1-then', text: '←', 'aria-hidden': 'true' }));
          out.push(fig('s1-b' + solo, api.art(im[0]), im[1]));
        });
        return out;
      }

      /* ---- three hypothesis cards, each with a glowing circle above it ---- */
      var dots = [];
      var cards = HYPS.map(function (hy, i) {
        var dot = h('span', { class: 's1-dot', text: api.num(i + 1), 'aria-hidden': 'true' });
        dots.push(dot);
        return h('button', { type: 'button', class: 's1-card', 'data-i': String(i), 'aria-label': 'الفرضية ' + api.num(i + 1) + ': ' + hy.t }, [
          dot,
          h('div', { class: 's1-pics' }, pics(hy)),
          h('div', { class: 's1-txt', text: hy.t })
        ]);
      });
      var hyps = h('div', { class: 's1-hyps' }, cards);

      /* ---- saved strip ---- */
      var savedText = h('span');
      var saved = h('div', { class: 's1-saved' }, [
        h('span', { class: 's1-tick', style: { backgroundImage: 'url("' + api.art('ui/star.svg') + '")' } }),
        savedText
      ]);

      root.appendChild(prob);
      root.appendChild(saved);
      root.appendChild(hyps);

      /* a say() that never stalls the flow: if the pupil presses «أعد الجملة» the first promise
         resolves false; then we still go on after a reading delay. */
      function sayThen(code, ms, fn, opts) {
        var my = phase;
        api.say(code, opts).then(function (ok) {
          if (!api.alive() || phase !== my) return;
          if (ok) fn(); else api.wait(ms).then(function (alive) { if (alive && phase === my) fn(); });
        });
      }

      /* ---- phase B: reveal the cards one at a time, the ring hops onto each ---- */
      function reveal() {
        if (phase !== 'problem') return;
        phase = 'reveal';
        api.unguide();
        prob.classList.remove('is-lit');
        root.classList.add('is-reveal');
        var i = 0;
        (function one() {
          if (!api.alive() || phase !== 'reveal') return;
          if (i >= cards.length) { startPick(); return; }
          var c = cards[i];
          c.classList.add('is-in');
          i++;
          api.wait(900).then(function (alive) { if (alive) one(); });
        })();
      }

      /* ---- phase C: w02 + every glowing circle ringed; the pupil picks freely ---- */
      function startPick() {
        phase = 'pick';
        root.classList.remove('is-reveal');
        root.classList.add('is-pick');
        cards.forEach(function (c) { c.classList.add('is-in'); });
        api.wait(120).then(function (alive) {
          if (!alive || phase !== 'pick') return;
          api.guide(dots, { shape: 'circle', arrow: 'down', pad: 6 });
          api.say('w02');
        });
      }

      /* ---- phase D: save the hypothesis (no right / wrong now) ---- */
      function pick(i) {
        if (phase !== 'pick') return;
        phase = 'saved';
        var hy = HYPS[i];
        api.store.set('hypothesis', i);
        api.store.set('hypothesisText', hy.t);
        api.unguide();
        api.sfx('ok');
        /* freeze the layout before the problem card leaves: the strip takes its exact height and the
           cards keep theirs, so nothing jumps while the pupil hears that his choice was saved */
        saved.style.minHeight = prob.offsetHeight + 'px';
        hyps.style.flex = '0 0 ' + hyps.offsetHeight + 'px';
        cards[i].classList.add('is-chosen');
        cards[i].setAttribute('data-locked', '');
        cards[i].appendChild(h('span', { class: 's1-mine', text: 'فرضيتي' }));
        cards.forEach(function (c, k) { if (k !== i) c.classList.add('is-off'); });
        root.classList.remove('is-pick');
        root.classList.add('is-saved');
        savedText.textContent = 'فرضيتك: ' + hy.t + ' ستتحقق منها في الخطوة ' + api.num(4) + ' بعد الجولة.';
        api.say('s1saved').then(function () {
          api.wait(900).then(function (alive) { if (alive) api.next(); });
        });
      }
      cards.forEach(function (c, i) { api.tap(c, function () { pick(i); }); });
      /* a rotated tablet in the saved phase: let go of the frozen heights */
      api.on(window, 'resize', function () { saved.style.minHeight = ''; hyps.style.flex = ''; });

      /* ---- phase A: the problem glows (CSS only) while w01 plays ---- */
      prob.classList.add('is-lit');
      sayThen('w01', 9000, reveal);
    },
    unmount: function () { /* timers, taps and rings are cleaned by the engine */ }
  };
})();
