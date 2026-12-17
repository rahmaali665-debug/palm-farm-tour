/* =====================================================================
   s0.js — screen 0: الترحيب  «مع مزارع النخيل في البحرين»   owner: SCREEN agent 0
   Uses only the engine API (see ENGINE_API.md).
   Look: the real 360° farm render (art/pano/farm_360_low.jpg) pans slowly
         behind a honey title plate, a «جولة واقع افتراضي ٣٦٠°» badge, the
         farmer's hands holding an offshoot (no face) and a big «ابدأ» button.
   Flow: caption «اضغط على زر ابدأ» (audio is still locked) + guide on «ابدأ»
         -> tap: unguide, lock button, play w00 -> api.next().
   ===================================================================== */
(function () {
  'use strict';

  var CSS =
    '.sim-s0{padding:10px 14px 6px;justify-content:stretch;overflow:hidden}' +
    '.s0-wrap{position:relative;flex:1;min-height:0;border-radius:30px;overflow:hidden;border:4px solid #FFFFFF;' +
      'box-shadow:0 6px 0 rgba(32,91,69,.35),0 18px 30px -14px rgba(10,40,25,.55);background:#8EC9F5;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:3vmin 3vmin 3.4vmin}' +
    /* the slowly turning 360° farm */
    '.s0-pano{position:absolute;inset:0;z-index:0;pointer-events:none;background-repeat:repeat-x;' +
      'background-size:var(--pw,2000px) var(--ph,170%);background-position:var(--x0,0px) 54%;' +
      'animation:s0-pan 110s linear infinite}' +
    '@keyframes s0-pan{from{background-position:var(--x0,0px) 54%}to{background-position:calc(var(--x0,0px) - var(--pw,2000px)) 54%}}' +
    '.s0-wrap::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.28) 0%,rgba(255,255,255,0) 32%,rgba(0,0,0,0) 62%,rgba(20,45,30,.38) 100%)}' +
    '.s0-wrap>*:not(.s0-pano){position:relative;z-index:1}' +
    /* title plate */
    '.s0-plate{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 40px 16px;border-radius:34px;border:4px solid #FFFFFF;' +
      'background:linear-gradient(180deg,#FFF6D2 0%,#FFD166 55%,#F2A93B 100%);max-width:94%;box-sizing:border-box;' +
      'box-shadow:0 6px 0 #C9821E,0 20px 26px -12px rgba(90,58,5,.6);animation:s0-drop .7s cubic-bezier(.3,1.5,.5,1) both}' +
    '.s0-title{margin:0;font-size:clamp(34px,5.8vmin,60px);line-height:1.2;font-weight:700;color:#205B45;text-align:center;' +
      'text-shadow:0 2px 0 #FFFFFF,0 6px 12px rgba(122,75,0,.25)}' +
    '.s0-badge{display:inline-flex;align-items:center;gap:10px;padding:6px 18px 6px 8px;border-radius:999px;background:#205B45;' +
      'color:#FFFFFF;font-size:clamp(19px,2.7vmin,26px);font-weight:700;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}' +
    '.s0-badge .s0-360{width:38px;height:38px;flex:none;border-radius:50%;background:#FFF6D2;display:flex;align-items:center;justify-content:center}' +
    '.s0-badge .s0-360 svg{width:30px;height:30px}' +
    /* middle: the farmer's hands with an offshoot (hands only, no face) */
    '.s0-scene{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;position:relative}' +
    '.s0-hands{height:100%;max-height:330px;width:auto;max-width:60%;object-fit:contain;' +
      'filter:drop-shadow(0 18px 14px rgba(10,40,25,.35));animation:s0-hover 3.4s ease-in-out infinite;' +
      '-webkit-mask-image:linear-gradient(180deg,#000 90%,rgba(0,0,0,0) 99%);mask-image:linear-gradient(180deg,#000 90%,rgba(0,0,0,0) 99%)}' +
    '.s0-glow{position:absolute;left:50%;top:50%;width:min(46vmin,360px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;' +
      'background:radial-gradient(circle,rgba(255,246,210,.6) 0%,rgba(255,209,102,.22) 45%,rgba(255,209,102,0) 70%);pointer-events:none}' +
    /* start button (same as path 2) */
    '.s0-start{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:16px;' +
      'min-width:min(300px,62vw);min-height:92px;padding:0 54px;border:4px solid #FFFFFF;border-radius:48px;cursor:pointer;' +
      'font:700 clamp(36px,5.4vmin,50px)/1 Calibri,"Segoe UI",Tahoma,sans-serif;color:#FFFFFF;text-shadow:0 2px 0 rgba(0,0,0,.25);' +
      'background:linear-gradient(180deg,#8ED36F 0%,#4E9C5B 55%,#2B6E3E 100%);' +
      'box-shadow:0 7px 0 #163F30,0 20px 26px -10px rgba(10,40,25,.6);transition:transform .12s,box-shadow .12s}' +
    '.s0-start::after{content:"";position:absolute;left:16px;right:16px;top:5px;height:42%;border-radius:30px;pointer-events:none;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0))}' +
    '.s0-start .s0-play{width:44px;height:44px;flex:none;border-radius:50%;background:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(0,0,0,.2)}' +
    '.s0-start .s0-play svg{width:24px;height:24px}' +
    '.s0-start:active{transform:translateY(5px);box-shadow:0 2px 0 #163F30,0 8px 12px -6px rgba(10,40,25,.5)}' +
    '.s0-start.is-used{pointer-events:none;transform:translateY(5px);filter:grayscale(.7);opacity:.55;box-shadow:0 2px 0 #163F30}' +
    '@media (orientation:landscape){.s0-wrap{padding:2vmin 3vmin 2.4vmin}.s0-start{min-height:84px}.s0-plate{gap:6px;padding:10px 36px 12px}.s0-title{font-size:clamp(32px,5vmin,52px)}.s0-scene{margin-bottom:96px}.s0-hands{max-height:340px}}' +
    '@media (orientation:portrait){.s0-plate{padding:18px 34px 20px}.s0-scene{margin-bottom:40px}.s0-hands{max-height:400px;max-width:78%}}' +
    '@keyframes s0-drop{0%{opacity:0;transform:translateY(-40px) scale(.9)}100%{opacity:1;transform:none}}' +
    '@keyframes s0-hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}' +
    '@media (prefers-reduced-motion:reduce){.s0-pano,.s0-hands,.s0-plate{animation:none}}';

  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5 L6 12 L16 19 Z" fill="#2B6E3E"/></svg>';
  /* a small «360°» turning-arrow mark */
  var ICON_360 = '<svg viewBox="0 0 32 32" aria-hidden="true">' +
    '<ellipse cx="16" cy="17" rx="12" ry="5.5" fill="none" stroke="#205B45" stroke-width="2.6"/>' +
    '<path d="M24.5 11.2 L28.6 12.6 L25.6 15.6" fill="none" stroke="#205B45" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="16" cy="9" r="3.2" fill="#F2A93B"/></svg>';

  var CAPTION = 'مرحبًا بك يا صديقي! اضغط على زرّ «ابدأ» المضيء.';

  /* «أعد الجملة» has nothing to replay on screen 0 (the caption has no recording),
     so the speaker is hidden here and shown again on «ابدأ» / when the screen leaves. */
  function speaker(show) {
    var b = document.getElementById('sim-say-again');
    if (b) b.style.visibility = show ? '' : 'hidden';
  }

  window.SCREENS = window.SCREENS || [];
  window.SCREENS[0] = {
    mount: function (root, api) {
      if (!document.getElementById('s0-css')) {
        var st = document.createElement('style');
        st.id = 's0-css';
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      var h = api.h;

      var wrap = h('div', { class: 's0-wrap' });
      var pano = h('div', { class: 's0-pano', 'aria-hidden': 'true' });
      pano.style.backgroundImage = 'url("' + api.art('pano/farm_360_low.jpg') + '")';

      /* size the 2:1 panorama to the box: height 170 % (horizon band), width = 2 × that,
         first view = the image centre (yaw 0, the female palm), then it turns slowly. */
      function fit() {
        var r = wrap.getBoundingClientRect();
        if (!r.height) return;
        var ph = r.height * 1.7, pw = ph * 2;
        pano.style.setProperty('--ph', ph + 'px');
        pano.style.setProperty('--pw', pw + 'px');
        pano.style.setProperty('--x0', (r.width / 2 - pw / 2 - pw * 0.12) + 'px');   /* off-centre: no palm trunk right behind the hands */
      }

      var plate = h('div', { class: 's0-plate' }, [
        h('h1', { class: 's0-title', text: 'مع مزارع النخيل في البحرين' })
      ]);
      var badge = h('div', { class: 's0-badge' });
      badge.innerHTML = '<span class="s0-360">' + ICON_360 + '</span><span>جولة واقع افتراضي <bdi dir="ltr">٣٦٠°</bdi></span>';
      plate.appendChild(badge);

      var scene = h('div', { class: 's0-scene', 'aria-hidden': 'true' }, [
        h('div', { class: 's0-glow' }),
        h('img', { class: 's0-hands', src: api.art('cards/farmer_hands.png'), alt: '', draggable: 'false' })
      ]);

      var start = h('button', { class: 's0-start', type: 'button', 'aria-label': 'ابدأ' });
      start.innerHTML = '<span>ابدأ</span><span class="s0-play">' + PLAY_SVG + '</span>';

      wrap.appendChild(pano);
      wrap.appendChild(plate);
      wrap.appendChild(scene);
      wrap.appendChild(start);
      root.appendChild(wrap);

      fit();
      api.timeout(fit, 60);
      api.on(window, 'resize', fit);

      var used = false;
      api.tap(start, function () {
        if (used) return;
        used = true;
        speaker(true);
        api.unguide();
        start.classList.add('is-used');
        start.setAttribute('data-locked', '');
        start.setAttribute('aria-disabled', 'true');
        /* never stall: if «أعد الجملة» cut w00 (ok === false), go on after a reading delay */
        api.say('w00').then(function (ok) {
          if (!api.alive()) return;
          if (ok === false) api.wait(6500).then(function (alive) { if (alive) api.next(); });
          else api.next();
        });
      });

      /* one target only: «ابدأ». Audio is locked until the first tap, so the
         instruction is a caption (a code that is not a voice line = no audio). */
      speaker(false);
      api.guide(start, { arrow: 'auto', shape: 'box', pad: 12 });
      api.say('s0cap', { text: CAPTION, silent: true });   /* a caption without a voice: no «speaking» glow */
    },
    unmount: function () { speaker(true); }
  };
})();
