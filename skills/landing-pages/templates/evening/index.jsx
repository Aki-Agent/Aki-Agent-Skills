import '@/fonts/fraunces.css';
import '@/fonts/manrope.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Nav, Picture, Plans, Points, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Dark invitation: centered light serif, a round moon behind the date, programme set like a menu
export default function Evening({ content }) {
  const { hero, about, speakers, agenda, tickets, venue, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <div className="moon">
                <b>{rich(hero.date)}</b>
                {hero.time && <span>{rich(hero.time)}</span>}
              </div>
              <p className="place">{rich(hero.place)}</p>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            {hero.image && (
              <div className="wrap">
                <div className="wide">
                  <Picture image={hero.image} />
                </div>
              </div>
            )}
          </section>
        )}
        {about && (
          <section className="sec" id="about" style={{ paddingTop: 0 }}>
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
          <section id="speakers">
            <div className="wrap">
              <div className="head mid">
                <h2>{rich(speakers.title)}</h2>
                {speakers.text && <p className="lead">{rich(speakers.text)}</p>}
              </div>
              <ul className="cast">
                {speakers.items?.map((item, i) => (
                  <li key={i}>
                    <Face person={item} />
                    <h3>{rich(item.name)}</h3>
                    {item.role && <p className="note">{rich(item.role)}</p>}
                    {item.topic && <p className="topic">{rich(item.topic)}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {agenda && (
          <section className="sec" id="agenda">
            <div className="wrap">
              <div className="menu-card">
                <div className="head mid">
                  <h2>{rich(agenda.title)}</h2>
                  {agenda.text && <p className="lead">{rich(agenda.text)}</p>}
                </div>
                <ol>
                  {agenda.items?.map((item, i) => (
                    <li key={i}>
                      <time>{rich(item.time)}</time>
                      <h3>{rich(item.title)}</h3>
                      {item.text && <p>{rich(item.text)}</p>}
                      {item.who && <span className="who">{rich(item.who)}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )}
        {tickets && (
          <section id="tickets">
            <div className="wrap">
              <div className="head mid">
                <h2>{rich(tickets.title)}</h2>
                {tickets.text && <p className="lead">{rich(tickets.text)}</p>}
              </div>
              <Plans plans={tickets.plans} />
            </div>
          </section>
        )}
        {venue && (
          <section className="sec" id="venue">
            <div className="wrap where">
              <div className="frame">
                <Picture image={venue.image} art={1} />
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
          <section className="sec" id="faq" style={{ paddingTop: 0 }}>
            <div className="wrap">
              <div className="faqs">
                <Head title={faq.title} text={faq.text} />
                <Faq items={faq.items} />
              </div>
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
