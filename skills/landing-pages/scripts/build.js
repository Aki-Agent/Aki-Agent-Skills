// Creates and builds landing pages, admin panels and access screens as Next.js projects with static export (the finished site is in out/).
// Usage:
//   node build.js --list                                    layouts, templates, backgrounds and icons
//   node build.js --fields <layout>                         every field of a layout with its limits
//   node build.js --init <template> --out <dir>             creates the project with the sample content to replace
//   node build.js --use <template> --project <dir>          adds another template of the same layout to the project and shows it
//   node build.js --project <dir> [--check-only]            checks content/page.json, installs packages if missing, runs next build
//   node build.js --gallery <all|a,b> --out <dir>           one project with the sample page of each template, to compare them
// Options: --allow-sample (sample text and example.com links are warnings, for drafts only) · --pm "<command>" (package manager, default npm)
// Exit codes: 0 ok · 1 usage, install or build error · 2 content errors (nothing is built).
// The script itself uses no npm packages. Node 20.9+, required by Next.js.
const fs = require('fs'), path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { tokens, HEX } = require('../starter/lib/colors');
const { UI, APP_UI } = require('../starter/lib/content');

const SKILL = path.join(__dirname, '..');
const dir = (...p) => path.join(SKILL, ...p);
const read = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'); // git on Windows checks files out with CRLF
const ICONS = JSON.parse(read(dir('starter', 'components', 'icons.json')));
const VISUALS = read(dir('starter', 'components', 'visuals.jsx'));
const keysOf = name => [...VISUALS.match(new RegExp(`const ${name} = \\{\\n([\\s\\S]*?)\\n\\};`))[1].matchAll(/^ {2}(\w+):/gm)].map(m => m[1]);
const BACKDROPS = keysOf('BACKDROPS');
const fail = m => { console.error('ERROR:', m); console.log(JSON.stringify({ ok: false, error: String(m) })); process.exit(1); };

const o = {};
for (let a = process.argv.slice(2), i = 0; i < a.length; i++) {
  if (!a[i].startsWith('--')) fail(`Unexpected argument "${a[i]}"`);
  const k = a[i].slice(2);
  if (!['list', 'fields', 'init', 'use', 'project', 'gallery', 'out', 'check-only', 'allow-sample', 'pm'].includes(k)) fail(`Unknown option --${k}`);
  o[k] = a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[++i];
}
for (const k of ['fields', 'init', 'use', 'project', 'gallery', 'out', 'pm']) if (o[k] === true) fail(`--${k} needs a value`);

// ---------- catalog ----------
const layoutNames = () => fs.readdirSync(dir('layouts')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
const templateNames = () => fs.readdirSync(dir('templates')).filter(f => fs.existsSync(dir('templates', f, 'template.json'))).sort();
const layoutOf = name => {
  if (!layoutNames().includes(name)) fail(`Unknown layout "${name}". Available: ${layoutNames().join(', ')}`);
  return JSON.parse(read(dir('layouts', name + '.json')));
};
const templateOf = name => {
  if (!templateNames().includes(name)) fail(`Unknown template "${name}". Available: ${templateNames().join(', ')}`);
  return { name, ...JSON.parse(read(dir('templates', name, 'template.json'))) };
};

if (o.list) {
  const layouts = layoutNames().map(layoutOf).map(l => ({ layout: l.name, goal: l.goal, use_when: l.use_when, sections: Object.keys(l.fields), ...(l.blocks && { blocks: Object.keys(l.blocks) }), templates: [] }));
  for (const n of templateNames()) { const t = templateOf(n); layouts.find(l => l.layout === t.layout).templates.push(t); }
  for (const l of layouts) {
    console.log(`\n${l.layout.toUpperCase()}  ${l.goal}\n  use when: ${l.use_when}\n  sections: ${l.sections.join(', ')}${l.blocks ? `\n  blocks: ${l.blocks.join(', ')}` : ''}`);
    for (const t of l.templates) console.log(`  - ${t.name.padEnd(12)} ${t.look}\n    ${''.padEnd(12)} best for: ${t.best_for}\n    ${''.padEnd(12)} colors: ${Object.values(t.colors).join(' / ')}${t.background ? ` · background: ${t.background}` : ''}`);
  }
  const visuals = { backgrounds: BACKDROPS, dividers: keysOf('EDGES'), ornaments: keysOf('ORNAMENTS'), scenes: keysOf('SCENES') };
  for (const [k, v] of Object.entries(visuals)) console.log(`\n${k}: ${v.join(', ')}`);
  console.log(JSON.stringify({ ok: true, layouts, visuals, icons: Object.keys(ICONS) }));
  process.exit(0);
}

// ---------- fields: "req max:60 generic", types "@link" "@image" "@field" "icon" "href" "number" "one:a,b", lists "list:3-6" ----------
// "generic" fields may keep the sample words. "choice" is one of the backdrops of the visual library.
const COMMON = {
  meta: { title: 'req max:60', description: 'req max:160', url: 'href', image: '@image' },
  brand: { name: 'req max:24', logo: '@image' },
  visuals: { background: 'choice' },
  nav: 'list:0-5', 'nav[]': { label: 'req max:18 generic', href: 'req href' },
};
const TAIL = { footer: { note: 'max:140', links: 'list:0-6', 'links[]': { label: 'req max:28 generic', href: 'req href' } } };
const TYPES = { '@link': { label: 'req max:30 generic', href: 'req href' }, '@image': { src: 'req file', alt: 'alt max:140 generic', position: 'free' },
  '@field': { name: 'req free', label: 'req max:48 generic', type: 'one:text,email,password,tel,number,date,select,textarea,toggle,check,code', options: 'list:0-40', 'options[]': 'max:40 generic', value: 'free', hint: 'max:110 generic', optional: 'free', autocomplete: 'free' } };
// Layouts with several screens describe one screen in "view" and its pieces in "blocks". With a content file the rules are
// written for each real screen ("views.0.blocks.2.title"); without it, for the list of fields ("views[].title", "blocks.table.title").
const rulesOf = (layout, cfg) => {
  const out = {};
  const walk = (obj, p) => {
    for (const [k, v] of Object.entries(obj)) {
      const q = p ? `${p}.${k}` : k;
      if (typeof v === 'object') { if (!k.endsWith('[]')) out[q] = out[q] || 'object'; walk(v, q); continue; }
      const type = v.split(' ').find(x => x.startsWith('@'));
      out[q] = v; if (type) walk(TYPES[type], q);
    }
  };
  if (!layout.view) { walk({ ...COMMON, ...layout.fields, ...TAIL }, ''); return out; }
  walk({ ...Object.fromEntries(layout.common.map(k => [k, COMMON[k]])), ...layout.fields }, '');
  if (!cfg) { walk(layout.view, 'views[]'); for (const [k, v] of Object.entries(layout.blocks || {})) walk({ ...layout.block, ...v }, `blocks.${k}`); return out; }
  (Array.isArray(cfg.views) ? cfg.views : []).forEach((v, i) => {
    walk(layout.view, `views.${i}`);
    if (layout.blocks && v && Array.isArray(v.blocks)) v.blocks.forEach((b, j) => walk({ ...layout.block, ...(b && layout.blocks[b.type]) }, `views.${i}.blocks.${j}`));
  });
  return out;
};
const ruleArg = (r, k) => { const m = r.match(new RegExp(`(?:^| )${k}:(\\S+)`)); return m && m[1]; };

if (o.fields) {
  const l = layoutOf(o.fields), r = rulesOf(l);
  for (const [k, v] of Object.entries(r)) if (v !== 'object') console.log(k.padEnd(28), v.replace(/generic|free/g, '').trim());
  if (l.notes) console.log('\n' + l.notes.map(n => '- ' + n).join('\n'));
  console.log(JSON.stringify({ ok: true, layout: l.name, fields: r, notes: l.notes || [] }));
  process.exit(0);
}

// ---------- content checks ----------
const at = (obj, p) => p.split('.').reduce((v, k) => (v === undefined || v === null ? undefined : v[k]), obj);
// Expands "a.items[].title" over the data into [path, parentExists, value].
const expand = (data, pattern) => {
  let cur = [['', data]];
  const parts = pattern.split('.');
  parts.forEach((raw, i) => {
    const arr = raw.endsWith('[]'), k = arr ? raw.slice(0, -2) : raw, next = [];
    for (const [p, v] of cur) {
      if (v === null || v === undefined || typeof v !== 'object') continue;
      const q = p ? `${p}.${k}` : k, x = v[k];
      if (arr) { if (Array.isArray(x)) x.forEach((e, n) => next.push([`${q}.${n}`, e])); } else if (i === parts.length - 1 || (x !== undefined && x !== null)) next.push([q, x]);
    }
    cur = next;
  });
  return cur;
};
const none = v => v === undefined || v === null || v === '' || v === false;
const HREF = /^(#[\w-]+|https?:\/\/\S+|mailto:\S+|tel:\+?[\d\s().-]+|\.{0,2}\/\S*|[\w-]+(\/[\w.-]+)*\.(html|php|pdf)(#[\w-]+)?)$/i;

function check(cfg, layout, pub, isSample) {
  const issues = [], add = (severity, type, field, detail) => issues.push({ severity, type, field, detail });
  const rules = rulesOf(layout, cfg), stale = new Set();
  for (const s of layout.required || ['hero']) if (none(cfg[s])) add('error', 'missing_section', s, `The "${layout.name}" layout does not work without "${s}"`);
  for (const s of ['meta', 'brand']) if (none(cfg[s])) add('error', 'missing_section', s, `"${s}" is required`);
  if (layout.view) checkViews(cfg, layout, add, isSample);
  for (const [pattern, rule] of Object.entries(rules)) for (const [p, v] of expand(cfg, pattern)) {
    if (none(v)) {
      if (/(^| )alt( |$)/.test(rule) && v === undefined) add('error', 'missing_alt', p, 'Describe the image, or pass "" if it is only decorative');
      else if (/(^| )req( |$)/.test(rule)) add('error', 'missing_field', p, 'Required while its section is present. Fill it or delete the section');
      continue;
    }
    const list = ruleArg(rule, 'list');
    if (list) {
      const [a, b] = list.split('-').map(Number);
      if (!Array.isArray(v)) add('error', 'bad_type', p, 'Must be a list');
      else if (v.length < a || v.length > b) add(v.length > b ? 'error' : 'warning', 'item_count', p, `${v.length} item(s); the layout is designed for ${a}-${b}`);
      continue;
    }
    if (rule === 'object' || rule.includes('@')) { if (typeof v !== 'object' || Array.isArray(v)) add('error', 'bad_type', p, 'Must be an object'); continue; }
    if (/(^| )(rows|map)( |$)/.test(rule)) { if (typeof v !== 'object') add('error', 'bad_type', p, 'Must be an object'); continue; }
    if (typeof v === 'object') { add('error', 'bad_type', p, 'Must be text'); continue; }
    if (/(^| )number( |$)/.test(rule)) { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) add('error', 'bad_number', p, `Must be a number from 0 up, without quotes or symbols. Got ${JSON.stringify(v)}`); else if (!isSample && !layout.view && at(layout.sample, p) === v) add('warning', 'sample_figure', p, `${v} is also the sample figure. Confirm that it is real`); continue; }
    const one = ruleArg(rule, 'one');
    if (one) { if (!one.split(',').includes(v)) add('error', 'bad_option', p, `"${v}" is not valid. Use: ${one.split(',').join(', ')}`); continue; }
    if (/(^| )moment( |$)/.test(rule)) {
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/.test(v) || Number.isNaN(Date.parse(v))) add('error', 'bad_date', p, `"${v}" must have date, time and time zone, as in 2031-03-14T09:00:00-03:00`);
      else if (Date.parse(v) < Date.now()) add('error', 'past_date', p, `"${v}" has already passed. Ask for the new date or delete the section`);
    }
    const s = String(v), max = +ruleArg(rule, 'max') || 0, len = s.replace(/\*/g, '').length;
    if (max && len > max) add(len > max * 1.35 ? 'error' : 'warning', 'too_long', p, `${len} characters, the design holds ${max}. Shorten it`);
    if (/(^| )href( |$)/.test(rule)) {
      if (layout.view && s[0] === '@') { if (!(cfg.views || []).some(x => x && x.id === s.slice(1))) add('error', 'unknown_view', p, `No view with id "${s.slice(1)}". Available: ${(cfg.views || []).map(x => '@' + (x && x.id)).join(', ')}`); }
      else if (!HREF.test(s)) add('error', 'bad_link', p, `"${s}" is not a usable link. Use #section, https://, mailto:, tel: or a relative path`);
      else if (!isSample && /example\.(com|org|net)/i.test(s)) add(o['allow-sample'] ? 'warning' : 'error', 'placeholder_link', p, `"${s}" is a placeholder. Ask the user for the real destination`);
    }
    if (rule === 'choice' && s !== 'none' && !BACKDROPS.includes(s)) add('error', 'unknown_background', p, `No background "${s}". Use: none, ${BACKDROPS.join(', ')}`);
    if (/(^| )file( |$)/.test(rule)) checkImage(s, p, pub, add);
    if (/(^| )icon( |$)/.test(rule) && !ICONS[s]) add('error', 'unknown_icon', p, `No icon "${s}". Use: ${Object.keys(ICONS).join(', ')}`);
    if (!isSample && !/generic|href|icon|file|free|choice/.test(rule) && /[a-z0-9]/i.test(s) && at(layout.sample, p) === v) {
      // Screens hold example records until they are connected, so they get one notice for each screen.
      const inView = p.match(/^views\.(\d+)\./);
      if (inView) { stale.add(inView[1]); continue; }
      // A bare figure can match the sample by chance, so it only asks for confirmation.
      if (/[a-z]/i.test(s)) add(o['allow-sample'] ? 'warning' : 'error', 'sample_text', p, `Still the sample text: "${s.slice(0, 50)}". Replace it with real content or delete the field`);
      else add('warning', 'sample_figure', p, `"${s}" is also the sample figure. Confirm that it is real`);
    }
  }
  for (const i of stale) add('warning', 'sample_data', `views.${i}`, `The screen "${cfg.views[i].label}" still shows sample records or texts. Replace them, or tell the user that they are examples`);
  for (const k of ['primary', 'secondary', 'tertiary']) if (cfg.colors && cfg.colors[k] !== undefined && !HEX.test(cfg.colors[k])) add('error', 'bad_color', `colors.${k}`, `Must be #rrggbb, got ${cfg.colors[k]}`);
  // Unknown keys are usually typos or a section that belongs to another layout.
  const known = new Set(Object.keys(rules).map(k => k.replace(/\[\]/g, '')));
  const TOP = ['template', 'layout', 'lang', 'colors', 'ui'];
  const walk = (v, p) => {
    if (Array.isArray(v)) return v.forEach((e, i) => e && typeof e === 'object' && walk(e, layout.view && /^views(\.\d+\.blocks)?$/.test(p) ? `${p}.${i}` : p));
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
      const q = p ? `${p}.${k}` : k;
      if (!p && [...TOP, ...(layout.view ? ['views'] : [])].includes(k)) { if (k === 'views') walk(x, k); continue; }
      if (/(^| )(rows|map)( |$)/.test(rules[q] || '')) continue;
      if (!known.has(q)) add('warning', 'unknown_field', q, `The "${layout.name}" layout does not use it; it is not shown`); else walk(x, q);
    }
  };
  walk(cfg, '');
  const shares = cfg.use && Array.isArray(cfg.use.items) && layout.fields.use ? cfg.use.items.reduce((t, x) => t + (x && x.percent), 0) : 100;
  if (Math.abs(shares - 100) > 1) add('error', 'bad_sum', 'use.items', `The percentages add up to ${shares}, not 100`);
  if (cfg.form && none(cfg.form.action)) add('warning', 'form_without_action', 'form.action', 'The form does not send data anywhere. Tell the user and ask for the endpoint');
  if (!isSample && cfg.lang && !/^en/i.test(cfg.lang)) {
    const left = Object.entries(layout.view ? { ...UI, ...APP_UI } : UI).filter(([k, v]) => (!cfg.ui || none(cfg.ui[k]) || cfg.ui[k] === v) && !(k === 'menu' && cfg.ui && cfg.ui.menu));
    if (left.length) add('warning', 'ui_not_translated', 'ui', `lang is "${cfg.lang}" and these texts are still in English: ${left.map(([k, v]) => `${k} "${v}"`).join(', ')}`);
  }
  return issues;
}

// What a field rule cannot say about screens: unique ids, known blocks, series of the same length, cells without a column, unconnected forms.
function checkViews(cfg, layout, add, isSample) {
  const views = Array.isArray(cfg.views) ? cfg.views : [], ids = new Set(), loose = [];
  const form = (at, fields, action) => {
    if (!Array.isArray(fields)) return;
    const names = new Set();
    fields.forEach((f, i) => {
      if (!f) return;
      if (names.has(f.name)) add('error', 'repeated_name', `${at}.fields.${i}.name`, `Two fields of the same form are called "${f.name}"`); names.add(f.name);
      if (f.type === 'select' && none(f.options && f.options[0])) add('error', 'missing_field', `${at}.fields.${i}.options`, 'A select needs options');
      if (f.type === 'password' && !none(f.value)) add('error', 'password_in_content', `${at}.fields.${i}.value`, 'Everything in this file is public. Delete the password');
      if (f.type === 'password' && /^http:/i.test(action || '')) add('error', 'insecure_action', `${at}.action`, 'A password must be sent over https://');
    });
    if (fields.length && none(action)) loose.push(at);
  };
  views.forEach((v, i) => {
    const at = `views.${i}`;
    if (!v || typeof v !== 'object') return add('error', 'bad_type', at, 'Must be an object');
    if (!/^[a-z][a-z0-9-]*$/.test(v.id || '')) add('error', 'bad_id', `${at}.id`, `"${v.id}" becomes part of the address: use lowercase letters, numbers and hyphens`);
    if (ids.has(v.id)) add('error', 'repeated_id', `${at}.id`, `Two views have the id "${v.id}"`); ids.add(v.id);
    form(at, v.fields, v.action);
    if ((v.fields || []).length && none(v.button)) add('error', 'missing_field', `${at}.button`, 'A form needs the text of its button');
    if (v.action && typeof v.action === 'object') { if (none(v.action.href) === !(v.action.fields || []).length) add('error', 'bad_action', `${at}.action`, 'The button needs "href" (a link) or "fields" (a dialog with a form), one of the two'); form(`${at}.action`, v.action.fields, v.action.action); }
    if (!layout.blocks || !Array.isArray(v.blocks)) return;
    v.blocks.forEach((b, j) => {
      const q = `${at}.blocks.${j}`;
      if (!b || !layout.blocks[b.type]) return add('error', 'unknown_block', `${q}.type`, `No block "${b && b.type}". Use: ${Object.keys(layout.blocks).join(', ')}`);
      if (b.type === 'chart') for (const [n, r] of (b.ranges || []).entries()) for (const s of r.series || []) if ((s.values || []).length !== (r.labels || []).length) add('error', 'chart_mismatch', `${q}.ranges.${n}`, `"${s.name}" has ${(s.values || []).length} values for ${(r.labels || []).length} labels`);
      if (b.type === 'table') {
        const cols = Object.fromEntries((b.columns || []).map(c => [c.key, c]));
        (b.rows || []).forEach((r, n) => { for (const [k, x] of Object.entries(r || {})) {
          if (!cols[k]) add('error', 'unknown_column', `${q}.rows.${n}.${k}`, `No column has the key "${k}"`);
          else if (cols[k].type === 'date' && !none(x) && Number.isNaN(Date.parse(`${x}T00:00:00Z`))) add('error', 'bad_date', `${q}.rows.${n}.${k}`, `"${x}" must be written as 2026-03-14`);
          else if (cols[k].type === 'progress' && !(x >= 0 && x <= 100)) add('error', 'bad_number', `${q}.rows.${n}.${k}`, 'Must be a number from 0 to 100');
        } });
      }
      if (b.type === 'calendar') {
        const [y, m] = String(b.month).split('-').map(Number), days = /^\d{4}-(0[1-9]|1[0-2])$/.test(b.month) ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 0;
        if (!days) add('error', 'bad_date', `${q}.month`, `"${b.month}" must be written as 2026-03`);
        else (b.events || []).forEach((e, n) => { if (!(e.day >= 1 && e.day <= days)) add('error', 'bad_date', `${q}.events.${n}.day`, `Day ${e.day} is not in ${b.month}`); });
      }
      if (b.type === 'form') form(q, (b.sections || []).flatMap(s => s.fields || []), b.action);
      if (b.type === 'inbox' && none(b.action)) loose.push(q);
    });
  });
  if (loose.length && !isSample) add('warning', 'form_without_action', loose.join(', '), 'These forms do not send data anywhere and say so when they are used. Tell the user and ask for the endpoints');
}

// ---------- images ----------
// Images live in public/, for example public/img/photo.jpg with src "img/photo.jpg".
function checkImage(src, p, pub, add) {
  if (/^(https?:)?\/\//i.test(src)) return add('error', 'remote_image', p, 'Download the image to public/img/ and use its path');
  const file = path.join(pub, src), ext = path.extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif'].includes(ext)) return add('error', 'bad_image', p, `Unsupported format "${ext}"`);
  if (!path.resolve(file).startsWith(path.resolve(pub) + path.sep)) return add('error', 'bad_image', p, 'The path leaves public/');
  if (!fs.existsSync(file)) return add('error', 'missing_image', p, `${file} does not exist. Paths are relative to public/`);
  const kb = fs.statSync(file).size / 1024;
  if (kb > 600) add('warning', 'heavy_image', p, `${Math.round(kb)} KB. Resize or compress it below 600 KB`);
}

// ---------- project ----------
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });
function createProject(out) {
  if (fs.existsSync(path.join(out, 'package.json'))) fail(`${out} already has a project. Edit content/page.json, or choose another --out`);
  for (const f of fs.readdirSync(dir('starter'))) if (!['node_modules', '.next', 'out', 'content', 'gitignore'].includes(f)) copy(dir('starter', f), path.join(out, f));
  fs.copyFileSync(dir('starter', 'gitignore'), path.join(out, '.gitignore'));
  fs.mkdirSync(path.join(out, 'public', 'img'), { recursive: true });
  fs.mkdirSync(path.join(out, 'content'), { recursive: true });
}
// Copies a template with its fonts. A template that is already in the project is kept as it is, because it may have been edited.
function addTemplate(out, t) {
  const to = path.join(out, 'templates', t.name), kept = fs.existsSync(to);
  if (!kept) copy(dir('templates', t.name), to);
  fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
  for (const f of t.fonts) for (const file of fs.readdirSync(dir('fonts'))) if (file === f + '.css' || file === `OFL-${f}.txt` || file.startsWith(f + '-latin')) fs.copyFileSync(dir('fonts', file), path.join(out, 'fonts', file));
  return kept;
}
const pageFile = (template, content) => `import { Page, pageMetadata, pageViewport } from '@/components/Page';
import content from '@/content/${content}.json';
import template from '@/templates/${template}';
import info from '@/templates/${template}/template.json';

export const metadata = pageMetadata(content, info);
export const viewport = pageViewport(content, info);

export default function Landing() {
  return <Page template={template} info={{ name: '${template}', ...info }} content={content} />;
}
`;
// The screens of a panel share one route file, that writes a folder for each view.
const viewsFile = (template, content, route) => `import { Page, pageMetadata, pageViewport, viewParams } from '@/components/Page';
import content from '@/content/${content}.json';
import template from '@/templates/${template}';
import info from '@/templates/${template}/template.json';

export const dynamicParams = false;
export const generateStaticParams = () => viewParams(content);
export const generateMetadata = async ({ params }) => pageMetadata(content, info, (await params).view?.[0]);
export const viewport = pageViewport(content, info);

export default async function Screen({ params }) {
  return <Page template={template} info={{ name: '${template}', ...info }} content={content} view={(await params).view?.[0]} base="${route ? '/' + route : ''}" />;
}
`;
function addRoute(out, route, template, content) {
  const many = Boolean(content && content.views);
  const app = path.join(out, 'app', route, many ? '[[...view]]' : '');
  fs.mkdirSync(app, { recursive: true });
  fs.writeFileSync(path.join(app, 'page.jsx'), (many ? viewsFile : pageFile)(template, route || 'page', route));
  if (content) fs.writeFileSync(path.join(out, 'content', `${route || 'page'}.json`), JSON.stringify(content, null, 2) + '\n');
}

// ---------- install and build ----------
const run = (cmd, args, cwd, shell) => {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };
  if (fs.existsSync('/workspace')) env.npm_config_cache = env.npm_config_cache || '/workspace/.cache/npm';
  const r = spawnSync(cmd, args, { cwd, env, shell, encoding: 'utf8', maxBuffer: 1e8 });
  if (r.error) fail(`${cmd}: ${r.error.message}`);
  if (r.status) fail(`${[cmd, ...args].join(' ')} failed in ${cwd}\n${(r.stdout + '\n' + r.stderr).trim()}`);
};
function nextBuild(out) {
  const [a, b] = process.versions.node.split('.').map(Number);
  if (a < 20 || (a === 20 && b < 9)) fail(`Next.js needs Node 20.9 or later. Found ${process.version}`);
  const next = path.join(out, 'node_modules', 'next', 'dist', 'bin', 'next'), t0 = Date.now();
  let install = 0;
  if (!fs.existsSync(next)) { console.log('Installing packages...'); run(`${o.pm || 'npm'} install --no-audit --no-fund`, [], out, true); install = Date.now() - t0; }
  const t1 = Date.now();
  run(process.execPath, [next, 'build'], out);
  return { install_s: Math.round(install / 100) / 10, build_s: Math.round((Date.now() - t1) / 100) / 10 };
}
// Compressed size (gzip) of what a current browser downloads besides fonts and images.
function inspect(site, html) {
  const src = read(html), issues = [], base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const ids = new Set([...src.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const h of new Set([...src.matchAll(/href="#([^"]*)"/g)].map(m => m[1]))) if (!ids.has(h)) issues.push({ severity: 'error', type: 'broken_anchor', field: `#${h}`, detail: `No section with id "${h}" on the page. Available: ${[...ids].filter(i => !/^(f-|seal-|S:|_R)/.test(i)).join(', ')}` });
  const gz = f => zlib.gzipSync(fs.readFileSync(f)).length;
  const files = [...new Set([...src.replace(/<script[^>]*\snomodule[^>]*>/gi, '').matchAll(/(?:src|href)="([^"]*\/_next\/[^"]+?\.(?:js|css))(?:\?[^"]*)?"/g)].map(m => m[1].slice(base.length)))].map(f => path.join(site, f)).filter(f => fs.existsSync(f));
  const kb = ext => Math.round(files.filter(f => f.endsWith(ext)).reduce((s, f) => s + gz(f), 0) / 102.4) / 10;
  return { html, html_kb: Math.round(gz(html) / 102.4) / 10, css_kb: kb('.css'), js_kb: kb('.js'), issues };
}
// Every screen of a panel, or the only page of a landing.
function inspectAll(site, route, content) {
  const root = path.join(site, route), pages = (content.views || [{}]).map((v, i) => inspect(site, path.join(root, i ? v.id : '', 'index.html')));
  return { ...pages[0], html_kb: Math.max(...pages.map(p => p.html_kb)), ...(content.views && { views: pages.length }), issues: pages.flatMap(p => p.issues) };
}
const print = issues => { for (const i of issues) console.log(`      ${i.severity}: ${i.type} [${i.field}] ${i.detail}`); };
const isError = i => i.severity === 'error';

module.exports = { layoutOf, templateOf, templateNames, rulesOf, check, createProject, addTemplate, addRoute, nextBuild, inspect, inspectAll };
if (require.main === module) main();

function main() {
  if (o.init) {
    const t = templateOf(o.init), l = layoutOf(t.layout), out = path.resolve(o.out || 'landing-output');
    createProject(out); addTemplate(out, t);
    addRoute(out, '', t.name, { template: t.name, lang: 'en', colors: t.colors, ...((l.common || ['visuals']).includes('visuals') && { visuals: { background: t.background || 'none' } }), ui: l.view ? { ...UI, ...APP_UI } : UI, ...l.sample });
    console.log(`PROJECT  ${out}\nReplace every sample text in content/page.json, delete the sections without real content (and their nav links), then:\n  node build.js --project ${out}`);
    return console.log(JSON.stringify({ ok: true, project: out, content: path.join(out, 'content', 'page.json'), template: t.name, layout: l.name }));
  }
  if (o.gallery) {
    const list = o.gallery === 'all' ? templateNames() : o.gallery.split(','), ts = list.map(templateOf), out = path.resolve(o.out || 'landing-gallery');
    createProject(out);
    fs.writeFileSync(path.join(out, 'content', 'page.json'), '{ "lang": "en" }\n');
    for (const t of ts) { addTemplate(out, t); addRoute(out, t.name, t.name, layoutOf(t.layout).sample); }
    fs.writeFileSync(path.join(out, 'app', 'page.jsx'), `export default function Index() {\n  return <ul>{${JSON.stringify(list)}.map(n => <li key={n}><a href={\`${'$'}{process.env.NEXT_PUBLIC_BASE_PATH || ''}/${'$'}{n}/\`}>{n}</a></li>)}</ul>;\n}\n`);
    const time = nextBuild(out), pages = ts.map(t => ({ template: t.name, ...inspectAll(path.join(out, 'out'), t.name, layoutOf(t.layout).sample) }));
    for (const p of pages) { console.log(`${p.issues.length ? 'ERROR' : 'OK   '} ${p.template.padEnd(12)} ${p.html}${p.views ? `  ${p.views} views` : ''}  html ${p.html_kb} KB · css ${p.css_kb} KB · js ${p.js_kb} KB (gzip)`); print(p.issues); }
    const ok = !pages.some(p => p.issues.some(isError));
    console.log(JSON.stringify({ ok, site: path.join(out, 'out'), ...time, pages }));
    process.exit(ok ? 0 : 2);
  }
  if (!o.project) fail('Pass --list, --fields <layout>, --init <template>, --project <dir> or --gallery <all|a,b>');

  const out = path.resolve(o.project), file = path.join(out, 'content', 'page.json');
  if (!fs.existsSync(path.join(out, 'package.json'))) fail(`${out} has no project. Create it with --init <template> --out ${out}`);
  let cfg; try { cfg = JSON.parse(read(file)); } catch (e) { fail(`Cannot read ${file}: ${e.message}`); }
  if (o.use) {
    const t = templateOf(o.use), was = templateOf(cfg.template);
    if (t.layout !== was.layout) fail(`"${t.name}" belongs to the "${t.layout}" layout and this content was written for "${was.layout}". Create another project with --init ${t.name}`);
    const kept = addTemplate(out, t);
    // Colors and background follow the new template only if they were still the defaults of the previous one.
    if (JSON.stringify(cfg.colors) === JSON.stringify(was.colors)) cfg.colors = t.colors;
    if (cfg.visuals && cfg.visuals.background === (was.background || 'none')) cfg.visuals.background = t.background || 'none';
    cfg.template = t.name; addRoute(out, '', t.name, cfg);
    console.log(`TEMPLATE  ${t.name}${kept ? ' (it was already in the project and was not overwritten)' : ''}`);
  }
  if (!cfg.template) fail(`${file} has no "template"`);
  const own = path.join(out, 'templates', cfg.template, 'template.json');
  if (!fs.existsSync(own)) fail(`${own} does not exist. Add the template with --use ${cfg.template}`);
  const info = JSON.parse(read(own)), issues = check(cfg, layoutOf(info.layout), path.join(out, 'public'), false);
  const { adjusted } = tokens({ ...info.colors, ...Object.fromEntries(Object.entries(cfg.colors || {}).filter(([, v]) => HEX.test(v))) });
  const result = { ok: true, project: out, template: cfg.template, layout: info.layout, adjusted, issues };
  if (issues.some(isError) || o['check-only']) {
    result.ok = !issues.some(isError);
    console.log(`${result.ok ? 'OK   ' : 'ERROR'} content of ${file}`); print(issues);
    if (!result.ok) console.log('Nothing was built. Fix the errors and run it again.');
    console.log(JSON.stringify(result)); process.exit(result.ok ? 0 : 2);
  }
  Object.assign(result, nextBuild(out));
  const page = inspectAll(path.join(out, 'out'), '', cfg);
  issues.push(...page.issues); result.ok = !issues.some(isError);
  Object.assign(result, { site: path.join(out, 'out'), html_kb: page.html_kb, css_kb: page.css_kb, js_kb: page.js_kb });
  console.log(`${result.ok ? 'OK   ' : 'ERROR'} ${cfg.template}  ${result.site}  html ${page.html_kb} KB · css ${page.css_kb} KB · js ${page.js_kb} KB (gzip) · build ${result.build_s} s`); print(issues);
  console.log(JSON.stringify(result));
  process.exit(result.ok ? 0 : 2);
}
