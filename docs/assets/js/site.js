/* ==========================================================================
   DNAPass · dnapass.gerivan.me — shared interactions (gerivan.me design system)
   Vanilla JS, no dependencies, no trackers. Without JS every page is complete;
   with "Animations: off" every decorative effect renders a single still frame.
   The DNA TV helix has its own engine (dnatv.js) and is not touched here.
   ========================================================================== */
(function () {
  'use strict';
  var D = document, R = D.documentElement;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem('dp-' + k); localStorage.setItem('dp-' + k, v); } catch (e) { return null; } }
  function moving() { return R.getAttribute('data-motion') !== 'off'; }
  function dark() { return R.getAttribute('data-theme') !== 'light'; }
  var PT = /^pt/i.test(R.lang);
  var rnd = function (a, b) { return a + Math.random() * (b - a); }; /* cosmetic only */

  var yr = $('#year'); if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------------- top bar fit
     Long nav labels, browser zoom and text size A+/A++ can make the bar wider than
     the screen: step down until it fits — compact nav, then menu button only. */
  var tbIn = $('.tb-in');
  function fitTopbar() {
    if (!tbIn) return;
    tbIn.classList.remove('tb-compact', 'tb-nonav');
    ['tb-compact', 'tb-nonav'].some(function (c) {
      if (tbIn.scrollWidth <= tbIn.clientWidth + 1) return true;
      tbIn.classList.add(c); return false;
    });
    var m = $('#mnav'); if (m) m.classList.toggle('desk-off', !tbIn.classList.contains('tb-nonav'));
  }
  fitTopbar();
  addEventListener('resize', fitTopbar);
  addEventListener('load', fitTopbar);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(fitTopbar);

  /* ---------------------------------------------------------------- toast + copy (shared with generator.js) */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copy(text, ok) {
    function done() { toast(ok || (PT ? 'Copiado!' : 'Copied!')); }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(done, function () { toast(PT ? 'Falha ao copiar — selecione e copie manualmente' : 'Copy failed — select and copy manually'); });
    }
    var ta = D.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    D.body.appendChild(ta); ta.select();
    try { D.execCommand('copy'); done(); } catch (e) { toast(PT ? 'Falha ao copiar — selecione e copie manualmente' : 'Copy failed — select and copy manually'); }
    ta.remove();
    return Promise.resolve();
  }
  window.DP = { toast: toast, copy: copy, pt: PT };

  /* terminal blocks: copy the commands (comments and prompts stripped) */
  $$('.term-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var pre = $('pre', b.closest('.term')); if (!pre) return;
      var lines = pre.textContent.split('\n').filter(function (l) { return l.trim() && !/^\s*#/.test(l); })
        .map(function (l) { return l.replace(/^\s*\$\s?/, ''); });
      copy(lines.join('\n'), PT ? 'Comandos copiados!' : 'Commands copied!');
    });
  });

  /* ---------------------------------------------------------------- display preferences */
  var panel = $('#a11y'), a11yBtn = $('#a11yBtn');
  function syncSeg() {
    $$('.seg').forEach(function (s) {
      var cur = R.getAttribute('data-' + s.getAttribute('data-pref'));
      $$('button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === cur)); });
    });
    var tc = $('meta[name="theme-color"]'); if (tc) tc.setAttribute('content', dark() ? '#000000' : '#eef5f8');
  }
  function setPref(k, v) { R.setAttribute('data-' + k, v); store(k, v); syncSeg(); redrawStatic(); if (k === 'fs') fitTopbar(); }
  $$('.seg button').forEach(function (b) {
    b.addEventListener('click', function () { setPref(b.parentNode.getAttribute('data-pref'), b.getAttribute('data-v')); });
  });
  function togglePanel(open) {
    if (!panel || !a11yBtn) return;
    open = open === undefined ? panel.hidden : open;
    panel.hidden = !open; a11yBtn.setAttribute('aria-expanded', String(open));
    if (open) { toggleMenu(false); var f = $('button[aria-pressed="true"]', panel) || $('button', panel); if (f) f.focus(); }
  }
  if (a11yBtn) a11yBtn.addEventListener('click', function () { togglePanel(); });
  var a11yX = $('#a11yX'); if (a11yX) a11yX.addEventListener('click', function () { togglePanel(false); a11yBtn.focus(); });
  var themeBtn = $('#themeBtn'); if (themeBtn) themeBtn.addEventListener('click', function () { setPref('theme', dark() ? 'light' : 'dark'); });
  syncSeg();

  /* ---------------------------------------------------------------- mobile menu */
  var menuBtn = $('#menuBtn'), mnav = $('#mnav');
  function toggleMenu(open) {
    if (!menuBtn || !mnav) return;
    open = open === undefined ? mnav.hidden : open;
    mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { toggleMenu(); if (!mnav.hidden) togglePanel(false); });
  if (mnav) $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });

  D.addEventListener('click', function (e) {
    if (panel && !panel.hidden && !panel.contains(e.target) && !a11yBtn.contains(e.target)) togglePanel(false);
    if (mnav && !mnav.hidden && !mnav.contains(e.target) && !menuBtn.contains(e.target)) toggleMenu(false);
  });
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (panel && !panel.hidden) { togglePanel(false); a11yBtn.focus(); return; }
      if (mnav && !mnav.hidden) { toggleMenu(false); menuBtn.focus(); return; }
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target; if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName) || t.isContentEditable) return;
    var k = (e.key || '').toLowerCase();
    if (k === 't') setPref('theme', dark() ? 'light' : 'dark');
    else if (k === 'a') togglePanel();
    else if (k === 'l') { var l = $('.lang'); if (l) location.href = l.href; }
  });

  /* ---------------------------------------------------------------- ambient constellation (as on gerivan.me) */
  var fx = $('#fx'), pts = [], fxs = null;
  function fitCanvas(cv, w, h) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }
  function seedPts(w, h) { pts = []; var n = Math.min(70, Math.floor(w * h / 26000)); for (var i = 0; i < n; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: rnd(-.18, .18), vy: rnd(-.18, .18) }); }
  function drawFx(still) {
    if (!fxs) return;
    var c = fxs.ctx, w = fxs.w, h = fxs.h; c.clearRect(0, 0, w, h);
    if (!dark()) return;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!still) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
      c.fillStyle = 'rgba(62,230,255,.75)'; c.fillRect(p.x, p.y, 1.6, 1.6);
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
        if (d < 15000) { c.strokeStyle = 'rgba(62,230,255,' + (0.13 * (1 - d / 15000)) + ')'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
      }
    }
  }
  if (fx && fx.getContext) {
    fxs = fitCanvas(fx, innerWidth, innerHeight); seedPts(fxs.w, fxs.h); drawFx(true);
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { fxs = fitCanvas(fx, innerWidth, innerHeight); seedPts(fxs.w, fxs.h); drawFx(true); }, 150); });
    (function loop() { if (moving() && !D.hidden) drawFx(false); requestAnimationFrame(loop); })();
  }

  /* ---------------------------------------------------------------- typer */
  $$('[data-phrases]').forEach(function (box) {
    var out = $('.tp-t', box); if (!out) return;
    var list; try { list = JSON.parse(box.getAttribute('data-phrases')); } catch (e) { return; }
    if (!list || !list.length) return;
    var i = 0, n = 0, del = false;
    (function tick() {
      if (!moving()) { out.textContent = list[0]; setTimeout(tick, 800); return; }
      var s = list[i];
      n += del ? -1 : 1; out.textContent = s.slice(0, n);
      var wait = del ? 28 : 55;
      if (!del && n >= s.length) { del = true; wait = 1900; }
      else if (del && n <= 0) { del = false; i = (i + 1) % list.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  });

  /* ---------------------------------------------------------------- scroll: progress, nav, rail, totop, echo parallax */
  var prog = $('#prog'), totop = $('.totop'), ticking = false;
  var secs = $$('main [data-sec]');
  var echoes = $$('.echo');
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = scrollY, vh = innerHeight, H = R.scrollHeight - vh;
      if (prog) prog.style.width = (H > 0 ? Math.min(100, y / H * 100) : 0) + '%';
      if (totop) totop.classList.toggle('show', y > vh * .9);
      var cur = secs.length ? secs[0].id : '';
      secs.forEach(function (s) { if (s.getBoundingClientRect().top < vh * .4) cur = s.id; });
      $$('.rail a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
      $$('.tb-nav a[href^="#"]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
      if (moving()) echoes.forEach(function (e) { var r = e.getBoundingClientRect(); e.style.setProperty('--px', ((r.top - vh / 2) * -0.12).toFixed(1) + 'px'); });
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------------------------------------------------------------- reveal + count-up */
  function onSeen(el, fn, th) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fn(); io.disconnect(); } }, { threshold: th || .15 });
    io.observe(el);
  }
  $$('.reveal').forEach(function (el) { onSeen(el, function () { el.classList.add('in'); }, .06); });
  $$('.count').forEach(function (el) {
    var to = parseInt(el.getAttribute('data-to'), 10); if (!to || !moving()) return;
    var suffix = el.getAttribute('data-suffix') || '';
    el.textContent = '0' + suffix;
    onSeen(el, function () {
      var t0 = performance.now(), dur = 1300;
      (function step(t) { var k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(step); })(t0);
    });
  });

  function redrawStatic() { drawFx(true); onScroll(); }
})();
