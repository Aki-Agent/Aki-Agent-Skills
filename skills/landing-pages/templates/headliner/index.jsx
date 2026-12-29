import '@/fonts/big-shoulders.css';
import '@/fonts/manrope.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Nav, Picture, Plans, Points, rich } from '@/components/ui';
import { Backdrop, Divider, Ticker } from '@/components/visuals';

// Concert poster: lights sweep behind giant letters, words run across the page
export default function Headliner({ content }) {
  const { hero, about, speakers, agenda, tickets, venue, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'beams'} />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>{rich(hero.title)}</h1>
            <div className="row">
              <dl className="when">
                <div>
                  <dd>{rich(hero.date)}</dd>
                </div>
                {hero.time && (
                  <div>
                    <dd>{rich(hero.time)}</dd>
                  </div>
                )}
                <div>
                  <dd>{rich(hero.place)}</dd>
                </div>
              </dl>
              <div className="copy">
                <p className="lead">{rich(hero.text)}</p>
                <Acts from={hero} />
              </div>
            </div>
          </div>
          {hero.image && (
            <div className="wrap">
              <div className="frame wide">
                <Picture image={hero.image} />
              </div>
            </div>
          )}
        </section>
        <div className="bands">
          <div className="on-primary">
            <Ticker words={[hero.date, hero.place, hero.time]} ornament="asterisk" />
          </div>
          <div className="on-secondary">
            <Ticker words={[content.brand.name, hero.cta.label]} ornament="star" reverse />
          </div>
        </div>
        {about && (
          <section className="sec" id="about">
            <div className="wrap why">
              <h2>{rich(about.title)}</h2>
              <div className="txt">
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
            </div>
          </section>
        )}
        {speakers && (
          <section className="sec cast on-secondary" id="speakers">
            <div className="wrap">
              <Head title={speakers.title} text={speakers.text} />
              <ul>
                {speakers.items.map((item, i) => (
                  <li key={i}>
                    <Face person={item} />
                    <h3>{rich(item.name)}</h3>
                    {item.topic && <p>{rich(item.topic)}</p>}
                    {item.role && <p className="note">{rich(item.role)}</p>}
                  </li>
                ))}
              </ul>
            </div>
            <Divider kind="torn" />
          </section>
        )}
        <section className="sec" id="agenda">
          <div className="wrap">
            <Head title={agenda.title} text={agenda.text} />
            <ol className="slots">
              {agenda.items.map((item, i) => (
                <li key={i}>
                  <time>{rich(item.time)}</time>
                  <div>
                    <h3>{rich(item.title)}</h3>
                    {item.text && <p>{rich(item.text)}</p>}
                  </div>
                  {item.who && <span>{rich(item.who)}</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="sec buy on-primary" id="tickets">
          <div className="wrap">
            <Head title={tickets.title} text={tickets.text} />
            <Plans plans={tickets.plans} />
          </div>
        </section>
        {venue && (
          <section className="sec" id="venue">
            <div className="wrap where">
              <div className="frame">
                <Picture image={venue.image} scene="stage" lazy />
              </div>
              <div className="txt">
                <h2>{rich(venue.title)}</h2>
                {venue.text && <p className="lead">{rich(venue.text)}</p>}
                <address>{rich(venue.address)}</address>
                {venue.link && (
                  <a className="quiet" href={venue.link.href}>
                    {rich(venue.link.label)}
                  </a>
                )}
              </div>
            </div>
          </section>
        )}
        {faq && (
          <section className="faqs" id="faq">
            <div className="wrap ask">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
