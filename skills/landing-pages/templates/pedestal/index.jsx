import '@/fonts/bricolage-grotesque.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, Nav, Picture, Points, Stars, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// The product stands in the middle of a colored field, headline on one side and price on the other
export default function Pedestal({ content }) {
  const { hero, benefits, story, details, gallery, reviews, offer, faq, visuals } = content;
  return (
    <>
      <div className="on-secondary">
        <Nav content={content} />
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              <div className="copy">
                {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
                <h1>{rich(hero.title)}</h1>
                <p className="lead">{rich(hero.text)}</p>
              </div>
              <div className="stage">
                <Picture image={hero.image} />
                {!hero.image && (
                  <div className="shape" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                  </div>
                )}
              </div>
              <div className="buy">
                {hero.price && <p className="cost">{rich(hero.price)}</p>}
                {hero.price_note && <p>{rich(hero.price_note)}</p>}
                <Acts from={hero} />
              </div>
            </div>
          </section>
        )}
      </div>
      <main id="main">
        {benefits && (
          <section className="sec" id="benefits">
            <div className="wrap">
              <Head title={benefits.title} text={benefits.text} />
              <ul className="gains">
                {benefits.items?.map((item, i) => (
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
        {story && (
          <section className="sec story on-deep" id="story">
            <div className="wrap">
              <div className="frame">
                <Picture image={story.image} art={2} />
              </div>
              <div className="txt">
                <h2>{rich(story.title)}</h2>
                <p>{rich(story.text)}</p>
              </div>
            </div>
          </section>
        )}
        {details && (
          <section className="sec" id="details">
            <div className="wrap spec">
              <Head title={details.title} text={details.text} />
              <dl>
                {details.items?.map((item, i) => (
                  <div key={i}>
                    <dt>{rich(item.label)}</dt>
                    <dd>{rich(item.value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}
        {gallery && (
          <section id="gallery">
            <div className="wrap">
              {gallery.title && (
                <div className="head">
                  <h2>{rich(gallery.title)}</h2>
                </div>
              )}
              <div className="shots">
                {gallery.items?.map((item, i) => (
                  <figure key={i}>
                    <div className="frame">
                      <Picture image={item.image} art={i + 1} lazy />
                    </div>
                    {item.caption && <figcaption>{rich(item.caption)}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
        {reviews && (
          <section className="sec" id="reviews">
            <div className="wrap">
              <Head title={reviews.title} text={reviews.text} />
              <ul className="revs">
                {reviews.items?.map((item, i) => (
                  <li key={i}>
                    <div>
                      <Stars rating={item.rating} />
                      <p>{rich(item.text)}</p>
                    </div>
                    <div>
                      <b>{rich(item.author)}</b>
                      {item.role && <span className="note">{rich(item.role)}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {offer && (
          <section id="buy">
            <div className="wrap">
              <div className="deal on-primary">
                <div className="txt">
                  <h2>{rich(offer.title)}</h2>
                  {offer.text && <p className="lead">{rich(offer.text)}</p>}
                  <Points items={offer.points} />
                </div>
                <div className="pay">
                  <p className="cost">
                    {rich(offer.price)}
                    {offer.old_price && <s>{rich(offer.old_price)}</s>}
                  </p>
                  <Acts from={offer} />
                </div>
              </div>
            </div>
          </section>
        )}
        {faq && (
          <section className="sec" id="faq">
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
