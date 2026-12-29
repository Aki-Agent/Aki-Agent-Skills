'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import icons from './icons.json';

// Interactive pieces of the admin and access layouts. They receive texts and data by props and know nothing about the content file.
// ui = the interface words (content.ui). Nothing here is saved: connect the data and the actions to an API.

const Ico = ({ name }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />;
const initials = name => String(name).split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('');
export const Avatar = ({ name }) => <span className="avatar" aria-hidden="true">{initials(name)}</span>;
const plain = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/* ---------- Dialogs and menus ---------- */

// Native dialog: keeps the focus inside, closes with Escape or a click outside. side = panel on the right edge.
export function Modal({ title, side, ui, onClose, children }) {
  const ref = useRef(null);
  // Without this the browser puts the focus on the close button, and what a person types is lost.
  useEffect(() => { const d = ref.current; if (!d.open) { d.showModal(); d.querySelector('input,select,textarea')?.focus(); } }, []);
  return createPortal(
    <dialog ref={ref} className={`modal${side ? ` side-${side}` : ''}`} aria-label={title} onClose={onClose} onClick={e => e.target === ref.current && ref.current.close()}>
      <div className="modal-in">
        <div className="modal-top"><h2>{title}</h2><button type="button" className="icon-btn" aria-label={ui.close} onClick={() => ref.current.close()}><Ico name="close" /></button></div>
        {children}
      </div>
    </dialog>, document.body);
}

// Navigation for narrow screens. children = the same links as the sidebar.
export function Drawer({ label, title, ui, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="icon-btn drawer-btn" aria-label={label} aria-haspopup="dialog" onClick={() => setOpen(true)}><Ico name="menu" /></button>
      {open && <Modal title={title} side="left" ui={ui} onClose={() => setOpen(false)}>{children}</Modal>}
    </>
  );
}

// Button that opens a small panel. It closes with Escape, with a click outside and when a link is chosen.
export function Pop({ label, icon, count, trigger, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const out = e => { if (ref.current?.open && (!ref.current.contains(e.target) || e.target.closest('a'))) ref.current.open = false; };
    const esc = e => { if (e.key === 'Escape' && ref.current?.open) { ref.current.open = false; ref.current.querySelector('summary').focus(); } };
    document.addEventListener('click', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', esc); };
  }, []);
  return (
    <details className="pop" ref={ref}>
      <summary aria-label={count ? `${label}: ${count}` : label} className={trigger ? 'pop-wide' : 'icon-btn'}>{trigger || <Ico name={icon} />}{count > 0 && <b className="dot" aria-hidden="true" />}</summary>
      <div className="pop-panel neutral">{children}</div>
    </details>
  );
}

// Search box with the pages of the panel. Opens with a click or Ctrl/Cmd + K. links: [{ label, href, icon, note }]
export function Find({ links, ui }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState('');
  useEffect(() => {
    const key = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); } };
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key);
  }, []);
  const hits = links.filter(l => plain(`${l.label} ${l.note}`).includes(plain(q)));
  const enter = e => { e.preventDefault(); if (hits[0]) window.location.href = hits[0].href; };
  return (
    <>
      <button type="button" className="find-btn" aria-label={ui.find} aria-haspopup="dialog" onClick={() => setOpen(true)}><Ico name="search" /><span>{ui.find}</span><kbd>Ctrl K</kbd></button>
      {open && (
        <Modal title={ui.find} ui={ui} onClose={() => { setOpen(false); setQ(''); }}>
          <form className="find" onSubmit={enter}>
            <input type="search" aria-label={ui.search} placeholder={ui.search} value={q} onChange={e => setQ(e.target.value)} />
            <ul>{hits.map(l => <li key={l.href}><a href={l.href}><Ico name={l.icon} /><span><b>{l.label}</b>{l.note && <small>{l.note}</small>}</span></a></li>)}</ul>
            {!hits.length && <p className="none" role="status">{ui.no_results}</p>}
          </form>
        </Modal>
      )}
    </>
  );
}

// Light and dark. The choice is remembered in the browser.
export function ThemeToggle({ label, start }) {
  const flip = () => {
    const root = document.documentElement, to = (root.dataset.theme || start) === 'dark' ? 'light' : 'dark';
    root.dataset.theme = to; try { localStorage.setItem('theme', to); } catch { /* private window */ }
  };
  return <button type="button" className="icon-btn" aria-label={label} title={label} onClick={flip}><Ico name="theme" /></button>;
}

// tabs: names. children: one element for each tab. All of them are in the HTML and only one is shown.
export function Tabs({ tabs, label, children }) {
  const [on, setOn] = useState(0), panes = [children].flat();
  if (tabs.length < 2) return panes[0];
  return (
    <div className="tabs">
      <div className="chips" role="group" aria-label={label}>{tabs.map((t, i) => <button key={t} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{t}</button>)}</div>
      {panes.map((p, i) => <div key={i} hidden={i !== on}>{p}</div>)}
    </div>
  );
}

/* ---------- Forms ---------- */

const AUTO = { email: 'email', tel: 'tel', password: 'current-password', code: 'one-time-code' };
function Password({ ui, ...p }) {
  const [seen, setSeen] = useState(false);
  return <span className="secret"><input {...p} type={seen ? 'text' : 'password'} /><button type="button" aria-pressed={seen} onClick={() => setSeen(!seen)}>{seen ? ui.hide : ui.show}</button></span>;
}
// fields: [{ name, label, type, options, value, hint, optional, autocomplete }]. type: text, email, password, tel, number, date, select, textarea, toggle, check, code.
export function Fields({ fields, ui, prefix = 'app' }) {
  return fields.map(f => {
    const id = `f-${prefix}-${f.name}`, hint = f.hint && <small id={`${id}-hint`}>{f.hint}</small>;
    const p = { id, name: f.name, required: !f.optional, 'aria-describedby': f.hint ? `${id}-hint` : undefined };
    if (f.type === 'toggle' || f.type === 'check') return <div className={`switch is-${f.type}`} key={id}><label htmlFor={id}>{f.label}{hint}</label><input {...p} required={f.type === 'check' && !f.optional} type="checkbox" role={f.type === 'toggle' ? 'switch' : undefined} defaultChecked={Boolean(f.value)} /></div>;
    const own = { ...p, defaultValue: f.value, autoComplete: f.autocomplete || AUTO[f.type] };
    return (
      <div className={`field is-${f.type || 'text'}`} key={id}>
        <label htmlFor={id}>{f.label}{f.optional && <span>{` (${ui.optional})`}</span>}</label>
        {f.type === 'textarea' ? <textarea {...own} /> : f.type === 'select' ? <select {...own}>{!f.value && <option value="">{ui.choose}</option>}{f.options?.map(x => <option key={x}>{x}</option>)}</select>
          : f.type === 'password' ? <Password ui={ui} {...own} /> : f.type === 'code' ? <input {...own} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} />
            : <input {...own} type={f.type || 'text'} />}
        {hint}
      </div>
    );
  });
}

// Posts to action, an external endpoint. Without it the form says that it is not connected, instead of pretending that it worked.
export function AppForm({ action, button, ui, className = '', children }) {
  const [said, setSaid] = useState(false);
  return (
    <form className={`app-form ${className}`} method="post" action={action} onSubmit={e => { if (!action) { e.preventDefault(); setSaid(true); } }}>
      {children}
      <div className="form-end"><button className="btn" type="submit">{button}</button><p role="status">{said ? ui.unconnected : ''}</p></div>
    </form>
  );
}

// Button of a view that opens a form in a dialog.
export function ActionDialog({ label, title, fields, button, action, ui }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn" aria-haspopup="dialog" onClick={() => setOpen(true)}><Ico name="plus" />{label}</button>
      {open && <Modal title={title || label} ui={ui} onClose={() => setOpen(false)}><AppForm action={action} button={button || label} ui={ui}><Fields fields={fields} ui={ui} prefix="new" /></AppForm></Modal>}
    </>
  );
}

/* ---------- Table ---------- */

function Cell({ type, cell }) {
  if (cell.t === '') return <span className="nil" aria-hidden="true">–</span>;
  if (type === 'person') return <span className="who"><Avatar name={cell.t} />{cell.t}</span>;
  if (type === 'status') return <span className={`pill is-${cell.tone || 'none'}`}>{cell.t}</span>;
  if (type === 'progress') return <span className="meter"><i aria-hidden="true"><i style={{ width: `${cell.s}%` }} /></i>{cell.t}</span>;
  return cell.t;
}
// A spreadsheet runs a cell that starts with = + - @ as a formula: those get an apostrophe, except plain numbers.
const csvCell = t => { const s = String(t); return `"${(/^[=+\-@\t\r]/.test(s) && !/^[+-]?[\d.,\s]+$/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

// columns: [{ label, type, hidden }]. rows: [[{ t: text shown, s: value to sort by, tone }]]. The first status column gives the filters.
// A hidden column is only shown in the detail panel, that opens from the first cell.
export function DataTable({ title, columns, rows, perPage = 8, ui }) {
  const [q, setQ] = useState(''), [only, setOnly] = useState(''), [sort, setSort] = useState({ i: -1, dir: 1 }), [page, setPage] = useState(0), [open, setOpen] = useState(null);
  const status = columns.findIndex(c => c.type === 'status');
  const kinds = useMemo(() => (status < 0 ? [] : [...new Set(rows.map(r => r[status].t).filter(Boolean))]), [rows, status]);
  const hits = useMemo(() => {
    const list = rows.filter(r => (!only || r[status].t === only) && (!q || r.some(c => plain(c.t).includes(plain(q)))));
    return sort.i < 0 ? list : [...list].sort((a, b) => { const x = a[sort.i].s, y = b[sort.i].s; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
  }, [rows, q, only, sort, status]);
  const pages = Math.max(1, Math.ceil(hits.length / perPage)), now = Math.min(page, pages - 1), shown = hits.slice(now * perPage, (now + 1) * perPage);
  const visible = columns.map((c, i) => ({ ...c, i })).filter(c => !c.hidden);
  const save = () => {
    const text = [columns.map(c => csvCell(c.label)), ...hits.map(r => r.map(c => csvCell(c.t)))].map(r => r.join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv' })), a = document.createElement('a');
    a.href = url; a.download = `${plain(title).replace(/[^a-z0-9]+/g, '-') || 'data'}.csv`; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div className="data">
      <div className="data-tools">
        <label className="search"><Ico name="search" /><input type="search" aria-label={`${ui.search}: ${title}`} placeholder={ui.search} value={q} onChange={e => { setQ(e.target.value); setPage(0); }} /></label>
        {kinds.length > 1 && <div className="chips" role="group" aria-label={columns[status].label}>{['', ...kinds].map(k => <button key={k} type="button" aria-pressed={only === k} onClick={() => { setOnly(k); setPage(0); }}>{k || ui.all} <span>{k ? rows.filter(r => r[status].t === k).length : rows.length}</span></button>)}</div>}
        <button type="button" className="soft-btn" onClick={save}><Ico name="download" />{ui.export}</button>
      </div>
      {shown.length ? (
        <div className="data-scroll" data-scroll><table>
          <caption className="sr">{title}</caption>
          <thead><tr>{visible.map(c => <th key={c.i} scope="col" className={`c-${c.type || 'text'}`} aria-sort={sort.i === c.i ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}><button type="button" onClick={() => setSort({ i: c.i, dir: sort.i === c.i ? -sort.dir : 1 })}>{c.label}<i aria-hidden="true">{sort.i === c.i ? (sort.dir > 0 ? '↑' : '↓') : ''}</i></button></th>)}</tr></thead>
          <tbody>{shown.map((r, n) => <tr key={n}>{visible.map((c, k) => <td key={c.i} className={`c-${c.type || 'text'}`} data-label={c.label}>{k ? <Cell type={c.type} cell={r[c.i]} /> : <button type="button" className="row-open" aria-haspopup="dialog" onClick={() => setOpen(r)}><Cell type={c.type} cell={r[c.i]} /></button>}</td>)}</tr>)}</tbody>
        </table></div>
      ) : <div className="none"><p role="status">{ui.no_results}</p><button type="button" className="soft-btn" onClick={() => { setQ(''); setOnly(''); }}>{ui.clear}</button></div>}
      {pages > 1 && (
        <div className="pager">
          <p role="status">{`${now * perPage + 1}–${now * perPage + shown.length} ${ui.of} ${hits.length}`}</p>
          <button type="button" className="soft-btn" disabled={!now} onClick={() => setPage(now - 1)}>{ui.previous}</button>
          <button type="button" className="soft-btn" disabled={now >= pages - 1} onClick={() => setPage(now + 1)}>{ui.next}</button>
        </div>
      )}
      {open && <Modal title={open[visible[0].i].t} side="right" ui={ui} onClose={() => setOpen(null)}><dl className="facts">{columns.map((c, i) => i !== visible[0].i && <div key={i}><dt>{c.label}</dt><dd><Cell type={c.type} cell={open[i]} /></dd></div>)}</dl></Modal>}
    </div>
  );
}

/* ---------- Board ---------- */

// columns: [{ title, cards: [{ title, text, tag, tone, person, date }] }]. Cards move by dragging or with the arrow buttons.
export function Board({ columns, ui }) {
  const [cols, setCols] = useState(() => columns.map((c, i) => ({ title: c.title, cards: (c.cards || []).map((x, j) => ({ ...x, id: `${i}-${j}` })) })));
  const [held, setHeld] = useState(null), [over, setOver] = useState(-1);
  const move = (id, to) => setCols(old => { const card = old.flatMap(c => c.cards).find(c => c.id === id); return card && old[to] && !old[to].cards.includes(card) ? old.map((c, i) => ({ ...c, cards: i === to ? [...c.cards, card] : c.cards.filter(x => x !== card) })) : old; });
  return (
    <div className="board" style={{ '--n': cols.length }}>
      {cols.map((c, i) => (
        <div key={i} className={`lane${over === i ? ' is-over' : ''}`} onDragOver={e => { if (held) { e.preventDefault(); setOver(i); } }} onDragLeave={() => setOver(-1)} onDrop={e => { e.preventDefault(); move(held, i); setHeld(null); setOver(-1); }}>
          <h3>{c.title} <span>{c.cards.length}</span></h3>
          <ul>{c.cards.map(x => (
            <li key={x.id} draggable onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', x.title); setHeld(x.id); }} onDragEnd={() => { setHeld(null); setOver(-1); }}>
              {x.tag && <span className={`pill is-${x.tone || 'none'}`}>{x.tag}</span>}
              <b>{x.title}</b>{x.text && <p>{x.text}</p>}
              <div className="card-end">
                {x.person && <span className="who"><Avatar name={x.person} />{x.person}</span>}{x.date && <span>{x.date}</span>}
                <span className="moves">{[[i - 1, 'back'], [i + 1, 'next']].map(([to, icon]) => cols[to] && <button key={icon} type="button" aria-label={`${ui.move} ${cols[to].title}: ${x.title}`} title={`${ui.move} ${cols[to].title}`} onClick={() => move(x.id, to)}><Ico name={icon} /></button>)}</span>
              </div>
            </li>
          ))}</ul>
        </div>
      ))}
    </div>
  );
}

/* ---------- Inbox ---------- */

// threads: [{ name, subject, time, unread, messages: [{ mine, text, time }] }]. On narrow screens it shows the list or the conversation.
export function Inbox({ title, threads, action, ui }) {
  const [on, setOn] = useState(0), [open, setOpen] = useState(false), t = threads[on];
  return (
    <div className={`inbox${open ? ' is-open' : ''}`}>
      <ul className="threads">{threads.map((x, i) => (
        <li key={i}><button type="button" aria-current={i === on || undefined} className={x.unread ? 'is-unread' : undefined} onClick={() => { setOn(i); setOpen(true); }}><Avatar name={x.name} /><span><b>{x.name}</b><span>{x.subject}</span></span><time>{x.time}</time></button></li>
      ))}</ul>
      <div className="talk">
        <div className="talk-top"><button type="button" className="icon-btn talk-back" aria-label={ui.back} onClick={() => setOpen(false)}><Ico name="back" /></button><div><h3>{t.subject}</h3><p>{t.name}</p></div></div>
        <ol aria-label={title}>{t.messages.map((m, i) => <li key={i} className={m.mine ? 'is-mine' : undefined}><p>{m.text}</p><small>{m.mine ? `${ui.me}, ` : ''}{m.time}</small></li>)}</ol>
        <AppForm key={on} action={action} button={ui.send} ui={ui}><textarea name="reply" aria-label={ui.reply} placeholder={ui.reply} required /></AppForm>
      </div>
    </div>
  );
}
