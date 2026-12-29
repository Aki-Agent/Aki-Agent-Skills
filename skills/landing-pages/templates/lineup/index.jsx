import '@/fonts/space-grotesk.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Picture, Plans, Points, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Programme poster: the date as the largest element beside the title, a facts bar, sessions as a wide ruled list
export default function Lineup({ content }) {
  const { hero, about, speakers, agenda, tickets, venue, faq, visuals } = content;
  return (
    <>
      <div className="on-primary">
        <Nav content={content} />
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <div className="row">
                <div className="copy">
                  <p className="lead">{rich(hero.text)}</p>
                  <Acts from={hero} />
                </div>
                <dl className="facts">
                  <div className="day">
                    <dt className="ico-row">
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
              </div>
            </div>
          </section>
        )}
      </div>
      <main id="main">
        {hero && (
          <div className="band">
            <Picture image={hero.image} />
            {!hero.image && <span className="art"></span>}
          </div>
        )}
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
          <section id="speakers">
            <div className="wrap">
              <Head title={speakers.title} text={speakers.text} />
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
              <Head title={agenda.title} text={agenda.text} />
              <ol className="prog">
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
          </section>
        )}
        {tickets && (
          <section className="sec tix on-secondary" id="tickets">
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
                {venue.text && <p className="lead">{rich(venue.text)}</p>}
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
          <section className="sec" id="faq" style={{ paddingTop: 0 }}>
            <div className="wrap ask">
              <Head title={faq.title} text={faq.text} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
