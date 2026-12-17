/* =====================================================================
   stations.js — v3 teaching stations of the tour «مع مزارع النخيل في البحرين» (path 3)
   owner: CODE agent. Plan: ../PLAN_v3.md §2. Voice: ../audio/voice_script.json (engine VOICE).

   window.P3_STATIONS = { sex, fruit, off, needs, uses }
     each is  function (ctx) -> Promise   (resolves when the station is finished)
     ctx = { api, host (the .s2-frame), lead (hotspot voice code, optional) }
   window.P3_KIT(api, host, opts) = the shared station toolkit (also used by s5.js).

   On-screen text here carries no heavy tashkeel (shadda and tanwin fath only); the voice text is in engine VOICE.
   Rule behind every station: TEACH first (picture + voice for every press), then a small
   self-scored CHECK. One active target at a time: ring + bouncing arrow (api.guide) and the
   voice says «اضغط على …». Choice checks ring every option (no arrow); after 2 misses only
   the right one keeps the ring + arrow. Right/wrong feedback is instant (api.ok / api.no).

   Grade-3 guard: no pollen, no pollination, no flower parts, no white dust on the male طلع,
   spring → summer is a calendar cut (never flowers turning into dates), no sprouting stone.
   People: hands and forearms only (in the art); nothing here draws a person.

   Art (rendered in parallel by the ART agent, PLAN §4) lives in art/teach/**. A picture that is
   not there yet shows a labelled placeholder, so the flow never stalls.
   The tap points on each picture are in POS below (x %, y % of the picture). If a render puts
   a thing somewhere else, change only its numbers here.
   ===================================================================== */
(function () {
  'use strict';

  var T = 'teach/';

  /* ---------- where things are in the planned renders (x %, y % of the image) ---------- */
  var POS = {
    sex: {
      /* read off the CLOSED renders (teach/sex/spring_*_closed.png, 1600x1000), middle spathe only, lines drawn on them to check:
         female: x 46-52.4 %, y 19-59 %   (about 6.4 % wide x 40 % tall: long and narrow)
         male:   x 43.8-55 %, y 40.5-62 % (about 11.2 % wide x 21 % tall: short and broad, 1.75x the female width) */
      fSpathe: [49.3, 40], mSpathe: [50, 50],
      /* measuring lines on ONE closed spathe: [x1, y1, x2, y2, chipX, chipY] (chip = the word, set off the line) */
      fLong: [49.3, 19, 49.3, 59, 49.3, 12.5], fThin: [46, 42, 52.4, 42, 62, 42],
      mShort: [50, 40.5, 50, 62, 50, 34], mWide: [43.8, 48.5, 55, 48.5, 65, 48.5],
      pairFemale: [16, 87], pairMale: [84, 87]          /* spring_pair_b (close crowns, 1600x1000): female LEFT, male RIGHT; spathes span y 20-53 %, so the pins sit low on the trunks and even the hint arrow above a pin stays below the spathes */
    },
    fruit: { date: [55, 64] },                       /* = art/teach/fruit/fruit_meta.json ref_date_px */
    /* off_mother.png: trunk base x 46-53 %, y 70-78 %; left offshoot base about (44, 77); right date bunch about (56, 29) */
    off: { joint: [47, 77], bunches: [56, 29], offshoot: [43, 75], pit: [50, 59], water: [45, 72], motherTag: [52, 12], newTag: [59, 22] },   /* newTag: the new palm's crown in grow_3.png */
    /* needs_scene.png: sun disk (19, 4); channel centre line from needs_channel_mask.png (y 84 → x 48.5 … y 99 → x 56.6);
       basin water right of the trunk at about (57-63, 80) */
    needs: { sun: [19, 12], sunFx: [19, 5], channel: [50.7, 88], basin: [57.5, 80], crown: [52, 26],
      flow: [[57, 100], [55, 96], [53, 92], [50.7, 88], [48.5, 84], [47, 81]] },
    /* uses_food.png: the date basket (34, 36); uses_frond.png: bare midrib base at (13, 37), leaflets under the midrib at about (62, 68) */
    uses: { basket: [34, 36], khoos: [62, 68], jareed: [15, 49] },
    peach: { stone: [50, 54], kernel: [50, 52], offshoots: [42, 86], peachBase: [50, 88] }
  };

  /* ---------- small helpers ---------- */
  var probes = {};
  function probe(api, src) {                          /* does art/<src> exist? (one request, cached) */
    if (!probes[src]) probes[src] = new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(true); };
      im.onerror = function () { res(false); };
      im.src = api.art(src);
    });
    return probes[src];
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function portrait() { return window.innerHeight > window.innerWidth; }
  /* The pictures that move here (spathe opening, squeezing a date, picking, water, growth) are the lesson
     itself, not decoration: they run even when the system asks for less motion (this PC has Windows
     animations off, so Chrome reports prefers-reduced-motion and the pupil saw only still frames). */
  function reduced() { return false; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  var SUN_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="8" fill="#FFC531" stroke="#E08A00" stroke-width="2"/><g stroke="#E08A00" stroke-width="3" stroke-linecap="round"><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M8 32l4-4M28 12l4-4"/></g></svg>';
  var DROP_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4C14 14 9 20 9 26a11 11 0 0 0 22 0c0-6-5-12-11-22z" fill="#5BB8F0" stroke="#1F6FA8" stroke-width="2.5"/><path d="M15 27a5 5 0 0 0 5 5" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
  var NO_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="#D64545" stroke-width="4"/><path d="M8 32L32 8" stroke="#D64545" stroke-width="4" stroke-linecap="round"/></svg>';

  /* ==================================================================== *
   *  KIT: overlay, fitted picture stage, picture layers, pins, press, choice
   * ==================================================================== */
  function Kit(api, host, o) {
    o = o || {};
    var h = api.h;
    var k = { api: api, h: h, name: o.name || '' };
    var title = h('div', { class: 'chip green p3-st-title', text: o.title || '' });
    var top = h('div', { class: 'p3-st-top' }, [title]);
    var stage = h('div', { class: 'p3-st-stage' });
    var main = h('div', { class: 'p3-st-main' }, [stage]);
    var side = h('div', { class: 'p3-st-side', hidden: true });
    var body = h('div', { class: 'p3-st-body' }, [main, side]);
    var el = h('div', { class: 'p3-st', 'data-station': k.name, role: 'dialog', 'aria-label': o.title || '' }, [h('div', { class: 'p3-st-box' }, [top, body])]);
    host.appendChild(el);
    k.el = el; k.top = top; k.title = title; k.stage = stage; k.main = main; k.side = side; k.body = body;
    k.aspect = o.aspect || 1.6;

    function fit() {
      var r = main.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var a = typeof k.aspect === 'function' ? k.aspect() : k.aspect;
      var w = Math.min(r.width, r.height * a);
      stage.style.width = Math.floor(w) + 'px';
      stage.style.height = Math.floor(w / a) + 'px';
    }
    k.fit = fit;
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { fit(); }); ro.observe(main); }
    api.on(window, 'resize', function () { requestAnimationFrame(fit); });
    requestAnimationFrame(function () { el.classList.add('is-on'); fit(); });
    fit();

    /* a picture box inside the stage (or inside any parent); layers cross-fade inside it */
    k.fig = function (parent, cls, label) {
      var f = h('div', { class: 'p3-st-fig' + (cls ? ' ' + cls : '') });
      var layers = h('div', { class: 'p3-st-layers' });
      f.appendChild(layers);
      if (label) f.appendChild(h('div', { class: 'chip white p3-st-figlabel', text: label }));
      (parent || stage).appendChild(f);
      f._layers = layers;
      return f;
    };
    /* show(fig, src, label, ms, cls) -> Promise: the new picture fades in over the old one */
    k.show = function (fig, src, label, ms, cls) {
      ms = reduced() ? 0 : (ms == null ? 600 : ms);
      var wrap = h('div', { class: 'p3-st-layer' + (cls ? ' ' + cls : '') });
      wrap.style.transitionDuration = ms + 'ms';
      var img = h('img', { alt: label || '', draggable: 'false' });
      wrap.appendChild(img);
      fig._layers.appendChild(wrap);
      return new Promise(function (res) {
        var shown = false;
        function on() {
          if (shown) return; shown = true;
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            wrap.classList.add('is-on');
            api.timeout(function () {
              Array.prototype.slice.call(fig._layers.children).forEach(function (c) { if (c !== wrap && c.classList.contains('is-on') && c.compareDocumentPosition(wrap) & 4) c.remove(); });
              res(true);
            }, ms + 30);
          }); });
        }
        img.onload = on;
        img.onerror = function () {
          wrap.classList.add('is-missing');
          wrap.appendChild(h('div', { class: 'p3-st-ph' }, [h('b', { text: label || '' })]));
          on();
        };
        img.src = api.art(T + src);
        api.timeout(on, 2500);              /* slow disk: never wait for ever */
      });
    };
    /* the "wipe": the new picture is revealed from top to bottom (spathe opening) */
    k.wipe = function (fig, src, label, ms) { return k.show(fig, src, label, ms == null ? 1200 : ms, 'is-wipe'); };

    /* a glowing honey circle on a picture = a thing to press */
    k.pin = function (parent, xy, label, cls) {
      var b = h('button', { class: 'p3-st-pin' + (cls ? ' ' + cls : ''), type: 'button', 'aria-label': label || '', 'data-st-pin': label || '' }, [
        h('span', { class: 'pano-hs-glow' }), h('span', { class: 'p3-st-pin-core' })
      ]);
      b.style.left = xy[0] + '%'; b.style.top = xy[1] + '%';
      b.hidden = true;
      api.tap(b, function () { if (b.__p3) b.__p3(b); });
      (parent || stage).appendChild(b);
      return b;
    };
    /* any tappable element (season button, tile, «التالي») goes through the same press() */
    k.tappable = function (el2) { api.tap(el2, function () { if (el2.__p3) el2.__p3(el2); }); return el2; };

    /* press(el, code, opts) -> Promise: ring + arrow on el (only it is active), the line plays;
       resolves on the press. If nothing happens for 16 s the line (or opts.again) plays once more. */
    k.press = function (el2, code, opts) {
      opts = opts || {};
      el2.hidden = false;
      el2.classList.add('is-live');
      api.guide(el2, { shape: opts.shape || (el2.classList.contains('p3-st-pin') ? 'circle' : 'auto'), pad: opts.pad != null ? opts.pad : 6, arrow: opts.arrow });
      var said = code ? api.say(code) : Promise.resolve(true);
      var again = opts.again || code;
      return new Promise(function (res) {
        /* the reminder is counted from the END of the line (a long line used to restart itself) */
        var idle = 0, pressed = false;
        if (again) said.then(function () {
          if (pressed || !api.alive()) return;
          idle = api.timeout(function () { if (!pressed) api.say(again); }, opts.idle || 16000);
        });
        el2.__p3 = function () {
          el2.__p3 = null; pressed = true;
          if (idle) clearTimeout(idle);
          api.unguide();
          el2.classList.remove('is-live');
          if (el2.classList.contains('p3-st-pin') && !opts.keep) el2.hidden = true;
          api.sfx('ok');
          res(el2);
        };
      });
    };

    /* choice(items, opts) -> Promise<{tries}>
       items: [{el, right, wrong:'code', onWrong(el), onRight(el)}]
       opts:  {prompt, ok:'w09' (false = say nothing, the caller speaks), hint, again (line said again
               after a wrong answer, e.g. the question itself), out:false (grey a wrong one out), shape}
       If nothing is pressed for 16 s, the question (opts.again || opts.prompt, or the hint once it is
       shown) plays once more. When only one option is left open, it gets the ring AND the arrow. */
    k.choice = function (items, opts) {
      opts = opts || {};
      var tries = 0, misses = 0, busy = false, done = false, idle = 0, hinted = false;
      var right = items.filter(function (it) { return it.right; })[0];
      function open() { return items.filter(function (it) { return !it.el.classList.contains('is-out'); }).map(function (it) { return it.el; }); }
      function ringAll() { var o = open(); api.guide(o, { arrow: o.length === 1 ? 'auto' : false, shape: opts.shape || 'auto', pad: opts.pad != null ? opts.pad : 6 }); }
      function stopIdle() { if (idle) { clearTimeout(idle); idle = 0; } }
      function armIdle() {
        stopIdle();
        var line = hinted ? (opts.hint || opts.again || opts.prompt) : (opts.again || opts.prompt);
        if (line) idle = api.timeout(function () { idle = 0; if (!done && !busy && api.alive()) { api.say(line); armIdle(); } }, 16000);
      }
      items.forEach(function (it) {
        it.el.hidden = false;
        it.el.setAttribute('data-right', it.right ? '1' : '0');
        it.el.classList.remove('sim-ok', 'is-out', 'is-hint');
      });
      ringAll();
      if (opts.prompt) api.say(opts.prompt);
      armIdle();
      return new Promise(function (res) {
        items.forEach(function (it) {
          it.el.__p3 = function () {
            if (busy || done || it.el.classList.contains('is-out')) return;
            busy = true; tries++;
            stopIdle();
            if (it.right) {
              done = true;
              items.forEach(function (x) { x.el.__p3 = null; });
              api.unguide();
              api.ok(it.el);
              if (it.onRight) it.onRight(it.el);
              var said = opts.ok === false ? api.wait(700) : api.say(opts.ok || 'w09');
              said.then(function () { res({ tries: tries, misses: misses }); });
              return;
            }
            misses++;
            api.unguide();
            api.no(it.el);
            if (it.onWrong) it.onWrong(it.el);
            api.say(it.wrong || 'w10').then(function () {
              if (!api.alive() || done) return;
              if (opts.out) it.el.classList.add('is-out');
              busy = false;
              if (misses >= 2 || open().length === 1) {
                hinted = true;
                right.el.classList.add('is-hint');
                api.guide(right.el, { shape: opts.shape || 'auto', pad: opts.pad != null ? opts.pad : 6 });
                if (opts.hint) api.say(opts.hint);
              } else {
                ringAll();
                if (opts.again) api.say(opts.again);
              }
              armIdle();
            });
          };
        });
      });
    };

    /* an «التالي» button (press + its line) */
    k.nextBtn = function (parent) {
      var b = h('button', { class: 'btn leaf p3-st-next', type: 'button' }, [h('span', { text: 'التالي' }), h('img', { src: api.art('ui/next_w.svg'), alt: '' })]);
      b.hidden = true;
      k.tappable(b);
      (parent || side).appendChild(b);
      return b;
    };
    /* a chip placed on a picture */
    k.chip = function (parent, xy, html, cls) {
      var c = h('div', { class: 'p3-st-chip' + (cls ? ' ' + cls : ''), html: html });
      if (xy) { c.style.left = xy[0] + '%'; c.style.top = xy[1] + '%'; }
      (parent || stage).appendChild(c);
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('is-on'); }); });
      return c;
    };
    k.showSide = function (nodes) {
      side.innerHTML = '';
      (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) { if (n) side.appendChild(n); });
      side.hidden = false;
      el.classList.add('has-side');
      fit();
      return side;
    };
    k.hideSide = function () { side.hidden = true; el.classList.remove('has-side'); fit(); };
    /* a sheet that covers the stage (summary table, stage row, cut-away card) */
    k.sheet = function (nodes, cls) {
      var s = h('div', { class: 'p3-st-sheet' + (cls ? ' ' + cls : '') }, nodes);
      stage.appendChild(s);
      requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('is-on'); }); });
      return s;
    };
    /* frame sequence (webp) on a fig; falls back to a CSS move on the fig when the frames are not there */
    k.seq = function (fig, base, n, fps, fallbackCls, label) {
      var first = T + base + '_00.webp';
      return probe(api, first).then(function (ok) {
        if (!api.alive()) return false;
        if (ok && reduced()) {
          /* reduce motion: no animation, but the real picture (the last frame) still shows */
          var still = h('div', { class: 'p3-st-layer is-on is-seq' });
          var sim = h('img', { alt: label || '', draggable: 'false' });
          sim.src = api.art(T + base + '_' + pad2(n - 1) + '.webp');
          still.appendChild(sim); fig._layers.appendChild(still);
          return api.wait(300).then(function () { return true; });
        }
        if (!ok) {
          if (fallbackCls) { fig.classList.remove(fallbackCls); void fig.offsetWidth; fig.classList.add(fallbackCls); }
          /* the CSS stand-in is taken off again, so it never stays over the next pictures */
          return api.wait(reduced() ? 300 : 900).then(function () { if (fallbackCls) fig.classList.remove(fallbackCls); return false; });
        }
        var wrap = h('div', { class: 'p3-st-layer is-on is-seq' });
        var img = h('img', { alt: label || '', draggable: 'false' });
        wrap.appendChild(img); fig._layers.appendChild(wrap);
        var frames = []; for (var i = 0; i < n; i++) { var im = new Image(); im.src = api.art(T + base + '_' + pad2(i) + '.webp'); frames.push(im.src); }
        return new Promise(function (res) {
          var i2 = 0;
          img.src = frames[0];
          var id = api.interval(function () {
            i2++;
            if (i2 >= frames.length) { clearInterval(id); res(true); return; }
            img.src = frames[i2];
          }, Math.round(1000 / (fps || 15)));
        });
      });
    };
    /* SVG measuring line drawn over a fig: [x1,y1,x2,y2] in %, label at its middle */
    k.measure = function (fig, line, label, cls) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('class', 'p3-st-measure' + (cls ? ' ' + cls : ''));
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', line[0]); ln.setAttribute('y1', line[1]); ln.setAttribute('x2', line[2]); ln.setAttribute('y2', line[3]);
      ln.setAttribute('pathLength', '100'); ln.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(ln);
      fig.appendChild(svg);
      var c = k.chip(fig, line.length > 5 ? [line[4], line[5]] : [(line[0] + line[2]) / 2, (line[1] + line[3]) / 2], label, 'is-measure ' + (cls || ''));
      requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.add('is-on'); }); });
      return api.wait(reduced() ? 200 : 1000).then(function () { return c; });
    };
    /* take the measuring lines and their words off a fig (before its picture changes) */
    k.unmeasure = function (fig) {
      var els = fig.querySelectorAll('.p3-st-measure, .p3-st-chip.is-measure');
      Array.prototype.forEach.call(els, function (e) { e.style.transition = 'opacity .35s'; e.style.opacity = '0'; });
      return api.wait(reduced() ? 50 : 380).then(function () { Array.prototype.forEach.call(els, function (e) { e.remove(); }); });
    };
    k.close = function () {
      api.unguide();
      el.classList.remove('is-on');
      el.classList.add('is-closing');
      if (ro) ro.disconnect();
      return api.wait(reduced() ? 50 : 380).then(function () { el.remove(); });
    };
    return k;
  }

  /* a small CSS date (colour and length by stage) for the ruler and fallbacks */
  function cssDate(api, stage, cm) {
    var d = api.h('span', { class: 'p3-date is-' + stage });
    if (cm) d.style.width = (cm * 20) + '%';
    return d;
  }

  /* ==================================================================== *
   *  H2 «موسم الطلع»: male / female palm (row 1)
   * ==================================================================== */
  function sex(ctx) {
    var api = ctx.api, h = api.h, P = POS.sex, k, tries = 0;
    return api.say(ctx.lead || 'w05').then(function () {
      if (!api.alive()) return;
      k = Kit(api, ctx.host, { name: 'sex', title: 'كيف نعرف النخلة الذكر من الأنثى؟', aspect: function () { return portrait() ? 0.8 : 3.2; } });
      var cal = h('div', { class: 'p3-st-cal' }, [h('span', { class: 'p3-st-cal-ico', html: SUN_SVG }), h('b', { text: 'الربيع' })]);
      k.top.appendChild(cal);
      var duo = h('div', { class: 'p3-st-duo' });
      k.stage.appendChild(duo);
      var fF = k.fig(duo, 'is-female', 'نخلة أنثى'), fM = k.fig(duo, 'is-male', 'نخلة ذكر');   /* RTL: female on the right */
      k.show(fF, 'sex/spring_female_closed.png', 'طلع الأنثى مغلق');
      k.show(fM, 'sex/spring_male_closed.png', 'طلع الذكر مغلق');
      var pinF = k.pin(fF, P.fSpathe, 'طلع النخلة الأنثى'), pinM = k.pin(fM, P.mSpathe, 'طلع النخلة الذكر');
      /* the shape is measured on the CLOSED spathe (that is where «long / narrow» shows), then it opens */
      return api.say('sx01').then(function () { return k.press(pinF, 'sx02'); })
        .then(function () { return k.measure(fF, P.fLong, 'طويل', 'is-honey'); })
        .then(function () { return k.measure(fF, P.fThin, 'نحيف', 'is-green'); })
        .then(function () { return api.wait(reduced() ? 300 : 1400); })
        .then(function () { return k.unmeasure(fF); })
        .then(function () { return k.wipe(fF, 'sex/spring_female_open.png', 'طلع الأنثى مفتوح'); })
        .then(function () {
          fF.appendChild(h('div', { class: 'p3-st-note', text: 'طلع الأنثى: طويل نحيف، شماريخه طويلة متباعدة' }));
          return k.press(pinM, 'sx03');
        })
        .then(function () { return k.measure(fM, P.mShort, 'قصير', 'is-honey'); })
        .then(function () { return k.measure(fM, P.mWide, 'عريض', 'is-green'); })
        .then(function () { return api.wait(reduced() ? 300 : 1400); })
        .then(function () { return k.unmeasure(fM); })
        .then(function () { return k.wipe(fM, 'sex/spring_male_open.png', 'طلع الذكر مفتوح'); })
        .then(function () {
          fM.appendChild(h('div', { class: 'p3-st-note', text: 'طلع الذكر: قصير عريض، شماريخه قصيرة متزاحمة' }));
          return api.say('sx04');
        })
        .then(function () {
          /* summary table 2 x 3 */
          function row(a, b, c) { return h('tr', {}, [h('th', { text: a }), h('td', { text: b }), h('td', { text: c })]); }
          var next = k.nextBtn(null);
          var table = h('table', { class: 'p3-st-table' }, [
            h('thead', {}, h('tr', {}, [h('th', { text: '' }), h('th', { text: 'الأنثى' }), h('th', { text: 'الذكر' })])),
            h('tbody', {}, [row('الطلع', 'طويل نحيف', 'قصير عريض'), row('الشماريخ', 'متباعدة', 'متزاحمة'), row('في الصيف', 'تحمل التمر', 'لا تحمل تمرًا')])
          ]);
          k.sheet([table, h('div', { class: 'p3-st-sheet-foot' }, [next])], 'is-table');
          /* arrow UNDER the button: above it, it would cover «تحمل التمر» while sx05 reads it */
          return k.press(next, 'sx05', { arrow: 'up' });
        })
        .then(function () {
          /* CHECK: a new pair, camera changed, left/right swapped, no labels */
          k.stage.innerHTML = '';
          k.aspect = 1.6; k.fit();
          cal.querySelector('b').textContent = 'الربيع';
          var f = k.fig(k.stage, 'is-pair');
          k.show(f, 'sex/spring_pair_b.png', 'نخلتان في الربيع (بلا أسماء)', 400);
          var a = k.pin(f, P.pairFemale, 'النخلة الأولى', 'is-choice');
          var b = k.pin(f, P.pairMale, 'النخلة الثانية', 'is-choice');
          return k.choice([
            { el: a, right: true, onRight: function () {
                /* calendar cut, never a morph: the summer picture of the same two palms */
                cal.classList.add('is-cut');
                cal.querySelector('b').textContent = 'الربيع ← الصيف';
                /* the wrong pin goes at once; the ✔ stays on the chosen (female) palm over the summer picture.
                   summer_pair_b.png has its own camera: the female trunk there is at P.sumFemale (about 33 %, 68 %) */
                b.hidden = true;
                var glow = a.querySelector('.pano-hs-glow'); if (glow) glow.style.display = 'none';   /* a result now, not a target */
                api.timeout(function () {
                  k.show(f, 'sex/summer_pair_b.png', 'النخلتان في الصيف', 1500);
                  var sp = P.sumFemale || [33, 68];
                  a.style.left = sp[0] + '%'; a.style.top = sp[1] + '%';
                }, 500);
              } },
            { el: b, right: false, wrong: 'sx08' }
          ], { prompt: 'sx06', ok: 'sx07', hint: 'sx09' });
        })
        .then(function (r) {
          tries = r ? r.tries : 1;
          api.store.set('p3_sex', { tries: tries });
          return api.wait(600);
        })
        .then(function () { return k.close(); });
    });
  }

  /* ==================================================================== *
   *  H3 «تقويم العذق»: fruit stages, when each appears (row 2, the main complaint)
   * ==================================================================== */
  var STAGES = [
    { k: 'kimri', name: 'الكمريّ', season: 'الربيع', months: 'أبريل–مايو', sky: 'spring',
      color: 'أخضر', size: 'صغير', feel: 'صلب', taste: 'مرّ، لا يؤكل', cm: 2.6,
      line: 'fr01', sq: 'fr11', q: 'fr21' },
    { k: 'khalal', name: 'الخلال', season: 'أوّل الصيف', months: 'مايو–يونيو', sky: 'early',
      color: 'أصفر أو أحمر', size: 'كبير', feel: 'مقرمش', taste: 'حلو قليلًا', cm: 4.3,
      line: 'fr02', sq: 'fr12', q: 'fr22' },
    { k: 'rutab', name: 'الرطب', season: 'وسط الصيف', months: 'يونيو–أغسطس', sky: 'mid', pick: true,
      color: 'بنّيّ من طرفه', size: 'كبير', feel: 'طريّ', taste: 'حلو جدًّا', cm: 4.2,
      line: 'fr03', sq: 'fr13', q: 'fr23' },
    { k: 'tamr', name: 'التمر', season: 'آخر الصيف', months: 'أغسطس–سبتمبر', sky: 'late',
      color: 'بنّيّ داكن', size: 'أصغر قليلًا، مجعّد', feel: 'جافّ لزج', taste: 'حلو، يحفظ طويلًا', cm: 3.6,
      line: 'fr04', sq: 'fr14', q: 'fr24' }
  ];
  var FIELDS = [['color', 'اللون'], ['size', 'الحجم'], ['feel', 'الملمس'], ['taste', 'الطعم'], ['when', 'متى؟']];

  function fruit(ctx) {
    var api = ctx.api, h = api.h;
    var k = Kit(api, ctx.host, { name: 'fruit', title: 'تقويم العذق: كيف تتغيّر الثمرة؟' });
    /* season strip (RTL: spring on the right) */
    var strip = h('div', { class: 'p3-st-seasons' });
    var btns = STAGES.map(function (s, i) {
      var b = h('button', { class: 'p3-st-season', type: 'button', 'data-stage': s.k, 'aria-label': s.season }, [
        h('span', { class: 'p3-st-sky is-' + s.sky }),
        h('span', { class: 'p3-st-season-t' }, [h('b', { text: s.season }), h('small', {}, [s.months, h('span', { class: 'p3-st-approx', text: ' تقريبًا' })])]),
        h('span', { class: 'p3-st-season-n', text: api.num(i + 1) })
      ]);
      k.tappable(b);
      strip.appendChild(b);
      /* realistic sky thumbnail when it is rendered (art/teach/fruit/sky_<season>.png); CSS sky until then */
      (function (sky) { probe(api, T + 'fruit/sky_' + s.sky + '.png').then(function (ok) { if (ok) sky.style.backgroundImage = 'url("' + api.art(T + 'fruit/sky_' + s.sky + '.png') + '")'; }); })(b.querySelector('.p3-st-sky'));
      return b;
    });
    k.top.appendChild(strip);
    k.el.classList.add('has-strip');
    /* the bunch: same bunch, same camera, four dates of the year */
    var fig = k.fig(k.stage, 'is-bunch');
    fig._layers.appendChild(h('div', { class: 'p3-st-layer is-on p3-st-blank' }, [h('b', { text: 'اضغط على الموسم المضيء' })]));
    var datePin = k.pin(fig, POS.fruit.date, 'حبة التمر');
    var lens = h('div', { class: 'p3-st-lens', hidden: true });
    var lensFig = k.fig(lens, 'is-lens');
    fig.appendChild(lens);
    /* the stage card (fills field by field) */
    var cName = h('div', { class: 'p3-st-card-name', text: '؟' });
    var rows = {};
    var tbl = h('div', { class: 'p3-st-fields' }, FIELDS.map(function (f) {
      rows[f[0]] = h('span', { class: 'p3-st-field-v', text: '' });
      return h('div', { class: 'p3-st-field' }, [h('b', { text: f[1] }), rows[f[0]]]);
    }));
    var rDate = cssDate(api, 'kimri', 0);
    var ruler = h('div', { class: 'p3-st-ruler', 'aria-hidden': 'true' }, [
      h('div', { class: 'p3-st-ruler-date' }, rDate),
      h('div', { class: 'p3-st-ruler-scale' }, [0, 1, 2, 3, 4, 5].map(function (n) { return h('i', { text: api.num(n) }); })),
      h('small', { text: 'سم' })
    ]);
    var card = h('div', { class: 'p3-st-card' }, [cName, tbl, ruler]);
    k.showSide(card);

    function fill(s) {
      cName.textContent = s.name;
      ruler.style.visibility = ''; tbl.style.visibility = '';
      rDate.className = 'p3-date is-' + s.k;
      rDate.style.width = (s.cm * 20) + '%';
      /* the months are on the season strip already; «،» not «·» (that dot reads as the Arabic zero) */
      var vals = { color: s.color, size: s.size, feel: s.feel, taste: s.taste, when: s.season + (s.pick ? '، وقت القطاف' : '') };
      /* every value is in place at once (hidden), so the card has its final height from the start;
         the values then appear one after another */
      FIELDS.forEach(function (f, i) {
        var v = rows[f[0]];
        v.textContent = vals[f[0]]; v.classList.remove('is-on');
        api.timeout(function () { v.classList.add('is-on'); }, 250 + i * 380);
      });
      fitCard();
    }
    /* the card fills the side panel (css: sizes follow the panel height); if a long value still wraps
       and the card grows past the panel, its text steps down until everything shows (ruler included) */
    function fitCard() {
      var sc = 1;
      card.style.setProperty('--k', sc);
      var room = k.side.clientHeight - (parseFloat(getComputedStyle(k.side).paddingTop) || 0);   /* .is-armroom keeps a band free on top */
      while (sc > 0.62 && room > 0 && card.scrollHeight > room + 1) {
        sc -= 0.04;
        card.style.setProperty('--k', sc.toFixed(2));
      }
    }
    /* the season button that waits for a press can stand right over the side card (1024-wide
       landscape, last button): the card then starts lower, so the arrow under the button covers
       no text of the card */
    var waitBtn = null;
    function armRoom() {
      var on = false;
      if (waitBtn && !k.side.hidden) {
        var br = waitBtn.getBoundingClientRect(), sr = k.side.getBoundingClientRect(), cx = br.left + br.width / 2;
        on = sr.width > 0 && cx > sr.left - 34 && cx < sr.right + 34 && sr.top >= br.bottom - 6 && sr.top - br.bottom < 60;
      }
      if (on !== k.side.classList.contains('is-armroom')) { k.side.classList.toggle('is-armroom', on); }
      fitCard();
    }
    api.on(window, 'resize', function () { requestAnimationFrame(armRoom); });
    /* the squeeze frames of a stage are fetched early, so the lens opens on the real photo */
    var preloaded = {};
    function preload(s) {
      if (!s || preloaded[s.k]) return;
      preloaded[s.k] = [];
      for (var n = 0; n < 12; n++) { var im = new Image(); im.src = api.art(T + 'fruit/squeeze_' + s.k + '_' + pad2(n) + '.webp'); preloaded[s.k].push(im); }
    }
    preload(STAGES[0]);
    function squeeze(s) {
      lens.hidden = false;
      lensFig._layers.innerHTML = '';
      /* first layer = the real first frame; the CSS date only if that picture is missing */
      var fb = h('div', { class: 'p3-st-layer is-on p3-st-lens-fb' });
      var first = h('img', { alt: 'حبة ' + s.name, draggable: 'false' });
      first.onerror = function () { first.remove(); fb.appendChild(cssDate(api, s.k, 0)); };
      first.src = api.art(T + 'fruit/squeeze_' + s.k + '_00.webp');
      fb.appendChild(first);
      lensFig._layers.appendChild(fb);
      return k.seq(lensFig, 'fruit/squeeze_' + s.k, 12, 15, 'sq-' + s.k, 'يد تضغط حبة ' + s.name);
    }

    var i = 0, pickChip = null;
    function stageStep() {
      var s = STAGES[i];
      var b = btns[i];
      /* the arrow is under the button (over the picture), never over the top bar */
      strip.classList.remove('is-wait');
      waitBtn = b; armRoom();
      return k.press(b, i === 0 ? (ctx.lead || 'fr00') : 'fr05', { keep: true, arrow: 'up', shape: 'box' })
        .then(function () {
          strip.classList.add('is-wait');                 /* no season button is the target now */
          waitBtn = null; k.side.classList.remove('is-armroom');
          btns.forEach(function (x) { x.classList.toggle('is-current', x === b); });
          preload(STAGES[i + 1]);
          if (pickChip) { pickChip.remove(); pickChip = null; }   /* «يقطف الرطب» belongs to the rutab picture only */
          lens.hidden = true;
          fill(s);
          /* the bunch is on screen before its date gets the ring */
          return k.show(fig, 'fruit/bunch_' + s.k + '.png', 'العذق: ' + s.name, 900, 'is-grow')
            .then(function () { return k.press(datePin, s.line); });
        })
        .then(function () { return squeeze(s); })
        .then(function () {
          b.classList.add('is-done');
          b.querySelector('.p3-st-season-n').textContent = '✔';
          var said = api.say(s.sq);
          if (!s.pick) return said;
          /* the farmer picks the soft rutab; the hard khalal stays on the strand */
          lens.hidden = true;
          return api.wait(1600).then(function () { return k.seq(fig, 'fruit/pick_rutab', 12, 12, 'pick-fb', 'المزارع يقطف الرطب'); })
            .then(function () { pickChip = k.chip(fig, [50, 10], 'يقطف المزارع الرطب', 'is-honey'); return said; });
        })
        .then(function () {
          i++;
          if (i < STAGES.length) return stageStep();
        });
    }

    /* before the first fruit stage: the spathe (طلع) and pollination, where the fruit begins (enrichment) */
    function talaStep() {
      cName.textContent = 'الطلع';
      ruler.style.visibility = 'hidden'; tbl.style.visibility = 'hidden';   /* no date to describe yet */
      var chip = null;
      function shot(img, alt, label, line) {
        return k.show(fig, 'fruit/' + img, alt, 900).then(function () {
          if (chip) chip.remove();
          chip = k.chip(fig, [50, 10], label, 'is-honey');
          cName.textContent = label;
          return api.say(line);
        });
      }
      return shot('tala_open.png', 'طلع النخلة الأنثى مفتوح', 'الطلع', 'fr0t')
        .then(function () { return shot('tala_pollinate.png', 'يد المزارع تضع شماريخ الذكر في طلع الأنثى', 'التلقيح', 'fr0u'); })
        .then(function () { return shot('tala_set.png', 'ثمار صغيرة خضراء بعد التلقيح', 'بداية الثمار', 'fr0v'); })
        .then(function () { if (chip) chip.remove(); });
    }

    var tries = 0;
    return talaStep().then(stageStep).then(function () {
      /* the spathe card, then the four stage cards in a row, right to left, with arrows */
      lens.hidden = true;
      var rowEl = h('div', { class: 'p3-st-stagerow' });
      (function () {
        var c0 = h('div', { class: 'p3-st-mini' });
        k.show(k.fig(c0, 'is-mini'), 'fruit/tala_pollinate.png', 'الطلع', 300);
        c0.appendChild(h('b', { text: 'الطلع والتلقيح' }));
        c0.appendChild(h('small', { text: 'الربيع' }));
        rowEl.appendChild(c0);
        rowEl.appendChild(h('span', { class: 'p3-st-arr', text: '←' }));
      })();
      STAGES.forEach(function (s, j) {
        if (j) rowEl.appendChild(h('span', { class: 'p3-st-arr', text: '←' }));
        var c = h('div', { class: 'p3-st-mini' });
        var f = k.fig(c, 'is-mini');
        k.show(f, 'fruit/thumb_' + s.k + '.png', s.name, 300);
        c.appendChild(h('b', { text: s.name }));
        c.appendChild(h('small', { text: s.season }));
        rowEl.appendChild(c);
      });
      k.sheet([rowEl], 'is-row');
      return api.say('fr06');
    }).then(function () {
      return api.say('fr20');
    }).then(function () {
      /* CHECK: 4 descriptions, random order; 4 unnamed pictures, all ringed */
      k.stage.innerHTML = '';
      /* the quiz grid has its own shape: 2 x 2 in portrait, 4 in a row in landscape */
      k.aspect = function () { return portrait() ? 0.7 : 2.5; };   /* portrait: room under the lower row for the guide arrow */
      k.hideSide();
      k.fit();
      strip.classList.add('is-quiet');
      var grid = h('div', { class: 'p3-st-quiz' });
      k.stage.appendChild(grid);
      var tiles = {};
      shuffle(STAGES).forEach(function (s) {
        var t = h('button', { class: 'p3-st-tile', type: 'button', 'aria-label': 'صورة', 'data-stage': s.k });
        var f = k.fig(t, 'is-tile');
        k.show(f, 'fruit/thumb_' + s.k + '.png', 'صورة بلا اسم', 200);
        t.appendChild(h('b', { class: 'p3-st-tile-name', text: s.name }));
        k.tappable(t);
        grid.appendChild(t);
        tiles[s.k] = t;
      });
      var order = shuffle(STAGES), q = 0;
      /* a tile answered right keeps its name and its ✔ for the rest of the quiz */
      var answered = [];
      function keepDone() { answered.forEach(function (t) { t.classList.add('is-done', 'is-named', 'sim-ok'); }); }
      function ask() {
        var s = order[q];
        Object.keys(tiles).forEach(function (key) { tiles[key].classList.remove('is-hint'); });
        var pr = k.choice(STAGES.filter(function (x) { return answered.indexOf(tiles[x.k]) < 0; }).map(function (x) {
          return { el: tiles[x.k], right: x.k === s.k, wrong: 'w10',
            onWrong: keepDone,
            onRight: function (el) { el.classList.add('is-done', 'is-named'); answered.push(el); } };
        }), { prompt: s.q, again: s.q, hint: 'fr25', shape: 'box', pad: 2 });
        keepDone();                                   /* k.choice() has just cleared sim-ok on every tile */
        return pr.then(function (r) {
          tries += r.tries;
          return api.wait(900);
        }).then(function () {
          q++;
          if (q < order.length) return ask();
        });
      }
      return ask();
    }).then(function () {
      api.store.set('p3_stages', { tries: tries });
      return k.close();
    });
  }

  /* ==================================================================== *
   *  H4 «الفسائل» + the farmer's hands planting (row 3)
   * ==================================================================== */
  function off(ctx) {
    var api = ctx.api, h = api.h, P = POS.off;
    var k = Kit(api, ctx.host, { name: 'off', title: 'الفسائل: نخيل جديد مثل أمّه' });
    var fig = k.fig(k.stage, 'is-off');
    k.show(fig, 'off/off_mother.png', 'النخلة الأم وفسائلها', 400);
    /* «look here» mark at the joint: dashed, no glow (is-still), so it never looks like a thing to press */
    var mark = h('div', { class: 'p3-st-mark is-still' }); mark.style.left = P.joint[0] + '%'; mark.style.top = P.joint[1] + '%';
    fig.appendChild(mark);
    var jointChip = k.chip(fig, [P.joint[0], P.joint[1] + 10], 'هنا تتّصل الفسيلة بأمّها');
    var pBunch = k.pin(fig, P.bunches, 'عذوق التمر');
    var pOff = k.pin(fig, P.offshoot, 'الفسيلة');
    var pPit = k.pin(fig, P.pit, 'الحفرة');
    var pWater = k.pin(fig, P.water, 'الماء');
    var tries = 0, momTag = null;
    /* w06 ends with «اضغط على عذوق التمر»: the bunches already carry the ring + arrow while it plays */
    return k.press(pBunch, ctx.lead || 'w06').then(function () {
      mark.remove(); jointChip.remove();
      fig.classList.add('is-glow-bunch');
      momTag = k.chip(fig, P.motherTag, 'أنثى', 'is-tag');
      return k.press(pOff, 'of02');
    }).then(function () {
      /* the «أنثى» tag belongs to the mother palm only: off before the close-ups */
      if (momTag) { momTag.remove(); momTag = null; }
      api.say('of03');                                   /* the line tells what the pictures show, as they show it */
      return k.show(fig, 'off/off_cut_1.png', 'المزارع يفصل الفسيلة بالعتلة', 800)
        .then(function () { return api.wait(900); })
        .then(function () { return k.show(fig, 'off/off_cut_2.png', 'الفسيلة مع جذورها', 800); })
        .then(function () { return api.wait(700); })
        .then(function () { return k.show(fig, 'off/off_pit.png', 'الحفرة جاهزة', 700); })
        .then(function () { return k.press(pPit, null, { again: 'of03' }); });
    }).then(function () {
      api.say('of04');
      return k.show(fig, 'off/off_carry.png', 'المزارع يحمل الفسيلة', 700)
        .then(function () { return api.wait(700); })
        .then(function () { return k.show(fig, 'off/off_lower.png', 'يضعها في حفرة عمقها نحو ٦٠ سم', 700); })
        .then(function () { return api.wait(700); })
        .then(function () { return k.show(fig, 'off/off_fill.png', 'يرد الرمل حولها', 700); })
        .then(function () { return api.wait(700); })
        /* the channel and the new basin must be on screen before «اضغط على الماء المضيء» */
        .then(function () { return k.show(fig, 'off/off_water_00.webp', 'الساقية والحوض الجديد', 600); })
        .then(function () { return k.press(pWater, null, { again: 'of04' }); });
    }).then(function () {
      fig.classList.add('is-watering');
      return k.seq(fig, 'off/off_water', 24, 12, 'water-fb', 'الماء يجري إلى الحوض');
    }).then(function () {
      fig.classList.remove('is-glow-bunch', 'is-watering', 'water-fb');
      Array.prototype.slice.call(fig.querySelectorAll('.p3-st-chip')).forEach(function (c) { c.remove(); });
      /* time-lapse: offshoot -> young palm -> palm with bunches, chip «بعد سنوات» */
      var yrs = k.chip(fig, [50, 6], 'بعد سنوات…', 'is-honey');
      var said = api.say('of05');
      return k.show(fig, 'off/grow_1.png', 'الفسيلة مزروعة', 900)
        .then(function () { return api.wait(1100); })
        .then(function () { yrs.innerHTML = 'بعد سنوات: نخلة صغيرة'; return k.show(fig, 'off/grow_2.png', 'نخلة صغيرة', 900); })
        .then(function () { return api.wait(1100); })
        .then(function () { yrs.innerHTML = 'بعد سنوات أخرى'; return k.show(fig, 'off/grow_3.png', 'نخلة تحمل التمر', 900); })
        .then(function () {
          k.chip(fig, P.newTag, 'أنثى مثل أمّها', 'is-tag');
          return said;
        });
    }).then(function () {
      /* the date stone: nobody knows (no sprouting picture). The «أنثى مثل أمها» tags leave first. */
      Array.prototype.slice.call(fig.querySelectorAll('.p3-st-chip')).forEach(function (c) { c.remove(); });
      var stone = k.chip(fig, [50, 52], '<span class="p3-stone"></span><b>نواة تمر</b><span class="p3-q">ذكر؟ أنثى؟</span>', 'is-stone');
      return api.say('of06').then(function () { stone.remove(); });
    }).then(function () {
      /* CHECK: what does an offshoot of this female palm become? */
      k.stage.innerHTML = '';
      /* portrait: a taller stage so the mother palm (with her dates) and both tiles fit one above the other */
      k.aspect = function () { return portrait() ? 1.2 : 2.2; };   /* landscape: wide, so the tiles are large */
      k.fit();
      var wrap = h('div', { class: 'p3-st-offcheck' });
      k.stage.appendChild(wrap);
      var mom = h('div', { class: 'p3-st-mom' });
      var mf = k.fig(mom, 'is-mom', 'النخلة الأمّ');
      k.show(mf, 'off/off_mother.png', 'النخلة الأم', 200);
      var opts = h('div', { class: 'p3-st-opts' });
      function opt(src, label) {
        var t = h('button', { class: 'p3-st-tile', type: 'button', 'aria-label': label });
        var f = k.fig(t, 'is-tile');
        k.show(f, src, label, 200);
        k.tappable(t);
        opts.appendChild(t);
        return t;
      }
      var shown = shuffle([['off/check_female.png', 'نخلة صغيرة تحمل التمر', true], ['off/check_male.png', 'نخلة لا تمر عليها', false]]);
      var items = shown.map(function (s) { return { el: opt(s[0], s[1]), right: s[2] }; });
      wrap.appendChild(mom); wrap.appendChild(h('span', { class: 'p3-st-arr', text: '←' })); wrap.appendChild(opts);
      items.forEach(function (it) {
        if (!it.right) { it.wrong = 'of09'; it.onWrong = function () { mf.classList.remove('is-pulse'); void mf.offsetWidth; mf.classList.add('is-pulse'); }; }
      });
      return k.choice(items, { prompt: 'of07', ok: 'of08', out: true, shape: 'box' });
    }).then(function (r) {
      tries = r.tries;
      api.store.set('p3_off', { tries: tries });
      return api.wait(400);
    }).then(function () { return k.close(); });
  }

  /* ==================================================================== *
   *  H5 «ماذا تحتاج النخلة في البحرين؟» (row 4)
   * ==================================================================== */
  function needs(ctx) {
    var api = ctx.api, h = api.h, P = POS.needs;
    var k = Kit(api, ctx.host, { name: 'needs', title: 'ماذا تحتاج النخلة في البحرين؟' });
    var fig = k.fig(k.stage, 'is-needs');
    k.show(fig, 'needs/needs_scene.png', 'النخلة في حوضها والشمس عالية', 400);
    /* effects drawn over the picture */
    var rays = h('div', { class: 'p3-st-rays' }); rays.style.left = P.sunFx[0] + '%'; rays.style.top = P.sunFx[1] + '%';
    var shimmer = h('div', { class: 'p3-st-shimmer' }); shimmer.style.left = P.crown[0] + '%'; shimmer.style.top = P.crown[1] + '%';
    var basinFx = h('div', { class: 'p3-st-basin' }); basinFx.style.left = P.basin[0] + '%'; basinFx.style.top = P.basin[1] + '%';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'p3-st-flow');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    path.setAttribute('points', P.flow.map(function (p) { return p.join(','); }).join(' '));
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    var path2 = path.cloneNode(); path2.setAttribute('class', 'is-sheen');
    svg.appendChild(path); svg.appendChild(path2);
    [rays, shimmer, basinFx, svg].forEach(function (n) { fig.appendChild(n); });
    var pSun = k.pin(fig, P.sun, 'الشمس');
    var pCh = k.pin(fig, P.channel, 'الساقية');
    var pBasin = k.pin(fig, P.basin, 'الحوض');
    var chips = h('div', { class: 'p3-st-needchips' });
    fig.appendChild(chips);
    function needChip(ico, txt) { var c = h('div', { class: 'p3-st-chip is-need' }, [h('span', { class: 'p3-st-ico', html: ico }), h('b', { text: txt })]); chips.appendChild(c); requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('is-on'); }); }); return c; }
    var tries = 0;
    return k.press(pSun, ctx.lead || 'nd00', { arrow: 'up' }).then(function () {
      fig.classList.add('is-sun');
      needChip(SUN_SVG, 'الشمس والحرّ');
      return k.press(pCh, 'nd01');
    }).then(function () {
      fig.classList.add('is-flow');
      api.timeout(function () { fig.classList.add('is-full'); }, reduced() ? 0 : 1800);
      needChip(DROP_SVG, 'ماء كثير');
      return k.press(pBasin, 'nd02');
    }).then(function () {
      /* cut-away under the basin: labels light up one after another with nd03 */
      var cut = h('div', { class: 'p3-st-cut' });
      var cf = k.fig(cut, 'is-roots');
      k.show(cf, 'needs/needs_roots.png', 'تحت الحوض: تربة رملية وجذور كثيرة رفيعة', 300);
      /* needs_roots.png: water in the basin x 25-75 %, y 31-37 %; rim y 37-42 % (left end x 15-20 %);
         sand under the ground on the right; root fan x 25-75 %, y 42-85 % (the label sits under it, not on it) */
      var labels = [
        ['ماء الساقية في الحوض', 40, 22], ['الحوض', 11, 46], ['تربة رمليّة', 86, 66], ['جذور كثيرة رفيعة تمتصّ الماء', 50, 85, 'is-wide']
      ].map(function (l) { var c = h('div', { class: 'p3-st-chip is-label' + (l[3] ? ' ' + l[3] : ''), text: l[0] }); c.style.left = l[1] + '%'; c.style.top = l[2] + '%'; cf.appendChild(c); return c; });
      var salt = h('div', { class: 'p3-st-salt' });
      var sf = k.fig(salt, 'is-salt');
      k.show(sf, 'needs/needs_salt.png', 'ملح على سطح التربة', 300);
      salt.appendChild(h('b', { text: 'تتحمّل ملوحة التربة' }));
      cut.appendChild(salt);
      k.sheet([cut], 'is-cut');
      var step = reduced() ? 0 : 1700;
      labels.forEach(function (c, j) { api.timeout(function () { c.classList.add('is-on'); }, 500 + j * step); });
      api.timeout(function () { salt.classList.add('is-on'); }, 500 + labels.length * step);
      return api.say('nd03');
    }).then(function () {
      return api.say('nd04');
    }).then(function () {
      /* CHECK: where does the farmer plant the new offshoot? */
      k.stage.innerHTML = '';
      k.aspect = function () { return portrait() ? 1.6 : 2.4; };   /* landscape: wide, so the three places are large */
      k.fit();
      var grid = h('div', { class: 'p3-st-spots' });
      k.stage.appendChild(grid);
      var big = null;
      function spot(src, label) {
        var t = h('button', { class: 'p3-st-tile is-spot', type: 'button', 'aria-label': label });
        var f = k.fig(t, 'is-tile');
        k.show(f, src, label, 200);
        t.appendChild(h('b', { class: 'p3-st-tile-cap', text: label }));
        k.tappable(t);
        grid.appendChild(t);
        return t;
      }
      var defs = shuffle([
        { src: 'needs/spot_ok.png', label: 'مكان مشمس عند الساقية', right: true },
        { src: 'needs/spot_dark.png', label: 'داخل عريش مظلم', wrong: 'nd07', badge: SUN_SVG, cls: 'is-dark' },
        { src: 'needs/spot_dry.png', label: 'رمل جافّ بعيد عن الماء', wrong: 'nd08', badge: DROP_SVG, cls: 'is-dry' }
      ]);
      var items = defs.map(function (d) {
        var el = spot(d.src, d.label);
        return { el: el, right: !!d.right, wrong: d.wrong,
          onWrong: function () {
            el.classList.add(d.cls);
            if (!el.querySelector('.p3-st-badge')) el.appendChild(h('span', { class: 'p3-st-badge', html: d.badge + NO_SVG }));
          },
          onRight: function () { big = el; } };
      });
      /* box rings: the tiles are nearly square, a round ring would cover the ends of the captions */
      return k.choice(items, { prompt: 'nd05', ok: false, hint: 'nd09', out: true, shape: 'box', pad: 2 }).then(function (r) {
        tries = r.tries;
        /* nd06 plays WHILE the chosen place is shown, the forearms plant the offshoot and water runs in
           (H4 frames: a new basin in the sun beside the channel) */
        var said = api.say('nd06'), f;
        var pics = api.wait(900)                                   /* the chosen tile keeps its ✔ for a moment */
          .then(function () { f = k.fig(k.sheet([], 'is-plant'), 'is-plantfig'); return k.show(f, 'needs/spot_ok.png', 'المكان المشمس عند الساقية', 400); })
          .then(function () { return api.wait(reduced() ? 300 : 1100); })
          .then(function () { return k.show(f, 'off/off_lower.png', 'المزارع يزرع الفسيلة', 500); })
          .then(function () { return api.wait(reduced() ? 300 : 900); })
          .then(function () { return k.seq(f, 'off/off_water', 24, 12, 'water-fb', 'الماء يجري إلى الحوض'); });
        return Promise.all([said, pics]);
      });
    }).then(function () {
      api.store.set('p3_needs', { tries: tries });
      return api.wait(500);
    }).then(function () { return k.close(); });
  }

  /* ==================================================================== *
   *  H6 «فوائد النخلة» (row 5)
   * ==================================================================== */
  function uses(ctx) {
    var api = ctx.api, h = api.h, P = POS.uses;
    var k = Kit(api, ctx.host, { name: 'uses', title: 'فوائد النخلة' });
    var fig = k.fig(k.stage, 'is-uses');
    k.show(fig, 'uses/uses_food.png', 'سلة خوص فيها رطب وتمر', 400);
    var pBasket = k.pin(fig, P.basket, 'سلة التمر');
    var pKhoos = k.pin(fig, P.khoos, 'الخوص');
    /* a shelf of the farm's things (the next thing to look at) */
    function shelfTile(src, label) {
      var t = h('button', { class: 'p3-st-tile is-shelf', type: 'button', 'aria-label': label });
      var f = k.fig(t, 'is-tile');
      k.show(f, src, label, 200);
      t.appendChild(h('b', { class: 'p3-st-tile-cap', text: label }));
      k.tappable(t);
      t.hidden = true;
      return t;
    }
    var tFrond = shelfTile('uses/uses_frond.png', 'السعفة الخضراء');
    var tArish = shelfTile('uses/uses_arish.png', 'العريش');
    var shelf = h('div', { class: 'p3-st-shelf' }, [tFrond, tArish]);
    var tries = 0;
    /* step 1: the basket picture uses the whole width; the shelf comes with the first shelf press */
    return k.press(pBasket, ctx.lead || 'w07').then(function () {
      fig.classList.add('is-zoom');
      k.chip(fig, [50, 10], 'الرطب والتمر: ثمر النخلة', 'is-honey');
      k.showSide([shelf]);
      return k.press(tFrond, 'us01', { keep: true, shape: 'box', arrow: 'up' });
    }).then(function () {
      fig.classList.remove('is-zoom');
      Array.prototype.slice.call(fig.querySelectorAll('.p3-st-chip')).forEach(function (c) { c.remove(); });
      k.show(fig, 'uses/uses_frond.png', 'سعفة: الجريد والخوص', 700);
      k.chip(fig, P.jareed, 'الجريد', 'is-label is-on');
      k.chip(fig, [P.khoos[0], P.khoos[1] + 17], 'الخوص', 'is-label is-on');   /* under the pin: the arrow bounces above it */
      tFrond.classList.add('is-done');
      return k.press(pKhoos, 'us02');
    }).then(function () {
      Array.prototype.slice.call(fig.querySelectorAll('.p3-st-chip')).forEach(function (c) { c.remove(); });
      var cap = k.chip(fig, [50, 92], 'يجفّفون الخوص', 'is-honey');
      /* us03 ends with «اضغط على العريش المضيء»: the العريش tile is live (ring + arrow) while the line and
         the weaving pictures play, so the instruction never names a target that is not lit yet */
      var pressed = k.press(tArish, 'us03', { keep: true, shape: 'box', arrow: 'down' });   /* the arrow stands in the gap between the two shelf tiles */
      var steps = [['uses/weave_1.png', 'خوص مجفف', 'يجفّفون الخوص'], ['uses/weave_2.png', 'يدا ولد تضفران الخوص', 'يضفرونه شريطًا'],
        ['uses/weave_3.png', 'خياطة الشريط', 'يخيطون الشريط'], ['uses/weave_4.png', 'سلة وحصير', 'سلّة وحصير']];
      var p = Promise.resolve();
      steps.forEach(function (s, j) {
        p = p.then(function () { cap.innerHTML = s[2]; return k.show(fig, s[0], s[1], 700); }).then(function () { return api.wait(j < 3 ? 1300 : 300); });
      });
      return Promise.all([p.then(function () { cap.remove(); }), pressed]);
    }).then(function () {
      tArish.classList.add('is-done');
      k.show(fig, 'uses/uses_arish.png', 'عريش من الجريد', 700);
      var inset = h('div', { class: 'p3-st-inset' });
      var inf = k.fig(inset, 'is-inset', 'بيت برستي قديمًا');
      k.show(inf, 'uses/uses_barasti.png', 'بيت برستي', 300);
      fig.appendChild(inset);
      return api.say('us04');
    }).then(function () {
      /* CHECK: from which part did this come? three tiles, one at a time */
      k.hideSide();
      k.stage.innerHTML = '';
      /* portrait: a squarer stage, so the thing and the three parts fit one above the other */
      k.aspect = function () { return portrait() ? 1.0 : 2.5; };
      k.fit();
      var wrap = h('div', { class: 'p3-st-uscheck' });
      k.stage.appendChild(wrap);
      var thing = h('div', { class: 'p3-st-thing' });
      var tf = k.fig(thing, 'is-thing');
      var parts = h('div', { class: 'p3-st-parts' });
      /* the arrow goes FROM the part TO the thing (parts on the left, thing on the right in RTL; in portrait
         the CSS turns it −90°, so «→» then points up from the parts to the thing) */
      wrap.appendChild(thing); wrap.appendChild(h('span', { class: 'p3-st-arr', text: '→' })); wrap.appendChild(parts);
      var PARTS = shuffle([['fruit', 'الثمرة', 'uses/part_fruit.png'], ['khoos', 'الخوص', 'uses/part_khoos.png'], ['jareed', 'الجريد', 'uses/part_jareed.png']]);
      var pEls = {};
      PARTS.forEach(function (p) {
        var t = h('button', { class: 'p3-st-tile is-part', type: 'button', 'aria-label': p[1] });
        var f = k.fig(t, 'is-tile');
        k.show(f, p[2], p[1], 200);
        t.appendChild(h('b', { class: 'p3-st-tile-cap', text: p[1] }));
        k.tappable(t);
        parts.appendChild(t);
        pEls[p[0]] = t;
      });
      var Q = shuffle([['uses/tile_tamr.png', 'تمر', 'fruit', 'us06'], ['uses/tile_basket.png', 'سلّة', 'khoos', 'us07'], ['uses/tile_arish.png', 'عريش', 'jareed', 'us08']]);
      var q = 0, label = h('b', { class: 'p3-st-thing-name' });
      thing.appendChild(label);
      function ask() {
        var it = Q[q];
        k.show(tf, it[0], it[1], 300);
        label.textContent = it[1];
        return k.choice(PARTS.map(function (p) { return { el: pEls[p[0]], right: p[0] === it[2], wrong: it[3] }; }),
          { prompt: 'us05', hint: null, shape: 'box', pad: 2 }).then(function (r) {
          tries += r.tries;
          q++;
          if (q < Q.length) return api.wait(400).then(ask);
        });
      }
      return ask();
    }).then(function () {
      return api.say('us09');
    }).then(function () {
      api.store.set('p3_uses', { tries: tries });
      return k.close();
    });
  }

  window.P3_STATIONS = { sex: sex, fruit: fruit, off: off, needs: needs, uses: uses };
  window.P3_KIT = Kit;
  window.P3_POS = POS;
  window.P3_FRUIT_STAGES = STAGES;
})();
