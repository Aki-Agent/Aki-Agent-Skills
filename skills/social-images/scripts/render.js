// Renders social media images from a premade template and a JSON config: one PNG per format plus a QA report.
// Usage:
//   node render.js --config <post.json> [--format square|portrait|story|landscape|a,b|all] [--network instagram,x]
//                  [--out <dir>] [--name <base>] [--image-format png|jpg|both] [--quality 92]
//   node render.js --template <name|all> [--format ...] [--out <dir>]      (the template's sample content)
//   node render.js --list                                                  (templates, fields and default colors)
// Options: --scale 1|2|3 (pixel density, default 1) · --port 9334 · --browser <path> · --keep-browser
//          --strict (warnings also fail) · --html-only (build the HTML, no PNG)
// Exit codes: 0 ok · 1 usage, input or browser error · 2 QA errors (the PNG is still written so it can be inspected).
const fs = require('fs'), path = require('path');
const { args, fileUrl, sleep, ensureBrowser, connect, openPage } = require('./lib');

const SKILL = path.join(__dirname, '..');
const TPL_DIR = path.join(SKILL, 'templates');
const { formats: FORMATS, networks: NETWORKS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'formats.json'), 'utf8'));
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
const o = args({ port: 9334, scale: 1, out: 'social-output', 'image-format': 'png', quality: 92 });
const fail = (m, code = 1) => { console.error('ERROR:', m); console.log(JSON.stringify({ ok: false, error: m })); process.exit(code); };

const templates = () => fs.readdirSync(TPL_DIR).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)).sort();
const meta = name => {
  const html = fs.readFileSync(path.join(TPL_DIR, name + '.html'), 'utf8');
  const m = html.match(/<script type="application\/json" id="template-meta">([\s\S]*?)<\/script>/);
  const t = html.match(/:root\{--primary:(#[0-9a-f]{6});--secondary:(#[0-9a-f]{6});--tertiary:(#[0-9a-f]{6})/i);
  let info = {};
  try { info = m ? JSON.parse(m[1]) : {}; } catch (e) { fail(`Invalid template-meta in ${name}.html: ${e.message}`); }
  return { name, ...info, default_colors: t ? { primary: t[1], secondary: t[2], tertiary: t[3] } : null };
};

if (o.list) {
  const all = templates().map(meta);
  for (const t of all) console.log(`${t.name.padEnd(18)} ${t.look || ''}\n${''.padEnd(18)} fields: ${(t.fields || []).join(', ')}${t.lists ? ' · lists: ' + Object.entries(t.lists).map(([k, v]) => `${k} (${v})`).join(', ') : ''} · images: ${Object.entries(t.images || {}).map(([k, v]) => `${k} (${v})`).join(', ') || 'none'}\n${''.padEnd(18)} colors: ${Object.values(t.default_colors || {}).join(' / ')}`);
  console.log(JSON.stringify({ ok: true, templates: all }));
  process.exit(0);
}

// Inputs: a config file, or a template name for its sample content.
let jobs = [];
if (o.config) {
  const cfgPath = path.resolve(String(o.config));
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch (e) { fail(`Cannot read config ${o.config}: ${e.message}`); }
  if (!cfg.template) fail('The config has no "template"');
  jobs.push({ template: String(cfg.template), cfg, base: path.dirname(cfgPath), name: String(o.name || path.basename(cfgPath, path.extname(cfgPath))) });
} else if (o.template) {
  const list = o.template === 'all' ? templates() : String(o.template).split(',');
  jobs = list.map(t => ({ template: t, cfg: {}, base: process.cwd(), name: list.length > 1 || !o.name ? t : String(o.name) }));
} else fail('Pass --config <post.json>, --template <name|all> or --list');

for (const j of jobs) if (!fs.existsSync(path.join(TPL_DIR, j.template + '.html'))) fail(`Unknown template "${j.template}". Available: ${templates().join(', ')}`);
const scale = +o.scale;
if (![1, 2, 3].includes(scale)) fail(`--scale must be 1, 2 or 3, got ${o.scale}`);
const imageFormat = String(o['image-format']), quality = +o.quality;
if (!['png', 'jpg', 'both'].includes(imageFormat)) fail(`--image-format must be png, jpg or both, got ${imageFormat}`);
if (!(quality >= 1 && quality <= 100)) fail(`--quality must be 1-100, got ${o.quality}`);

// --format wins over --network; then the config's "format", then its "network"; default square.
const formatsOf = cfg => {
  const net = !o.format && (o.network || (!cfg.format && cfg.network));
  if (net) {
    const list = (Array.isArray(net) ? net : String(net).split(',')).flatMap(n => {
      if (!NETWORKS[n]) fail(`Unknown network "${n}". Use: ${Object.keys(NETWORKS).join(', ')}`);
      return NETWORKS[n];
    });
    return [...new Set(list)];
  }
  let f = o.format || cfg.format || 'square';
  if (f === 'all') f = Object.keys(FORMATS);
  f = Array.isArray(f) ? f : String(f).split(',');
  for (const x of f) if (!FORMATS[x]) fail(`Unknown format "${x}". Use: ${Object.keys(FORMATS).join(', ')}, all`);
  return [...new Set(f)];
};

// Embeds images as data URIs so the output HTML is self-contained. Remote URLs are rejected: download them first.
function embedImages(images, base) {
  const out = {};
  for (const [k, v] of Object.entries(images || {})) {
    if (!v) { out[k] = v; continue; }
    const s = String(v);
    if (s.startsWith('data:')) { out[k] = s; continue; }
    if (/^https?:/i.test(s)) fail(`images.${k} is a URL; download it and pass the local file path`);
    const p = path.resolve(base, s), mime = MIME[path.extname(p).toLowerCase()];
    if (!mime) fail(`images.${k}: unsupported format ${path.extname(p)} (use ${Object.keys(MIME).join(' ')})`);
    let data;
    try { data = fs.readFileSync(p); } catch (e) { fail(`images.${k}: ${e.message}`); }
    out[k] = `data:${mime};base64,${data.toString('base64')}`;
  }
  return out;
}

// Width and height from the SOF marker of a JPEG.
function jpegSize(b) {
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return null;
}

function build(job) {
  let html = fs.readFileSync(path.join(TPL_DIR, job.template + '.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'base.css'), 'utf8').replace(/url\(\.\.\/fonts\/([^)]+)\)/g,
    (_, f) => `url(data:font/ttf;base64,${fs.readFileSync(path.join(SKILL, 'fonts', f)).toString('base64')})`);
  const engine = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
  const link = '<link rel="stylesheet" href="../scripts/base.css">', script = '<script src="../scripts/engine.js"></script>';
  if (!html.includes(link) || !html.includes(script)) fail(`${job.template}.html does not load ../scripts/base.css and ../scripts/engine.js`);
  const cfg = { ...job.cfg, images: embedImages(job.cfg.images, job.base) };
  delete cfg.template;
  const json = JSON.stringify(cfg).replace(/</g, '\\u003c');
  html = html.replace(link, () => `<style>\n${css}</style>`)
    .replace(script, () => `<script>window.SOCIAL_CONFIG=${json};</script>\n<script>\n${engine}</script>`);
  if (job.cfg.title) html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${String(job.cfg.title).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>`);
  return html;
}

(async () => {
  const outDir = path.resolve(String(o.out));
  fs.mkdirSync(outDir, { recursive: true });
  const built = jobs.map(j => {
    const file = path.join(outDir, j.name + '.html');
    fs.writeFileSync(file, build(j));
    return { ...j, html: file, formats: formatsOf(j.cfg) };
  });
  if (o['html-only']) {
    for (const b of built) console.log(`HTML  ${b.html}`);
    // export.py reads "jobs": the resolved formats keep --format/--network rules in one place.
    console.log(JSON.stringify({ ok: true, html: built.map(b => b.html), jobs: built.map(b => ({ template: b.template, name: b.name, html: b.html, formats: b.formats.map(f => ({ name: f, width: FORMATS[f][0], height: FORMATS[f][1] })) })) }));
    return;
  }

  const t0 = Date.now();
  let br;
  try { br = await ensureBrowser(+o.port, o.browser); } catch (e) { fail(e.message); }
  const cdp = await connect(+o.port);
  const results = [];
  try {
    for (const b of built) for (const f of b.formats) {
      const [W, H] = FORMATS[f];
      const page = await openPage(cdp, fileUrl(b.html) + `#format=${f}&render`, W, H, scale);
      let ready = false;
      for (const s = Date.now(); Date.now() - s < 20000;) {
        try { if (await page.ev('window.__ready === true')) { ready = true; break; } } catch { /* page still navigating */ }
        await sleep(100);
      }
      const qa = ready ? await page.ev('window.__qa') : { issues: [{ severity: 'error', type: 'timeout', field: null, detail: 'The engine did not finish in 20 s' }] };
      for (const e of page.errors) qa.issues.push({ severity: 'error', type: 'js_error', field: null, detail: e });
      const capture = () => page.S('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 }, captureBeyondViewport: false });
      const shot = await capture();
      const jpgShot = imageFormat !== 'png' ? await page.S('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: W, height: H, scale: 1 }, captureBeyondViewport: false }) : null;
      let contrast = [];
      if (ready) {
        // Second capture without text: measures each text color against the real pixels under it.
        await page.ev('window.__notext(true)');
        const bare = await capture();
        const c = await page.ev(`window.__contrast("data:image/png;base64,${bare.data}", ${scale})`);
        contrast = c.report; qa.issues.push(...c.issues);
      }
      await page.close();
      const png = Buffer.from(shot.data, 'base64');
      const files = [];
      const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
      if (w !== W * scale || h !== H * scale) qa.issues.push({ severity: 'error', type: 'bad_size', field: null, detail: `PNG is ${w}x${h}, expected ${W * scale}x${H * scale}` });
      const file = path.join(outDir, `${b.name}-${f}.png`);
      if (imageFormat !== 'jpg') { fs.writeFileSync(file, png); files.push(file); }
      if (imageFormat !== 'png') {
        const jpg = Buffer.from(jpgShot.data, 'base64'), d = jpegSize(jpg), jf = file.replace(/\.png$/, '.jpg');
        if (!d || d[0] !== W * scale || d[1] !== H * scale) qa.issues.push({ severity: 'error', type: 'bad_size', field: null, detail: `JPG is ${d ? d.join('x') : 'unreadable'}, expected ${W * scale}x${H * scale}` });
        fs.writeFileSync(jf, jpg); files.push(jf);
      }
      const errors = qa.issues.filter(i => i.severity === 'error'), warnings = qa.issues.filter(i => i.severity !== 'error');
      results.push({ template: b.template, format: f, files, html: b.html, width: w, height: h, bytes: png.length, ok: !errors.length && (!o.strict || !warnings.length), fitted: qa.fitted || [], contrast, layout: qa.layout || [], colors: qa.colors, issues: qa.issues });
      const tag = errors.length ? 'ERROR' : warnings.length ? 'WARN ' : 'OK   ';
      const fit = (qa.fitted || []).map(x => `${x.field} ${x.scale}`).join(', ');
      console.log(`${tag} ${b.template.padEnd(17)} ${f.padEnd(9)} ${w}x${h}  ${files.map(x => path.relative(process.cwd(), x)).join(' ')}${fit ? `  (shrunk: ${fit})` : ''}`);
      for (const i of qa.issues) console.log(`      ${i.severity}: ${i.type}${i.field ? ` [${i.field}]` : ''} ${i.detail}`);
    }
  } finally {
    // Close only the browser this run started; never the user's own windows. Browser.close sends no reply.
    if (br.started && !o['keep-browser']) { cdp.ws.send(JSON.stringify({ id: 1e9, method: 'Browser.close' })); await sleep(500); }
    cdp.close();
  }
  const ok = results.every(r => r.ok);
  const seconds = +((Date.now() - t0) / 1000).toFixed(1);
  console.log(`${results.length} image(s) in ${seconds} s · ${ok ? 'no QA errors' : 'QA errors: fix them, re-render and look at the PNG again'}`);
  const report = { ok, seconds, scale, browser: br.browser, results };
  fs.writeFileSync(path.join(outDir, `${built.length === 1 ? built[0].name : 'render'}.report.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  process.exit(ok ? 0 : 2);
})().catch(e => fail(e.stack || e.message));
