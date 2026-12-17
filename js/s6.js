/* =====================================================================
   s6.js — النهاية «ساعدت المزارع»                      owner: SCREEN agent 6
   Summary in 4 lines (the four ideas of w15, same order), a fruiting palm, two buttons:
     «ارجع إلى الكتاب»  -> api.back()     (named by w15: gets ring + arrow)
     «أعد الجولة»       -> api.restart()  (clears the store, goes to screen 0;
                                           kept usable without a ring; inert
                                           until the ring appears)
   Uses only the engine API. Screen CSS lives in a <style> inside root,
   scoped under .sim-s6, so it disappears with the screen.
   No pollination content here (reserved for the objective page).
   ===================================================================== */
(function () {
  window.SCREENS = window.SCREENS || {};

  var CSS = [
    '.sim-s6{padding:10px 18px 6px;justify-content:stretch;overflow:hidden;',
    '  background:linear-gradient(180deg,rgba(255,248,231,.30),rgba(255,248,231,.05) 45%,rgba(22,63,48,.25)),var(--s6-bg) center 55%/cover no-repeat;}',
    '.sim-s6 .s6-wrap{position:relative;flex:1;min-height:0;display:grid;gap:14px 22px;',
    '  grid-template-columns:minmax(0,1fr) minmax(210px,28%);grid-template-areas:"card side";align-items:stretch;}',
    '.sim-s6 .s6-card{grid-area:card;min-height:0;display:flex;flex-direction:column;justify-content:safe center;gap:8px;',
    '  padding:10px 20px 12px;border-radius:30px;border:4px solid #FFFFFF;',
    '  background:radial-gradient(120% 90% at 50% 0%,rgba(255,255,255,.97),rgba(255,248,231,.95));',
    '  box-shadow:0 0 0 2px #F2C45A,0 7px 0 var(--honey-700),0 22px 30px -14px rgba(10,40,25,.55);',
    '  animation:s6-rise .55s cubic-bezier(.3,1.4,.5,1) both;}',
    '.sim-s6 .s6-head{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;}',
    '.sim-s6 .s6-title{margin:0;font-size:clamp(28px,4.2vmin,42px);font-weight:700;color:var(--green-800);text-align:center;',
    '  text-shadow:0 2px 0 #FFFFFF,0 6px 14px rgba(32,91,69,.22);line-height:1.2;}',
    '.sim-s6 .stars{gap:6px;}',
    '.sim-s6 .stars i{width:40px;height:40px;}',
    '.sim-s6 .stars i:nth-child(2){width:52px;height:52px;}',
    '.sim-s6 .s6-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;}',
    '.sim-s6 .s6-line{display:flex;align-items:center;gap:14px;padding:4px 14px 4px 8px;min-height:0;border-radius:22px;',
    '  background:#FFFFFF;border:3px solid var(--green-200);box-shadow:0 4px 0 rgba(32,91,69,.22);',
    '  animation:s6-rise .5s cubic-bezier(.3,1.4,.5,1) both;}',
    '.sim-s6 .s6-line:nth-child(1){animation-delay:.25s}.sim-s6 .s6-line:nth-child(2){animation-delay:.45s}.sim-s6 .s6-line:nth-child(3){animation-delay:.65s}.sim-s6 .s6-line:nth-child(4){animation-delay:.85s}',
    '.sim-s6 .s6-ico{flex:none;position:relative;width:clamp(52px,8vmin,66px);height:clamp(52px,8vmin,66px);border-radius:50%;',
    '  display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#FFFFFF,var(--honey-100));',
    '  border:3px solid #FFFFFF;box-shadow:0 0 0 2px var(--honey-400),0 4px 6px rgba(10,40,25,.25);overflow:hidden;}',
    '.sim-s6 .s6-ico img{width:96%;height:96%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(10,40,25,.25));}',
    /* sun + water row: zoom the scene onto the water-filled basin and channel, and add a sun disk */
    '.sim-s6 .s6-ico img.needs{width:100%;height:100%;object-fit:cover;filter:none;transform:scale(1.9);transform-origin:70% 86%;}',
    '.sim-s6 .s6-ico.needs::after{content:"";position:absolute;top:9%;left:14%;width:30%;height:30%;border-radius:50%;',
    '  background:radial-gradient(circle at 40% 38%,#FFF7C2,#FFC93A 55%,#F29A1A);box-shadow:0 0 0 3px rgba(255,214,90,.55),0 0 10px 4px rgba(255,200,60,.75);}',
    '.sim-s6 .s6-txt{flex:1;font-size:clamp(22px,3.6vmin,30px);font-weight:700;color:var(--ink);line-height:1.35;text-align:right;}',
    '.sim-s6 .s6-txt b{color:var(--green-700);}',
    '.sim-s6 .s6-side{grid-area:side;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:16px;}',
    '.sim-s6 .s6-palmbox{flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;}',
    '.sim-s6 .s6-palm{max-width:100%;max-height:100%;width:clamp(170px,30vmin,280px);object-fit:contain;transform-origin:50% 95%;',
    '  filter:drop-shadow(0 16px 12px rgba(10,40,25,.40));animation:s6-sway 4.5s ease-in-out infinite;}',
    '.sim-s6 .s6-btns{flex:none;display:flex;flex-direction:column;align-items:stretch;gap:16px;width:100%;}',
    '.sim-s6 .s6-btns .btn{width:100%;min-height:64px;padding:0 20px;font-size:clamp(22px,3.2vmin,28px);}',
    '.sim-s6 .s6-btns .btn img{width:28px;height:28px;}',
    '.sim-s6 .s6-btns .btn.leaf{min-height:72px;}',
    '@keyframes s6-rise{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes s6-sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}',
    /* portrait tablet: card on top, palm + buttons below side by side */
    '@media (orientation:portrait){',
    '  .sim-s6 .s6-wrap{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);grid-template-areas:"card" "side";gap:12px;}',
    '  .sim-s6 .s6-card{padding:10px 18px 12px;gap:8px;}',
    '  .sim-s6 .s6-list{gap:7px;}',
    '  .sim-s6 .s6-line{min-height:0;padding:4px 14px 4px 8px;}',
    '  .sim-s6 .s6-ico{width:58px;height:58px;}',
    '  .sim-s6 .s6-txt{font-size:clamp(20px,3.2vmin,26px);}',
    '  .sim-s6 .s6-side{flex-direction:column;align-items:stretch;justify-content:flex-end;gap:10px;}',
    '  .sim-s6 .s6-palmbox{flex:1 1 0;min-height:0;align-self:stretch;}',
    '  .sim-s6 .s6-palm{width:auto;height:100%;}',
    '  .sim-s6 .s6-btns{flex:none;flex-direction:row;width:100%;margin:0;}',
    '  .sim-s6 .s6-btns .btn{flex:1;width:auto;}',
    '}',
    '@media (prefers-reduced-motion:reduce){.sim-s6 .s6-palm{animation:none}.sim-s6 .s6-card,.sim-s6 .s6-line{animation-duration:.01s}}'
  ].join('\n');

  /* the four ideas of w15, in the same order as the voice:
     female palm -> offshoots -> sun + a lot of water -> rutab after khalal */
  var LINES = [
    { img: 'cards/female_palm_card.png', html: '<b>النخلة الأنثى</b> تحمل التمر.' },
    { img: 'cards/offshoot_card.png',    html: 'يأخذ المزارع <b>الفسائل</b> من النخلة الأنثى.' },
    { img: 'teach/cards/ev_needs.png', fb: 'cards/palm_card.png', cls: 'needs', html: 'تحتاج النخلة إلى <b>الشمس</b> و<b>ماء كثير</b>.' },
    { img: 'dates/rutab.png',            html: 'يقطف المزارع <b>الرطب</b> بعد <b>الخلال</b>.' }
  ];

  window.SCREENS[6] = {
    mount: function (root, api) {
      var h = api.h;
      root.style.setProperty('--s6-bg', 'url("' + api.art('pano/farm_360_low.jpg') + '")');
      root.appendChild(h('style', { text: CSS }));

      /* summary card */
      var list = h('ul', { class: 's6-list' }, LINES.map(function (l) {
        return h('li', { class: 's6-line' }, [
          h('span', { class: 's6-ico' + (l.cls ? ' ' + l.cls : '') }, h('img', { class: l.cls || null, src: api.art(l.img), alt: '',
            onerror: l.fb ? "this.onerror=null;this.className='';this.parentNode.className='s6-ico';this.src='" + api.art(l.fb) + "'" : null })),
          h('span', { class: 's6-txt', html: l.html })
        ]);
      }));
      var card = h('section', { class: 's6-card' }, [
        h('div', { class: 's6-head' }, [
          h('h1', { class: 's6-title', text: 'أحسنت، ساعدت المزارع' }),
          h('div', { class: 'stars', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i')])
        ]),
        list
      ]);

      /* palm + buttons */
      var book = h('button', { class: 'btn big leaf', type: 'button' }, [
        h('img', { src: api.art('ui/back_w.svg'), alt: '' }), 'ارجع إلى الكتاب'
      ]);
      /* inert until the ring appears, so a tap aimed at where the book button was
         before the caption arrived cannot restart the tour */
      var again = h('button', { class: 'btn white', type: 'button', disabled: '' }, [
        h('img', { src: api.art('ui/replay.svg'), alt: '' }), 'أعد الجولة'
      ]);
      var side = h('div', { class: 's6-side' }, [
        h('div', { class: 's6-palmbox' }, h('img', { class: 's6-palm', src: api.art('cards/palm_card.png'), alt: 'نخلة أنثى تحمل التمر' })),
        h('div', { class: 's6-btns' }, [book, again])
      ]);

      root.appendChild(h('div', { class: 's6-wrap' }, [card, side]));

      /* opened in its own tab, history.back()/window.close() can do nothing
         (iPad Safari). If the page is still here after a short wait, tell the
         pupil how to go back (caption only, QA guidance #2 / tablet #1). */
      api.tap(book, function () {
        api.unguide();
        api.back();
        api.timeout(function () {
          if (!api.alive() || document.hidden) return;
          /* the action is outside the page now: no ring on a button that can do no more.
             engine goBack() already shows the same hint caption; say() adds the voice. */
          api.say('s6close', { text: 'أغلق هذه الصفحة، وارجع إلى الكتاب.' });
          api.unguide();
        }, 700);
      });
      api.tap(again, function () { api.unguide(); api.restart(); });

      api.complete();
      api.sfx('ok');

      /* w15 names «ارجع إلى الكتاب»: it is the one guided target (ring + arrow).
         «أعد الجولة» stays usable (keep) so the pupil can replay the tour. */
      /* The caption is shown at once, so the layout is final before the pupil can tap;
         the ring comes after 900 ms and only then does «أعد الجولة» become active. */
      var spoken = api.say('w15');
      api.wait(900).then(function (alive) {
        if (!alive) return;
        again.removeAttribute('disabled');
        api.guide(book, { keep: again });
        spoken.then(function () {
          if (api.alive()) api.guide(book, { keep: again });
        });
      });
    },
    unmount: function () {}
  };
})();
