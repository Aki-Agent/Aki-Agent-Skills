// Interface words that are not page copy. Translate them in content.ui when the page is not in English.
const UI = { menu: 'Menu', skip: 'Skip to content', choose: 'Choose an option', optional: 'optional', pause: 'Pause motion', play: 'Play motion' };

// Drops empty values, so a template only has to ask `hero.text && ...`. The alt of an image may be empty on purpose.
function prune(v) {
  if (Array.isArray(v)) { const a = v.map(prune).filter(x => x !== undefined); return a.length ? a : undefined; }
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) { const y = k === 'alt' ? x : prune(x); if (y !== undefined) o[k] = y; }
    return Object.keys(o).length ? o : undefined;
  }
  return v === null || v === '' || v === false ? undefined : v;
}
const clean = content => { const c = prune(content) || {}; return { ...c, ui: { ...UI, ...c.ui } }; };
module.exports = { clean, UI };
