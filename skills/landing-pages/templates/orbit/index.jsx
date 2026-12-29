import '@/fonts/unbounded.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, Nav, Plans, Points, Screen, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal } from '@/components/visuals';

// Night sky: planets turn around the product, features hang from orbit lines
export default function Orbit({ content }) {
  const { hero, stats, features, tour, how, quote, pricing, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'orbits'} calm="center" />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1 className="marked">{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <div className="planet">
              <Screen image={hero.image} variant={2} />
            </div>
          </div>
        </section>
        {stats && (
          <ul className="wrap stats">
            {stats.items.map((item, i) => (
              <li key={i}>
                <b>{rich(item.value)}</b>
                <span>{rich(item.label)}</span>
              </li>
            ))}
          </ul>
        )}
        <section className="sec" id="features">
          <div className="wrap">
            <Head title={features.title} text={features.text} />
            <ul className="moons">
              {features.items.map((item, i) => (
                <Reveal as="li" key={i}>
                  <span className="moon">
                    <Icon name={item.icon} />
                  </span>
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
        {tour && (
          <section className="sec tour on-primary" id="tour">
            <div className="wrap">
              {tour.title && <Head title={tour.title} />}
              {tour.items.map((item, i) => (
                <article className="stop" key={i}>
                  <div className="txt">
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                    <Points items={item.points} />
                  </div>
                  <Screen image={item.image} variant={(i % 2) + 1} />
                </article>
              ))}
            </div>
            <Divider kind="curve" />
          </section>
        )}
        {how && (
          <section className="sec" id="how">
            <div className="wrap">
              <Head title={how.title} />
              <ol className="path">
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
          <figure className="wrap say">
            <Ornament name="rings" motion="spin" className="halo" />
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
          <section className="sec" id="pricing">
            <div className="wrap">
              <Head title={pricing.title} text={pricing.text} />
              <Plans plans={pricing.plans} />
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
        <section className="sec end on-secondary" id="start">
          <Backdrop name="pulse" />
          <div className="wrap">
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
