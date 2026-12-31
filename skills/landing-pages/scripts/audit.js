// Runs inside the page (check.js and check.py inject it). Returns the measurable design problems at the current width
// and leaves window.__landing ready to measure the contrast on screenshots.
// eslint-disable-next-line no-unused-expressions
(async () => {
  // Animations that end are shown finished, the endless ones stop at the same instant, and scroll animations are removed.
  const still = document.createElement('style'); still.textContent = '[data-reveal]{animation:none!important}'; document.head.append(still);
  const stop = ms => { for (const x of document.getAnimations()) { if (Number.isFinite(x.effect.getComputedTiming().endTime)) x.finish(); else { x.pause(); x.currentTime = ms; } } };
  document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
  stop(0);
  const W = document.documentElement.clientWidth, H = window.innerHeight, mobile = W < 600, issues = [];
  const add = (severity, type, el, detail) => issues.push({ severity, type, where: el ? name(el) : 'page', detail });
  const name = el => {
    const s = el.closest('[id]:not([id^="f-"])'), t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${s && s.id !== 'top' ? '#' + s.id + ' ' : ''}${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''}${t ? ` "${t}"` : ''}`;
  };
  const shown = el => { const r = el.getBoundingClientRect(), c = getComputedStyle(el); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0; };
  const hidden = el => el.closest('[aria-hidden=true],.skip,script,style') || (el.closest('details:not([open])') && !el.closest('summary'));

  // Text elements: the ones that own a text node.
  const texts = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    const el = n.parentElement;
    if (!n.data.trim() || hidden(el) || !shown(el) || el.closest('option,select')) continue;
    const g = document.createRange(); g.selectNodeContents(n);
    const r = [...g.getClientRects()].filter(q => q.width > 1);
    // A wide table scrolls inside its block: the part that is not in view is not on the page yet.
    const roll = el.closest('[data-scroll]'); if (roll && r.some(q => q.right > roll.getBoundingClientRect().right + 1 || q.left < roll.getBoundingClientRect().left - 1)) continue;
    if (r.length) texts.push({ el, q: r, r: { l: Math.min(...r.map(q => q.left)), t: Math.min(...r.map(q => q.top)), R: Math.max(...r.map(q => q.right)), b: Math.max(...r.map(q => q.bottom)) }, lines: new Set(r.map(q => Math.round(q.top))).size, n: n.data.trim().length });
  }

  // 1. Horizontal overflow
  if (document.documentElement.scrollWidth > W + 1 || document.body.scrollWidth > W + 1) add('error', 'page_overflow', null, `The page is ${Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)} px wide in a ${W} px window`);
  for (const t of texts) {
    if (t.r.R > W + 1 || t.r.l < -1) add('error', 'text_outside', t.el, `Text runs from ${Math.round(t.r.l)} to ${Math.round(t.r.R)} px in a ${W} px window`);
    const c = getComputedStyle(t.el);
    if (/hidden|clip/.test(c.overflowX) && t.el.scrollWidth > t.el.clientWidth + 1) add('error', 'text_clipped', t.el, 'Text is cut by its own box');
  }

  // 2. Text over text
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const title = a.el.closest('[data-words]'); if (title && title === b.el.closest('[data-words]')) continue; // words of one title
    const x = Math.min(a.r.R, b.r.R) - Math.max(a.r.l, b.r.l), y = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t);
    if (x > 4 && y > 8 && !(a.el.closest('.nav') && getComputedStyle(a.el.closest('.nav')).position === 'sticky')) add('error', 'overlap', a.el, `Overlaps ${name(b.el)} by ${Math.round(x)} x ${Math.round(y)} px`);
  }

  // 3. Text size here; contrast is measured on the pixels behind each text by __landing.measure, because backgrounds can be drawings that move.
  for (const t of texts) { const size = parseFloat(getComputedStyle(t.el).fontSize); if (size < 13) add('error', 'small_text', t.el, `${size} px; the minimum is 13 px`); }
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  const px = c => { cv.width = cv.height = 1; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ch = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const moving = [...document.querySelectorAll('[data-moves]')].map(e => e.getBoundingClientRect());
  for (const t of texts) {
    const c = getComputedStyle(t.el), size = parseFloat(c.fontSize);
    t.fg = px(c.color); t.k = 21; t.need = size >= 24 || (size >= 18.66 && +c.fontWeight >= 700) ? 3 : 4.5;
    t.moves = moving.some(m => t.r.l < m.right && t.r.R > m.left && t.r.t < m.bottom && t.r.b > m.top);
  }
  const mask = document.createElement('style');
  mask.textContent = '*{-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}';
  window.__landing = {
    // Hides the text and stops every animation at the same instant. Returns the area to photograph, or null.
    freeze(ms, onlyMoving) {
      document.head.append(mask); stop(ms);
      this.on = texts.filter(t => !onlyMoving || t.moves);
      if (!this.on.length) return null;
      this.y = Math.max(0, Math.floor(Math.min(...this.on.map(t => t.r.t)))); this.ms = ms;
      return { x: 0, y: this.y, width: W, height: Math.min(16000, Math.ceil(Math.max(...this.on.map(t => t.r.b))) - this.y) };
    },
    // The worst 2 % of the pixels behind a text decides, so a thin line does not hide and one stray pixel does not count.
    async measure(url) {
      const img = new Image(); img.src = url; await img.decode();
      cv.width = img.width; cv.height = img.height; cx.drawImage(img, 0, 0);
      for (const t of this.on) {
        const ks = [];
        for (const q of t.q) {
          const x = Math.max(0, Math.floor(q.left)), y = Math.floor(q.top) - this.y, w = Math.min(img.width - x, Math.ceil(q.width)), h = Math.min(img.height - y, Math.ceil(q.height));
          if (w < 1 || h < 1 || y < 0) continue;
          const d = cx.getImageData(x, y, w, h).data, step = 4 * Math.max(1, Math.floor((w * h) / 5000));
          for (let n = 0; n < d.length; n += step) {
            const f = t.fg[3], l = [0, 1, 2].map(c => ch(d[n + c])), m = [0, 1, 2].map(c => ch(t.fg[c] * f + d[n + c] * (1 - f)));
            const p = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2], s = 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
            ks.push((Math.max(p, s) + 0.05) / (Math.min(p, s) + 0.05));
          }
        }
        if (!ks.length) continue;
        const k = ks.sort((u, v) => u - v)[Math.floor(ks.length * 0.02)];
        if (k < t.k) { t.k = k; t.ms = this.ms; }
      }
    },
    finish() {
      mask.remove();
      return { min_contrast: Math.round(Math.min(21, ...texts.map(t => t.k)) * 100) / 100, issues: texts.filter(t => t.k < t.need).map(t => ({ severity: 'error', type: 'low_contrast', where: name(t.el), detail: `${t.k.toFixed(2)}:1, needs ${t.need}:1${t.moves ? ` (over a moving background, at ${t.ms / 1000} s)` : ''}` })) };
    },
  };

  // 4. Reading: line length, title height
  for (const t of texts) if (t.el.matches('p,li,dd,blockquote') && t.lines > 2 && t.n / t.lines > 88) add('warning', 'long_lines', t.el, `About ${Math.round(t.n / t.lines)} characters per line; keep it below 80`);
  const h1 = document.querySelectorAll('h1');
  if (h1.length !== 1) add('error', 'h1_count', null, `${h1.length} h1 elements; there must be one`);
  if (h1[0]) { const l = Math.round(h1[0].getBoundingClientRect().height / parseFloat(getComputedStyle(h1[0]).lineHeight)), max = mobile ? 5 : 4; if (l > max) add('warning', 'tall_title', h1[0], `${l} lines; shorten the title to fit in ${max}`); }

  // 5. Structure
  let prev = 0;
  for (const h of document.querySelectorAll('h1,h2,h3,h4')) { const l = +h.tagName[1]; if (l > prev + 1) add('error', 'heading_order', h, `h${l} after h${prev || 'nothing'}`); prev = l; }
  for (const i of document.images) {
    if (!i.naturalWidth) add('error', 'broken_image', i, i.getAttribute('src'));
    else if (shown(i) && !/\.svg$/i.test(i.src) && i.naturalWidth < i.getBoundingClientRect().width * 0.9) add('warning', 'blurry_image', i, `${i.getAttribute('src')} is ${i.naturalWidth} px wide and is shown at ${Math.round(i.getBoundingClientRect().width)} px`);
    if (!i.hasAttribute('alt')) add('error', 'missing_alt', i, i.getAttribute('src'));
  }

  // 6. Touch targets on phones: 44 px, except links inside a sentence
  if (mobile) for (const el of document.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (hidden(el) || !shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 32) add('error', 'small_target', el, `${Math.round(r.width)} x ${Math.round(r.height)} px; the minimum height is 44 px`);
  }

  // 7. The main button is visible without scrolling. A panel (.shell) has no single main button.
  const btn = !document.querySelector('.shell') && [...document.querySelectorAll('.btn')].filter(b => shown(b) && !b.closest('.nav'))[0];
  if (btn && btn.getBoundingClientRect().bottom + scrollY > H) add('warning', 'cta_below_fold', btn, `The main button ends at ${Math.round(btn.getBoundingClientRect().bottom + scrollY)} px and the window is ${H} px high. Shorten the hero text`);

  // 8. Sections that lost their content
  for (const s of document.querySelectorAll('main section')) { const r = s.getBoundingClientRect(); if (r.height < 40) add('warning', 'empty_section', s, `${Math.round(r.height)} px high`); }
  return { width: W, height: Math.round(document.documentElement.scrollHeight), texts: texts.length, issues };
})();
