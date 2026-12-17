/* viewer360.js — self-written 360° viewer for «مع مزارع النخيل في البحرين» (path 3).
 * No libraries, no CDN. WebGL1 full-screen-quad equirectangular renderer, finger/mouse drag
 * with inertia, DOM hotspots (glowing circles) that the engine's api.guide() rings and arrows
 * can target, guided order, an evidence counter, an edge «turn» chevron when the next hotspot
 * is out of view, and a flat scrolling panorama fallback when WebGL (or the texture) fails.
 *
 * Screens never call this file directly: use api.pano(container, opts) (engine.js), which passes
 * the per-screen api and destroys the viewer when the screen unmounts. See ../ENGINE_API.md.
 *
 * Angles (degrees), the contract with the pano artist:
 *   yaw   = (u - 0.5) * 360   u = x / imageWidth   (yaw 0 = the CENTRE column of the image,
 *                                                    yaw +90 = three-quarters across, to the right)
 *   pitch = (0.5 - v) * 180   v = y / imageHeight  (pitch 0 = horizon row, +90 = top row)
 *   The image is shown unmirrored, as seen from inside the sphere (text in the image reads normally).
 */
(function () {
  'use strict';

  var D2R = Math.PI / 180;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function wrap180(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function dirOf(yaw, pitch) {
    var y = yaw * D2R, p = pitch * D2R, c = Math.cos(p);
    return [Math.sin(y) * c, Math.sin(p), -Math.cos(y) * c];
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* defaults by hotspot id (both naming styles are accepted) */
  var DEFAULT_LABELS = { female: 'نخلة أنثى', female_palm: 'نخلة أنثى', male: 'نخلة ذكر', male_palm: 'نخلة ذكر',
    offshoots: 'الفسائل', baskets: 'فوائد النخلة', crafts: 'فوائد النخلة',
    fruit_bunch: 'عذوق التمر على النخلة الأنثى', needs_water: 'الساقية والحوض' };
  var DEFAULT_VOICE = { female: 'w04', female_palm: 'w04', male: 'w05', male_palm: 'w05', offshoots: 'w06', baskets: 'w07', crafts: 'w07',
    fruit_bunch: 'fr00', needs_water: 'nd00' };
  /* v3 teaching stations (js/stations.js), by hotspot id, when hotspots.json gives no "station" */
  var DEFAULT_STATION = { male: 'sex', male_palm: 'sex', fruit_bunch: 'fruit', offshoots: 'off', needs_water: 'needs', baskets: 'uses', crafts: 'uses' };

  /* Accepts every hotspots.json shape we use:
   *  {hotspots:[{id,yaw,pitch,…}]}  or  {hotspots:{female_palm:{yaw,pitch,…},…}, tap_order:[…]}
   *  position: yaw/pitch (deg) | u/v (0..1) | x/y or x_px/y_px (px, with imageWidth|width, imageHeight|height)
   *  label | label_ar, voice (default by id), order (default tap_order index, then list order)
   *  start | initial_view = {yaw, pitch, fov} */
  function normalizeCfg(c) {
    c = c || {};
    var out = {}; Object.keys(c).forEach(function (k) { out[k] = c[k]; });
    var list = c.hotspots || [];
    if (!Array.isArray(list)) {
      list = Object.keys(list).map(function (id) { var o = {}; var h = c.hotspots[id]; Object.keys(h).forEach(function (k) { o[k] = h[k]; }); o.id = o.id || id; return o; });
    }
    var order = Array.isArray(c.tap_order) ? c.tap_order : null;
    out.hotspots = list.map(function (h, i) {
      var o = {}; Object.keys(h).forEach(function (k) { o[k] = h[k]; });
      if (o.order == null && order && order.indexOf(o.id) >= 0) o.order = order.indexOf(o.id) + 1;
      if (o.label == null && o.label_ar != null) o.label = o.label_ar;
      if (o.x == null && o.x_px != null) { o.x = o.x_px; o.y = o.y_px; }
      if (o.voice == null && DEFAULT_VOICE[o.id]) o.voice = DEFAULT_VOICE[o.id];
      if (o.station == null && DEFAULT_STATION[o.id]) o.station = DEFAULT_STATION[o.id];
      return o;
    });
    out.imageWidth = c.imageWidth || c.width || 0;
    out.imageHeight = c.imageHeight || c.height || 0;
    out.start = c.start || c.initial_view || {};
    out.imageLow = c.imageLow || c.image_low || null;
    return out;
  }

  /* turn icon: a curved «turn around» arrow (not a plain chevron, which reads as back/next in RTL) */
  var TURN_PATH = 'M10 42c4-15 15-22 27-22 6 0 11 2 15 5M43 14l10 11-14 4';
  var CHEVRON_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="' + TURN_PATH + '" fill="none" stroke="#205B45" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="' + TURN_PATH + '" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="50" r="5" fill="#FFFFFF" stroke="#205B45" stroke-width="3"/></svg>';
  var SWIPE_SVG = '<svg viewBox="0 0 220 70" aria-hidden="true"><path d="M30 35h160" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/><path d="M38 20L18 35l20 15M182 20l20 15-20 15" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHECK_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 21l7 7 15-16" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var EYE_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="17" r="10" fill="none" stroke="#205B45" stroke-width="4.5"/><path d="M25 25l9 9" stroke="#205B45" stroke-width="5.5" stroke-linecap="round"/></svg>';

  /* ---------------- loading helpers (file:// safe) ---------------- */
  var scriptCache = {};
  function loadScript(src) {
    if (scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(true); };
      s.onerror = function () { s.remove(); res(false); };
      document.head.appendChild(s);
    });
    return scriptCache[src];
  }
  function fetchJson(url) {
    if (!window.fetch) return Promise.reject(new Error('no fetch'));
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function dirOfUrl(u) { var i = u.lastIndexOf('/'); return i < 0 ? '' : u.slice(0, i + 1); }
  function baseName(u) { return String(u).split(/[\\/]/).pop().replace(/\?.*$/, '').replace(/\.[a-z0-9]+$/i, ''); }
  function resolve(base, rel) {
    if (!rel) return rel;
    if (/^([a-z]+:|\/|\.\.?\/)/i.test(rel) || rel.indexOf('art/') === 0) return rel;
    return base + rel;
  }
  function loadImage(src) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error('image ' + String(src).slice(0, 60))); };
      im.src = src;
    });
  }

  /* ---------------- WebGL renderer ---------------- */
  var VS = 'attribute vec2 a;varying vec2 P;void main(){P=a;gl_Position=vec4(a,0.,1.);}';
  function FS(prec) {
    return 'precision ' + prec + ' float;uniform sampler2D T;uniform vec3 F,R,U;uniform vec2 N;varying vec2 P;' +
      'void main(){vec3 d=normalize(F+R*(P.x*N.x)+U*(P.y*N.y));' +
      'float lon=atan(d.x,-d.z);float lat=asin(clamp(d.y,-1.,1.));' +
      'gl_FragColor=texture2D(T,vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927));}';
  }
  function makeGL(canvas) {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'low-power' };
    var gl = null;
    try { gl = canvas.getContext('webgl', o) || canvas.getContext('experimental-webgl', o); } catch (e) { gl = null; }
    if (!gl) return null;
    var hp = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    var prec = hp && hp.precision > 0 ? 'highp' : 'mediump';
    function sh(type, srcTxt) {
      var s = gl.createShader(type); gl.shaderSource(s, srcTxt); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    try {
      var p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS(prec)));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(p, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      return {
        gl: gl,
        uF: gl.getUniformLocation(p, 'F'), uR: gl.getUniformLocation(p, 'R'),
        uU: gl.getUniformLocation(p, 'U'), uN: gl.getUniformLocation(p, 'N'),
        maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096, tex: null
      };
    } catch (e) { console.warn('[viewer360] shader', e); return null; }
  }
  /* returns true, or throws (SecurityError for a tainted file:// image) */
  function uploadTexture(G, img, cap) {
    var gl = G.gl, src = img;
    var maxW = Math.min(G.maxTex, cap || 4096);
    if (img.naturalWidth > maxW || img.naturalHeight > maxW) {
      var s = Math.min(maxW / img.naturalWidth, maxW / img.naturalHeight);
      var c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      var cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      src = c;                                    // getImageData-free; texImage2D below throws if tainted
    }
    var old = G.tex;
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    var err = gl.getError();
    if (err) { gl.deleteTexture(t); throw new Error('texImage2D ' + err); }
    G.tex = t;
    if (old) gl.deleteTexture(old);
    return true;
  }

  /* ================================================================== *
   * Viewer
   * ================================================================== */
  function create(container, opts) {
    opts = opts || {};
    var api = opts.api || null;
    var alive = true;
    var hsUrl = opts.hotspotsUrl || (api ? api.art('pano/hotspots.json') : 'art/pano/hotspots.json');
    var cfg = null;
    var hs = [];                 // normalized hotspots, sorted by order
    var byId = {};
    var mode = 'loading';
    var G = null, canvas = null, flatEl = null, flatImgW = 0, flatImgH = 0;
    var yaw = 0, pitch = 0, fov = 100;       // fov = across the LONGER side of the view
    var cw = 1, ch = 1, dpr = 1, tanX = 1, tanY = 1;
    var dirty = true, raf = 0;
    var vel = 0, velP = 0;                   // deg/frame inertia
    var anim = null;                         // {fromY, toY, fromP, toP, t0, ms, res}
    var drag = null, lastInput = performance.now(), everDragged = false;
    var guideId = null, guideState = '', tilts = 0;
    var swipeShown = false, swipeTimer = 0, turnShownOnce = false;
    var foundCount = 0;
    var listeners = [];
    var readyRes, readyRej;
    var ready = new Promise(function (a, b) { readyRes = a; readyRej = b; });

    /* ---- DOM ---- */
    var root = el('div', 'pano is-loading');
    root.setAttribute('dir', 'ltr');           // geometry is LTR; text inside chips sets dir=rtl
    var hsLayer = el('div', 'pano-hs-layer');
    var turn = el('div', 'pano-turn', CHEVRON_SVG);
    turn.setAttribute('role', 'button'); turn.setAttribute('aria-label', 'أدر المشهد');
    turn.hidden = true;
    var counter = el('div', 'pano-counter');
    counter.setAttribute('dir', 'rtl');
    var swipe = el('div', 'pano-swipe', '<div class="pano-swipe-track">' + SWIPE_SVG + '</div><div class="pano-swipe-hand"></div>');
    var loading = el('div', 'pano-loading', '<div class="pano-spin"></div><div dir="rtl">نجهّز الجولة…</div>');
    root.appendChild(hsLayer); root.appendChild(turn); root.appendChild(counter); root.appendChild(swipe); root.appendChild(loading);
    if (opts.counter === false) counter.hidden = true;
    swipe.hidden = opts.swipeHint === false;
    swipe.classList.add('is-gone');            // hidden until the first «turn» moment (one cue at a time)
    container.appendChild(root);
    if (api && api.art) {
      var handUrl = api.art('ui/hand.svg');
      swipe.querySelector('.pano-swipe-hand').style.backgroundImage = 'url("' + handUrl + '")';
    }

    function on(t, type, fn, o) { t.addEventListener(type, fn, o); listeners.push(function () { t.removeEventListener(type, fn, o); }); }

    /* ---- geometry ---- */
    function measure() {
      var r = root.getBoundingClientRect();
      cw = Math.max(1, r.width); ch = Math.max(1, r.height);
      var big = Math.tan(fov * D2R / 2);
      if (cw >= ch) { tanX = big; tanY = big * ch / cw; } else { tanY = big; tanX = big * cw / ch; }
      dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas) {
        var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      }
      clampPitch();
      dirty = true;
    }
    function vfovDeg() { return 2 * Math.atan(tanY) / D2R; }
    function hfovDeg() { return 2 * Math.atan(tanX) / D2R; }
    function clampPitch() {
      var lim = Math.max(0, 90 - vfovDeg() / 2 - 2);
      if (cfg && cfg.pitchLimit != null) lim = Math.min(lim, cfg.pitchLimit);
      if (mode === 'flat') lim = Math.max(0, Math.min(lim, flatPitchLimit()));
      pitch = clamp(pitch, -lim, lim);
    }
    function basis() {
      var f = dirOf(yaw, pitch), y = yaw * D2R;
      var r = [Math.cos(y), 0, Math.sin(y)];
      return { f: f, r: r, u: cross(r, f) };
    }

    /* flat fallback: pano height = view height * 180 / vfov */
    function flatDims() { var H = ch * 180 / vfovDeg(); return { W: 2 * H, H: H }; }
    function flatPitchLimit() { var d = flatDims(); return Math.max(0, (d.H - ch) / 2 / d.H * 180); }

    /* screen position of a direction; null when behind/outside */
    function project(h) {
      if (mode === 'webgl') {
        var B = basis(), dz = dot(h.dir, B.f);
        if (dz <= 0.08) return null;
        var sx = dot(h.dir, B.r) / dz / tanX, sy = dot(h.dir, B.u) / dz / tanY;
        return { x: (sx + 1) / 2 * cw, y: (1 - sy) / 2 * ch };
      }
      if (mode === 'flat') {
        var d = flatDims();
        var du = wrap180(h.yaw - yaw) / 360, dv = (pitch - h.pitch) / 180;
        return { x: cw / 2 + du * d.W, y: ch / 2 + dv * d.H };
      }
      return null;
    }

    /* ---- render ---- */
    function render() {
      if (mode === 'webgl' && G && G.tex) {
        var gl = G.gl, B = basis();
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform3fv(G.uF, B.f); gl.uniform3fv(G.uR, B.r); gl.uniform3fv(G.uU, B.u);
        gl.uniform2f(G.uN, tanX, tanY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (mode === 'flat' && flatEl) {
        var d = flatDims();
        var u = yaw / 360 + 0.5, v = 0.5 - pitch / 180;
        flatEl.style.backgroundSize = d.W + 'px ' + d.H + 'px';
        flatEl.style.backgroundPosition = (cw / 2 - u * d.W) + 'px ' + (ch / 2 - v * d.H) + 'px';
      }
      placeHotspots();
    }
    function placeHotspots() {
      hs.forEach(function (h) {
        var p = project(h);
        var vis = p && p.x > -40 && p.x < cw + 40 && p.y > -40 && p.y < ch + 40;
        h.screen = vis ? p : null;
        if (!vis) { if (h.el.style.display !== 'none') h.el.style.display = 'none'; return; }
        if (h.el.style.display === 'none') h.el.style.display = '';
        h.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      });
    }
    function hideSwipe() { swipe.classList.add('is-gone'); if (swipeTimer) { clearTimeout(swipeTimer); swipeTimer = 0; } }
    function showSwipe() {
      if (swipeShown || everDragged || swipe.hidden) return;
      swipeShown = true;
      swipe.classList.remove('is-gone');
      swipeTimer = setTimeout(function () { swipeTimer = 0; hideSwipe(); }, opts.swipeMs || 8000);
    }
    function inView(h, m) {
      var p = h.screen; m = m == null ? 56 : m;
      return !!p && p.x >= m && p.x <= cw - m && p.y >= m && p.y <= ch - m;
    }

    /* ---- main loop ---- */
    function tick(now) {
      raf = 0;
      if (!alive) return;
      raf = requestAnimationFrame(tick);   // request first: next frame the viewer moves hotspots BEFORE the engine places rings (no 1-frame lag)
      if (anim) {
        var t = clamp((now - anim.t0) / anim.ms, 0, 1), k = ease(t);
        yaw = wrap180(anim.fromY + anim.dY * k);
        pitch = anim.fromP + (anim.toP - anim.fromP) * k;
        clampPitch(); dirty = true;
        if (t >= 1) { var r = anim.res; anim = null; r(true); }
      } else if (!drag && (Math.abs(vel) > 0.01 || Math.abs(velP) > 0.01)) {
        yaw = wrap180(yaw + vel); pitch += velP; clampPitch();
        vel *= 0.93; velP *= 0.88; dirty = true;
      } else if (!drag && opts.autoRotate && now - lastInput > 1500) {
        yaw = wrap180(yaw + opts.autoRotate / 60); dirty = true;
      }
      if (dirty) { dirty = false; render(); }
      updateGuide(now);
    }
    function kick() { if (!raf && alive) raf = requestAnimationFrame(tick); }

    /* ---- guidance (works through api.guide so it is the same ring + arrow as every screen) ---- */
    function updateGuide(now) {
      if (!guideId || !api) return;
      /* a teaching station is open over the tour: never put the ring on a circle hidden under it
         (that dims the station's own target, so its press would do nothing) */
      if (opts.paused && opts.paused()) { guideState = ''; return; }
      var h = byId[guideId];
      if (!h || h.done) return;
      /* the ring goes on a circle only when the whole circle and its ring are inside the frame */
      var want = inView(h, guideState === 'hs' ? 34 : 64) ? 'hs' : 'turn';
      if (want === 'turn') {
        var dy = wrap180(h.yaw - yaw);
        /* the circle is just above or below the view (same direction): no side arrow, tilt to it */
        if (Math.abs(dy) < hfovDeg() / 2 - 8 && !drag && tilts < 2) {
          if (!anim) { tilts++; lookAt(h.id, 600); }
          return;
        }
        var side = dy >= 0 ? 'right' : 'left';
        if (turn.getAttribute('data-side') !== side) { turn.setAttribute('data-side', side); turn.className = 'pano-turn is-' + side; }
        if (opts.assist !== false && !drag && !anim && now - lastInput > (opts.assist || 9000)) {
          lastInput = now; lookAt(h.id);
        }
      }
      if (want === guideState) return;
      guideState = want;
      if (want === 'hs') {
        turn.hidden = true;
        hideSwipe();
        api.guide(h.el, { shape: 'circle', pad: 8 });
      } else {
        turn.hidden = false;
        api.guide(turn, { shape: 'circle', pad: 6 });
        showSwipe();
        var first = !turnShownOnce; turnShownOnce = true;
        if (opts.onTurnShown) { try { opts.onTurnShown(h, first, ctl); } catch (err) { console.error(err); } }
      }
    }
    function guide(id) {
      guideId = id || null; guideState = ''; tilts = 0;
      if (!guideId) { turn.hidden = true; if (api) api.unguide(); return; }
      lastInput = performance.now();
      if (opts.onGuide) { try { opts.onGuide(byId[guideId] || null, ctl); } catch (err) { console.error(err); } }
      kick();
    }
    function nextPending() { for (var i = 0; i < hs.length; i++) if (!hs[i].done) return hs[i]; return null; }

    /* ---- camera animation ---- */
    function lookAt(target, ms) {
      var ty, tp;
      if (typeof target === 'string') { var h = byId[target]; if (!h) return Promise.resolve(false); ty = h.yaw; tp = h.pitch * 0.6; }
      else { ty = target.yaw || 0; tp = target.pitch || 0; }
      vel = velP = 0;
      if (anim) anim.res(false);
      var dY = wrap180(ty - yaw);
      ms = ms != null ? ms : clamp(Math.abs(dY) * 12, 500, 1800);
      return new Promise(function (res) {
        anim = { fromY: yaw, dY: dY, fromP: pitch, toP: tp, t0: performance.now(), ms: ms, res: res };
        kick();
      });
    }

    /* ---- input: drag to look, tap to pick ---- */
    function degPerPx() { return hfovDeg() / cw; }
    function onDown(e) {
      if (!alive || mode === 'loading' || mode === 'error') return;
      if (e.button != null && e.button > 0) return;
      if (e.target.closest && e.target.closest('.pano-turn')) return;
      if (drag) return;
      if (api && api.unlock) api.unlock();
      try { root.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (anim) { anim.res(false); anim = null; }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false,
        yaw: yaw, pitch: pitch, hist: [], target: e.target, onGuided: nearGuided(e.clientX, e.clientY) };
      if (locked) drag.locked = true;
      vel = velP = 0;
      lastInput = performance.now();
      e.preventDefault();
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      /* a press with a wobbling finger is still a press: a wider threshold on touch, and wider again
         when the press started on the guided circle */
      var th = e.pointerType === 'touch' ? 18 : 9;
      if (drag.onGuided) th = 28;
      if (!drag.moved && Math.hypot(dx, dy) > th) {
        drag.moved = true; root.classList.add('is-dragging');
        if (!everDragged) { everDragged = true; hideSwipe(); }
      }
      if (drag.moved && opts.drag !== false && !drag.locked) {
        var k = degPerPx();
        yaw = wrap180(drag.yaw - dx * k);
        pitch = drag.pitch + dy * k;
        clampPitch(); dirty = true; kick();
        var now = performance.now();
        drag.hist.push({ t: now, x: e.clientX, y: e.clientY });
        while (drag.hist.length > 2 && now - drag.hist[0].t > 90) drag.hist.shift();
      }
      lastInput = performance.now();
      e.preventDefault();
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      root.classList.remove('is-dragging');
      try { root.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      lastInput = performance.now();
      if (e.type === 'pointercancel') return;
      if (d.moved) {
        if (opts.drag !== false && opts.inertia !== false && !d.locked && d.hist.length >= 2) {
          var a = d.hist[0], b = d.hist[d.hist.length - 1], dt = Math.max(16, b.t - a.t);
          var k = degPerPx() * 16.7 / dt;
          vel = clamp(-(b.x - a.x) * k, -6, 6); velP = clamp((b.y - a.y) * k, -3, 3);
          kick();
        }
        return;
      }
      if (d.locked) return;
      /* no time limit: a slow, firm press of a young pupil is a press too */
      pick(e.clientX, e.clientY, d.target);
    }
    /* is the point inside the glowing ring of the guided circle? (ring = circle + pad 8, plus a margin) */
    function nearGuided(x, y) {
      var gh = guideId && byId[guideId];
      if (!gh || gh.done || !gh.screen) return false;
      var r0 = root.getBoundingClientRect();
      return Math.hypot(gh.screen.x + r0.left - x, gh.screen.y + r0.top - y) <= gh.el.offsetWidth / 2 + 16;
    }
    function pick(x, y, target) {
      var hit = target && target.closest ? target.closest('.pano-hs') : null;
      var h = hit ? byId[hit.getAttribute('data-id')] : null;
      /* any press inside the ring of the guided circle counts for it, also where a found circle
         overlaps it (١ female palm and ٣ fruit bunch are close together) */
      if (nearGuided(x, y)) h = byId[guideId];
      if (!h) {
        var r = root.getBoundingClientRect(), best = null, bd = 70;
        hs.forEach(function (o) {
          if (!o.screen) return;
          var dd = Math.hypot(o.screen.x + r.left - x, o.screen.y + r.top - y);
          if (dd < bd) { bd = dd; best = o; }
        });
        h = best;
      }
      if (!h) return;
      if (h.el.classList.contains('sim-dim') && !(guideId && h.id === guideId && !h.done)) return;   // the guided one counts even near the edge
      if (opts.sequence !== false) {
        if (h.done) {
          /* replay a found circle's line: never while a found line / station is running (a double
             tap on circle ١ used to cut its line), and not within 0.5 s of the last find */
          if (busy || performance.now() - lastFound < 500) return;
          var rv = h.replay !== undefined ? h.replay : h.voice;
          if (api && rv) api.say(rv).then(function (ok) {
            if (ok && alive && opts.onReplayEnd) { try { opts.onReplayEnd(ctl); } catch (err) { console.error(err); } }
          });
          return;
        }
        var nx = nextPending();
        if (nx && nx !== h) return;                                           // out of order: ignore (it is dimmed anyway)
        found(h);
      }
      if (opts.onTap) { try { opts.onTap(h, h.el, ctl); } catch (err) { console.error(err); } }
    }
    function onTurn(e) {
      e.preventDefault(); e.stopPropagation();
      if (turn.classList.contains('sim-dim') || !guideId) return;
      if (api && api.unlock) api.unlock();
      lastInput = performance.now();
      hideSwipe();
      lookAt(guideId);
    }

    /* ---- sequence ---- */
    function setDone(h, silent) {
      if (h.done) return;
      h.done = true; foundCount++;
      h.el.classList.add('is-done');
      hs.forEach(function (o) { o.el.classList.toggle('is-last', o === h); });   /* only the newest found circle shows its name chip */
      h.el.setAttribute('data-locked', '');
      updateCounter(!silent);
    }
    var foundSeq = 0, busy = false, lastFound = 0, locked = false;
    function found(h) {
      var mySeq = ++foundSeq;
      busy = true; lastFound = performance.now();
      root.classList.add('is-busy');                         /* the circles still to find wait (dimmed) until the next one is guided */
      setDone(h);
      guideId = null; guideState = ''; turn.hidden = true;
      if (api) { api.unguide(); api.ok(h.el, { badge: false }); }
      /* onFound may return a Promise (a teaching station): the tour waits for it instead of speaking
         h.voice, then guides the next hotspot. Anything else: speak h.voice as before. */
      var r = null;
      if (opts.onFound) { try { r = opts.onFound(h, h.el, ctl); } catch (err) { console.error(err); } }
      var p = (r && typeof r.then === 'function') ? r.then(null, function (err) { console.error(err); })
        : (api && opts.autoSay !== false && h.voice ? api.say(h.voice) : (api ? api.wait(700) : Promise.resolve(true)));
      p.then(function () {
        if (!alive || (api && !api.alive())) return;
        /* a later circle was pressed before this one's line/station ended (its line was cut): that
           press owns the guiding now. Guiding from here put the ring on a circle hidden under the
           open station and dimmed the station's own target. */
        if (mySeq !== foundSeq) return;
        busy = false;
        root.classList.remove('is-busy');
        var nx = nextPending();
        if (nx) guide(nx.id);
        else if (opts.onComplete) { try { opts.onComplete(ctl); } catch (err) { console.error(err); } }
      });
    }
    function updateCounter(pop) {
      var lab = opts.counterLabel || 'الأدلة';
      counter.innerHTML = '<span class="pano-counter-ico">' + EYE_SVG + '</span><span class="pano-counter-txt">' + lab + ': <b>' + num(foundCount) + '</b> من ' + num(hs.length) + '</span>';
      counter.classList.toggle('is-full', hs.length > 0 && foundCount >= hs.length);
      if (pop) { counter.classList.remove('is-pop'); void counter.offsetWidth; counter.classList.add('is-pop'); }
    }

    /* ---- hotspots ---- */
    function buildHotspots(list) {
      list = (list || []).map(function (h, i) {
        var o = {}; Object.keys(h).forEach(function (k) { o[k] = h[k]; });
        if (o.yaw == null && o.u != null) { o.yaw = (o.u - 0.5) * 360; o.pitch = (0.5 - (o.v != null ? o.v : 0.5)) * 180; }
        if (o.yaw == null && o.x != null && cfg && cfg.imageWidth && cfg.imageHeight) {
          o.yaw = (o.x / cfg.imageWidth - 0.5) * 360;
          o.pitch = (0.5 - (o.y != null ? o.y : cfg.imageHeight / 2) / cfg.imageHeight) * 180;
        }
        o.yaw = wrap180(+o.yaw || 0); o.pitch = clamp(+o.pitch || 0, -89, 89);
        o.id = String(o.id || ('h' + (i + 1)));
        o.label = o.label || DEFAULT_LABELS[o.id] || '';
        o.order = o.order != null ? +o.order : i + 1;
        o.dir = dirOf(o.yaw, o.pitch);
        o.done = false;
        return o;
      }).sort(function (a, b) { return a.order - b.order; });
      hsLayer.innerHTML = '';
      hs = list; byId = {};
      hs.forEach(function (h) {
        var b = el('button', 'pano-hs');
        b.type = 'button';
        b.setAttribute('data-id', h.id);
        b.setAttribute('data-tap', '');
        b.setAttribute('aria-label', h.label || h.id);
        b.innerHTML = '<span class="pano-hs-glow"></span><span class="pano-hs-core"><span class="pano-hs-num">' + num(h.order) + '</span><span class="pano-hs-check">' + CHECK_SVG + '</span></span>' +
          (h.label ? '<span class="pano-hs-label" dir="rtl">' + h.label + '</span>' : '');
        b.style.display = 'none';
        hsLayer.appendChild(b);
        h.el = b; byId[h.id] = h;
      });
      foundCount = 0;
      updateCounter(false);
    }

    /* ---- mode setup ---- */
    function useFlat(src, why) {
      if (why) console.info('[viewer360] flat panorama:', why);
      if (canvas) { canvas.remove(); canvas = null; }
      if (G && G.gl) { try { var ext = G.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) { /* ignore */ } }
      G = null;
      mode = 'flat';
      root.setAttribute('data-mode', 'flat');
      flatEl = el('div', 'pano-flat');
      flatEl.style.backgroundImage = 'url("' + String(src).replace(/"/g, '%22') + '")';
      root.insertBefore(flatEl, root.firstChild);
      measure();
    }
    function useGL(img) {
      canvas = el('canvas', 'pano-gl');
      root.insertBefore(canvas, root.firstChild);
      G = makeGL(canvas);
      if (!G) throw new Error('no WebGL');
      uploadTexture(G, img, opts.maxTexture);
      mode = 'webgl';
      root.setAttribute('data-mode', 'webgl');
      on(canvas, 'webglcontextlost', function (e) { e.preventDefault(); if (alive) { useFlat(imgSrcUsed, 'context lost'); dirty = true; kick(); } });
      measure();
    }

    var imgSrcUsed = '';
    function start() {
      var getCfg;
      if (opts.hotspots && !Array.isArray(opts.hotspots)) getCfg = Promise.resolve(opts.hotspots);
      else if (Array.isArray(opts.hotspots)) getCfg = Promise.resolve({ hotspots: opts.hotspots });
      else if (window.PANO_HOTSPOTS) getCfg = Promise.resolve(window.PANO_HOTSPOTS);
      else if (location.protocol === 'file:') getCfg = loadScript(hsUrl.replace(/\.json$/i, '.js')).then(function () {
        if (window.PANO_HOTSPOTS) return window.PANO_HOTSPOTS;
        throw new Error('hotspots not found: ' + hsUrl.replace(/\.json$/i, '.js'));
      });
      else getCfg = fetchJson(hsUrl).catch(function () {
        return loadScript(hsUrl.replace(/\.json$/i, '.js')).then(function () {
          if (window.PANO_HOTSPOTS) return window.PANO_HOTSPOTS;
          throw new Error('hotspots not found: ' + hsUrl + ' (.json or .js)');
        });
      });
      return getCfg.then(function (c) {
        if (!alive) return;
        cfg = normalizeCfg(c);
        if (opts.prepare) { try { cfg = opts.prepare(cfg) || cfg; } catch (err) { console.error(err); } }
        var base = opts.hotspots ? (api ? api.art('pano/') : 'art/pano/') : dirOfUrl(hsUrl);
        var src = opts.src || resolve(base, cfg.image || 'farm.jpg');
        var key = opts.dataKey || cfg.dataKey || baseName(src);
        var st = opts.start || cfg.start;
        yaw = wrap180(+st.yaw || 0); pitch = +st.pitch || 0; fov = clamp(+(st.fov || opts.fov || 100), 50, 120);
        buildHotspots(cfg.hotspots || []);
        function dataUri() { return opts.data || (window.PANO_DATA && window.PANO_DATA[key]) || null; }
        var getData = dataUri() ? Promise.resolve(dataUri())
          : (location.protocol === 'file:' ? loadScript(opts.dataScript || src.replace(/\.[a-z0-9]+$/i, '.js')).then(dataUri) : Promise.resolve(null));
        return getData.then(function (data) {
          imgSrcUsed = data || src;
          if (opts.flat) { useFlat(imgSrcUsed, 'forced'); return loadImage(imgSrcUsed).then(function () { return true; }, function () { return true; }); }
          /* over http(s): show image_low first, then swap in the full image when it arrives */
          var first = !data && cfg.imageLow && location.protocol !== 'file:' ? resolve(base, cfg.imageLow) : null;
          return loadImage(first || imgSrcUsed).then(function (img) {
            if (!alive) return;
            try {
              useGL(img);
              if (first) loadImage(src).then(function (full) {
                if (!alive || !G) return;
                try { uploadTexture(G, full, opts.maxTexture); dirty = true; kick(); } catch (e) { /* keep the low image */ }
              }, function () { /* keep the low image */ });
            }
            catch (e) { useFlat(imgSrcUsed, e && e.name === 'SecurityError' ? 'texture blocked on file:// (add ' + key + '.js data script)' : (e.message || e)); }
          }, function (e) {
            if (!alive) return;
            if (first || imgSrcUsed !== src) {                 // low image or data URI failed: try the full file
              first = null; imgSrcUsed = src;
              return loadImage(src).then(function (img) {
                try { useGL(img); } catch (e2) { useFlat(src, (e2 && e2.message) || e2); }
              });
            }
            throw e;
          });
        });
      }).then(function () {
        if (!alive) return;
        root.classList.remove('is-loading');
        loading.hidden = true;
        dirty = true; render(); kick();
        if (opts.onReady) { try { opts.onReady(ctl); } catch (err) { console.error(err); } }
        if (opts.sequence !== false && opts.autoStart !== false) { var nx = nextPending(); if (nx) guide(nx.id); }
        readyRes(ctl);
      }).catch(function (e) {
        console.error('[viewer360]', e);
        mode = 'error'; root.setAttribute('data-mode', 'error');
        loading.innerHTML = '<div dir="rtl">تعذّر فتح الجولة. أعد الخطوة.</div>';
        readyRej(e);
      });
    }

    on(root, 'pointerdown', onDown);
    on(root, 'pointermove', onMove);
    on(root, 'pointerup', onUp);
    on(root, 'pointercancel', onUp);
    on(turn, 'pointerdown', function (e) { e.stopPropagation(); });
    on(turn, 'click', onTurn);
    on(root, 'click', function (e) { e.preventDefault(); });   // all picking is done on pointerup
    on(window, 'resize', function () { measure(); kick(); });
    on(window, 'orientationchange', function () { setTimeout(function () { measure(); kick(); }, 250); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { measure(); kick(); }); ro.observe(root); listeners.push(function () { ro.disconnect(); }); }
    measure();
    ready.catch(function () { /* handled in start */ });

    var ctl = {
      ready: ready,
      get mode() { return mode; },
      get hotspots() { return hs.slice(); },
      get found() { return foundCount; },
      get total() { return hs.length; },
      el: function (id) { return byId[id] ? byId[id].el : null; },
      get: function (id) { return byId[id] || null; },
      view: function () { return { yaw: yaw, pitch: pitch, fov: fov }; },
      lock: function (on2) { locked = on2 !== false; },
      setView: function (v) { if (v.yaw != null) yaw = wrap180(v.yaw); if (v.pitch != null) pitch = v.pitch; if (v.fov != null) { fov = clamp(v.fov, 50, 120); measure(); } clampPitch(); dirty = true; kick(); },
      lookAt: lookAt,
      guide: function (id) { guide(id); },
      guideNext: function () { var nx = nextPending(); guide(nx ? nx.id : null); return nx; },
      unguide: function () { guide(null); },
      setDone: function (id) { var h = byId[id]; if (h) setDone(h, true); },
      reset: function () { hs.forEach(function (h) { h.done = false; h.el.classList.remove('is-done', 'sim-ok'); h.el.removeAttribute('data-locked'); }); foundCount = 0; updateCounter(false); },
      showLabels: function (on2) { root.classList.toggle('show-labels', on2 !== false); },
      inView: function (id) { var h = byId[id]; return !!h && inView(h, 8); },
      root: root,
      destroy: function () {
        if (!alive) return;
        alive = false;
        if (raf) cancelAnimationFrame(raf); raf = 0;
        if (swipeTimer) { clearTimeout(swipeTimer); swipeTimer = 0; }
        if (anim) { anim.res(false); anim = null; }
        listeners.splice(0).forEach(function (f) { try { f(); } catch (e) { /* ignore */ } });
        if (G && G.gl) { try { var ext = G.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) { /* ignore */ } }
        G = null;
        root.remove();
      }
    };
    start();
    return ctl;
  }

  window.Viewer360 = { create: create, version: '1.0.0', yawFromU: function (u) { return (u - 0.5) * 360; }, pitchFromV: function (v) { return (0.5 - v) * 180; } };
})();
