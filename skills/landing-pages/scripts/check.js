// Serves the static export (out/) on this computer, opens it in a headless Edge/Chrome at phone, tablet and desktop width, saves full screenshots and measures design problems.
// Usage: node check.js --page <project | out dir | gallery> [--out <dir>] [--only a,b] [--widths 360,768,1440] [--browser <path>] [--port 9377]
// Exit codes: 0 ok · 1 usage or browser error · 2 design errors.
// No npm packages; Node 22+ (native WebSocket and fetch). Without Node 22 use check.py.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const http = require('http');

const fail = m => { console.error('ERROR:', m); console.log(JSON.stringify({ ok: false, error: m })); process.exit(1); };
if (typeof WebSocket === 'undefined') fail(`Node 22+ is required (native WebSocket). Found ${process.version}. Use check.py instead`);
const o = { widths: '360,768,1440', port: '9377' };
for (let a = process.argv.slice(2), i = 0; i < a.length; i += 2) {
  const k = a[i].replace(/^--/, '');
  if (!['page', 'out', 'only', 'widths', 'browser', 'port'].includes(k) || a[i + 1] === undefined) fail(`Bad argument "${a[i]}"`);
  o[k] = a[i + 1];
}
if (!o.page) fail('Pass --page <dir>');
const given = path.resolve(o.page), root = fs.existsSync(path.join(given, 'out', 'index.html')) ? path.join(given, 'out') : given;
const has = d => fs.existsSync(path.join(d, 'index.html'));
if (!has(root)) fail(`No index.html in ${root}. Run build.js --project first`);
// A landing is the index itself, a panel adds one folder per view, and the index of a gallery is only a list of links.
const folders = (d, p) => fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory() && !/^(_|404)/.test(e.name)).flatMap(e => [...(has(path.join(d, e.name)) ? [p + e.name] : []), ...folders(path.join(d, e.name), `${p}${e.name}/`)]);
const isPage = fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('page-root');
const pages = [...(isPage ? [''] : []), ...folders(root, '').sort()].filter(r => !o.only || o.only.split(',').some(n => n === (r || 'page') || r.startsWith(n + '/')));
if (!pages.length) fail(`No page matches --only ${o.only}`);
const out = path.resolve(o.out || path.join(root, '..', 'check'));
const prefix = process.env.NEXT_PUBLIC_BASE_PATH || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const server = http.createServer((q, s) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0]).slice(prefix.length));
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
});
fs.mkdirSync(out, { recursive: true });
const HEIGHT = { 360: 780, 768: 1024, 1440: 900 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const base = `http://127.0.0.1:${o.port}`;
const alive = async () => { try { return (await fetch(base + '/json/version')).ok; } catch { return false; } };

function candidates() {
  if (o.browser) return [o.browser];
  if (process.platform === 'win32') return [...new Set([process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA, 'C:\\Program Files (x86)', 'C:\\Program Files'])].filter(Boolean).flatMap(d => [path.join(d, 'Microsoft/Edge/Application/msedge.exe'), path.join(d, 'Google/Chrome/Application/chrome.exe')]).filter(f => fs.existsSync(f));
  if (process.platform === 'darwin') return ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].filter(f => fs.existsSync(f));
  return ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'];
}

(async () => {
  const t0 = Date.now();
  if (await alive()) fail(`Port ${o.port} is already in use. Pass another --port`);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'landing-check-'));
  const flags = ['--headless=new', `--remote-debugging-port=${o.port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--disable-gpu', '--force-color-profile=srgb', 'about:blank'];
  if (process.platform === 'linux') flags.unshift('--no-sandbox', '--disable-dev-shm-usage');
  const list = candidates(), errors = [];
  let child;
  for (const cmd of list) {
    child = spawn(cmd, flags, { stdio: 'ignore' });
    let dead = false; child.on('error', e => { dead = true; errors.push(e.message); });
    for (let i = 0; i < 50 && !dead && !(await alive()); i++) await sleep(200);
    if (await alive()) break;
    child.kill(); child = null;
  }
  if (!child) fail(`No browser started. Tried: ${list.join(', ') || 'none found'}. ${errors.join('; ')} Pass --browser <path>`);

  const ws = new WebSocket((await (await fetch(base + '/json/version')).json()).webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('Could not connect to the browser')); });
  let id = 0; const wait = new Map(), events = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (w) { if (m.error) w[1](new Error(m.error.message)); else w[0](m.result); } } else events.forEach(f => f(m)); };
  // A browser can lose an answer in a long run. Without a limit the check would wait forever.
  const LIMIT = 45000, stalled = what => Object.assign(new Error(`The browser did not answer in ${LIMIT / 1000} s (${what})`), { stalled: true });
  const limit = (promise, what, ms = LIMIT) => { let t; return Promise.race([promise, new Promise((r, j) => { t = setTimeout(() => j(stalled(what)), ms); })]).finally(() => clearTimeout(t)); };
  const send = (method, params = {}, sessionId, ms) => limit(new Promise((r, j) => { wait.set(++id, [r, j]); ws.send(JSON.stringify({ id, method, params, sessionId })); }), method, ms);

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const site = `http://127.0.0.1:${server.address().port}${prefix}/`;
  const audit = fs.readFileSync(path.join(__dirname, 'audit.js'), 'utf8'), report = [];
  try {
    let sessionId;
    const S = (m, p) => send(m, p, sessionId);
    const openTab = async () => {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
      await S('Page.enable'); await S('Runtime.enable'); await S('Network.enable');
    };
    await openTab();
    const js = async expression => {
      const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const photo = async clip => `data:image/png;base64,${(await S('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 1 } })).data}`;
    const view = async (page, w) => {
      events.length = 0;
      await S('Emulation.setDeviceMetricsOverride', { width: w, height: HEIGHT[w] || 900, deviceScaleFactor: 1, mobile: false });
      const loaded = new Promise(r => events.push(m => m.sessionId === sessionId && m.method === 'Page.loadEventFired' && r()));
      const broken = new Set();
      events.push(m => {
        if (m.sessionId !== sessionId) return;
        if (m.method === 'Runtime.exceptionThrown') broken.add((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
        if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) broken.add(`${m.params.response.status} ${m.params.response.url}`);
      });
      await S('Page.navigate', { url: site + (page && page + '/') });
      await limit(loaded, 'page load'); await sleep(120);
      const r = await js(audit), label = page.replace(/\//g, '-') || 'page';
      for (const [ms, only] of [[0, false], [4000, true], [9000, true]]) {
        const clip = await js(`__landing.freeze(${ms}, ${only})`);
        if (clip) await js(`__landing.measure(${JSON.stringify(await photo(clip))})`);
      }
      const contrast = await js('__landing.finish()'), file = path.join(out, `${label}-${w}.png`);
      events.length = 0;
      fs.writeFileSync(file, Buffer.from((await photo({ x: 0, y: 0, width: w, height: Math.min(r.height, 16000) })).split(',')[1], 'base64'));
      const issues = [...[...broken].map(detail => ({ severity: 'error', type: 'page_error', where: 'page', detail })), ...r.issues, ...contrast.issues];
      report.push({ page: label, ...r, min_contrast: contrast.min_contrast, issues, screenshot: file });
    };
    // One retry in a new tab. If it stalls again, the error names the page.
    for (const page of pages) for (const w of o.widths.split(',').map(Number)) {
      try { await view(page, w); } catch (e) {
        if (!e.stalled) throw e;
        console.error(`${page || 'page'} ${w}px: ${e.message}. Trying again in a new tab`);
        await openTab();
        await view(page, w).catch(x => { throw new Error(`${page || 'page'} ${w}px: ${x.message}`); });
      }
    }
  } finally {
    server.close(); server.closeAllConnections();
    await send('Browser.close', {}, undefined, 3000).catch(() => {}); ws.close(); await sleep(300); child.kill();
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser may still hold a file in the temp folder */ }
  }
  for (const p of report) {
    const e = p.issues.filter(i => i.severity === 'error').length;
    console.log(`${e ? 'ERROR' : p.issues.length ? 'WARN ' : 'OK   '} ${p.page} ${p.width}px  min contrast ${p.min_contrast}:1  ${p.screenshot}`);
    for (const i of p.issues) console.log(`      ${i.severity}: ${i.type} [${i.where}] ${i.detail}`);
  }
  const ok = !report.some(p => p.issues.some(i => i.severity === 'error'));
  const result = { ok, seconds: Math.round((Date.now() - t0) / 100) / 10, pages: report };
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ ok, seconds: result.seconds, checked: report.length, errors: report.reduce((s, p) => s + p.issues.filter(i => i.severity === 'error').length, 0), warnings: report.reduce((s, p) => s + p.issues.filter(i => i.severity !== 'error').length, 0), report: path.join(out, 'report.json') }));
  process.exit(ok ? 0 : 2);
})().catch(e => fail(e.message));
