import '@/fonts/syne.css';
import '@/fonts/figtree.css';
import './style.css';
import { Tilt } from '@/components/client';
import { Acts, Face, Foot, Head, LeadForm, Nav, Picture, Points, Ways, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Parallax, Reveal, Trace, Words } from '@/components/visuals';

const SCENES = ['frames', 'shopfront', 'plate', 'home', 'city', 'paws', 'still', 'desk'];
const FIELDS = ['on-primary', 'on-secondary', 'on-deep'];

// Stack of cards: on wide screens each project stays at the top until the next one covers it
export default function Deck({ content }) {
  const { hero, work, services, about, clients, quote, contact, form, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'bubbles'} calm="left" />
          <div className="wrap">
            <div className="copy">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>
                <Words text={hero.title} />
              </h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <Parallax depth={-1} className="fan">
              <span className="frame">
                <Picture image={work.items[2]?.image} scene="plate" />
              </span>
              <span className="frame">
                <Picture image={work.items[1]?.image} scene="shopfront" />
              </span>
              <span className="frame">
                <Picture image={hero.image || work.items[0].image} scene="frames" />
              </span>
            </Parallax>
          </div>
        </section>
        <section className="sec works" id="work">
          <div className="wrap">
            <Head title={work.title} text={work.text} />
            <ol className="stack">
              {work.items.map((item, i) => (
                <li key={i} className={FIELDS[i % 3]} style={{ '--n': Math.min(i, 4) }}>
                  <div className="txt">
                    {(item.type || item.year) && <p className="meta">{rich([item.type, item.year].filter(Boolean).join(', '))}</p>}
                    <h3>{rich(item.title)}</h3>
                    {item.text && <p>{rich(item.text)}</p>}
                    {item.link && (
                      <a className="quiet" href={item.link.href}>
                        {rich(item.link.label)}
                      </a>
                    )}
                  </div>
                  <Tilt className="frame">
                    <Picture image={item.image} scene={SCENES[i % 8]} lazy />
                  </Tilt>
                </li>
              ))}
            </ol>
          </div>
        </section>
        {services && (
          <section className="sec offer" id="services">
            <div className="wrap">
              <Head title={services.title} text={services.text} />
              <ul>
                {services.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="tilt" order={i % 3}>
                    <Ornament name={['blob', 'flower', 'half', 'star', 'drop', 'burst'][i % 6]} motion="sway" />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {about && (
          <section className="sec who on-secondary" id="about">
            <div className="wrap">
              <div className="frame">
                <Picture image={about.image} scene="paws" lazy />
              </div>
              <div className="txt">
                <h2>{rich(about.title)}</h2>
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
                {about.name && (
                  <p>
                    <b>{rich(about.name)}</b>
                    {about.role && <span className="note">{rich(about.role)}</span>}
                  </p>
                )}
              </div>
            </div>
            <Divider kind="arches" />
          </section>
        )}
        {clients && (
          <section className="sec wall" id="clients">
            <div className="wrap">
              <h2>{rich(clients.title)}</h2>
              <Trace kind="underline" />
              <ul>
                {clients.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="zoom" order={i % 4}>
                    <span>{rich(item)}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {quote && (
          <figure className="sec wrap say">
            <blockquote>{rich(quote.text)}</blockquote>
            <figcaption>
              <Face person={quote} />
              <span>
                <b>{rich(quote.author)}</b>
                {quote.role && <span className="note">{rich(quote.role)}</span>}
              </span>
            </figcaption>
          </figure>
        )}
        <section className="sec on-primary" id="contact">
          <div className="wrap reach">
            <div className="txt">
              <h2>{rich(contact.title)}</h2>
              {contact.text && <p className="lead">{rich(contact.text)}</p>}
              <Ways contact={contact} />
            </div>
            <LeadForm form={form} ui={content.ui} />
          </div>
        </section>
      </main>
      <Foot content={content} />
    </>
  );
}
