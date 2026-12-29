import '@/fonts/bricolage-grotesque.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Plans, Points, Screen, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Saturated color field with a centered headline; the product screen crosses the edge into the page
export default function Signal({ content }) {
  const { hero, stats, features, tour, how, quote, pricing, faq, final, visuals } = content;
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
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
          </section>
        )}
      </div>
      <main id="main">
        <div className="wrap show">
          {hero && <Screen image={hero.image} variant={1} />}
          {stats && (
            <ul className="stats">
              {stats.items?.map((item, i) => (
                <li key={i}>
                  <b>{rich(item.value)}</b>
                  <span>{rich(item.label)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {features && (
          <section className="sec" id="features">
            <div className="wrap feat">
              <Head title={features.title} text={features.text} />
              <ul>
                {features.items?.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {tour && (
          <section className="sec on-deep" id="tour">
            <div className="wrap tour">
              {tour.title && (
                <div className="head">
                  <h2>{rich(tour.title)}</h2>
                </div>
              )}
              {tour.items?.map((item, i) => (
                <article key={i} className="stop">
                  <div>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                    <Points items={item.points} />
                  </div>
                  <Screen image={item.image} variant={i + 1} />
                </article>
              ))}
            </div>
          </section>
        )}
        {how && (
          <section className="sec how" id="how">
            <div className="wrap">
              <Head title={how.title} text={how.text} />
              <ol>
                {how.items?.map((item, i) => (
                  <li key={i}>
                    <b>{i + 1}</b>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
        {quote && (
          <section className="say on-secondary">
            <figure className="wrap">
              <blockquote>{rich(quote.text)}</blockquote>
              <figcaption>
                <Face person={quote} />
                <div>
                  <b>{rich(quote.author)}</b>
                  {quote.role && <span>{rich(quote.role)}</span>}
                </div>
              </figcaption>
            </figure>
          </section>
        )}
        {pricing && (
          <section className="sec" id="pricing">
            <div className="wrap">
              <Head title={pricing.title} text={pricing.text} />
              <Plans plans={pricing.plans} />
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
        {final && (
          <section className="sec end on-primary" id="start">
            <div className="wrap">
              <h2>{rich(final.title)}</h2>
              {final.text && <p className="lead">{rich(final.text)}</p>}
              <Acts from={final} />
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
