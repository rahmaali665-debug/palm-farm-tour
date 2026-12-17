/* s4.js — Step ٤ «اختيار الحل» (screen 4).                       owner: SCREEN agent 4
 * Three solution cards for the farmer's problem = the three hypotheses of s1 (same order and
 * wording). Each card has a glowing honey circle on top (the tour-hotspot look) and two picture rows:
 *   row 1 = where the new palm comes from    row 2 = when he picks (khalal -> rutab, or kimri)
 * Right answer = card ٢: offshoots from a FEMALE palm, pick the RUTAB AFTER the KHALAL.
 *   card ١ = male palm + rutab before khalal   card ٣ = a date stone + picking at kimri
 * Flow (guided, self-learning, auto feedback):
 *   w12 + the three circles ringed -> wrong tap: api.no + w13, that card is set aside and the
 *   rest stay ringed -> right tap: api.ok + w09, the pupil's hypothesis (store 'hypothesis', s1)
 *   is shown beside the solution with «مطابقة / مختلفة» -> «التالي» is ringed alone -> api.next().
 * No pollination content anywhere. Uses only the engine API (ENGINE_API.md). Styles scoped to .sim-s4.
 */
(function () {
  'use strict';

  /* The three solutions = the three hypotheses of s1, same order and same wording, so the pupil
     checks the very sentence he chose (s1: store 'hypothesis' = index, 'hypothesisText' = sentence).
     Index 1 is the right one. Each card shows two picture rows: where the new palm comes from,
     and when the farmer picks. */
  var SOLS = [
    { text: 'يأخذ الفسائل من نخلة ذكر، ويقطف الرطب قبل الخلال.', right: false, why: 's4a',
      rows: [{ imgs: [['cards/male_palm_card.png', 'نخلة ذكر']], cap: 'الفسائل من نخلة ذكر' },
             { imgs: [['dates/rutab.png', 'الرطب'], ['dates/khalal.png', 'الخلال']], cap: 'يقطف الرطب قبل الخلال' }] },
    { text: 'يأخذ الفسائل من نخلة أنثى، ويقطف الرطب بعد الخلال.', right: true,
      rows: [{ imgs: [['cards/female_palm_card.png', 'نخلة أنثى تحمل التمر']], cap: 'الفسائل من نخلة أنثى' },
             { imgs: [['dates/khalal.png', 'الخلال'], ['dates/rutab.png', 'الرطب']], cap: 'يقطف الرطب بعد الخلال' }] },
    { text: 'يزرع نواة تمر، ويقطف الثمرة وهي كمري.', right: false, why: 's4c',
      rows: [{ imgs: [['dates/tamr.png', 'تمر']], cap: 'يزرع نواة تمر' },
             { imgs: [['dates/kimri.png', 'الكمري']], cap: 'يقطف الثمرة وهي كمري' }] }
  ];
  var RIGHT = 1;

  var CSS = [
    '.sim-s4{padding:10px 16px 6px}',
    '.sim-s4 .s4-wrap{flex:1;min-height:0;display:flex;gap:18px;align-items:stretch;justify-content:center}',
    '.sim-s4 .s4-wrap.is-portrait{flex-direction:column}',
    /* hypothesis panel (beside the solutions: start side in landscape, top in portrait) */
    '.sim-s4 .s4-hyp{flex:none;width:clamp(250px,27vw,420px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:26px 14px 16px;position:relative;margin-top:18px;',
    '  border-radius:26px;background:linear-gradient(180deg,#FFFDF4,var(--honey-100,#FFF3C4));border:3px solid #F2C45A;box-shadow:0 5px 0 var(--honey-700,#C9821E),0 14px 20px -12px rgba(90,58,5,.45)}',
    '.sim-s4 .is-portrait .s4-hyp{width:auto;display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"icon text btn" "fb fb btn";align-items:center;padding:24px 16px 14px;margin-top:16px;gap:10px 16px}',
    '.sim-s4 .is-portrait .s4-hyp-icon{grid-area:icon}.sim-s4 .is-portrait .s4-hyp-text{grid-area:text}.sim-s4 .is-portrait .s4-fb{grid-area:fb}.sim-s4 .is-portrait .s4-nextwrap{grid-area:btn;align-self:end}',
    '.sim-s4 .s4-chip{position:absolute;top:-19px;right:50%;transform:translateX(50%);white-space:nowrap;padding:5px 20px 4px;border-radius:20px;font-weight:700;font-size:var(--fs-small,19px);',
    '  color:#FFFFFF;background:linear-gradient(180deg,var(--green-400,#6DBA5A),var(--green-800,#205B45));box-shadow:0 3px 0 var(--green-900,#163F30)}',
    '.sim-s4 .s4-chip.honey{color:var(--honey-900,#5A3A05);background:linear-gradient(180deg,var(--honey-200,#FFEAA8),var(--honey-500,#F2A93B));box-shadow:0 3px 0 var(--honey-700,#C9821E)}',
    '.sim-s4 .s4-hyp-icon{width:62px;height:62px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700;color:var(--honey-900,#5A3A05);',
    '  background:radial-gradient(circle at 50% 32%,#FFF6D6 0 22%,var(--honey-400,#FFD166) 52%,var(--honey-600,#E9A21A) 100%);border:4px solid #FFFFFF;box-shadow:0 4px 8px rgba(60,35,0,.3)}',
    '.sim-s4 .s4-hyp-text{font-size:var(--fs-body,22px);font-weight:700;line-height:1.45;color:var(--green-800,#205B45);text-align:center}',
    '.sim-s4 .is-portrait .s4-hyp-text{flex:1;min-width:0;text-align:right}',
    /* feedback block (verdict + why). Landscape: shown when solved. Portrait: always laid out but
       invisible until solved, so the panel keeps its height and the cards never jump (finding 7) */
    '.sim-s4 .s4-fb{display:none;width:100%;flex-direction:column;gap:6px}',
    '.sim-s4 .is-solved .s4-fb{display:flex}',
    '.sim-s4 .is-portrait .s4-fb{display:flex;visibility:hidden}',
    '.sim-s4 .is-portrait.is-solved .s4-fb{visibility:visible}',
    '.sim-s4 .s4-why{padding:6px 10px;border-radius:14px;background:rgba(255,255,255,.8);font-size:var(--fs-small,19px);font-weight:700;line-height:1.4;color:var(--green-800,#205B45);text-align:center}',
    '.sim-s4 .s4-verdict{display:block;width:100%;padding:8px 10px;border:3px solid transparent;border-radius:16px;font-size:var(--fs-small,19px);font-weight:700;line-height:1.4;text-align:center}',
    '.sim-s4 .s4-verdict.is-show{animation:badge-in .4s cubic-bezier(.3,1.6,.5,1) both}',
    '.sim-s4 .s4-verdict.is-match{color:#FFFFFF;background:linear-gradient(180deg,var(--green-400,#6DBA5A),var(--green-700,#2B6E3E))}',
    '.sim-s4 .s4-verdict.is-diff{color:var(--honey-900,#5A3A05);background:#FFFFFF;border:3px solid var(--honey-500,#F2A93B)}',
    '.sim-s4 .s4-hyp.is-match{border-color:var(--ok,#3E9B4F)}',
    /* solutions */
    '.sim-s4 .s4-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:12px}',
    /* room above the circles (they sit half outside the card top) */
    '.sim-s4 .s4-cards{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding-top:60px}',
    '.sim-s4 .is-portrait .s4-cards{padding-top:56px}',
    /* landscape, solved: tighter panel so the verdict and «التالي» fit under the hypothesis */
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp{justify-content:safe center;gap:8px;padding-top:30px}',
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp-icon{width:46px;height:46px;font-size:26px;border-width:3px}',
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-nextwrap{padding-top:96px}',
    /* landscape, solved: the verdict + why lines need the room of the icon (the verdict already says match / differ) */
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp-icon{display:none}',
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp-text{font-size:24px;line-height:1.35}',
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-verdict{font-size:22px;line-height:1.35}',
    '.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-why{font-size:21px;padding:5px 8px}',   /* no arrow over the cards any more: keep them from sliding down */
    '.sim-s4 .s4-card{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:6px;min-height:0;padding:40px 10px 12px;border-radius:26px;cursor:pointer;',
    '  background:linear-gradient(180deg,#FFFFFF,var(--green-100,#EAF6E2));border:3px solid #FFFFFF;box-shadow:0 5px 0 rgba(43,110,62,.45),0 14px 22px -12px rgba(10,40,25,.5);',
    '  transition:opacity .3s,filter .3s,transform .2s}',
    '.sim-s4 .s4-card:active{transform:scale(.98)}',
    /* glowing circle on the top edge of each card = the tap target the voice names */
    '.sim-s4 .s4-dot{position:absolute;left:50%;top:-42px;width:84px;height:84px;margin-left:-42px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;z-index:2;-webkit-tap-highlight-color:transparent}',
    '.sim-s4 .s4-dot .pano-hs-glow{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(255,231,150,.95) 0 34%,rgba(255,209,102,.55) 52%,rgba(255,209,102,0) 72%);animation:hs-glow 1.6s ease-in-out infinite}',
    '.sim-s4 .s4-dot .pano-hs-core{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    '  border:4px solid #FFFFFF;background:radial-gradient(circle at 50% 32%,#FFF6D6 0 22%,var(--honey-400,#FFD166) 48%,var(--honey-600,#E9A21A) 100%);',
    '  box-shadow:0 0 0 3px rgba(201,130,30,.55),0 6px 12px rgba(60,35,0,.45);font:700 28px/1 var(--font,Calibri);color:var(--honey-900,#5A3A05)}',
    '.sim-s4 .s4-row{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding:4px 4px 6px;border-radius:18px;background:rgba(255,255,255,.7)}',
    '.sim-s4 .s4-row.is-pick{flex:.72}',
    '.sim-s4 .s4-pics{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;gap:2px}',
    '.sim-s4 .s4-pics img{display:block;min-width:0;max-width:100%;max-height:100%;height:100%;object-fit:contain;filter:drop-shadow(0 5px 5px rgba(10,40,25,.22))}',
    '.sim-s4 .s4-pics.two img{max-width:44%}',
    '.sim-s4 .s4-then{flex:none;font-size:26px;font-weight:700;color:var(--honey-700,#C9821E);line-height:1}',
    '.sim-s4 .s4-cap{flex:none;font-size:var(--fs-small,19px);font-weight:700;line-height:1.3;color:var(--green-800,#205B45);text-align:center}',
    '.sim-s4 .s4-cap b{color:var(--honey-800,#7A4B00)}',
    /* a solution the pupil already tried: set aside */
    '.sim-s4 .s4-card.is-out{opacity:.42;filter:grayscale(.75);pointer-events:none}',
    '.sim-s4 .s4-card.is-out .s4-dot .pano-hs-glow{display:none}',
    '.sim-s4 .s4-card.is-out .s4-dot .pano-hs-core{background:#FFFFFF url(art/ui/cross.svg) center/70% no-repeat;color:transparent}',
    '.sim-s4 .s4-card.is-right .s4-dot .pano-hs-glow{animation:none;background:radial-gradient(circle,rgba(140,220,120,.75) 0 36%,rgba(140,220,120,0) 72%)}',
    '.sim-s4 .s4-card.is-right .s4-dot .pano-hs-core{background:#FFFFFF url(art/ui/check.svg) center/76% no-repeat;color:transparent}',
    '.sim-s4 .s4-card.is-done{pointer-events:none}',
    /* while the hint for a wrong choice is spoken, the other cards wait (dimmed, no taps) */
    '.sim-s4 .s4-card.is-wait{opacity:.7;pointer-events:none}',
    /* «التالي» sits under an empty band so the guide arrow above it covers nothing */
    '.sim-s4 .s4-nextwrap{display:none;padding-top:88px}',
    '.sim-s4 .s4-nextwrap.is-show{display:flex;justify-content:center}',
    '.sim-s4 .is-portrait .s4-nextwrap{display:flex;justify-content:center;visibility:hidden}',
    '.sim-s4 .is-portrait .s4-nextwrap.is-show{visibility:visible}',
    '.sim-s4 .s4-next{min-width:150px;animation:badge-in .4s cubic-bezier(.3,1.6,.5,1) both}',
    '.sim-s4 .is-portrait .s4-hyp-icon{width:54px;height:54px;font-size:30px}',
    '@media (max-height:700px) and (orientation:landscape){.sim-s4 .s4-hyp{width:clamp(240px,25vw,360px)}.sim-s4 .s4-cap{font-size:17px}}',
    /* 1024x768: the solved panel (hypothesis, verdict, why, arrow, «التالي») fits the stage */
    '@media (max-height:800px) and (orientation:landscape){.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp{gap:5px;padding:24px 10px 10px}',
    ' .sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp-text{font-size:20px;line-height:1.3}.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-verdict{font-size:20px;padding:4px 8px;line-height:1.3}',
    ' .sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-why{font-size:18px;padding:3px 6px;line-height:1.3}.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-nextwrap{padding-top:94px}.sim-s4 .s4-next{min-height:56px}}',
    /* large landscape screens: the wide panel carries text as large as the rest of the screen */
    '@media (min-height:801px) and (min-width:1500px) and (orientation:landscape){.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp{gap:12px}.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-hyp-text{font-size:28px}',
    ' .sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-verdict{font-size:25px;padding:10px 12px}.sim-s4 .s4-wrap.is-solved:not(.is-portrait) .s4-why{font-size:24px;padding:8px 10px}}'
  ].join('\n');

  window.SCREENS = window.SCREENS || {};
  window.SCREENS[4] = {
    mount: function (root, api) {
      var h = api.h;
      root.appendChild(h('style', { text: CSS }));

      /* ---------- hypothesis from screen 1 ---------- */
      var hIdx = api.store.get('hypothesis', null);
      var hText = api.store.get('hypothesisText', null);
      var hyp = null;
      if (typeof hIdx === 'number' && SOLS[hIdx]) hyp = { text: SOLS[hIdx].text, right: hIdx === RIGHT };
      if (typeof hText === 'string' && hText) hyp = { text: hText, right: hyp ? hyp.right : hText === SOLS[RIGHT].text };

      /* side panel: «فرضيتك» (or «الحل الصحيح» when s1 left no hypothesis) + verdict + «التالي» */
      var VERDICT = hyp ? (hyp.right ? 'فرضيتك تطابق الحل، والأدلة تؤكدها.'
                               : 'فرضيتك تختلف عن الحل، والأدلة دلّتك على الحل الصحيح.') : '';
      var WHY = 'الفسيلة تصير نخلة أنثى مثل أمها فتحمل التمر، والرطب يأتي بعد الخلال.';
      /* text is set from the start (hidden) so the portrait panel never changes height */
      var verdict = hyp ? h('div', { class: 's4-verdict', 'aria-live': 'polite', text: VERDICT }) : null;
      var why = h('div', { class: 's4-why', text: WHY });
      var fb = h('div', { class: 's4-fb' }, verdict ? [verdict, why] : [why]);
      var hypIcon = h('div', { class: 's4-hyp-icon', text: '؟' });
      var hypTextEl = h('div', { class: 's4-hyp-text', text: hyp ? hyp.text : 'اختر الحل المناسب للمزارع.' });
      var nextBtn = h('button', { class: 'sim-btn s4-next', type: 'button', text: 'التالي' });
      var nextWrap = h('div', { class: 's4-nextwrap' }, [nextBtn]);
      var chip = h('span', { class: 's4-chip honey', text: hyp ? 'فرضيتك' : 'الحل' });
      var hypBox = h('aside', { class: 's4-hyp' }, [
        chip,
        hypIcon, hypTextEl, fb, nextWrap
      ]);

      var dots = [], cards = [];
      SOLS.forEach(function (s, i) {
        var dot = h('button', { class: 's4-dot', type: 'button', 'aria-label': 'الحل ' + api.num(i + 1) }, [
          h('span', { class: 'pano-hs-glow' }),
          h('span', { class: 'pano-hs-core', text: api.num(i + 1) })
        ]);
        dot.setAttribute('data-tap', '');     /* the engine then makes the glowing ring pressable: a press on it = a press on the card */
        var rows = s.rows.map(function (row, r) {
          var pics = [];
          row.imgs.forEach(function (im, j) {
            if (j) pics.push(h('span', { class: 's4-then', text: '←' }));
            pics.push(h('img', { src: api.art(im[0]), alt: im[1] }));
          });
          return h('div', { class: 's4-row' + (r ? ' is-pick' : '') }, [
            h('div', { class: 's4-pics' + (row.imgs.length > 1 ? ' two' : '') }, pics),
            h('div', { class: 's4-cap', text: row.cap })
          ]);
        });
        var card = h('div', { class: 's4-card', 'data-k': i, role: 'button', 'aria-label': s.text }, [dot].concat(rows));
        dots.push(dot); cards.push(card);
      });

      var main = h('div', { class: 's4-main' }, [h('div', { class: 's4-cards' }, cards)]);
      var wrap = h('div', { class: 's4-wrap' }, [hypBox, main]);
      root.appendChild(wrap);

      function layout() {
        wrap.classList.toggle('is-portrait', window.innerHeight > window.innerWidth);
      }
      layout();
      api.on(window, 'resize', layout);

      /* ---------- guidance ---------- */
      var busy = false, solved = false, misses = 0;
      function openDots() {
        return dots.filter(function (d, i) { return !cards[i].classList.contains('is-out'); });
      }
      function guideChoice() {
        if (!api.alive() || solved) return;
        /* several choices: rings only (the dots pulse by themselves); one choice left: ring + arrow */
        var open = openDots();
        api.guide(open, { shape: 'circle', pad: 0, arrow: false });
      }

      cards.forEach(function (card, i) {
        api.tap(card, function () {
          if (busy || solved || card.classList.contains('is-out')) return;
          busy = true;
          var s = SOLS[i];
          if (s.right) {
            solved = true;
            api.unguide();
            card.classList.add('is-right', 'is-done');
            cards.forEach(function (c) { if (c !== card) c.classList.add('is-out'); });
            api.ok(card).then(function () { showCompare(); });
            /* praise, then say what the comparison shows and what to press next (caption only, no mp3) */
            api.say('w09').then(function (ended) {
              if (!api.alive() || ended === false) return;
              api.say(hyp ? (hyp.right ? 's4n_match' : 's4n_diff') : 's4n_none');
            });
          } else {
            /* v3: the taught reason for THIS wrong solution (s4a / s4c); on the 2nd miss also w13 */
            misses++;
            api.unguide();
            /* set the tried card aside right after the shake, so the pupil sees which choice the
               hint is about; the other cards wait until the hint ends */
            cards.forEach(function (c) { if (c !== card && !c.classList.contains('is-out')) c.classList.add('is-wait'); });
            api.no(card).then(function () { if (api.alive()) card.classList.add('is-out'); });
            api.say(s.why || 'w13').then(function (ended) {
              if (!api.alive()) return;
              card.classList.add('is-out');
              cards.forEach(function (c) { c.classList.remove('is-wait'); });
              busy = false;
              if (misses >= 2 && ended !== false) { guideChoice(); api.say('w13'); }
              else guideChoice();
            });
          }
        });
      });

      function showCompare() {
        if (!api.alive()) return;
        if (hyp) {
          verdict.classList.add('is-show', hyp.right ? 'is-match' : 'is-diff');
          hypBox.classList.toggle('is-match', !!hyp.right);
          hypIcon.textContent = hyp.right ? '✔' : '!';
        } else {
          hypTextEl.textContent = SOLS[RIGHT].text;
          chip.textContent = 'الحل الصحيح';
          hypIcon.textContent = '✔';
          hypBox.classList.add('is-match');
        }
        wrap.classList.add('is-solved');
        nextWrap.classList.add('is-show');
        api.guide(nextBtn, { shape: 'box' });
      }

      api.tap(nextBtn, function () {
        if (!solved) return;
        api.unguide();
        api.next();
      });

      guideChoice();
      api.say('w12');
    },
    unmount: function () {}
  };
})();
