import fs from 'node:fs';
import path from 'node:path';
import icons from './icons.json';
import imageSize from '@/lib/image-size';
import { Count, MotionToggle, PhoneMenu } from './client';
import { Scene } from './visuals';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

// Text from the content file: *word* is emphasis, a line break is a line break.
export function rich(text) {
  return String(text).split(/(\*[^*\n]+\*|\r?\n)/).map((part, i) => {
    if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    return /^\r?\n$/.test(part) ? <br key={i} /> : part;
  });
}

export function Icon({ name }) {
  return icons[name] ? <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} /> : null;
}

export function Stars({ rating }) {
  const n = Math.max(0, Math.min(5, Math.round(rating || 0)));
  return n ? <span className="stars" role="img" aria-label={`${n} / 5`}>{'★'.repeat(n)}<i>{'★'.repeat(5 - n)}</i></span> : null;
}

// image: { src: "img/photo.jpg" inside public/, alt, position }. Without an image it draws a scene or a color composition.
export function Picture({ image, art, scene, lazy }) {
  if (!image?.src) return scene ? <Scene name={scene} /> : art ? <span className={`art art-${((art - 1) % 6) + 1}`} /> : null;
  const src = image.src.replace(/^\//, ''), file = path.join(process.cwd(), 'public', src);
  const size = fs.existsSync(file) ? imageSize(fs.readFileSync(file), path.extname(file).toLowerCase()) : null;
  return (
    <img src={`${BASE}/${src}`} alt={image.alt || ''} width={size?.[0]} height={size?.[1]} loading={lazy ? 'lazy' : undefined}
      style={image.position ? { objectPosition: image.position } : undefined} />
  );
}

// Portrait of a person, or their initials.
export function Face({ person }) {
  const initials = String(person.name || person.author || '').split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  return <span className="frame face">{person.image ? <Picture image={person.image} lazy /> : <span aria-hidden="true">{initials}</span>}</span>;
}

// Screenshot of the product, or a drawn interface.
export function Screen({ image, variant = 1 }) {
  const bars = n => Array.from({ length: n }, (_, i) => <i key={i} />);
  return (
    <div className="screen">
      {image ? <Picture image={image} /> : (
        <div className={`mock mock-${variant}`} aria-hidden="true">
          <div className="m-side">{bars(6)}</div>
          <div className="m-main"><div className="m-top">{bars(2)}</div><div className="m-kpi">{bars(3)}</div><div className="m-chart">{bars(9)}</div><div className="m-rows">{bars(4)}</div></div>
        </div>
      )}
    </div>
  );
}

export function Nav({ content }) {
  const { brand, nav, hero, ui } = content;
  const links = nav?.map((l, i) => <a key={i} href={l.href}>{rich(l.label)}</a>);
  const cta = hero?.cta && <a className="btn" href={hero.cta.href}>{rich(hero.cta.label)}</a>;
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="brand" href="#top">{brand.logo ? <Picture image={brand.logo} /> : brand.name}</a>
        {links && <nav className="links" aria-label={ui.menu}>{links}</nav>}
        {cta}
        {links && <PhoneMenu label={ui.menu}>{links}{cta}</PhoneMenu>}
      </div>
    </header>
  );
}

export function Foot({ content }) {
  const { brand, footer, ui } = content;
  return (
    <footer className="foot">
      <div className="wrap">
        <p>{`© ${new Date().getFullYear()} ${brand.name}${footer?.note ? `. ${footer.note}` : ''}`}</p>
        <MotionToggle pause={ui.pause} play={ui.play} />
        {footer?.links && <nav aria-label={brand.name}>{footer.links.map((l, i) => <a key={i} href={l.href}>{rich(l.label)}</a>)}</nav>}
      </div>
    </footer>
  );
}

export function Head({ title, text }) {
  return <div className="head">{title && <h2>{rich(title)}</h2>}{text && <p className="lead">{rich(text)}</p>}</div>;
}

// Main button, quiet second link and note of a section: hero, final, offer.
export function Acts({ from }) {
  return (
    <>
      <div className="acts">
        <a className="btn" href={from.cta.href}>{rich(from.cta.label)}</a>
        {from.cta2 && <a className="quiet" href={from.cta2.href}>{rich(from.cta2.label)}</a>}
      </div>
      {from.note && <p className="note">{rich(from.note)}</p>}
    </>
  );
}

export function Points({ items }) {
  return items ? <ul className="points">{items.map((t, i) => <li key={i}>{rich(t)}</li>)}</ul> : null;
}

export function Plans({ plans }) {
  return (
    <ul className="plans">
      {plans.map((p, i) => (
        <li key={i} className={`plan${p.featured ? ' is-main' : ''}`}>
          <div className="plan-top"><h3>{rich(p.name)}</h3>{p.badge && <span className="badge">{rich(p.badge)}</span>}</div>
          <p className="price"><b>{rich(p.price)}</b>{p.period && <span>{rich(p.period)}</span>}</p>
          {p.text && <p className="plan-text">{rich(p.text)}</p>}
          <Points items={p.points} />
          <a className="btn" href={p.cta.href}>{rich(p.cta.label)}</a>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ items }) {
  return <div className="faq">{items.map((x, i) => <details key={i}><summary>{rich(x.q)}</summary><p>{rich(x.a)}</p></details>)}</div>;
}

// A static site cannot receive data: the form posts to form.action, an external endpoint.
// level: 2 when the form is in the first screen, right after the h1.
export function LeadForm({ form, ui, level = 3 }) {
  if (!form) return null;
  const Title = `h${level}`;
  const auto = f => ({ email: 'email', tel: 'tel' })[f.type] || ({ name: 'name', company: 'organization' })[f.name];
  return (
    <form className="form" method="post" action={form.action}>
      {form.title && <Title>{rich(form.title)}</Title>}
      {form.fields.map(f => {
        const p = { id: `f-${f.name}`, name: f.name, required: !f.optional };
        return (
          <div className="field" key={f.name}>
            <label htmlFor={p.id}>{rich(f.label)}{f.optional && <span>{` (${ui.optional})`}</span>}</label>
            {f.type === 'textarea' ? <textarea {...p} /> : f.type === 'select' ? (
              <select {...p}><option value="">{ui.choose}</option>{f.options?.map(x => <option key={x}>{x}</option>)}</select>
            ) : <input {...p} type={f.type || 'text'} autoComplete={auto(f)} />}
          </div>
        );
      })}
      <button className="btn" type="submit">{rich(form.button)}</button>
      {form.note && <p className="note">{rich(form.note)}</p>}
    </form>
  );
}

export function Ways({ contact }) {
  const rows = [['phone', contact.phone], ['mail', contact.email], ['pin', contact.address], ['clock', contact.hours]].filter(r => r[1]);
  return (
    <dl className="ways">
      {rows.map(([icon, v]) => <div key={icon}><dt><Icon name={icon} /></dt><dd>{v.href ? <a href={v.href}>{rich(v.label)}</a> : rich(v)}</dd></div>)}
    </dl>
  );
}

// Opening hours: [{ day, time }].
export function Hours({ items }) {
  return items ? <dl className="hours">{items.map((h, i) => <div key={i}><dt>{rich(h.day)}</dt><dd>{rich(h.time)}</dd></div>)}</dl> : null;
}

// One group of a menu or price list: { title, note, items: [{ name, text, price, tag }] }.
export function PriceList({ group }) {
  return (
    <div className="pricelist">
      <h3>{rich(group.title)}</h3>
      {group.note && <p className="note">{rich(group.note)}</p>}
      <ul>
        {group.items.map((x, i) => (
          <li key={i}>
            <p className="pl-top"><b>{rich(x.name)}</b><i aria-hidden="true" />{x.price && <span>{rich(x.price)}</span>}</p>
            {x.text && <p className="pl-text">{rich(x.text)}</p>}
            {x.tag && <span className="badge">{rich(x.tag)}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Money raised against the target. The bar and the figure are the numbers of the content file.
export function Goal({ goal, lang }) {
  if (!goal) return null;
  const part = Math.min(100, Math.round((goal.raised / goal.target) * 100));
  return (
    <div className="goal">
      <p><b><Count value={`${goal.prefix || ''}${new Intl.NumberFormat(lang || 'en').format(goal.raised)}${goal.suffix || ''}`} /></b> <span>{rich(goal.label)}</span></p>
      <div className="fund-bar" role="img" aria-label={`${part} %`}><i className="grow" data-reveal="" style={{ width: `${part}%` }} /></div>
      {goal.note && <p className="note">{rich(goal.note)}</p>}
    </div>
  );
}

// Amounts to give, each one with its own button.
export function Amounts({ items }) {
  return (
    <ul className="amounts">
      {items.map((a, i) => <li key={i} className={a.featured ? 'is-main' : undefined}><b>{rich(a.amount)}</b><p>{rich(a.text)}</p><a className="btn" href={a.cta.href}>{rich(a.cta.label)}</a></li>)}
    </ul>
  );
}

// Parts of a total that add up to 100, with a bar that grows.
export function Shares({ items }) {
  return <ul className="shares">{items.map((s, i) => <li key={i}><p><b>{rich(s.label)}</b><span>{s.percent} %</span></p><div className="fund-bar"><i className="grow" data-reveal="" style={{ width: `${s.percent}%` }} /></div>{s.text && <p className="note">{rich(s.text)}</p>}</li>)}</ul>;
}
