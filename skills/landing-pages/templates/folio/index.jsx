import '@/fonts/bodoni-moda.css';
import '@/fonts/manrope.css';
import './style.css';
import { Acts, Face, Foot, Head, LeadForm, Nav, Picture, Points, Ways, rich } from '@/components/ui';
import { Backdrop, Reveal, Trace, Words } from '@/components/visuals';

const SCENES = ['frames', 'city', 'desk', 'still', 'stage', 'hills', 'home', 'shore'];

// Printed index: the title fills the page and every project is a ruled row
export default function Folio({ content }) {
  const { hero, work, services, about, clients, quote, contact, form, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background} calm="center" />
          <div className="wrap">
            <h1>
              <Words text={hero.title} />
            </h1>
            <div className="intro">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <div className="copy">
                <p className="lead">{rich(hero.text)}</p>
                <Acts from={hero} />
              </div>
            </div>
            {hero.image && (
              <div className="frame wide">
                <Picture image={hero.image} />
              </div>
            )}
          </div>
        </section>
        <section className="sec works" id="work">
          <div className="wrap">
            <Head title={work.title} text={work.text} />
            <ol className="index">
              {work.items.map((item, i) => (
                <li key={i}>
                  <p className="meta">
                    {item.year && <span>{rich(item.year)}</span>}
                    {item.type && <span>{rich(item.type)}</span>}
                  </p>
                  <h3>{rich(item.title)}</h3>
                  <div className="txt">
                    {item.text && <p>{rich(item.text)}</p>}
                    {item.link && (
                      <a className="quiet" href={item.link.href}>
                        {rich(item.link.label)}
                      </a>
                    )}
                  </div>
                  <Reveal effect="wipe" className="frame">
                    <Picture image={item.image} scene={SCENES[i % 8]} lazy />
                  </Reveal>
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
                  <Reveal as="li" key={i} order={i % 3}>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {about && (
          <section className="sec who" id="about">
            <div className="wrap">
              <div className="frame">
                <Picture image={about.image} scene="desk" lazy />
              </div>
              <div className="txt">
                <h2>{rich(about.title)}</h2>
                <p className="first">{rich(about.text)}</p>
                <Points items={about.points} />
                {about.name && (
                  <p>
                    <b>{rich(about.name)}</b>
                    {about.role && <span className="note">{rich(about.role)}</span>}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
        {clients && (
          <section className="sec trust" id="clients">
            <div className="wrap">
              <h2>{rich(clients.title)}</h2>
              <Trace kind="line" />
              <ul>
                {clients.items.map((item, i) => (
                  <li key={i}>{rich(item)}</li>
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
        <section className="sec on-deep" id="contact">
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
