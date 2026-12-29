// Interface words that are not page copy. Translate them in content.ui when the page is not in English.
const UI = { menu: 'Menu', skip: 'Skip to content', choose: 'Choose an option', optional: 'optional', pause: 'Pause motion', play: 'Play motion' };
// More words, used only by the admin and access layouts.
const APP_UI = {
  search: 'Search', find: 'Go to a page', no_results: 'Nothing matches', clear: 'Clear filters', all: 'All', previous: 'Previous', next: 'Next', of: 'of', export: 'Export CSV',
  close: 'Close', back: 'Back', theme: 'Switch light and dark', notices: 'Notifications', account: 'Account', move: 'Move to', reply: 'Reply', send: 'Send', me: 'You', today: 'Today',
  show: 'Show', hide: 'Hide', or: 'or', step: 'Step', unconnected: 'This form is not connected yet. Nothing was sent.',
};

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
const clean = content => { const c = prune(content) || {}; return { ...c, ui: { ...UI, ...(c.views && APP_UI), ...c.ui } }; };

// Admin and access layouts: several screens in one content file. The first view is the start page, the others are folders.
// Adds content.view (the current one) and content.urls, where the "@id" links are looked up.
function withView(content, id, base = '') {
  const root = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${base}/`;
  const urls = Object.fromEntries(content.views.map((v, i) => [v.id, i ? `${root}${v.id}/` : root]));
  return { ...content, urls, view: content.views.find(v => v.id === id) || content.views[0] };
}
module.exports = { clean, withView, UI, APP_UI };
