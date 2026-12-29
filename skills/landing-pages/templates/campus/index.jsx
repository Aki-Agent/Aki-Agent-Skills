import '@/fonts/manrope.css';
import './style.css';
import { Face, Faq, Foot, Head, Icon, Nav, Picture, Plans, Points, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Course page: a registration card with date, time and place stays beside the text while the reader scrolls
export default function Campus({ content }) {
  const { hero, about, speakers, agenda, tickets, venue, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main" className="page">
        {hero && (
          <>
            <section className="hero">
              <Backdrop name={visuals?.background} />
              <div className="wrap">
                <div className="copy">
                  {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
                  <h1>{rich(hero.title)}</h1>
                  <p className="lead">{rich(hero.text)}</p>
                  {hero.cta2 && (
                    <p>
                      <a className="quiet" href={hero.cta2.href}>
                        {rich(hero.cta2.label)}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </section>
            <aside className="side wrap">
              <div className="pass">
                <div className="frame">
                  <Picture image={hero.image} art={5} />
                </div>
                <div className="in">
                  <dl>
                    <div className="day">
                      <dt>
                        <Icon name="calendar" />
                      </dt>
                      <dd>{rich(hero.date)}</dd>
                    </div>
                    {hero.time && (
                      <div>
                        <dt>
                          <Icon name="clock" />
                        </dt>
                        <dd>{rich(hero.time)}</dd>
                      </div>
                    )}
                    <div>
                      <dt>
                        <Icon name="pin" />
                      </dt>
                      <dd>{rich(hero.place)}</dd>
                    </div>
                  </dl>
                  <a className="btn" href={hero.cta.href}>
                    {rich(hero.cta.label)}
                  </a>
                  {hero.note && <p className="note">{rich(hero.note)}</p>}
                </div>
              </div>
            </aside>
          </>
        )}
        <div className="main">
          {about && (
            <section className="sec" id="about">
              <div className="wrap why">
                <h2>{rich(about.title)}</h2>
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
            </section>
          )}
          {speakers && (
            <section className="sec" id="speakers">
              <div className="wrap">
                <Head title={speakers.title} text={speakers.text} />
                <ul className="cast">
                  {speakers.items?.map((item, i) => (
                    <li key={i}>
                      <Face person={item} />
                      <div>
                        <h3>{rich(item.name)}</h3>
                        {item.role && <p className="note">{rich(item.role)}</p>}
                        {item.topic && <p className="topic">{rich(item.topic)}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
          {agenda && (
            <section className="sec" id="agenda">
              <div className="wrap">
                <Head title={agenda.title} text={agenda.text} />
                <ol className="slots">
                  {agenda.items?.map((item, i) => (
                    <li key={i}>
                      <time>{rich(item.time)}</time>
                      <div>
                        <h3>{rich(item.title)}</h3>
                        {item.text && <p>{rich(item.text)}</p>}
                        {item.who && <span className="who">{rich(item.who)}</span>}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}
          {tickets && (
            <section className="sec" id="tickets">
              <div className="wrap">
                <Head title={tickets.title} text={tickets.text} />
                <Plans plans={tickets.plans} />
              </div>
            </section>
          )}
          {venue && (
            <section className="sec" id="venue">
              <div className="wrap where">
                <div className="txt">
                  <h2>{rich(venue.title)}</h2>
                  {venue.text && <p>{rich(venue.text)}</p>}
                  <address>{rich(venue.address)}</address>
                  {venue.link && (
                    <a className="quiet" href={venue.link.href}>
                      {rich(venue.link.label)}
                    </a>
                  )}
                </div>
                <div className="frame">
                  <Picture image={venue.image} art={3} />
                </div>
              </div>
            </section>
          )}
          {faq && (
            <section className="sec" id="faq">
              <div className="wrap">
                <Head title={faq.title} text={faq.text} />
                <Faq items={faq.items} />
              </div>
            </section>
          )}
        </div>
      </main>
      <Foot content={content} />
    </>
  );
}
