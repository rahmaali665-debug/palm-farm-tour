/* =====================================================================
   s3.js — الخطوة ٣: جمع الأدلة (ترتيب مراحل ثمرة النخلة)   owner: SCREEN agent 3
   v3: this is RECALL of the bunch station (H3), not first exposure. Cards: picture + name only
   (no season chip: it would give the order away). A wrong drop speaks that picture's line.
   Flow (self-learning, every target guided one at a time: ring + arrow + Gigi line):
     1. w08 «… رتّب صور مراحل ثمرة النخلة: اسحب كل صورة إلى الخانة المضيئة …»
        4 picture cards in a shuffled pool (الرطب، التمر، الكمري، الخلال)
        4 slots ١→٤ in a row (RTL: first stage on the right, arrows ←)
     2. only the NEXT slot glows and gets the ring + arrow; the remaining cards
        stay active (guide keep) so the pupil chooses which picture comes next.
        right  -> api.ok + w09, card locks in the slot, next slot is guided
        wrong  -> api.no + w10 (1st try at this slot), w11 hint (2nd try) and
                  then a hand path from the right card to the slot (scaffold)
        idle 14 s at a slot -> w11 hint (the idle timer starts only after w08 ends)
        a drop on a slot that is not the glowing one is a wrong try too (w10)
     3. all four placed -> w09, the row turns green, then the step moves on by
        itself (no unvoiced «اضغط التالي» instruction)
   No pollination content. Uses only the engine api; works offline (file://).
   ===================================================================== */
(function () {
  'use strict';

  var CSS = [
    '.sim-s3{padding:10px 18px 8px;justify-content:center;--s3-cw:clamp(128px,calc((100vw - 190px) / 4),184px)}',
    /* blurred farm backdrop (same panorama as the tour) */
    '.sim-s3 .s3-bg{position:absolute;inset:-24px;z-index:0;background:center 40% / cover no-repeat;filter:blur(7px) saturate(1.05);opacity:.55;pointer-events:none}',
    '.sim-s3 .s3-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,252,240,.55),rgba(255,248,226,.35))}',
    '.sim-s3 .s3-wrap{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:clamp(40px,8vh,64px);min-height:0}',
    /* the pool of pictures */
    '.sim-s3 .s3-pool{display:flex;justify-content:center;gap:14px;padding:14px 16px;border-radius:28px;background:rgba(255,255,255,.62);border:3px dashed rgba(233,162,26,.8);box-shadow:0 10px 22px -16px rgba(90,58,5,.6)}',
    '.sim-s3 .s3-pool.is-empty{visibility:hidden}',
    '.sim-s3 .s3-cell{width:var(--s3-cw);flex:none;display:flex;justify-content:center}',
    /* a picture card */
    '.sim-s3 .s3-card{position:relative;z-index:6;width:var(--s3-cw);flex:none;display:flex;flex-direction:column;align-items:stretch;border-radius:22px;border:3px solid #FFFFFF;background:linear-gradient(180deg,#FFFFFF 0%,#FFF8E2 100%);box-shadow:0 5px 0 #D9A442,0 14px 18px -10px rgba(90,58,5,.55);overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}',
    '.sim-s3 .s3-card.sim-dragging{z-index:60}',
    '.sim-s3 .s3-pic{position:relative;aspect-ratio:16 / 10;background:radial-gradient(120% 100% at 50% 35%,#FFFFFF 0%,#F4EEDC 100%)}',
    '.sim-s3 .s3-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;pointer-events:none;-webkit-user-drag:none}',
    '.sim-s3 .s3-name{padding:4px 6px 6px;text-align:center;font-size:var(--fs-big,28px);font-weight:700;line-height:1.25;color:#5A3A05;background:linear-gradient(180deg,#FFE7A0 0%,#FFD166 60%,#F2B544 100%);border-top:2px solid #FFFFFF}',
    '.sim-s3 .s3-card[data-locked]{cursor:default;box-shadow:0 4px 0 #2B6E3E,0 10px 14px -8px rgba(10,40,25,.45)}',
    '.sim-s3 .s3-card[data-locked] .s3-name{color:#FFFFFF;text-shadow:0 1px 0 rgba(0,0,0,.25);background:linear-gradient(180deg,#8FD07A 0%,#4E9C5B 60%,#2B6E3E 100%)}',
    /* the timeline of slots */
    '.sim-s3 .s3-line{display:flex;align-items:stretch;justify-content:center;gap:6px;padding:12px 14px 10px;border-radius:28px;background:rgba(255,255,255,.78);border:3px solid #B9E0A6;box-shadow:0 5px 0 rgba(32,91,69,.22),0 16px 24px -16px rgba(10,40,25,.55);transition:border-color .4s,background .4s}',
    '.sim-s3 .s3-line.is-done{border-color:#4E9C5B;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(234,246,226,.95))}',
    '.sim-s3 .s3-col{display:flex;flex-direction:column;align-items:center;gap:16px}',
    '.sim-s3 .s3-slot{position:relative;width:calc(var(--s3-cw) + 8px);min-height:calc(var(--s3-cw) * .625 + 54px);box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:24px;border:4px dashed #87C76B;background:rgba(234,246,226,.75);transition:background .2s,border-color .2s,box-shadow .2s,scale .2s}',
    '.sim-s3 .s3-q{font-size:52px;font-weight:700;color:#A9D597;line-height:1}',
    '.sim-s3 .s3-slot.active{border-style:solid;border-color:#FFD166;background:rgba(255,243,196,.92);animation:s3-slot 1.2s ease-in-out infinite}',
    '.sim-s3 .s3-slot.active .s3-q{color:#E9A21A}',
    '@keyframes s3-slot{0%,100%{box-shadow:0 0 0 3px #FFFFFF,0 0 8px 2px rgba(255,209,102,.7)}50%{box-shadow:0 0 0 3px #FFFFFF,0 0 12px 4px rgba(255,209,102,.95)}}',
    '.sim-s3 .s3-slot[data-filled]{border:0;background:none;animation:none;box-shadow:none}',
    '.sim-s3 .s3-slot[data-filled] .s3-q{display:none}',
    '.sim-s3 .s3-slot .s3-card{margin:0}',
    '.sim-s3 .s3-num{position:relative;z-index:6;display:flex;align-items:center;gap:6px;font-size:var(--fs-body,24px);font-weight:700;color:#205B45;white-space:nowrap}',
    '.sim-s3 .s3-num b{width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:22px;color:#FFFFFF;background:linear-gradient(180deg,#6DBA5A,#205B45);box-shadow:0 3px 0 #163F30}',
    '.sim-s3 .s3-arrow{align-self:center;margin-top:-34px;font-size:34px;font-weight:700;color:#E9A21A;text-shadow:0 2px 0 #FFFFFF;flex:none}',
    '.sim-s3 .s3-time{display:flex;justify-content:space-between;align-self:stretch;padding:0 10px;font-size:var(--fs-small,20px);font-weight:700;color:#7A4B00}',
    /* when done the empty pool collapses */
    /* when done the empty pool keeps its place (hidden), so the green row does not jump */
    '.sim-s3 .s3-wrap.is-done .s3-pool{visibility:hidden}',
    /* landscape: the content hangs from the top, so a taller or shorter caption never moves the slots */
    '@media (orientation:landscape){.sim-s3{justify-content:flex-start}}',
    '@media (orientation:landscape) and (max-height:700px){.sim-s3{--s3-cw:clamp(118px,calc((100vw - 190px) / 4),170px)}.sim-s3 .s3-name{font-size:24px}}',
    /* 1024x768 and similar: room for the card arrow between the rows, and the row ends above the caption */
    '@media (orientation:landscape) and (max-height:800px){.sim-s3{padding-top:4px;--s3-cw:clamp(118px,calc((100vw - 190px) / 4),164px)}.sim-s3 .s3-wrap{gap:clamp(54px,8vh,64px)}.sim-s3 .s3-pool{padding:8px 16px 14px}.sim-s3 .s3-line{padding:12px 14px 6px}.sim-s3 .s3-col{gap:12px}.sim-s3 .s3-slot{min-height:calc(var(--s3-cw) * .625 + 44px)}.sim-s3 .s3-name{font-size:24px}}',
    '@media (orientation:portrait){',
    '  .sim-s3{--s3-cw:clamp(118px,calc((100vw - 170px) / 4),190px)}',
    '  .sim-s3 .s3-wrap{gap:clamp(22px,6vh,70px)}',
    '  .sim-s3 .s3-pool{gap:10px;padding:12px 10px}',
    '  .sim-s3 .s3-line{gap:2px;padding:12px 8px 10px}',
    '  .sim-s3 .s3-arrow{font-size:28px}',
    '  .sim-s3 .s3-num{font-size:20px}',
    /* label a little lower: clear of the ring glow on the current slot */
    '  .sim-s3 .s3-col{gap:18px}',
    '}'
  ].join('\n');

  /* stages in the right order (slot 0 = first stage, on the right in RTL) */
  var STAGES = [
    { k: 'kimri',  name: 'الكمري' },
    { k: 'khalal', name: 'الخلال' },
    { k: 'rutab',  name: 'الرطب' },
    { k: 'tamr',   name: 'التمر' }
  ];
  /* pool order: no picture sits above its own slot */
  var POOL = ['rutab', 'tamr', 'kimri', 'khalal'];
  var SLOT_LABEL = ['أول مرحلة', 'المرحلة ٢', 'المرحلة ٣', 'آخر مرحلة'];
  var IDLE_MS = 14000;
  /* v3: a wrong drop says where that picture belongs (s3k/s3h/s3r/s3t); api.no still plays the sound */
  var WRONG_LINE = { kimri: 's3k', khalal: 's3h', rutab: 's3r', tamr: 's3t' };
  /* after the w11 hint the guide says what to do with the shown picture (s3g0..s3g3).
     The text is passed here so the caption shows it before the mp3 exists; s3g0..s3g3 are in engine VOICE
     and audio/voice_script.json. */

  window.SCREENS = window.SCREENS || {};
  window.SCREENS[3] = {
    mount: function (root, api) {
      var h = api.h;
      root.appendChild(h('style', { text: CSS }));

      var bg = h('div', { class: 's3-bg' });
      bg.style.backgroundImage = 'url("' + api.art('pano/farm_360_low.jpg') + '")';
      root.appendChild(bg);

      /* ---------- build ---------- */
      var cards = {}, cells = {};
      STAGES.forEach(function (s) {
        cards[s.k] = h('div', { class: 's3-card', 'data-k': s.k, role: 'img', 'aria-label': s.name }, [
          h('div', { class: 's3-pic' }, h('img', { src: api.art('dates/' + s.k + '.png'), alt: s.name, draggable: 'false' })),
          h('div', { class: 's3-name', text: s.name })
        ]);
      });
      var pool = h('div', { class: 's3-pool' });
      POOL.forEach(function (k) { cells[k] = h('div', { class: 's3-cell' }, cards[k]); pool.appendChild(cells[k]); });

      var slots = [];
      var line = h('div', { class: 's3-line' });
      STAGES.forEach(function (s, i) {
        if (i) line.appendChild(h('div', { class: 's3-arrow', 'aria-hidden': 'true', text: '←' }));
        var slot = h('div', { class: 's3-slot', 'data-drop': '', 'data-i': String(i) }, h('span', { class: 's3-q', text: api.num(i + 1) }));
        slots.push(slot);
        line.appendChild(h('div', { class: 's3-col' }, [
          slot,
          h('div', { class: 's3-num' }, [h('b', { text: api.num(i + 1) }), h('span', { text: SLOT_LABEL[i] })])
        ]));
      });

      var wrap = h('div', { class: 's3-wrap' }, [pool, line]);
      root.appendChild(wrap);

      /* ---------- state ---------- */
      var k = 0;            // index of the slot being filled
      var wrong = 0;        // wrong drops at this slot
      var idle = null;
      var finished = false;

      function remaining() {
        return STAGES.map(function (s) { return cards[s.k]; }).filter(function (c) { return !c.hasAttribute('data-locked'); });
      }

      function armIdle() {
        if (idle) clearTimeout(idle);
        idle = api.timeout(function () { if (!finished) scaffold(); }, IDLE_MS);
      }
      function stopIdle() { if (idle) { clearTimeout(idle); idle = null; } }

      /* ring + arrow on the glowing slot; the remaining pictures stay active (keep) */
      function guideSlot(noIdle) {
        if (k >= STAGES.length || !api.alive()) return;
        slots.forEach(function (s, i) { s.classList.toggle('active', i === k); });
        api.guide(slots[k], { shape: 'box', pad: 4, keep: remaining() });
        if (!noIdle) armIdle();
      }
      /* after two wrong tries (or a long pause): the hand shows the right picture */
      function scaffold() {
        if (k >= STAGES.length || !api.alive()) return;
        var at = k;
        api.guide([cards[STAGES[k].k], slots[k]], { path: true, pad: 8, shape: 'box', arrow: false });   /* the gliding hand shows the move */
        /* the hint (order), then what to do now: drag this picture to the glowing slot */
        api.say('w11').then(function (ended) {
          if (ended && api.alive() && !finished && k === at) api.say('s3g' + at);
        });
      }

      STAGES.forEach(function (s) {
        api.drag(cards[s.k], {
          /* every empty slot is a drop target, so a drop on the wrong slot gets feedback too */
          targets: function () { return slots.filter(function (sl) { return !sl.hasAttribute('data-filled'); }); },
          place: 'append',
          onStart: function () { stopIdle(); },
          /* let go outside every slot: the idle hint is armed again */
          onMiss: function () { if (!finished && wrong < 2) armIdle(); },
          onDrop: onDrop
        });
      });

      function onDrop(slot, el) {
        if (k >= STAGES.length) return false;
        var right = slot === slots[k] && el.getAttribute('data-k') === STAGES[k].k;
        if (right) {
          stopIdle();
          api.unguide();
          slot.classList.remove('active');
          if (cells[STAGES[k].k]) cells[STAGES[k].k].style.visibility = 'hidden';
          k++; wrong = 0;
          var last = k >= STAGES.length;
          if (last) pool.classList.add('is-empty');
          api.say('w09').then(function () {
            if (!api.alive()) return;
            if (last) finish(); else guideSlot();
          });
        } else {
          wrong++;
          if (wrong >= 2) {
            stopIdle();
            var atSlot = k;                          /* a right drop within 0.7 s moves on: no hint for the next slot */
            api.timeout(function () { if (k === atSlot && wrong >= 2 && !finished) scaffold(); }, 700);
          } else {
            /* the reason, taught at the bunch station (H3): where this picture belongs */
            api.say(WRONG_LINE[el.getAttribute('data-k')] || 'w10');
            armIdle();
          }
        }
        return right;
      }

      /* ---------- done -> next ---------- */
      function finish() {
        if (finished) return;
        finished = true;
        stopIdle();
        api.complete();
        api.store.set('stages', STAGES.map(function (s) { return s.k; }));
        wrap.classList.add('is-done');
        line.classList.add('is-done');
        /* the green row stays on screen a moment, then the step moves on by itself */
        api.timeout(function () { if (api.alive()) api.next(); }, 2200);
      }

      /* start */
      /* the idle hint is armed only after the instruction w08 ends,
         so the answer is never shown before the first try */
      api.timeout(function () {
        guideSlot(true);
        api.say('w08').then(function () {
          if (api.alive() && !finished && !idle) armIdle();
        });
      }, 350);
    },
    unmount: function () { /* timers, drags and taps are cleaned by the engine */ }
  };
})();
