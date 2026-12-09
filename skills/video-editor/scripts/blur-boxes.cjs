#!/usr/bin/env node
// Find sensitive text (keys, tokens, webhook URLs) on screen and hide it with `blur` overlays.
//
//   scan:  node blur-boxes.cjs scan  PROJECT_DIR --from=SRC_S --to=SRC_S --match=REGEX [--step=0.5] [--pad=0.8] [--gap=2] [--apply]
//   check: node blur-boxes.cjs check PROJECT_DIR --match=REGEX
//
// scan  extracts frames of the full-resolution source (public/<edit.source>) every --step seconds between
//       --from and --to (SOURCE seconds), reads them with Windows OCR (ocr-text.ps1), keeps the lines whose text,
//       with spaces removed, matches --match (case-insensitive), follows each match over time (scrolling included)
//       and prints blur items for edit.js. With --apply they are inserted at the START of `overlays`, so every
//       card drawn later stays sharp on top of the blur; a copy of edit.js goes to src/edit-history/ first.
// check renders one still per blur item (its middle frame, scale 0.5) and reads it with the same OCR.
//       Exit 0 = the text is no longer readable anywhere; exit 2 = still readable (the line and box are printed).
//
// Windows only (Windows.Media.Ocr). Text goes to stderr, JSON to stdout. Work files: <WORK_DIR>/blur/.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const {pathToFileURL} = require("node:url");

const args = process.argv.slice(2);
const mode = args[0];
const projectArg = args[1];
const opt = (name, fallback) => { const a = args.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : fallback; };
const flag = (name) => args.includes(`--${name}`);
const USAGE = "Usage: node blur-boxes.cjs scan PROJECT_DIR --from=S --to=S --match=REGEX [--step=0.5] [--pad=0.8] [--gap=2] [--apply]\n       node blur-boxes.cjs check PROJECT_DIR --match=REGEX";
const loadDefault = (file) => vm.runInNewContext("(" + fs.readFileSync(file, "utf8").replace(/^\s*export\s+default\s+/m, "").replace(/;\s*$/, "") + ")", {}, {filename: file});
const r2 = (n) => Math.round(n * 100) / 100;
const log = (s) => process.stderr.write(s + "\n");

// Runs ocr-text.ps1 on a list of PNGs; returns [{file, lines:[{text, x, y, w, h}]}]. Errors surface verbatim.
const ocr = (files) => {
  if (process.platform !== "win32") throw new Error("ocr-text.ps1 needs Windows (Windows.Media.Ocr); no OCR fallback is verified on this platform");
  const out = execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(__dirname, "ocr-text.ps1"), ...files],
    {encoding: "utf8", maxBuffer: 64 * 1024 * 1024});
  return out.split(/\r?\n/).map((l) => l.trim().replace(/^\uFEFF/, "")).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
};
const matcher = (source) => { const re = new RegExp(source, "i"); return (text) => re.test(text.replace(/\s+/g, "")); };
const overlapX = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w;
const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return {x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y}; };
const padBox = (b, pad) => { const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad); return {x: r2(x), y: r2(y), w: r2(Math.min(100, b.x + b.w + pad) - x), h: r2(Math.min(100, b.y + b.h + pad) - y)}; };

function scan(project, plan) {
  const from = Number(opt("from")), to = Number(opt("to")), step = Number(opt("step", "0.5")), pad = Number(opt("pad", "0.8")), gap = Number(opt("gap", "2"));
  const match = opt("match");
  if (!(to > from) || !match || !(step > 0)) throw new Error(USAGE);
  const isMatch = matcher(match);
  const source = path.join(project, "public", plan.source);
  if (!fs.existsSync(source)) throw new Error(`Source not found: ${source}`);
  const dir = path.join(path.dirname(project), "blur", `${from}-${to}`);
  fs.mkdirSync(dir, {recursive: true});

  // 1. Frames of the full-resolution source (the proxy is too small for OCR).
  const times = [];
  for (let t = from; t <= to + 1e-6; t += step) times.push(r2(t));
  const files = times.map((t) => {
    const file = path.join(dir, `f${t.toFixed(2)}.png`);
    if (!fs.existsSync(file)) execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", source, "-frames:v", "1", file]);
    return file;
  });
  // 2. OCR, keep matching lines.
  const results = ocr(files);
  // OCR splits one value into several lines ("akihook" | "live" | "b580..."): grow each match with the lines
  // on the same row that start within 2 % of its right edge (or end within 2 % of its left edge).
  const sameRow = (a, b) => Math.abs((a.y + a.h / 2) - (b.y + b.h / 2)) <= Math.max(a.h, b.h) / 2;
  const grow = (box, lines) => {
    let b = {...box}, changed = true;
    while (changed) {
      changed = false;
      for (const l of lines) {
        if (!sameRow(b, l) || (l.x >= b.x && l.x + l.w <= b.x + b.w)) continue;
        if ((l.x >= b.x + b.w - 0.5 && l.x - (b.x + b.w) <= 2) || (l.x + l.w <= b.x + 0.5 && b.x - (l.x + l.w) <= 2)) { b = union(b, l); changed = true; }
      }
    }
    return b;
  };
  const samples = times.map((t, i) => {
    const lines = results[i]?.lines ?? [];
    return {t, boxes: lines.filter((l) => isMatch(l.text)).map((l) => grow(l, lines))};
  });
  // 3. Follow each match: same row (y within its height) and overlapping x continue a track; up to --gap misses allowed.
  const tracks = [], open = [];
  for (const {t, boxes} of samples) {
    const used = new Set();
    for (const b of boxes) {
      const tr = open.find((k) => !used.has(k) && overlapX(k.last, b) && Math.abs(k.last.y - b.y) <= Math.max(1, b.h));
      if (tr) { tr.box = union(tr.box, b); tr.last = b; tr.end = t; tr.misses = 0; used.add(tr); }
      else { const k = {start: t, end: t, box: {...b}, last: b, misses: 0, text: b.text}; open.push(k); tracks.push(k); used.add(k); }
    }
    for (let i = open.length - 1; i >= 0; i--) if (!used.has(open[i]) && ++open[i].misses > gap) open.splice(i, 1);
    log(`${t.toFixed(2)} s: ${boxes.length ? boxes.map((b) => `x ${b.x}-${r2(b.x + b.w)} y ${b.y}-${r2(b.y + b.h)}`).join(" | ") : "-"}`);
  }
  // 4. Items: one step of margin on each side (the text can appear between two samples).
  const items = tracks.map((k) => ({start: r2(Math.max(0, k.start - step)), end: r2(k.end + step), box: k.box}));
  // 5. Bridges: a track that ends where another starts in the same columns is the same text scrolling; cover the path.
  //    Same column = left edge within 2 % and width within 5 %; only the nearest next track is bridged.
  const sameColumn = (a, b) => Math.abs(a.x - b.x) <= 2 && Math.abs(a.w - b.w) <= 5;
  for (const a of tracks) {
    const b = tracks.filter((k) => k !== a && k.start > a.end && k.start - a.end <= (gap + 1) * step && sameColumn(a.box, k.box))
      .sort((x, y) => x.start - y.start)[0];
    if (b) items.push({start: r2(a.end), end: r2(b.start), box: union(a.box, b.box), bridge: true});
  }
  items.sort((x, y) => x.start - y.start);
  const blur = items.map((i) => ({at: "source", start: i.start, end: i.end, type: "blur", ...padBox(i.box, pad), sfx: false}));
  log(`${samples.filter((s) => s.boxes.length).length}/${samples.length} frames matched /${match}/; ${tracks.length} track(s), ${blur.length} blur item(s)`);
  if (!blur.length) log("Nothing matched. Run ocr-text.ps1 on one frame in " + dir + " to see how OCR spells the text, then loosen --match.");
  if (flag("apply") && blur.length) {
    const editFile = path.join(project, "src", "edit.js");
    const history = path.join(project, "src", "edit-history");
    fs.mkdirSync(history, {recursive: true});
    fs.copyFileSync(editFile, path.join(history, `edit-before-blur-${Date.now()}.js`));
    plan.overlays = [...blur, ...(plan.overlays ?? [])];
    fs.writeFileSync(editFile, "export default " + JSON.stringify(plan, null, 2) + ";\n");
    log(`Applied: ${blur.length} blur item(s) inserted at the start of overlays in src/edit.js`);
  }
  return {mode: "scan", from, to, step, match, frames: samples.length, matchedFrames: samples.filter((s) => s.boxes.length).length, items: blur, applied: flag("apply") && blur.length > 0};
}

async function check(project, plan) {
  const match = opt("match");
  if (!match) throw new Error(USAGE);
  const isMatch = matcher(match);
  const {keptCaptions, resolveItem} = await import(pathToFileURL(path.join(project, "src", "timeline.mjs")).href);
  const capFile = path.join(project, "src", "captions.js");
  const captions = keptCaptions(fs.existsSync(capFile) ? loadDefault(capFile) : [], plan);
  const dir = path.join(path.dirname(project), "blur", "check");
  fs.mkdirSync(dir, {recursive: true});
  const blurs = (plan.overlays ?? []).map((o, i) => ({o, i})).filter(({o}) => o.type === "blur");
  if (!blurs.length) throw new Error("No blur overlays in src/edit.js");
  const report = [];
  for (const {o, i} of blurs) {
    const r = resolveItem(o, plan, captions);
    const frame = Math.round(((r.start + r.end) / 2) * plan.fps);
    if (!(r.end > r.start)) { report.push({overlay: i, skipped: "zero length (its source time is cut); delete this item"}); continue; }
    const file = path.join(dir, `overlay${i}-frame${frame}.png`);
    const q = (a) => (process.platform === "win32" ? `"${a}"` : a);
    execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["remotion", "still", "src/index.jsx", "EditedVideo", q(file), `--frame=${frame}`, "--scale=0.5", "--log=error"],
      {cwd: project, stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32"});
    const lines = ocr([file])[0]?.lines ?? [];
    const leaks = lines.filter((l) => isMatch(l.text));
    report.push({overlay: i, outputSeconds: r2(frame / plan.fps), frame, still: file, readable: leaks.map((l) => ({text: l.text, x: l.x, y: l.y, w: l.w, h: l.h}))});
    log(`overlays[${i}] frame ${frame} (${r2(frame / plan.fps)} s): ${leaks.length ? "STILL READABLE -> " + leaks.map((l) => `"${l.text}" at x ${l.x} y ${l.y} w ${l.w} h ${l.h}`).join(" | ") : "hidden"}`);
  }
  const leaked = report.some((x) => x.readable?.length);
  return {mode: "check", match, ok: !leaked, overlays: report};
}

(async () => {
  try {
    if (!["scan", "check"].includes(mode) || !projectArg) throw new Error(USAGE);
    const project = path.resolve(projectArg);
    const plan = loadDefault(path.join(project, "src", "edit.js"));
    const result = mode === "scan" ? scan(project, plan) : await check(project, plan);
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.mode === "check" && !result.ok ? 2 : 0);
  } catch (error) {
    console.error(error.stderr ? String(error.stderr) : error.message);
    process.exit(1);
  }
})();
