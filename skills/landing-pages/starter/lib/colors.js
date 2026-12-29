// Derives every color role from the three brand colors, so text is readable with any palette.
// Each text role is pushed towards black or white until it reaches its WCAG ratio on all the surfaces where it is used.
const HEX = /^#[0-9a-f]{6}$/i;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = h => { const a = rgb(h).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const worst = (c, bgs) => Math.min(...bgs.map(b => contrast(c, b)));

// Smallest shift of a color that reaches the ratio on every surface.
function ensure(color, bgs, ratio) {
  const to = worst('#ffffff', bgs) > worst('#000000', bgs) ? '#ffffff' : '#000000';
  for (let t = 0; t <= 1; t += 0.02) { const c = mix(color, to, t); if (worst(c, bgs) >= ratio) return c; }
  return to;
}
const darken = (c, max) => { for (let t = 0; t <= 1; t += 0.02) { const d = mix(c, '#000000', t); if (lum(d) <= max) return d; } return '#000000'; };
const on = (bg, ink) => (contrast('#ffffff', bg) >= 4.5 ? '#ffffff' : contrast(ink, bg) >= 4.5 ? ink : ensure(ink, [bg], 4.5));

// Color of a drawing that passes behind text: the strongest version of the brand color that keeps the text at 4.8:1.
// If the brand color is too close to the text, the drawing moves away from the text instead (lighter or darker than the base).
function behind(color, base, text) {
  const safe = c => [0.25, 0.5, 0.75, 1].every(t => contrast(text, mix(base, c, t)) >= 4.8);
  for (let k = 1; k >= 0.3; k -= 0.02) { const c = mix(base, color, k); if (safe(c)) return c; }
  const away = lum(text) > lum(base) ? '#000000' : '#ffffff';
  for (let k = 0.45; k > 0; k -= 0.02) { const c = mix(base, away, k); if (safe(c)) return c; }
  return base;
}

function tokens({ primary, secondary, tertiary }) {
  const page = tertiary, dark = lum(page) < 0.18;
  const card = dark ? mix(page, '#ffffff', 0.06) : mix(page, '#ffffff', 0.7);
  const tint = mix(page, primary, dark ? 0.12 : 0.07);
  const surfaces = [page, card, tint];
  const ink = ensure(dark ? mix(primary, '#ffffff', 0.9) : darken(mix(primary, '#000000', 0.45), 0.012), surfaces, 11);
  const deep = dark ? mix(page, '#000000', 0.35) : darken(primary, 0.022);
  const deepCard = mix(deep, '#ffffff', 0.08), deeps = [deep, deepCard];
  const strong = darken(primary, 0.02);
  const vars = {
    primary, secondary, page, card, tint, ink,
    muted: ensure(mix(ink, page, 0.36), surfaces, 5),
    line: mix(page, ink, dark ? 0.2 : 0.16),
    'primary-ink': ensure(primary, surfaces, 4.6),
    'secondary-ink': ensure(secondary, surfaces, 4.6),
    'on-primary': on(primary, strong),
    'on-primary-muted': ensure(mix(on(primary, strong), primary, 0.22), [primary], 4.6),
    'on-secondary': on(secondary, strong),
    deep, 'deep-card': deepCard, 'deep-line': mix(deep, '#ffffff', 0.2),
    'on-deep': ensure(mix(primary, '#ffffff', 0.94), deeps, 12),
    'on-deep-muted': ensure(mix(deep, '#ffffff', 0.66), deeps, 5.5),
    'primary-on-deep': ensure(primary, deeps, 4.6),
    'secondary-on-deep': ensure(secondary, deeps, 4.6),
  };
  // Backgrounds of the visual library: two drawing colors for each surface.
  for (const [name, base, text, a, b] of [
    ['page', page, ink, primary, secondary],
    ['primary', primary, vars['on-primary'], secondary, vars['on-primary']],
    ['secondary', secondary, vars['on-secondary'], primary, vars['on-secondary']],
    ['deep', deep, vars['on-deep'], vars['primary-on-deep'], vars['secondary-on-deep']],
  ]) { vars[`draw-${name}-a`] = behind(a, base, text); vars[`draw-${name}-b`] = behind(b, base, text); }
  // Charts need 3:1 against the card. States (paid, late, failed) keep their usual hue, because their meaning depends on it.
  vars['chart-a'] = ensure(primary, surfaces, 3); vars['chart-b'] = ensure(secondary, surfaces, 3);
  for (const [name, c] of [['good', '#1f8a4c'], ['warn', '#b26a00'], ['bad', '#c8322b'], ['info', primary]]) {
    const soft = mix(card, c, dark ? 0.2 : 0.12);
    vars[`${name}-soft`] = soft; vars[name] = ensure(c, [...surfaces, soft], 4.6);
  }
  const adjusted = [];
  if (vars['primary-ink'] !== primary) adjusted.push(`primary as text on the page: ${primary} -> ${vars['primary-ink']}`);
  if (vars['secondary-ink'] !== secondary) adjusted.push(`secondary as text on the page: ${secondary} -> ${vars['secondary-ink']}`);
  return { vars, dark, adjusted };
}
// Light and dark version of the same brand colors, for the pages with a theme button.
function themes(colors) {
  const own = tokens(colors), other = own.dark ? mix('#ffffff', colors.primary, 0.04) : darken(mix('#12161b', colors.primary, 0.1), 0.012);
  return { theme: own.dark ? 'dark' : 'light', other: { theme: own.dark ? 'light' : 'dark', vars: tokens({ ...colors, tertiary: other }).vars } };
}
module.exports = { tokens, themes, contrast, HEX };
