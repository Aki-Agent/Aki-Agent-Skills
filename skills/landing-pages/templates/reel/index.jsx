import '@/fonts/space-grotesk.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Foot, Head, LeadForm, Nav, Picture, Points, Ways, rich } from '@/components/ui';
import { Backdrop, Marquee, Reveal, Words } from '@/components/visuals';

const SCENES = ['lens', 'stage', 'city', 'shore', 'crowd', 'hills', 'frames', 'still'];

// Screening room: a strip of film runs under the title, then each work takes the whole width
export default function Reel({ content }) {
  const { hero, work, services, about, clients, quote, contact, form, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'bars'} />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>
              <Words text={hero.title} />
            </h1>
            <div className="copy">
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
          </div>
        </section>
        <div className="film" aria-hidden="true">
          <Marquee>
            {[hero, ...work.items].map((item, i) => (
              <span className="frame" key={i}>
                <Picture image={item.image} scene={SCENES[i % 8]} />
              </span>
            ))}
          </Marquee>
        </div>
        <section className="sec" id="work">
          <div className="wrap">
            <Head title={work.title} text={work.text} />
            <ol className="shots">
              {work.items.map((item, i) => (
                <li key={i}>
                  <Reveal effect={i % 2 ? 'right' : 'left'} className="frame">
                    <Picture image={item.image} scene={SCENES[(i + 1) % 8]} lazy />
                  </Reveal>
                  <div className="cap">
                    <h3>{rich(item.title)}</h3>
                    {(item.type || item.year) && <p className="meta">{rich([item.type, item.year].filter(Boolean).join(', '))}</p>}
                    {item.text && <p>{rich(item.text)}</p>}
                    {item.link && (
                      <a className="quiet" href={item.link.href}>
                        {rich(item.link.label)}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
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
        {services && (
          <section className="sec offer on-primary" id="services">
            <div className="wrap">
              <Head title={services.title} text={services.text} />
              <ul>
                {services.items.map((item, i) => (
                  <li key={i}>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {about && (
          <section className="sec who" id="about">
            <div className="wrap">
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
              <Reveal effect="zoom" className="frame">
                <Picture image={about.image} scene="lens" lazy />
              </Reveal>
            </div>
          </section>
        )}
        {clients && (
          <section className="credits" id="clients">
            <div className="wrap">
              <h2>{rich(clients.title)}</h2>
              <ul>
                {clients.items.map((item, i) => (
                  <Reveal as="li" key={i}>
                    {rich(item)}
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        <section className="sec on-secondary call" id="contact">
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
