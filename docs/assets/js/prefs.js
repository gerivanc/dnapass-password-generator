/* DNAPass · display preferences — runs in <head> before first paint so nothing flashes.
   Same behaviour as gerivan.me: theme, text size, motion and contrast are stored
   only in this browser (localStorage) and default to the operating-system setting. */
(function () {
  var d = document.documentElement, g = function (k) { try { return localStorage.getItem('dp-' + k); } catch (e) { return null; } };
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var theme = g('theme'); if (theme !== 'light' && theme !== 'dark') theme = mq('(prefers-color-scheme: light)') ? 'light' : 'dark';
  var fs = g('fs'); if (fs !== '1' && fs !== '2' && fs !== '3') fs = '1';
  var motion = g('motion'); if (motion !== 'on' && motion !== 'off') motion = mq('(prefers-reduced-motion: reduce)') ? 'off' : 'on';
  var contrast = g('contrast'); if (contrast !== 'normal' && contrast !== 'high') contrast = mq('(prefers-contrast: more)') ? 'high' : 'normal';
  d.setAttribute('data-theme', theme); d.setAttribute('data-fs', fs); d.setAttribute('data-motion', motion); d.setAttribute('data-contrast', contrast);
  d.className = d.className.replace(/\bno-js\b/, 'js');
  if (theme === 'light') { var tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.setAttribute('content', '#eef5f8'); }
})();
