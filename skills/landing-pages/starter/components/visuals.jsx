// Shared visual library: moving backgrounds, dividers, ornaments, scenes, seal, ticker and reveal.
// Everything is SVG and CSS in the brand colors, decorative (aria-hidden) and without client JavaScript.
// The styles and the animations are in styles/visuals.css.

const r1 = n => Math.round(n * 10) / 10;
// Repeatable pseudo-random numbers: the static build and the browser draw the same picture.
const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------- Backdrops: the moving background of a section ---------- */

const wave = (y, amp, period) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 2880; x += period) d += `q${period / 4} ${-amp} ${period / 2} 0t${period / 2} 0`;
  return `${d}V400H0Z`;
};
const line = (y, amp, period) => { let d = `M-200 ${y}`; for (let x = -200; x < 1700; x += period) d += `q${period / 4} ${-amp} ${period / 2} 0t${period / 2} 0`; return d; };
const contour = (radius, k) => {
  const pts = times(40, i => {
    const a = (i / 40) * Math.PI * 2, r = radius * (1 + 0.2 * Math.sin(2 * a + k * 0.16) + 0.1 * Math.sin(3 * a - k * 0.24) + 0.04 * Math.cos(5 * a));
    return [r1(500 + r * Math.cos(a) * 1.35), r1(400 + r * Math.sin(a))];
  });
  const mid = (p, q) => `${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`;
  return `M${mid(pts[39], pts[0])}${pts.map((p, i) => `Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % 40])}`).join('')}Z`;
};
const TILES = [
  <path key="0" d="M0 0h100v100A100 100 0 0 1 0 0z" />, <circle key="1" cx="50" cy="50" r="50" />, <path key="2" d="M0 0h100L0 100z" />,
  <path key="3" d="M0 50a50 50 0 0 1 100 0z M0 100a50 50 0 0 1 100 0z" />, <path key="4" d="M50 0a50 50 0 0 1 0 100z M0 0a50 50 0 0 1 0 100z" />,
  <path key="5" fillRule="evenodd" d="M50 0a50 50 0 1 0 0 100a50 50 0 1 0 0-100zm0 28a22 22 0 1 1 0 44a22 22 0 1 1 0-44z" />,
];
const BITS = [
  <circle key="0" cx="20" cy="20" r="15" />, <rect key="1" x="7" y="7" width="26" height="26" />, <path key="2" d="M20 4l17 31H3z" />, <path key="3" d="M2 28a18 18 0 0 1 36 0z" />,
  <path key="4" className="bit-line" d="M3 24q6-12 11 0t11 0 11 0" />, <path key="5" d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" />,
];

const BACKDROPS = {
  aurora: () => <><i /><i /><i /></>,
  grid: () => <><i /><b><i /><i /></b></>,
  dots: () => <><i /><b><i /><i /></b></>,
  rays: () => <i />,
  beams: () => times(6, i => <i key={i} />),
  pulse: () => times(5, i => <i key={i} />),
  waves: () => times(3, i => <svg key={i} viewBox="0 0 2880 400" preserveAspectRatio="none"><path d={wave(150 + i * 70, [60, 44, 34][i], [1440, 720, 960][i])} /></svg>),
  threads: () => <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">{times(14, i => <path key={i} d={line(180 + i * 34, 90 + Math.sin(i / 2) * 46, 820)} style={{ animationDelay: `${-i * 0.9}s` }} />)}</svg>,
  orbits: () => (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
      {[150, 250, 350, 450].map((r, i) => (
        <g key={r}><circle className="path" cx="500" cy="500" r={r} /><g className="spin" style={{ animationDuration: `${26 + i * 13}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}><circle className={`body-${i}`} cx={500 + r} cy="500" r={[13, 22, 9, 30][i]} />{i % 2 === 1 && <circle className="body-0" cx={500 - r * 0.6} cy={500 + r * 0.8} r="8" />}</g></g>
      ))}
    </svg>
  ),
  contours: () => <svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice"><g>{times(15, i => <path key={i} d={contour(30 + i * 42, i)} />)}</g></svg>,
  tiles: () => {
    const rnd = seeded(77);
    return (
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        {times(96, i => {
          const kind = Math.floor(rnd() * 6), ink = Math.floor(rnd() * 4), turn = Math.floor(rnd() * 4) * 90, moves = rnd() < 0.3;
          return <g key={i} transform={`translate(${(i % 12) * 100} ${Math.floor(i / 12) * 100}) rotate(${turn} 50 50)`}><rect width="100.500" height="100.500" className={`t-bg${ink}`} /><g className={moves ? `turn ink-${ink}` : `ink-${ink}`} style={moves ? { animationDelay: `${-r1(rnd() * 14)}s` } : undefined}>{TILES[kind]}</g></g>;
        })}
      </svg>
    );
  },
  confetti: () => {
    const rnd = seeded(41);
    return times(34, i => {
      const x = ((i % 9) + rnd() * 0.8) * 11.2, y = (Math.floor(i / 9) + rnd() * 0.8) * 25, s = 16 + rnd() * 30;
      return <svg key={i} viewBox="0 0 40 40" className={`bit-${i % 3}`} style={{ left: `${r1(x)}%`, top: `${r1(y)}%`, width: `${r1(s)}px`, animationDelay: `${-r1(rnd() * 12)}s`, animationDuration: `${r1(9 + rnd() * 9)}s` }}>{BITS[(i * 5 + Math.floor(rnd() * 3)) % 6]}</svg>;
    });
  },
};
export const BACKDROP_NAMES = Object.keys(BACKDROPS);

// First child of a section. calm = where the text is, so the drawing fades there: "left", "center", "bottom" or "none".
// strong = full color. Use it only when the text does not sit on the drawing.
export function Backdrop({ name, calm = 'none', strong = false }) {
  const draw = BACKDROPS[name];
  return draw ? <div className={`bg bg-${name} calm-${calm}${strong ? ' bg-strong' : ''}`} aria-hidden="true" data-moves="">{draw()}</div> : null;
}

/* ---------- Divider: the edge between two sections ---------- */

const EDGES = {
  wave: 'M0 60C240 120 480 0 720 50S1200 110 1440 40V121H0Z',
  curve: 'M0 121Q720-60 1440 121Z',
  slant: 'M0 110L1440 0V121H0Z',
  scallop: `M0 121V60${times(18, () => 'a40 40 0 0 1 80 0').join('')}V121Z`,
  zigzag: `M0 121V70${times(24, () => 'l30-50 30 50').join('')}V121Z`,
  steps: 'M0 121V90H240V60H480V30H720V0H960V30H1200V60H1440V121Z',
  torn: 'M0 121V62l70-14 58 18 84-30 66 22 92-12 74 26 88-34 70 16 96-8 62 24 88-28 78 18 84-22 66 26 92-20 70 14 98-24 104 20V121Z',
};
// Last child of a section with position: relative. "to" is the background of the next section.
export function Divider({ kind = 'wave', to = 'var(--page)', flip = false }) {
  return <svg className={`divider${flip ? ' flip' : ''}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" style={{ color: to }}><path d={EDGES[kind]} /></svg>;
}

/* ---------- Ornament: one drawing with the color of the text ---------- */

const star = (n, inner) => `M${times(n * 2, i => { const r = i % 2 ? inner : 48, a = (i / n) * Math.PI - Math.PI / 2; return `${r1(50 + r * Math.cos(a))} ${r1(50 + r * Math.sin(a))}`; }).join('L')}Z`;
const ORNAMENTS = {
  spark: <path d="M50 2C53 36 64 47 98 50 64 53 53 64 50 98 47 64 36 53 2 50 36 47 47 36 50 2z" />,
  burst: <path d={star(16, 36)} />,
  star: <path d={star(5, 21)} />,
  flower: <>{times(6, i => <ellipse key={i} cx="50" cy="25" rx="15" ry="24" transform={`rotate(${i * 60} 50 50)`} />)}</>,
  asterisk: <path className="o-line" d="M50 6v88M12 28l76 44M12 72l76-44" />,
  rings: <g className="o-line">{[46, 32, 18].map(r => <circle key={r} cx="50" cy="50" r={r} />)}</g>,
  arcs: <g className="o-line"><path d="M4 90a46 46 0 0 1 92 0M20 90a30 30 0 0 1 60 0M36 90a14 14 0 0 1 28 0" /></g>,
  squiggle: <path className="o-line" d="M4 50q11.500-34 23 0t23 0 23 0 23 0" />,
  loop: <path className="o-line" d="M4 78C30 78 74 60 66 34 60 14 34 24 42 46c8 22 36 26 54 10" />,
  arrow: <path className="o-line" d="M8 18c4 40 30 62 76 60M66 60l20 18-22 16" />,
  blob: <path d="M84 24c14 18 14 44 0 59s-41 15-60 4S-1 49 9 28 36 1 54 3s22 8 30 21z" />,
  half: <path d="M2 74a48 48 0 0 1 96 0z" />,
  drop: <path d="M50 3c20 26 32 40 32 58a32 32 0 0 1-64 0C18 43 30 29 50 3z" />,
  leaf: <path d="M8 92C4 40 34 8 94 6 96 62 64 96 18 84 34 62 48 48 66 34 44 44 24 62 8 92z" />,
};
export const ORNAMENT_NAMES = Object.keys(ORNAMENTS);
// motion: "spin", "sway", "float" or nothing. Size and place come from the className of the template.
export function Ornament({ name, motion, className = '' }) {
  return <svg className={`orn${motion ? ` orn-${motion}` : ''} ${className}`} viewBox="0 0 100 100" aria-hidden="true">{ORNAMENTS[name]}</svg>;
}

/* ---------- Seal, Ticker, Reveal ---------- */

// Round stamp with rotating text. The text must also be somewhere else on the page, because the seal is hidden from screen readers.
export function Seal({ text, ornament = 'spark', className = '' }) {
  const t = `${String(text).replace(/\*/g, '').toUpperCase()} • `, n = Math.max(1, Math.round(34 / t.length)), id = `seal-${t.length}-${ornament}`;
  return (
    <span className={`seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200"><defs><path id={id} d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" /></defs><text textLength="470" lengthAdjust="spacing"><textPath href={`#${id}`}>{t.repeat(n)}</textPath></text></svg>
      <Ornament name={ornament} />
    </span>
  );
}

// Band of repeated words that slides sideways. Decorative: use words that are already on the page.
export function Ticker({ words, ornament = 'spark', reverse = false }) {
  const row = words.filter(Boolean).map(w => String(w).replace(/\*/g, ''));
  if (!row.length) return null;
  const long = times(Math.max(2, Math.ceil(12 / row.length)), () => row).flat();
  return (
    <div className={`ticker${reverse ? ' reverse' : ''}`} aria-hidden="true" data-moves="">
      <div>{[0, 1].map(k => <span key={k}>{long.map((w, i) => <b key={i}>{w}<Ornament name={ornament} /></b>)}</span>)}</div>
    </div>
  );
}

// The content rises a little when it enters the screen. Without support for scroll animations it is simply visible.
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  return <Tag className={`reveal ${className}`} data-reveal="" {...rest}>{children}</Tag>;
}

/* ---------- Scenes: illustration for an image slot without a photo ---------- */

const SCENES = {
  hills: <><rect className="s-sky" width="800" height="800" /><circle className="s-b s-rise" cx="560" cy="270" r="96" /><path className="s-a1" d="M0 470C140 360 260 390 400 450S660 390 800 420V800H0z" /><path className="s-a2" d="M0 580C160 500 300 540 440 590S680 540 800 510V800H0z" /><path className="s-a" d="M0 690C200 620 420 720 800 640V800H0z" /><g className="s-line"><path d="M150 690v-90M110 640q40-60 80 0M640 660v-110M592 604q48-76 96 0" /></g></>,
  city: <><rect className="s-sky" width="800" height="800" /><circle className="s-b s-rise" cx="250" cy="240" r="84" /><path className="s-a1" d="M0 420h110v-90h130v150h90V250h120v230h90V360h140v90h120v350H0z" /><path className="s-a" d="M0 560h90V430h150v170h70V480h130v120h80V400h130v180h150v220H0z" /><g className="s-page">{times(18, i => <rect key={i} className={i % 5 === 0 ? 's-blink' : undefined} style={i % 5 === 0 ? { animationDelay: `${i * 0.4}s` } : undefined} x={[118, 178, 338, 392, 548, 602][i % 6]} y={[470, 530, 620][Math.floor(i / 6)]} width="28" height="34" />)}</g></>,
  still: <><rect className="s-sky" width="800" height="800" /><path className="s-a1" d="M180 800V360a220 220 0 0 1 440 0v440z" /><rect className="s-a2" y="620" width="800" height="180" /><path className="s-a" d="M330 640c-46-60-50-150 0-210v-90h60v90c50 60 46 150 0 210z" /><circle className="s-b" cx="520" cy="572" r="70" /><path className="s-line" d="M360 340C350 260 300 220 260 210M360 340c0-90 40-130 90-150M360 340c-4-60 4-110 0-170" /><g className="s-b s-sway"><ellipse cx="250" cy="200" rx="34" ry="18" transform="rotate(30 250 200)" /><ellipse cx="456" cy="184" rx="36" ry="18" transform="rotate(-24 456 184)" /><ellipse cx="360" cy="150" rx="18" ry="34" /></g></>,
  stage: <><rect className="s-a" width="800" height="800" /><g className="s-beam"><path d="M140 0L-40 800H300z" /><path d="M400 0L230 800H570z" /><path d="M660 0L500 800H840z" /></g><ellipse className="s-b" cx="400" cy="690" rx="310" ry="62" /><g className="s-page"><rect x="392" y="430" width="14" height="250" /><rect x="372" y="370" width="54" height="86" rx="27" /><path d="M330 690h140v14H330z" /></g></>,
  desk: <><rect className="s-sky" width="800" height="800" /><rect className="s-a1" x="90" y="120" width="230" height="290" /><path className="s-page" d="M110 140h190v250H110z" /><path className="s-a2" d="M110 390l70-110 50 60 34-44 36 94z" /><rect className="s-a2" y="600" width="800" height="200" /><path className="s-a" d="M300 420h300v180H300zM270 600h360l24 26H246z" /><path className="s-page" d="M318 438h264v144H318z" /><path className="s-b" d="M338 540h34v24h-34zM386 510h34v54h-34zM434 480h34v84h-34zM482 500h34v64h-34z" /><path className="s-line" d="M690 600V430M690 430l-60-50" /><path className="s-b" d="M560 390l70-60 40 48-70 60z" /></>,
  plants: <><rect className="s-sky" width="800" height="800" /><circle className="s-b s-rise" cx="400" cy="330" r="190" /><g className="s-a s-sway"><path d="M400 640C300 520 280 340 400 190 520 340 500 520 400 640z" /></g><g className="s-a2"><path d="M390 640C240 620 150 500 150 360 290 380 390 490 390 640z" /><path d="M410 640c0-150 100-260 240-280 0 140-90 260-240 280z" /></g><path className="s-a" d="M280 620h240l-34 180H314z" /></>,
  home: <><rect className="s-sky" width="800" height="800" /><circle className="s-b s-rise" cx="620" cy="190" r="72" /><path className="s-a1" d="M0 620h800v180H0z" /><path className="s-a2" d="M200 380h400v300H200z" /><path className="s-a" d="M150 400l250-210 250 210h-70L400 250 220 400z" /><path className="s-page" d="M250 440h110v100H250zM440 440h110v100H440z" /><path className="s-b" d="M360 560h80v120h-80z" /><path className="s-line" d="M305 440v100M250 490h110M495 440v100M440 490h110" /></>,
  paws: <><rect className="s-sky" width="800" height="800" /><circle className="s-a1" cx="400" cy="420" r="300" /><path className="s-a" d="M220 800c0-160 60-250 180-250s180 90 180 250z" /><path className="s-a" d="M250 380c0-150 40-190 70-190 34 0 40 60 80 60s46-60 80-60c30 0 70 40 70 190 0 110-60 190-150 190S250 490 250 380z" /><g className="s-page"><circle cx="340" cy="390" r="19" /><circle cx="460" cy="390" r="19" /><path d="M364 452h72l-36 38z" /></g><path className="s-b" d="M290 560q110 56 220 0v36q-110 56-220 0z" /><circle className="s-b" cx="400" cy="636" r="24" /></>,
};
export const SCENE_NAMES = Object.keys(SCENES);
export function Scene({ name }) {
  return <svg className="art scene" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{SCENES[name]}</svg>;
}
