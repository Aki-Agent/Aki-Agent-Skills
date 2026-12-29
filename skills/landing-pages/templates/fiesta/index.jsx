import '@/fonts/unbounded.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Picture, Points, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal } from '@/components/visuals';

// Paper cuts: confetti around a centered title, programme and tickets as cut paper
export default function Fiesta({ content }) {
  const { hero, about, speakers, agenda, tickets, venue, faq, visuals } = content;
  const facts = [['calendar', hero.date], ['clock', hero.time], ['pin', hero.place]].filter(f => f[1]);
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'confetti'} calm="center" />
          <div className="wrap enter">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>{rich(hero.title)}</h1>
            <ul className="facts">
              {facts.map(([icon, text]) => (
                <li key={icon}>
                  <Icon name={icon} />
                  {rich(text)}
                </li>
              ))}
            </ul>
            <p className="lead">{rich(hero.text)}</p>
            <Acts from={hero} />
            {hero.image && (
              <div className="frame wide">
                <Picture image={hero.image} />
              </div>
            )}
          </div>
          <Divider kind="zigzag" to="var(--primary)" />
        </section>
        {about && (
          <section className="sec why on-primary" id="about">
            <div className="wrap">
              <h2>{rich(about.title)}</h2>
              <div className="txt">
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
            </div>
            <Divider kind="zigzag" />
          </section>
        )}
        {speakers && (
          <section className="sec" id="speakers">
            <div className="wrap">
              <Head title={speakers.title} text={speakers.text} />
              <ul className="cast">
                {speakers.items.map((item, i) => (
                  <li key={i}>
                    <span className="cut">
                      <Ornament name={['flower', 'burst', 'blob', 'star'][i % 4]} motion="sway" />
                      <Face person={item} />
                    </span>
                    <h3>{rich(item.name)}</h3>
                    {item.role && <p className="note">{rich(item.role)}</p>}
                    {item.topic && <p>{rich(item.topic)}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <section className="sec prog" id="agenda">
          <div className="wrap">
            <Head title={agenda.title} text={agenda.text} />
            <ol className="slots">
              {agenda.items.map((item, i) => (
                <Reveal as="li" key={i}>
                  <time>{rich(item.time)}</time>
                  <h3>{rich(item.title)}</h3>
                  {item.text && <p>{rich(item.text)}</p>}
                  {item.who && <b>{rich(item.who)}</b>}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
        <section className="sec" id="tickets">
          <div className="wrap">
            <Head title={tickets.title} text={tickets.text} />
            <ul className="stubs">
              {tickets.plans.map((plan, i) => (
                <li key={i} className={plan.featured ? 'stub on-secondary' : 'stub on-primary'}>
                  <div className="cost">
                    <h3>{rich(plan.name)}</h3>
                    <b>{rich(plan.price)}</b>
                    {plan.period && <span>{rich(plan.period)}</span>}
                    {plan.badge && <span className="badge">{rich(plan.badge)}</span>}
                  </div>
                  <div className="body">
                    {plan.text && <p>{rich(plan.text)}</p>}
                    <Points items={plan.points} />
                    <a className="btn" href={plan.cta.href}>
                      {rich(plan.cta.label)}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {venue && (
          <section className="where" id="venue">
            <div className="wrap">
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
                <Picture image={venue.image} scene="city" lazy />
              </div>
            </div>
          </section>
        )}
        {faq && (
          <section className="sec" id="faq">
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
