import { Face, Icon, Picture, Points, rich } from './ui';
import { ActionDialog, AppForm, Board, DataTable, Drawer, Fields, Find, Inbox, Pop, Tabs, ThemeToggle } from './app-client';
import { MotionToggle } from './client';
import { themes } from '@/lib/colors';

// Pieces of the admin and access layouts. The templates place them; styles/app.css gives them their base look.
// content.view is the current screen and content.urls the address of each one, so "@orders" is a link to the view "orders".

const go = (href, { urls }) => (href?.[0] === '@' ? urls[href.slice(1)] : href);

/* ---------- Frame of a panel ---------- */

export function BrandMark({ content }) {
  const { brand, urls, views } = content;
  return <a className="mark" href={urls[views[0].id]}>{brand.logo ? <Picture image={brand.logo} /> : <><span className="mark-tile" aria-hidden="true">{brand.name[0]}</span><b>{brand.name}</b></>}</a>;
}

// Links to every view, in the groups of the content file.
export function ViewNav({ content }) {
  const groups = [];
  for (const v of content.views) { const g = groups.find(x => x.name === v.group); if (g) g.views.push(v); else groups.push({ name: v.group, views: [v] }); }
  return (
    <nav className="view-nav" aria-label={content.ui.menu}>
      {groups.map((g, i) => (
        <div key={i}>
          {g.name && <p>{g.name}</p>}
          <ul>{g.views.map(v => <li key={v.id}><a href={content.urls[v.id]} aria-current={v.id === content.view.id ? 'page' : undefined}><Icon name={v.icon} /><span>{v.label}</span>{v.badge && <b className="count">{v.badge}</b>}</a></li>)}</ul>
        </div>
      ))}
    </nav>
  );
}
export function NavDrawer({ content }) {
  return <Drawer label={content.ui.menu} title={content.brand.name} ui={content.ui}><ViewNav content={content} /></Drawer>;
}

// Page finder, theme, notifications and account.
export function Tools({ content }) {
  const { ui, views, urls, notices, user } = content;
  return (
    <div className="tools">
      <Find ui={ui} links={views.map(v => ({ label: v.label, note: v.blocks.map(b => b.title).filter(Boolean).join(', '), icon: v.icon, href: urls[v.id] }))} />
      <ThemeToggle label={ui.theme} start={themes(content.colors).theme} />
      {notices && <Pop label={ui.notices} icon="bell" count={notices.length}><ul className="notices">{notices.map((n, i) => <li key={i} className={`is-${n.tone || 'info'}`}>{n.href ? <a href={go(n.href, content)}>{n.text}</a> : <p>{n.text}</p>}<small>{n.time}</small></li>)}</ul></Pop>}
      <Pop label={`${ui.account}: ${user.name}`} trigger={<Face person={user} />}>
        <div className="account"><b>{user.name}</b>{user.role && <small>{user.role}</small>}</div>
        {user.links && <ul className="account-links">{user.links.map((l, i) => <li key={i}><a href={go(l.href, content)}>{l.label}</a></li>)}</ul>}
      </Pop>
    </div>
  );
}

// Title of the view and its main action: a link, or a form in a dialog.
export function ViewHead({ content }) {
  const { title, text, action } = content.view;
  return (
    <div className="view-head">
      <div><h1>{rich(title)}</h1>{text && <p>{rich(text)}</p>}</div>
      {action && (action.href ? <a className="btn" href={go(action.href, content)}>{action.label}</a> : <ActionDialog {...action} ui={content.ui} />)}
    </div>
  );
}

/* ---------- Blocks ---------- */

const number = (n, { lang = 'en' }, options) => new Intl.NumberFormat(lang, { maximumFractionDigits: 1, ...options }).format(n);
const day = (iso, { lang = 'en' }, options = { day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`));

function Spark({ values }) {
  const max = Math.max(...values), min = Math.min(...values), pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100} ${28 - ((v - min) / (max - min || 1)) * 26}`);
  return <svg className="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path className="area" d={`M0 30L${pts.join('L')}L100 30Z`} /><path d={`M${pts.join('L')}`} /></svg>;
}
function Stats({ items }) {
  return <dl className="stats-grid">{items.map((s, i) => <div key={i} className="stat"><dt>{s.label}</dt><dd><b>{s.value}</b>{s.change && <span className={`pill is-${s.tone || 'none'}`}>{s.change}</span>}</dd>{s.note && <dd className="stat-note">{s.note}</dd>}{s.trend?.length > 1 && <dd className="stat-trend"><Spark values={s.trend} /></dd>}</div>)}</dl>;
}

// Lines or bars drawn in the build, without a chart library. The values are also in the text alternative and in the label of each column.
function Plot({ range, kind, prefix = '', suffix = '', content }) {
  const { labels, series } = range, raw = Math.max(...series.flatMap(s => s.values), 1) / 4, pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find(k => k * pow >= raw) * pow, top = step * 4, n = labels.length;
  // Long labels need more room: fewer of them are written, and phones show a part of those.
  const long = labels.some(l => l.length > 5), every = Math.ceil(n / (long ? 8 : 12)), phone = every * Math.ceil(n / ((long ? 4 : 6) * every));
  const say = v => `${prefix}${number(v, content)}${suffix}`, short = v => `${prefix}${number(v, content, v >= 10000 ? { notation: 'compact' } : undefined)}${suffix}`;
  const line = s => s.values.map((v, i) => `${((i + 0.5) / n) * 100} ${100 - (v / top) * 100}`).join('L');
  return (
    <figure role="img" aria-label={series.map(s => `${s.name}: ${labels.map((l, i) => `${l} ${say(s.values[i])}`).join(', ')}`).join('. ')}>
      {series.length > 1 && <ul className="legend">{series.map((s, i) => <li key={i} className={`ser-${i}`}>{s.name}</li>)}</ul>}
      <div className={`plot is-${kind}`}>
        <div className="plot-y">{[4, 3, 2, 1, 0].map(k => <span key={k}>{short(k * step)}</span>)}</div>
        <div className="plot-area">
          {kind === 'line' && <svg viewBox="0 0 100 100" preserveAspectRatio="none">{series.map((s, i) => <g key={i} className={`ser-${i}`}>{!i && <path className="area" d={`M${50 / n} 100L${line(s)}L${100 - 50 / n} 100Z`} />}<path d={`M${line(s)}`} /></g>)}</svg>}
          <div className="plot-cols">{labels.map((l, i) => (
            <div key={i} className="plot-col">
              {series.map((s, k) => <i key={k} className={`ser-${k}`} style={{ '--v': `${(s.values[i] / top) * 100}%` }} />)}
              <span className={`tip neutral${i + 0.5 >= n / 2 ? ' tip-left' : ''}`} aria-hidden="true"><b>{l}</b>{series.map((s, k) => <span key={k}>{`${s.name} ${say(s.values[i])}`}</span>)}</span>
            </div>
          ))}</div>
        </div>
        <div className="plot-x">{labels.map((l, i) => <span key={i}>{i % every === 0 && <span className={i % phone ? 'wide-only' : undefined}>{l}</span>}</span>)}</div>
      </div>
    </figure>
  );
}
function Chart({ block, content }) {
  return <Tabs label={block.title} tabs={block.ranges.map(r => r.label)}>{block.ranges.map((r, i) => <Plot key={i} range={r} kind={block.kind || 'line'} prefix={block.prefix} suffix={block.suffix} content={content} />)}</Tabs>;
}

function Donut({ block, content }) {
  const total = block.items.reduce((s, x) => s + x.value, 0) || 1; let from = 0;
  return (
    <div className="donut">
      <div className="ring">
        <svg viewBox="0 0 42 42" aria-hidden="true">{block.items.map((x, i) => { const part = (x.value / total) * 100, at = from; from += part; return <circle key={i} className={`slice-${i}`} cx="21" cy="21" r="15.9155" strokeDasharray={`${Math.max(0, part - 1)} 100`} strokeDashoffset={-at} />; })}</svg>
        {block.total && <p><b>{block.total}</b>{block.caption && <small>{block.caption}</small>}</p>}
      </div>
      <ul>{block.items.map((x, i) => <li key={i} className={`slice-${i}`}><span>{x.label}</span><b>{number(x.value / total, content, { style: 'percent', maximumFractionDigits: 0 })}</b></li>)}</ul>
    </div>
  );
}

function Ranking({ block, content }) {
  const max = Math.max(...block.items.map(x => x.value), 1);
  return <ol className="ranking">{block.items.map((x, i) => <li key={i}><span>{x.label}</span><b>{x.display || number(x.value, content)}</b><i aria-hidden="true"><i style={{ width: `${(x.value / max) * 100}%` }} /></i>{x.note && <small>{x.note}</small>}</li>)}</ol>;
}

function Table({ block, content }) {
  const cell = (c, v) => {
    if (v === undefined) return { t: '', s: '' };
    if (c.type === 'date') return { t: day(v, content), s: v };
    if (c.type === 'progress') return { t: `${number(v, content)} %`, s: v };
    if (c.type === 'number') { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^\d.-]/g, '')); return { t: typeof v === 'number' ? number(v, content) : v, s: Number.isNaN(n) ? 0 : n }; }
    return { t: String(v), s: String(v), ...(c.type === 'status' && { tone: block.tones?.[v] }) };
  };
  return <DataTable title={block.title} perPage={block.per_page} ui={content.ui} columns={block.columns.map(({ label, type, hidden }) => ({ label, type, hidden }))} rows={(block.rows || []).map(r => block.columns.map(c => cell(c, r[c.key])))} />;
}

// One month. On narrow containers it becomes a list of the days that have events.
function Calendar({ block, content }) {
  const [y, m] = block.month.split('-').map(Number), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), sunday = block.week_start === 'sunday';
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + (sunday ? 0 : 6)) % 7, iso = d => `${block.month}-${String(d).padStart(2, '0')}`;
  const weekday = d => new Intl.DateTimeFormat(content.lang || 'en', { weekday: 'short', timeZone: 'UTC' }).format(d);
  return (
    <div className="calendar">
      <p className="month">{day(iso(1), content, { month: 'long', year: 'numeric' })}</p>
      <div className="week" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span key={i}>{weekday(new Date(Date.UTC(2023, 0, i + (sunday ? 1 : 2))))}</span>)}</div>
      <ol>{Array.from({ length: days }, (_, i) => {
        const list = (block.events || []).filter(e => e.day === i + 1);
        return <li key={i} className={list.length ? undefined : 'is-free'} style={i ? undefined : { gridColumnStart: lead + 1 }}><p className="day"><span className="day-name">{weekday(new Date(`${iso(i + 1)}T00:00:00Z`))} </span>{i + 1}</p>{list.map((e, k) => <p key={k} className={`event is-${e.tone || 'info'}`}>{e.time && <b>{e.time} </b>}{e.title}</p>)}</li>;
      })}</ol>
    </div>
  );
}

function Activity({ items }) {
  return <ul className="activity">{items.map((x, i) => <li key={i} className={`is-${x.tone || 'info'}`}><span className="act-ico"><Icon name={x.icon || 'check'} /></span><p>{rich(x.text)}</p><small>{x.time}</small></li>)}</ul>;
}
function Settings({ block, content }) {
  return <AppForm action={block.action} button={block.button} ui={content.ui} className="settings">{block.sections.map((s, i) => <div key={i} className="set-row"><div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}</div><div className="set-fields"><Fields fields={s.fields} ui={content.ui} prefix={`s${i}`} /></div></div>)}</AppForm>;
}
function Notice({ block, content }) {
  return <div className={`notice is-${block.tone || 'info'}`}><Icon name="bell" /><p>{rich(block.text)}</p>{block.link && <a href={go(block.link.href, content)}>{block.link.label}</a>}</div>;
}
function Empty({ block, content }) {
  return <div className="empty"><span className="act-ico"><Icon name={block.icon || 'box'} /></span><h2>{block.title}</h2><p>{rich(block.text)}</p>{block.link && <a className="soft-btn" href={go(block.link.href, content)}>{block.link.label}</a>}</div>;
}

// Each block type with its default width. To add a type: a component here, its fields in "blocks" of the layout, its styles in app.css.
const BLOCKS = {
  stats: ['full', ({ block }) => <Stats items={block.items} />],
  chart: ['two-thirds', Chart], donut: ['third', Donut], ranking: ['third', Ranking], table: ['full', Table],
  board: ['full', ({ block, content }) => <Board columns={block.columns} ui={content.ui} />],
  calendar: ['two-thirds', Calendar], activity: ['third', ({ block }) => <Activity items={block.items} />],
  inbox: ['full', ({ block, content }) => <Inbox title={block.title} threads={block.threads} action={block.action} ui={content.ui} />],
  form: ['full', Settings], notice: ['full', Notice], empty: ['full', Empty],
};
export function Blocks({ content }) {
  return (
    <div className="blocks-box">
      <div className="blocks">{content.view.blocks.map((b, i) => {
        const [size, Body] = BLOCKS[b.type], bare = ['stats', 'notice', 'empty'].includes(b.type);
        return <section key={i} className={`block b-${b.type} s-${b.size || size}`}>{!bare && <div className="block-top"><h2>{b.title}</h2>{b.text && <p>{b.text}</p>}</div>}<Body block={b} content={content} /></section>;
      })}</div>
    </div>
  );
}

/* ---------- Access screens ---------- */

// Sign in, sign up, recovery, code... and messages without a form. Shows the current view.
export function AccessView({ content }) {
  const { view, ui } = content;
  return (
    <div className={`access is-${view.kind || 'form'}`} key={view.id}>
      <div className="access-top">
        {view.step > 0 && view.steps > 0 && <div className="steps"><p>{`${ui.step} ${view.step} ${ui.of} ${view.steps}`}</p><span aria-hidden="true">{Array.from({ length: view.steps }, (_, i) => <i key={i} className={i < view.step ? 'on' : undefined} />)}</span></div>}
        {view.icon && <span className="access-ico"><Icon name={view.icon} /></span>}
        <h1>{rich(view.title)}</h1>
        {view.text && <p className="access-text">{rich(view.text)}</p>}
      </div>
      <div className="access-body">
        {view.providers && <ul className="providers">{view.providers.map((p, i) => <li key={i}><a className="soft-btn" href={go(p.href, content)}>{p.icon && <Icon name={p.icon} />}{p.label}</a></li>)}</ul>}
        {view.providers && view.fields && <p className="or"><span>{ui.or}</span></p>}
        {view.fields && <AppForm action={view.action} button={view.button} ui={ui}><Fields fields={view.fields} ui={ui} prefix={view.id} />{view.help && <a className="help" href={go(view.help.href, content)}>{view.help.label}</a>}</AppForm>}
        {view.cta && <a className="btn" href={go(view.cta.href, content)}>{view.cta.label}</a>}
        {view.note && <p className="access-note">{rich(view.note)}</p>}
        {view.links && <ul className="access-links">{view.links.map((l, i) => <li key={i}>{l.text && <span>{l.text} </span>}<a href={go(l.href, content)}>{l.label}</a></li>)}</ul>}
      </div>
    </div>
  );
}

// Message of the brand next to the form. It is not a heading: the title of the page is the one of the form.
export function SidePanel({ side }) {
  if (!side) return null;
  return (
    <div className="side-panel">
      {side.title && <p className="side-title">{rich(side.title)}</p>}
      {side.text && <p>{rich(side.text)}</p>}
      <Points items={side.points} />
      {side.quote && <figure><blockquote>{rich(side.quote.text)}</blockquote><figcaption><b>{side.quote.author}</b>{side.quote.role && <span>{side.quote.role}</span>}</figcaption></figure>}
    </div>
  );
}
export function AccessFoot({ content }) {
  const { brand, footer, ui } = content;
  return <footer className="access-foot"><p>{`© ${new Date().getFullYear()} ${brand.name}`}</p>{footer?.links?.map((l, i) => <a key={i} href={go(l.href, content)}>{l.label}</a>)}<MotionToggle pause={ui.pause} play={ui.play} /></footer>;
}
