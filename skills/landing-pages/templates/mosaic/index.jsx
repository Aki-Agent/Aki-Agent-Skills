import '@/fonts/syne.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Plans, Points, Screen, rich } from '@/components/ui';
import { Backdrop, Ornament, Ticker } from '@/components/visuals';

// Modernist poster: the first screen is half text, half a wall of tiles that turn
export default function Mosaic({ content }) {
  const { hero, stats, features, tour, how, quote, pricing, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <div className="copy enter">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>{rich(hero.title)}</h1>
            <p className="lead">{rich(hero.text)}</p>
            <Acts from={hero} />
          </div>
          <div className="wall">
            <Backdrop name={visuals?.background || 'tiles'} strong />
            {hero.image && <Screen image={hero.image} />}
          </div>
        </section>
        <Ticker words={features.items.map(item => item.title)} ornament="half" />
        <section className="sec" id="features">
          <div className="wrap">
            <Head title={features.title} text={features.text} />
            <ul className="blocks">
              {features.items.map((item, i) => (
                <li key={i}>
                  <Icon name={item.icon} />
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {stats && (
          <div className="on-secondary">
            <ul className="wrap stats">
              {stats.items.map((item, i) => (
                <li key={i}>
                  <b>{rich(item.value)}</b>
                  <span>{rich(item.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tour && (
          <section className="sec" id="tour">
            <div className="wrap">
              {tour.title && <Head title={tour.title} />}
              {tour.items.map((item, i) => (
                <article className="stop" key={i}>
                  <div className="txt">
                    <Ornament name={['arcs', 'flower', 'burst'][i % 3]} motion="sway" />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                    <Points items={item.points} />
                  </div>
                  <div className="tray">
                    <Screen image={item.image} variant={(i % 2) + 1} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        {how && (
          <section className="sec how on-primary" id="how">
            <div className="wrap">
              <Head title={how.title} />
              <ol>
                {how.items.map((item, i) => (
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
        {pricing && (
          <section className="sec cost" id="pricing">
            <div className="wrap">
              <Head title={pricing.title} text={pricing.text} />
              <Plans plans={pricing.plans} />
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
        <section className="end" id="start">
          <div className="wall">
            <Backdrop name="tiles" strong />
          </div>
          <div className="copy">
            <h2>{rich(final.title)}</h2>
            {final.text && <p className="lead">{rich(final.text)}</p>}
            <Acts from={final} />
          </div>
        </section>
      </main>
      <Foot content={content} />
    </>
  );
}
