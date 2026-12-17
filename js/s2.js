/* =====================================================================
   s2.js — الخطوة ٢: الجولة (360° tour of the Bahraini palm farm), v3
   owner: CODE agent (path 3). Plan: ../PLAN_v3.md §2, §6.
   Flow:
     w03 -> the viewer guides ONE hotspot at a time (ring + arrow, or the edge chevron):
       ١ female_palm (w04, card)            ٢ male_palm   -> station «sex»   (H2)
       ٣ fruit_bunch -> station «fruit» (H3) ٤ offshoots   -> station «off»   (H4)
       ٥ needs_water -> station «needs» (H5) ٦ crafts      -> station «uses»  (H6)
     A station hotspot opens its teaching station (js/stations.js) over the frame; onFound
     returns the station's Promise, so the tour waits (viewer360 found()). When it closes,
     the evidence card shows and docks into the tray, then «st_next» guides the next circle.
     After the 6th: summary of the 6 evidences + guided «التالي» -> api.next().
     Resume: finished stations are kept in store 'p3_done'; «أعد الخطوة» goes on from there.
     Re-entry: index.html?station=fruit#2 opens one station over the pano, then api.back().
     If the tour cannot load: guided «أعد الخطوة» once, then every station runs over a
     plain backdrop (nothing is skipped), then the summary.
   Content guard: nothing on pollination (stations.js). No person on screen.
   ===================================================================== */
(function () {
  'use strict';
  window.SCREENS = window.SCREENS || {};

  var CSS = [
    '.sim-s2{padding:8px 14px 4px;gap:0;justify-content:stretch}',
    '.s2-frame{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;border-radius:28px;overflow:hidden;',
    '  border:4px solid #FFFFFF;box-shadow:0 0 0 2px rgba(78,156,91,.75),0 16px 24px -14px rgba(10,40,25,.6);background:#cfe6f5}',
    '.s2-frame .pano-wrap{flex:1 1 auto}',
    /* evidence tray (top-left; the counter is top-right) */
    '.s2-tray{position:absolute;top:12px;left:12px;z-index:3;display:flex;gap:8px;padding:6px 8px;border-radius:24px;direction:rtl;',
    '  background:rgba(255,255,255,.82);border:3px solid #FFFFFF;box-shadow:0 4px 0 rgba(32,91,69,.35),0 10px 16px -8px rgba(0,0,0,.35);pointer-events:none}',
    '.s2-slot{position:relative;width:48px;height:48px;border-radius:16px;display:flex;align-items:center;justify-content:center;',
    '  background:radial-gradient(circle at 50% 35%,#FFFFFF,var(--honey-100));border:2px dashed #E9B64A;',
    '  font:700 24px/1 var(--font);color:#C9A050}',
    '.s2-slot img{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);object-fit:contain;opacity:0;transition:opacity .3s}',
    '.s2-slot.is-full{border:2px solid var(--green-500);background:radial-gradient(circle at 50% 35%,#FFFFFF,var(--green-100));color:transparent}',
    '.s2-slot.is-full img{opacity:1}',
    '.s2-slot.is-pop{animation:s2-pop .5s cubic-bezier(.3,1.6,.5,1)}',
    /* evidence card (never takes a tap: the pano stays draggable under it) */
    '.s2-card{position:absolute;left:14px;bottom:14px;z-index:3;width:min(290px,36%);pointer-events:none;',
    '  display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 14px 14px;border-radius:26px;direction:rtl;',
    '  background:linear-gradient(180deg,#FFFFFF 0%,var(--cream) 100%);border:3px solid #FFFFFF;',
    '  box-shadow:0 0 0 3px var(--green-500),0 6px 0 3px var(--green-800),0 18px 26px -10px rgba(10,40,25,.6);',
    '  opacity:0;transform:translateY(24px) scale(.9);transition:opacity .35s,transform .45s cubic-bezier(.3,1.5,.5,1)}',
    '.s2-card.is-on{opacity:1;transform:none}',
    '.s2-card.is-docking{transition:opacity .12s,transform .12s}',
    '.s2-card-body{display:contents}',
    '.s2-card-tag{order:-1;align-self:stretch;text-align:center;font-size:var(--fs-small);padding:4px 12px 3px}',
    '.s2-card-img{width:100%;aspect-ratio:1/1;max-height:30vh;object-fit:contain;display:block;',
    '  border-radius:18px;background:radial-gradient(circle at 50% 40%,#FFFFFF 0%,var(--sky-2) 70%,#CFE6F5 100%)}',
    '.s2-card-name{font-size:var(--fs-big);font-weight:700;color:var(--green-800);line-height:1.25;text-align:center}',
    '.s2-card-text{margin:0;font-size:var(--fs-small);font-weight:700;color:var(--honey-900);line-height:1.45;text-align:center}',
    /* summary after the 6th evidence (landscape: one row of 6; portrait: 2 rows of 3) */
    '.s2-done{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;padding:18px;',
    '  background:rgba(22,63,48,.38);opacity:0;transition:opacity .4s;pointer-events:none}',
    '.s2-done.is-on{opacity:1;pointer-events:auto}',
    '.s2-done-box{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:min(860px,100%);max-height:100%;box-sizing:border-box;padding:18px 22px 22px;',
    '  border-radius:30px;direction:rtl;background:linear-gradient(180deg,#FFFFFF,var(--cream));border:4px solid #FFFFFF;',
    '  box-shadow:0 0 0 3px var(--green-500),0 7px 0 3px var(--green-800),0 22px 30px -12px rgba(0,0,0,.55);',
    '  transform:scale(.92);transition:transform .45s cubic-bezier(.3,1.5,.5,1)}',
    '.s2-done.is-on .s2-done-box{transform:none}',
    '.s2-done-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;width:100%}',
    '.s2-ev{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px 10px;border-radius:20px;',
    '  background:radial-gradient(circle at 50% 30%,#FFFFFF,var(--green-100));border:2px solid #87C76B}',
    '.s2-ev img{width:100%;max-width:110px;aspect-ratio:1/1;object-fit:contain}',
    '.s2-ev b{font-size:var(--fs-small);color:var(--green-800);text-align:center;line-height:1.25}',
    '.s2-next{pointer-events:auto;margin-top:64px}',              /* room for the bouncing arrow above the button */
    '.s2-next img{width:34px;height:34px}',
    '@keyframes s2-pop{0%{transform:scale(.6)}60%{transform:scale(1.15)}100%{transform:scale(1)}}',
    /* portrait tablet: card a bit wider, summary 2 rows of 3 */
    '@media (orientation:portrait){.s2-card{left:14px;right:14px;width:auto;flex-direction:row;align-items:center;gap:14px;padding:10px 12px}',
    '  .s2-card-body{display:flex;flex-direction:column;align-items:stretch;gap:6px;flex:1;min-width:0}',
    '  .s2-card-img{width:150px;flex:none;max-height:none}.s2-card-name,.s2-card-text{text-align:right}',
    '  .s2-done-grid{grid-template-columns:repeat(3,minmax(0,1fr))}',
    '  .s2-ev img{max-width:128px}}',
    /* the card never grows up into the evidence tray (short frames: 1024x768 with a 2-line caption) */
    '.s2-card{max-height:calc(100% - 96px);box-sizing:border-box}',
    '@media (orientation:landscape) and (max-height:800px){.s2-card-img{max-height:22vh}.s2-card-text{line-height:1.35}}',
    '@media (max-height:700px){.s2-card-img{max-height:20vh}}',
    '.s2-frame.has-station .s2-card,.s2-frame.has-station .s2-tray{visibility:hidden}',
    '.s2-frame.is-flat-fallback{background:linear-gradient(180deg,#CFE6F5 0%,#EAF4FB 55%,#E9D9B4 56%,#CDB58A 100%)}',
    '@media (prefers-reduced-motion:reduce){.s2-card,.s2-done-box{transition:none}.s2-slot.is-pop{animation:none}}'
  ].join('\n');

  /* id -> evidence card (teach/cards/ev_*.png; the older card is used while the new one is not rendered) */
  var CARDS = {
    female_palm: { img: 'teach/cards/ev_female.png', fb: 'cards/female_palm_card.png', name: 'نخلة أنثى', text: 'النخلة الأنثى تحمل التمر في عذوق تتدلى تحت سعفها.' },
    male_palm:   { img: 'teach/cards/ev_male.png', fb: 'cards/male_palm_card.png', name: 'نخلة ذكر', text: 'النخلة الذكر لا تحمل تمرًا. طلع الأنثى طويل نحيف، وطلع الذكر قصير عريض.' },
    fruit_bunch: { img: 'teach/cards/ev_stages.png', fb: 'dates/rutab.png', name: 'مراحل الثمرة', text: 'الكمري ← الخلال ← الرطب ← التمر؛ يقطف المزارع الرطب في وسط الصيف.' },
    offshoots:   { img: 'teach/cards/ev_offshoot.png', fb: 'cards/offshoot_card.png', name: 'الفسائل', text: 'الفسائل نخلات صغيرة متصلة بقاعدة جذع النخلة الأم؛ يزرعها المزارع فتصير نخلة مثل أمها.' },
    needs_water: { img: 'teach/cards/ev_needs.png', fb: 'cards/palm_card.png', name: 'حاجات النخلة', text: 'تحتاج النخلة إلى الشمس والحر، وإلى ماء كثير يصل إلى جذورها، وتنمو في التربة الرملية، وتتحمل ملوحة التربة.' },
    crafts:      { img: 'teach/cards/ev_uses.png', fb: 'cards/crafts_card.png', name: 'فوائد النخلة', text: 'نأكل الرطب والتمر، ونصنع من الخوص السلال والحصير، ومن الجريد العريش.' }
  };
  var ALIAS = { female: 'female_palm', male: 'male_palm', offshoot: 'offshoots', baskets: 'crafts', basket: 'crafts', fruit: 'fruit_bunch', needs: 'needs_water' };
  function idOf(id) { return CARDS[id] ? id : (ALIAS[id] || id); }
  function cardFor(h) {
    var c = CARDS[idOf(h.id)];
    return c || { img: '', name: h.label || '', text: '' };
  }
  var ORDER = ['female_palm', 'male_palm', 'fruit_bunch', 'offshoots', 'needs_water', 'crafts'];
  var STATION_OF = { male_palm: 'sex', fruit_bunch: 'fruit', offshoots: 'off', needs_water: 'needs', crafts: 'uses' };
  var LABELS = { female_palm: 'نخلة أنثى تحمل التمر', male_palm: 'نخلة ذكر لا تمر عليها', fruit_bunch: 'عذوق التمر على النخلة الأنثى',
    offshoots: 'فسائل عند قاعدة النخلة الأم', needs_water: 'الساقية والحوض', crafts: 'فوائد النخلة' };
  var VOICES = { female_palm: 'w04', male_palm: 'w05', fruit_bunch: 'fr00', offshoots: 'w06', needs_water: 'nd00', crafts: 'w07' };

  /* hotspots.json from before v3 has no fruit_bunch / needs_water: place them from the female
     palm until the ART agent writes their real angles (then the json wins). */
  function prepare(cfg) {
    var list = cfg.hotspots || [];
    var by = {}; list.forEach(function (x) { by[idOf(x.id)] = x; });
    var fp = by.female_palm || { yaw: 0, pitch: 20 };
    var fy = fp.yaw != null ? +fp.yaw : 0, fpitch = fp.pitch != null ? +fp.pitch : 20;
    if (!by.fruit_bunch) list.push({ id: 'fruit_bunch', yaw: fy + 9, pitch: Math.max(4, fpitch - 9), derived: true });
    if (!by.needs_water) list.push({ id: 'needs_water', yaw: fy - 14, pitch: -24, derived: true });
    list.forEach(function (x) {
      var id = idOf(x.id);
      var i = ORDER.indexOf(id);
      if (i >= 0) {
        x.order = i + 1;
        if (!x.station && STATION_OF[id]) x.station = STATION_OF[id];
        if (x.derived || !x.label || (x.label === x.label_ar && LABELS[id])) x.label = LABELS[id];
        if (!x.voice || x.derived) x.voice = VOICES[id];
        if (STATION_OF[id]) x.replay = null;               /* a found station circle stays quiet */
      }
    });
    cfg.hotspots = list;
    return cfg;
  }

  function query(name) { var m = new RegExp('[?&]' + name + '=([a-z_]+)').exec(location.search); return m ? m[1] : (window.SIM_CONFIG || {})[name] || null; }

  function mount(root, api) {
    var h = api.h;
    root.appendChild(h('style', { text: CSS }));
    var doneIds = api.store.get('p3_done', []) || [];
    /* all six found already («أعد الخطوة» or a reload on the summary): they are kept and the summary
       shows again. Only «أعد الجولة» (api.restart -> store.clear) starts the tour from circle ١. */
    if (!Array.isArray(doneIds)) doneIds = [];
    doneIds = ORDER.filter(function (id) { return doneIds.indexOf(id) >= 0; });
    api.store.set('p3_done', doneIds);
    api.store.set('evidence', doneIds.slice());

    var frame = h('div', { class: 's2-frame' });
    var wrap = h('div', { class: 'pano-wrap' });
    frame.appendChild(wrap);
    root.appendChild(frame);

    /* evidence tray: ١ … ٦ */
    var tray = h('div', { class: 's2-tray', 'aria-hidden': 'true' });
    var slots = [];
    for (var i = 0; i < ORDER.length; i++) {
      var s = h('div', { class: 's2-slot' }, [api.num(i + 1), h('img', { alt: '' })]);
      slots.push(s); tray.appendChild(s);
    }
    frame.appendChild(tray);

    /* the evidence card */
    var cTag = h('div', { class: 'chip green s2-card-tag' });
    var cImg = h('img', { class: 's2-card-img', alt: '' });
    var cName = h('div', { class: 's2-card-name' });
    var cText = h('p', { class: 's2-card-text' });
    var card = h('div', { class: 's2-card', role: 'status', 'aria-live': 'polite' }, [cImg, h('div', { class: 's2-card-body' }, [cTag, cName, cText])]);
    frame.appendChild(card);

    function setImg(img, c) {
      img.onerror = function () { img.onerror = null; if (c.fb) img.src = api.art(c.fb); };
      img.src = api.art(c.img);
    }

    var shown = null;          // {slot, c} of the card on screen
    var finished = false;
    var stationOpen = false, justClosed = false;

    function slotOf(id) { return Math.max(0, ORDER.indexOf(idOf(id))); }
    function fillSlot(idx, c, pop) {
      var sl = slots[idx];
      if (!sl || sl.classList.contains('is-full')) return;
      setImg(sl.querySelector('img'), c);
      sl.classList.add('is-full');
      if (pop) { sl.classList.remove('is-pop'); void sl.offsetWidth; sl.classList.add('is-pop'); }
    }
    function showCard(hs) {
      if (shown) dock();
      var c = cardFor(hs), idx = slotOf(hs.id);
      cTag.textContent = 'الدليل ' + api.num(idx + 1) + ' من ' + api.num(ORDER.length);
      if (c.img) { setImg(cImg, c); cImg.hidden = false; } else { cImg.hidden = true; }
      cName.textContent = c.name;
      cText.textContent = c.text;
      cText.hidden = !c.text;
      card.classList.remove('is-on'); void card.offsetWidth; card.classList.add('is-on');
      shown = { slot: idx, c: c };
    }
    function dock() {
      if (!shown) return;
      var sh = shown; shown = null;
      card.classList.add('is-docking');
      card.classList.remove('is-on');
      api.timeout(function () { card.classList.remove('is-docking'); }, 160);
      fillSlot(sh.slot, sh.c, true);
    }
    /* keep a station's evidence card up long enough to read: its sentence goes to the caption
       (no recording: the caption stays for the reading time) and the card stays at least 4.5 s */
    function holdCard(hs) {
      var c = cardFor(hs);
      var read = c.text ? api.say('s2card', { text: c.name + ': ' + c.text }) : Promise.resolve(true);
      return Promise.all([read, api.wait(4500)]);
    }
    function markDone(id) {
      id = idOf(id);
      if (doneIds.indexOf(id) < 0) doneIds.push(id);
      api.store.set('p3_done', doneIds);
      api.store.set('evidence', doneIds.slice());
    }

    /* run one station over the frame -> Promise */
    function runStation(name, lead) {
      var fn = window.P3_STATIONS && window.P3_STATIONS[name];
      if (!fn) return api.say(lead || 'w10');
      stationOpen = true;
      frame.classList.add('has-station');
      return Promise.resolve(fn({ api: api, host: frame, lead: lead })).then(function () {
        stationOpen = false;
        frame.classList.remove('has-station');
      });
    }

    var onlyStation = query('station');
    var tour = api.pano(wrap, {
      prepare: prepare,
      assist: 9000,
      paused: function () { return stationOpen; },
      onReady: function (t) {
        window.__p3tour = t;                                   /* test hook (debug only) */
        if (onlyStation) return;
        doneIds.forEach(function (id) {
          var x = t.get(id) || t.hotspots.filter(function (y) { return idOf(y.id) === id; })[0];
          if (x) { t.setDone(x.id); fillSlot(slotOf(id), cardFor(x), false); }
        });
      },
      onFound: function (hs) {
        turnLineOn = false;
        if (onlyStation) return null;
        var st = hs.station || STATION_OF[idOf(hs.id)];
        if (!st || !window.P3_STATIONS || !window.P3_STATIONS[st]) {
          markDone(hs.id);
          showCard(hs);                                        /* female palm: its line + card */
          return null;
        }
        return runStation(st, hs.voice).then(function () {
          if (!api.alive()) return;
          markDone(hs.id);
          showCard(hs);
          return holdCard(hs).then(function () { dock(); justClosed = true; });
        });
      },
      onComplete: function (t) { finish(t); },
      onGuide: function (hs, t) {
        dock();
        /* every newly guided target gets its instruction (circle: «st_next», edge arrow: «s2turn»);
           the first circle has w03 */
        if (!finished && !stationOpen && hs && (justClosed || hs.order > 1)) { justClosed = false; announce(t); }
      },
      /* a found circle's line was played again: say again what to press now */
      onReplayEnd: function () { if (!finished && !stationOpen) { turnLineOn = false; announce(); } },
      onTurnShown: function (hs, first) {
        if (first && !finished && !stationOpen && !announcing) sayTurn();
      }
    });

    /* The line always names what is guided now: the circle («st_next») or the edge arrow
       («s2turn»). The viewer decides circle/arrow on its next frame, so look a moment later. */
    var turnEl = tour && tour.root ? tour.root.querySelector('.pano-turn') : null;
    var turnLineOn = false, announcing = false;
    function turnShowing() { return !!turnEl && !turnEl.hidden; }
    function sayTurn() { turnLineOn = true; api.say('s2turn'); }
    /* nothing found yet: there is no «next» circle, only the first one */
    function sayCircle() {
      if (tour && tour.found === 0) api.say('st_first');
      else api.say('st_next');
    }
    function announce() {
      announcing = true;
      api.timeout(function () {
        announcing = false;
        if (finished || stationOpen || !api.alive()) return;
        if (turnShowing()) { if (!turnLineOn) sayTurn(); } else { turnLineOn = false; sayCircle(); }
      }, 120);
    }
    /* arrow pressed / view turned by the pupil or the 9 s assist: the circle is the target now */
    if (turnEl && window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!turnLineOn || turnShowing() || finished || stationOpen || !api.alive()) return;
        turnLineOn = false;
        sayCircle();
      });
      mo.observe(turnEl, { attributes: true, attributeFilter: ['hidden'] });
    }

    function finish(t) {
      if (finished || !api.alive()) return;
      finished = true;
      if (t && t.unguide) t.unguide();
      if (t && t.lock) t.lock();                             /* the scene stays still under the summary */
      api.unguide();
      dock();
      api.complete();
      api.store.set('s2LoadFails', 0);
      showSummary(ORDER.map(function (id, j) { return { id: id, order: j + 1 }; }), 'أحسنت! جمعت الأدلة الستة', 's2end');
    }

    /* summary of the 6 evidences + guided «التالي». No auto-advance: the pupil looks, then presses
       «التالي»; if he waits, «s2end» is said again (every 15 s, twice at most). */
    function showSummary(list, chipText, code) {
      var grid = h('div', { class: 's2-done-grid' }, list.map(function (x) {
        var c = cardFor(x), img = h('img', { alt: '' });
        setImg(img, c);
        return h('div', { class: 's2-ev' }, [img, h('b', { text: c.name })]);
      }));
      var next = h('button', { class: 'btn leaf big s2-next', type: 'button' }, [
        h('span', { text: 'التالي' }),
        h('img', { src: api.art('ui/next_w.svg'), alt: '' })
      ]);
      var box = h('div', { class: 's2-done-box' }, [h('div', { class: 'chip', text: chipText }), grid, next]);
      var over = h('div', { class: 's2-done' }, [box]);
      frame.appendChild(over);
      var gone = false;
      function goNext() { if (gone) return; gone = true; api.unguide(); api.next(); }
      api.tap(next, goNext);
      api.timeout(function () {
        over.classList.add('is-on');
        api.sfx('ok');
        api.timeout(function () {
          api.guide(next);
          var again = 0;
          (function remind() {
            api.say(code).then(function (ok) {
              if (ok === false || gone || !api.alive() || again >= 2) return;
              again++;
              api.timeout(function () { if (!gone && api.alive()) remind(); }, 15000);
            });
          })();
        }, 500);
      }, 450);
    }

    /* no tour: every station still runs (over a plain backdrop), nothing is skipped */
    function runAllFlat() {
      finished = true;
      frame.classList.add('is-flat-fallback');
      if (tour && tour.root) tour.root.style.display = 'none';   /* no error text, no dead counter over the stations */
      var p = Promise.resolve();
      ORDER.forEach(function (id) {
        if (doneIds.indexOf(id) >= 0) return;
        p = p.then(function () {
          if (!api.alive()) return;
          var x = { id: id, voice: VOICES[id] };
          var st = STATION_OF[id];
          var run = st ? runStation(st, VOICES[id]) : (showCard(x), api.say(VOICES[id]));
          return run.then(function () {
            markDone(id);
            if (!st) return api.wait(2500);                    /* female: its card was up during w04 */
            showCard(x);
            return holdCard(x);
          }).then(dock);
        });
      });
      p.then(function () {
        if (!api.alive()) return;
        api.complete();
        showSummary(ORDER.map(function (id, j) { return { id: id, order: j + 1 }; }), 'أدلة الجولة الستة', 's2end');
      });
    }
    function onFail() {
      if (!api.alive() || finished) return;
      var fails = (+api.store.get('s2LoadFails') || 0) + 1;
      api.store.set('s2LoadFails', fails);
      var redo = document.getElementById('sim-redo');
      if (fails < 2 && redo && !redo.hidden) {
        api.guide(redo);
        api.say('s2fail');
        return;
      }
      api.store.set('s2LoadFails', 0);
      runAllFlat();
    }

    if (!tour) { onFail(); return; }
    tour.ready.then(function () {
      if (!api.alive()) return;
      if (tour.mode === 'error') { onFail(); return; }
      api.store.set('s2LoadFails', 0);
      if (onlyStation) {                                       /* re-entry from the path assessment */
        tour.unguide();
        var x = tour.hotspots.filter(function (y) { return (y.station || STATION_OF[idOf(y.id)]) === onlyStation; })[0];
        (x ? tour.lookAt(x.id, 600) : Promise.resolve()).then(function () {
          return runStation(onlyStation, x ? x.voice : null);
        }).then(function () {
          if (!api.alive()) return;
          /* the station is over: the farm behind it is not a task any more (still, dimmed) */
          tour.unguide(); if (tour.lock) tour.lock();
          frame.classList.add('is-over');
          api.back();
        });
        return;
      }
      if (tour.found >= tour.total) { finish(tour); return; }
      if (!doneIds.length) api.say('w03');                   /* guiding starts by itself (autoStart); a resumed tour is announced by onGuide */
    }, onFail);
  }

  window.SCREENS[2] = { mount: mount, unmount: function () {} };
})();
