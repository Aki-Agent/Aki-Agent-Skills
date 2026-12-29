import '@/fonts/space-grotesk.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Plans, Points, Screen, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Precise grid drawn with hairlines: split hero with the screen running off the right edge, features in ruled cells
export default function Workbench({ content }) {
  const { hero, stats, features, tour, how, quote, pricing, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              <div className="copy">
                {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
                <h1>{rich(hero.title)}</h1>
                <p className="lead">{rich(hero.text)}</p>
                <Acts from={hero} />
              </div>
              <Screen image={hero.image} variant={1} />
            </div>
          </section>
        )}
        {stats && (
          <div className="stats">
            <ul className="wrap">
              {stats.items?.map((item, i) => (
                <li key={i}>
                  <b>{rich(item.value)}</b>
                  <span>{rich(item.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {features && (
          <section className="sec" id="features">
            <div className="wrap">
              <Head title={features.title} text={features.text} />
              <ul className="cells">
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
          <section id="tour">
            <div className="wrap">
              {tour.title && (
                <div className="head">
                  <h2>{rich(tour.title)}</h2>
                </div>
              )}
              {tour.items?.map((item, i) => (
                <article key={i} className="stop">
                  <div className="txt">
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
          <section className="sec on-deep" id="how">
            <div className="wrap cols">
              <Head title={how.title} text={how.text} />
              <ol className="line">
                {how.items?.map((item, i) => (
                  <li key={i}>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ol>
            </div>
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
        {quote && (
          <figure className="wrap say">
            <blockquote>{rich(quote.text)}</blockquote>
            <figcaption>
              <Face person={quote} />
              <div>
                <b>{rich(quote.author)}</b>
                {quote.role && <span className="note">{rich(quote.role)}</span>}
              </div>
            </figcaption>
          </figure>
        )}
        {faq && (
          <section className="sec" id="faq">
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
