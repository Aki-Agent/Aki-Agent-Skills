// Social image engine. Runs inside every template: applies the config (format, colors, texts, items, images),
// shrinks text that does not fit, and writes a QA report to window.__qa (window.__ready = true when done).
// Config: window.SOCIAL_CONFIG, injected by render.js. Without it the template shows its sample content.
// Preview a format by opening the template with #format=square|portrait|story|landscape.
(() => {
  const FORMATS = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920], landscape: [1200, 675] };
  const STORY_SAFE = 250; // px kept free at the top and bottom of a story (app header, reply bar)
  const cfg = window.SOCIAL_CONFIG || {};
  const params = new URLSearchParams(location.hash.slice(1));
  const root = document.documentElement;
  const canvas = document.getElementById('canvas');
  const issues = [];
  const add = (severity, type, field, detail) => issues.push({ severity, type, field, detail });

  let format = params.get('format') || (Array.isArray(cfg.format) ? cfg.format[0] : cfg.format) || 'square';
  if (!FORMATS[format]) { add('error', 'bad_format', null, `Unknown format "${format}". Use: ${Object.keys(FORMATS).join(', ')}`); format = 'square'; }
  const [W, H] = FORMATS[format];
  const S = Math.min(W, H * 1.35) / 100;
  root.style.setProperty('--w', W + 'px');
  root.style.setProperty('--h', H + 'px');
  root.style.setProperty('--s', S + 'px');
  canvas.classList.add('f-' + format);
  if (cfg.lang) root.lang = String(cfg.lang);
  const render = params.has('render') || cfg.render === true;
  document.body.classList.add(render ? 'render' : 'preview');
  if (!render) {
    const fit = () => root.style.setProperty('--preview-scale', Math.min(innerWidth / W, innerHeight / H, 1) * .96);
    fit(); addEventListener('resize', fit);
  }

  // Colors: --primary/--secondary/--tertiary plus a readable text color on each (--on-*).
  const HEX = /^#[0-9a-f]{6}$/i;
  const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16));
  const lum = c => { const a = c.slice(0, 3).map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const colors = {}, on = {};
  const declared = getComputedStyle(root);
  for (const k of ['primary', 'secondary', 'tertiary']) {
    let v = cfg.colors && cfg.colors[k];
    if (v !== undefined && !HEX.test(String(v))) { add('error', 'bad_color', k, `colors.${k} must be #rrggbb, got ${v}`); v = undefined; }
    if (v) root.style.setProperty('--' + k, v);
    colors[k] = String(v || declared.getPropertyValue('--' + k).trim()).toLowerCase();
    on[k] = HEX.test(colors[k]) && ratio(rgbOf(colors[k]), [255, 255, 255]) >= 3 ? '#ffffff' : '#111116';
    root.style.setProperty('--on-' + k, on[k]);
  }

  // Texts: *word* becomes <em>word</em> (the template's accent); a newline becomes a line break.
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rich = s => esc(s).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\r?\n/g, '<br>');
  const texts = cfg.texts || {};
  const known = new Set();
  for (const el of document.querySelectorAll('[data-field]')) {
    const k = el.dataset.field; known.add(k);
    if (!(k in texts)) continue;
    const v = texts[k];
    if (v === null || v === '' || v === false) el.hidden = true;
    else el.innerHTML = rich(v);
  }
  for (const el of document.querySelectorAll('[data-stars]')) {
    const k = el.dataset.stars; known.add(k);
    let v = k in texts ? texts[k] : el.dataset.default;
    if (v === null || v === '' || v === false) { el.hidden = true; continue; }
    v = Math.max(0, Math.min(5, parseFloat(v) || 0));
    el.classList.add('stars');
    el.setAttribute('aria-label', `${v} / 5`);
    const P = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z';
    el.innerHTML = [0, 1, 2, 3, 4].map(i => {
      const f = Math.max(0, Math.min(1, v - i)), id = `st${k}${i}${Math.random().toString(36).slice(2, 7)}`;
      return `<svg viewBox="0 0 24 24"><clipPath id="${id}"><rect width="${24 * f}" height="24"/></clipPath><path d="${P}" fill="currentColor" opacity=".22"/><path d="${P}" fill="currentColor" clip-path="url(#${id})"/></svg>`;
    }).join('');
  }
  for (const el of document.querySelectorAll('[data-initials]')) {
    const src = document.querySelector(`[data-field="${el.dataset.initials}"]`);
    const words = (src && !src.hidden ? src.textContent : '').trim().split(/\s+/).filter(Boolean);
    el.textContent = words.slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }

  // Lists: the first [data-item] is the prototype; items are strings or {title, text}.
  for (const list of document.querySelectorAll('[data-list]')) {
    const key = list.dataset.list; known.add(key);
    const proto = list.querySelector('[data-item]');
    let count = list.querySelectorAll('[data-item]').length;
    const items = cfg[key];
    if (proto && items !== undefined) {
      if (!Array.isArray(items)) add('error', 'bad_items', key, `"${key}" must be an array`);
      else {
        const max = +list.dataset.max || 99, min = +list.dataset.min || 1;
        if (items.length > max) add('error', 'too_many_items', key, `${items.length} items; this template fits ${min}-${max}`);
        if (items.length < min) add('warning', 'too_few_items', key, `${items.length} items; this template is designed for ${min}-${max}`);
        list.querySelectorAll('[data-item]').forEach(e => e.remove());
        items.slice(0, max).forEach((it, i) => {
          const node = proto.cloneNode(true), o = typeof it === 'string' ? { text: it } : (it || {});
          for (const f of node.querySelectorAll('[data-item-field]')) {
            const k = f.dataset.itemField;
            if (k === 'n') { f.textContent = String(i + 1).padStart(2, '0'); continue; }
            const v = o[k];
            if (v === undefined || v === null || v === '') f.hidden = true; else f.innerHTML = rich(v);
          }
          list.appendChild(node);
        });
        count = Math.min(items.length, max);
      }
    }
    list.dataset.count = count;
    if (!count) list.hidden = true;
  }
  for (const k of Object.keys(texts)) if (!known.has(k)) add('warning', 'unused_field', k, `This template has no "${k}" field; the text is not shown`);

  // data-repeat="N": appends N decorative copies of the field inside it (ticker strips). Copies are not checked by QA.
  for (const el of document.querySelectorAll('[data-repeat]')) {
    const f = el.querySelector('[data-field]');
    if (!f || f.hidden) continue;
    for (let i = 0; i < +el.dataset.repeat; i++) { const c = document.createElement('span'); c.className = 'rep'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = f.innerHTML; el.appendChild(c); }
  }

  // data-if="a b": hidden when every listed field is hidden or empty.
  const empty = k => { const els = [...document.querySelectorAll(`[data-field="${k}"],[data-list="${k}"],[data-stars="${k}"]`)]; return !els.length || els.every(e => e.hidden || !e.textContent.trim() && !e.querySelector('svg')); };
  for (const el of document.querySelectorAll('[data-if]')) if (el.dataset.if.split(/\s+/).every(empty)) el.hidden = true;
  // Every template is built around its title (headline, quote, role): without it the piece is an empty card.
  if (document.querySelector('[data-field="title"]') && empty('title')) add('error', 'missing_title', 'title', 'The title is empty, so the image has no main content. Ask the user for it instead of rendering an empty card.');

  // Images: background, photo, logo. Missing images add .no-<name> so the template shows its color fallback.
  const images = cfg.images || {}, focus = cfg.focus || {}, loads = [];
  const slots = new Set([...document.querySelectorAll('[data-image]')].map(e => e.dataset.image));
  for (const k of slots) {
    const src = images[k];
    const els = [...document.querySelectorAll(`[data-image="${k}"]`)];
    if (!src) { canvas.classList.add('no-' + k); continue; }
    canvas.classList.add('has-' + k);
    loads.push(new Promise(res => { const im = new Image(); im.onload = res; im.onerror = () => { add('error', 'image_error', k, 'The image could not be decoded'); res(); }; im.src = src; }));
    for (const e of els) {
      if (e.tagName === 'IMG') e.src = src; else e.style.backgroundImage = `url("${src}")`;
      if (focus[k]) e.style.setProperty('--focus', focus[k]);
    }
  }
  for (const k of Object.keys(images)) if (images[k] && !slots.has(k)) add('warning', 'unused_image', k, `This template has no "${k}" image slot`);

  // Geometry helpers in canvas pixels (the preview scale is undone).
  const box = el => {
    const c = canvas.getBoundingClientRect(), k = c.width / W, r = el.getBoundingClientRect();
    return { x: (r.left - c.left) / k, y: (r.top - c.top) / k, w: r.width / k, h: r.height / k };
  };
  // Tight text box: horizontal extent of the glyphs, vertical extent limited to the element's line boxes
  // (the font's content area is taller than the line when line-height < 1, which is not real overlap).
  const textBox = el => {
    const rg = document.createRange(); rg.selectNodeContents(el);
    const r = rg.getBoundingClientRect(); if (!r.width) return null;
    const e = el.getBoundingClientRect(), top = Math.max(r.top, e.top), bottom = Math.min(r.bottom, e.bottom);
    return box({ getBoundingClientRect: () => ({ left: r.left, top, width: r.width, height: Math.max(0, bottom - top) }) });
  };
  const visible = el => !el.closest('[hidden]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const lines = el => { const cs = getComputedStyle(el); let lh = parseFloat(cs.lineHeight); if (isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.2; return Math.round(el.offsetHeight / lh); };
  // Parses rgb()/rgba() and color(srgb r g b / a) (what color-mix() computes to) into [r, g, b, a] with 0-255 channels.
  const rgba = s => {
    s = String(s); const m = s.match(/[\d.]+/g); if (!m || m.length < 3) return [0, 0, 0, 0];
    const k = s.startsWith('color(') ? 255 : 1, a = s.startsWith('color(') ? (s.includes('/') ? +m[3] : 1) : (m[3] === undefined ? 1 : +m[3]);
    return [m[0] * k, m[1] * k, m[2] * k, a];
  };

  const qaFields = () => [...document.querySelectorAll('[data-field],[data-item-field]')].filter(el => visible(el) && el.textContent.trim() && !el.hasAttribute('data-qa-ignore'));
  const nameOf = el => el.dataset.field || el.dataset.itemField;
  const needOf = cs => { const size = parseFloat(cs.fontSize); return size >= 24 || (size >= 18.6 && +cs.fontWeight >= 600) ? 3 : 4.5; };

  // render.js hides the text (__notext(true)), captures the image and passes it to __contrast: each text color is compared
  // with the real pixels under its lines, so text over photos and gradients is measured too. Reports the 10th percentile.
  const clipped = [];
  window.__notext = flag => {
    canvas.classList.toggle('qa-notext', flag);
    if (flag) for (const el of canvas.querySelectorAll('[data-field],[data-field] *,[data-item-field],[data-item-field] *')) {
      const cs = getComputedStyle(el);
      if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') { clipped.push([el, el.style.backgroundImage]); el.style.backgroundImage = 'none'; }
    } else while (clipped.length) { const [el, v] = clipped.pop(); el.style.backgroundImage = v; }
  };
  window.__contrast = async (dataUrl, scale) => {
    const img = new Image(); img.src = dataUrl; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
    window.__notext(false);
    const report = [], found = [];
    const targets = [];
    for (const el of qaFields()) { targets.push([el, nameOf(el), true]); for (const em of el.querySelectorAll('em')) targets.push([em, nameOf(el) + ' *accent*', false]); }
    // A field is measured over its own text only: the *accent* has its own color and often its own background (highlight block).
    const rectsOf = (el, skipEm) => {
      const out = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
        if (!n.textContent.trim() || (skipEm && n.parentElement.closest('em') && el.contains(n.parentElement.closest('em')))) continue;
        const rg = document.createRange(); rg.selectNodeContents(n); out.push(...rg.getClientRects());
      }
      return out;
    };
    for (const [el, name, skipEm] of targets) {
      const cs = getComputedStyle(el);
      // Gradient text (background-clip:text) is measured with its worst gradient color.
      const fgs = rgba(cs.color)[3] >= .5 ? [rgba(cs.color)]
        : (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') ? (cs.backgroundImage.match(/(rgba?|color)\([^)]+\)/g) || []).map(rgba) : [];
      if (!fgs.length) { report.push({ field: name, ratio: null, note: 'transparent text, not measured' }); continue; }
      const vals = [];
      // Text rects span the font's content area, taller than the line when line-height < 1: clamp them to one line
      // so a neighbouring line (and its highlight block) is not sampled.
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      for (const rr of rectsOf(el, skipEm)) {
        const r = box({ getBoundingClientRect: () => rr });
        if (r.h > lh) { r.y += (r.h - lh) / 2; r.h = lh; }
        const step = Math.max(2, Math.min(r.w, r.h) / 10);
        for (let y = r.y + step / 2; y < r.y + r.h; y += step) for (let x = r.x + step / 2; x < r.x + r.w; x += step) {
          const X = Math.round(x * scale), Y = Math.round(y * scale);
          if (X < 0 || Y < 0 || X >= cv.width || Y >= cv.height) continue;
          const i = (Y * cv.width + X) * 4, bg = [px[i], px[i + 1], px[i + 2]];
          vals.push(Math.min(...fgs.map(fg => ratio(fg.slice(0, 3).map((v, k) => v * fg[3] + bg[k] * (1 - fg[3])), bg))));
        }
      }
      if (!vals.length) continue;
      vals.sort((a, b) => a - b);
      const p10 = vals[Math.floor(vals.length * .1)], need = needOf(cs);
      report.push({ field: name, ratio: +p10.toFixed(2), need });
      if (p10 < need) found.push({ severity: 'warning', type: 'low_contrast', field: name, detail: `Contrast ${p10.toFixed(2)}:1 against the pixels under it, needs ${need}:1. Change a color, the image focus or the image.` });
    }
    return { report, issues: found };
  };

  const finish = () => {
    const fitted = [];
    // Fit: [data-fit="N"] shrinks until it takes at most N lines and no word overflows (down to data-min, default 0.55).
    for (const el of document.querySelectorAll('[data-fit]')) {
      if (!visible(el)) continue;
      const max = +el.dataset.fit, min = +(el.dataset.min || .55), name = el.dataset.field || el.dataset.itemField || el.className;
      const base = parseFloat(getComputedStyle(el).fontSize);
      let f = base;
      // A word wider than the column can also widen the element itself (fit-content = min-content), so compare with the parent too.
      const bad = () => lines(el) > max || el.scrollWidth > el.clientWidth + 1 || el.offsetWidth > el.parentElement.clientWidth + 1;
      while (bad() && f > base * min + .01) { f = Math.max(base * min, f * .95); el.style.fontSize = f + 'px'; }
      if (bad()) add('error', 'text_too_long', name, `Takes ${lines(el)} lines at ${Math.round(min * 100)}% size; the layout allows ${max}. Shorten it.`);
      else if (f < base) {
        fitted.push({ field: name, scale: +(f / base).toFixed(2) });
        if (f / base < .75) add('warning', 'text_shrunk', name, `Shrunk to ${Math.round(f / base * 100)}% to fit; the design is meant for shorter text. Shorten it.`);
      }
    }

    const fields = qaFields();
    const tb = new Map(fields.map(el => [el, textBox(el)]));
    for (const el of fields) {
      const r = tb.get(el); if (!r) continue;
      if (r.x < -1 || r.y < -1 || r.x + r.w > W + 1 || r.y + r.h > H + 1) add('error', 'out_of_canvas', nameOf(el), 'Text leaves the image');
      for (let p = el.parentElement; p && p !== canvas; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflow === 'visible' && cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const q = box(p);
        if (r.x < q.x - 1 || r.y < q.y - 1 || r.x + r.w > q.x + q.w + 1 || r.y + r.h > q.y + q.h + 1) { add('error', 'clipped', nameOf(el), 'Text is cut by its container'); break; }
      }
      if (format === 'story' && (r.y < STORY_SAFE || r.y + r.h > H - STORY_SAFE)) add('warning', 'story_safe_zone', nameOf(el), `Text within ${STORY_SAFE}px of the top or bottom edge, where the app draws its interface`);
    }
    // Texts inside the same rotated container are compared in local coordinates: offsets ignore transforms,
    // while rotated bounding boxes grow and would report overlap that is not there.
    const rotatedParent = el => { for (let p = el.parentElement; p && p !== canvas; p = p.parentElement) { const s = getComputedStyle(p); if (s.rotate !== 'none' || /matrix/.test(s.transform) && !/matrix\(1, 0, 0, 1,/.test(s.transform)) return p; } return null; };
    const local = el => { let x = 0, y = 0; for (let e = el; e && e !== canvas; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    for (let i = 0; i < fields.length; i++) for (let j = i + 1; j < fields.length; j++) {
      const a = fields[i], b = fields[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ra = rotatedParent(a), same = ra && ra === rotatedParent(b);
      const p = same ? local(a) : tb.get(a), q = same ? local(b) : tb.get(b);
      if (!p || !q) continue;
      const ix = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), iy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (ix > 3 && iy > 3) add('error', 'overlap', `${nameOf(a)} + ${nameOf(b)}`, 'Two texts overlap');
    }
    const layout = fields.map(el => { const r = tb.get(el); return r && { field: nameOf(el), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), size: Math.round(parseFloat(getComputedStyle(el).fontSize)) }; }).filter(Boolean);
    window.__qa = { template: canvas.dataset.template || '', format, width: W, height: H, colors, on, fitted, layout, issues };
    window.__ready = true;
    root.dataset.ready = '1';
  };

  const FACES = ['400 1em Poppins', '500 1em Poppins', '600 1em Poppins', '700 1em Poppins', '1em "DM Serif Display"', 'italic 1em "DM Serif Display"'];
  Promise.all([...FACES.map(f => document.fonts.load(f).catch(() => [])), ...loads])
    .then(() => document.fonts.ready)
    .then(() => {
      for (const f of FACES) if (!document.fonts.check(f)) add('error', 'missing_font', null, `Font not loaded: ${f}`);
      requestAnimationFrame(() => { try { finish(); } catch (e) { add('error', 'engine_error', null, String(e && e.stack || e)); window.__qa = { format, issues }; window.__ready = true; } });
    });
})();
