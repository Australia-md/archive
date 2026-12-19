/* Australia.md — language switch for hosted 3D maps (中 / EN).
 *
 * A page sets window.MAP_I18N before loading this file:
 *   {
 *     source: 'zh' | 'en',        // language the page was written in
 *     exact:  [[zh, en], ...],    // whole text nodes / attribute values
 *     phrases:[[zh, en], ...],    // substrings inside longer text (zh → en only)
 *     patterns:[[regexSrc, replacement], ...] // regex applied to source-language text
 *     position: { top, right, bottom, left }   // CSS for the button (optional)
 *   }
 * Default language is Chinese. The choice is kept in localStorage ('australia-md-map-lang').
 * The switch rewrites DOM text nodes and aria-label / title / placeholder attributes,
 * including text the page's own scripts write later (MutationObserver). Text drawn inside
 * WebGL/canvas textures is not changed.
 */
(function () {
  'use strict';
  var cfg = window.MAP_I18N || {};
  var SOURCE = cfg.source === 'en' ? 'en' : 'zh';
  var KEY = 'australia-md-map-lang';
  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'en' || v === 'zh' ? v : null; } catch (e) { return null; }
  }
  var lang = stored() || 'zh';

  // Build lookup tables for source → target.
  var exact = new Map();
  (cfg.exact || []).forEach(function (p) {
    var zh = p[0], en = p[1];
    if (SOURCE === 'zh') exact.set(zh, en); else exact.set(en, zh);
  });
  var phrases = (cfg.phrases || []).slice().sort(function (a, b) { return b[0].length - a[0].length; });
  var patterns = (cfg.patterns || []).map(function (p) { return [new RegExp(p[0], 'g'), p[1]]; });

  function translate(text) {
    var trimmed = text.trim();
    if (!trimmed) return text;
    var lead = text.slice(0, text.indexOf(trimmed));
    var tail = text.slice(lead.length + trimmed.length);
    if (exact.has(trimmed)) return lead + exact.get(trimmed) + tail;
    var out = trimmed;
    patterns.forEach(function (p) { p[0].lastIndex = 0; out = out.replace(p[0], p[1]); });
    if (SOURCE === 'zh' && /[㐀-鿿＀-￯]/.test(out)) {
      phrases.forEach(function (p) { if (out.indexOf(p[0]) !== -1) out = out.split(p[0]).join(p[1]); });
    }
    return lead + out + tail;
  }

  // Remember each node's source-language text so switching back restores it exactly.
  var original = new WeakMap(); // Text node → source text
  var written = new WeakMap();  // Text node → text we last wrote
  var attrOriginal = new WeakMap(); // Element → {attr: source value}
  var busy = false;
  var target = function () { return lang !== SOURCE; };

  function doText(node) {
    var cur = node.nodeValue;
    if (!original.has(node) || written.get(node) !== cur) original.set(node, cur); // page changed it
    var src = original.get(node);
    var next = target() ? translate(src) : src;
    if (next !== cur) node.nodeValue = next;
    written.set(node, next);
  }
  function doAttrs(el) {
    var store = attrOriginal.get(el) || {};
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var cur = el.getAttribute(a);
      var rec = store[a];
      if (!rec || rec.written !== cur) rec = store[a] = { src: cur };
      var next = target() ? translate(rec.src) : rec.src;
      if (next !== cur) el.setAttribute(a, next);
      rec.written = next;
    });
    attrOriginal.set(el, store);
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!root.parentNode || !SKIP[root.parentNode.nodeName]) doText(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName] || root.id === 'map-lang-switch') return;
    doAttrs(root);
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  var titleSrc = null, titleWritten = null;
  function apply() {
    busy = true;
    try {
      walk(document.body);
      if (titleSrc === null || document.title !== titleWritten) titleSrc = document.title;
      titleWritten = target() ? translate(titleSrc) : titleSrc;
      document.title = titleWritten;
      document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en-AU';
    } finally { busy = false; }
    btn.textContent = lang === 'zh' ? 'EN' : '中文';
    btn.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切換為中文');
    btn.setAttribute('lang', lang === 'zh' ? 'en' : 'zh-Hant');
  }

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'map-lang-switch';
  var pos = cfg.position || { top: '12px', left: '50%', transform: 'translateX(-50%)' };
  var css = 'position:fixed;z-index:100000;min-width:3.2rem;min-height:2rem;padding:.3rem .8rem;' +
    'border:1px solid #fecc00;border-radius:999px;background:#05110a;color:#fecc00;' +
    'font:600 .85rem/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);';
  Object.keys(pos).forEach(function (k) { css += k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }) + ':' + pos[k] + ';'; });
  btn.style.cssText = css;
  btn.addEventListener('click', function () {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
    apply();
  });
  var style = document.createElement('style');
  style.textContent = '#map-lang-switch:focus-visible{outline:2px solid #fecc00;outline-offset:3px}';

  function start() {
    document.head.appendChild(style);
    document.body.appendChild(btn);
    apply();
    var pending = false;
    new MutationObserver(function () {
      if (busy || pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; apply(); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
