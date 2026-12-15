// Shared helpers: arguments, headless browser start/stop and a minimal CDP client (native WebSocket, Node 22+).
const path = require('path');
const { spawn } = require('child_process');

// Only the browser control needs Node 22; building the HTML (--html-only, used by export.py) runs on Node 18+.
function requireNode22() {
  if (typeof WebSocket === 'undefined' || typeof fetch === 'undefined') {
    console.error(`Node 22+ is required to drive the browser (native WebSocket and fetch). Found ${process.version}. Use --html-only with scripts/export.py (Playwright) instead.`);
    process.exit(1);
  }
}

function args(defaults) {
  const out = { ...defaults };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) continue;
    const k = a[i].slice(2), nx = a[i + 1];
    if (nx === undefined || nx.startsWith('--')) out[k] = true;
    else { out[k] = nx; i++; }
  }
  return out;
}

const fileUrl = p => 'file:///' + path.resolve(p).replace(/\\/g, '/');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const alive = async port => { try { return (await fetch(`http://127.0.0.1:${port}/json/version`)).ok; } catch { return false; } };

// Starts a headless Edge/Chrome on the port unless one already answers. Returns { started, browser }.
async function ensureBrowser(port, browser) {
  requireNode22();
  if (await alive(port)) return { started: false, browser: 'existing' };
  const profile = path.join(__dirname, '..', '.cache', 'browser-profile');
  const flags = ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-gpu', '--force-color-profile=srgb', 'about:blank'];
  if (process.platform === 'linux') flags.unshift('--no-sandbox', '--disable-dev-shm-usage');
  const candidates = browser ? [browser]
    : process.platform === 'win32' ? ['msedge', 'chrome']
    : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'];
  for (const cmd of candidates) {
    // On Windows, "start" resolves App Paths entries such as msedge, which are usually not on PATH.
    const child = process.platform === 'win32'
      ? spawn('cmd', ['/c', 'start', '""', cmd, ...flags], { detached: true, stdio: 'ignore' })
      : spawn(cmd, flags, { detached: true, stdio: 'ignore' });
    child.on('error', () => {});
    child.unref();
    for (const t0 = Date.now(); Date.now() - t0 < 10000;) { if (await alive(port)) return { started: true, browser: path.basename(cmd) }; await sleep(300); }
  }
  throw new Error(`No browser answered on port ${port}. Tried: ${candidates.join(', ')}. Pass --browser <path>.`);
}

async function connect(port) {
  const ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error(`Could not connect to the browser on port ${port}`)); });
  let mid = 0; const pend = new Map(); const listeners = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.j(new Error(JSON.stringify(m.error))) : p.r(m.result); }
    else if (m.method) listeners.forEach(l => l(m));
  };
  const send = (method, params = {}, sessionId) => new Promise((r, j) => {
    const id = ++mid; pend.set(id, { r, j }); ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  return { ws, send, listeners, close: () => ws.close() };
}

// Opens a tab at w x h (deviceScaleFactor = scale) and returns { S, ev, errors, close }. errors collects JS errors.
async function openPage(cdp, url, w, h, scale) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => cdp.send(m, p, sessionId);
  const errors = [];
  cdp.listeners.push(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.description || a.value).join(' '));
  });
  await S('Page.enable');
  await S('Runtime.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false });
  await S('Page.navigate', { url });
  const ev = async expr => {
    const r = await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  return { S, ev, errors, close: () => cdp.send('Target.closeTarget', { targetId }) };
}

module.exports = { args, fileUrl, sleep, ensureBrowser, connect, openPage };
