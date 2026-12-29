import '@/fonts/archivo.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, Nav, Picture, Points, Stars, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Street poster: expanded black lettering across the full width, one loud color, specifications as oversized figures
export default function Poster({ content }) {
  const { hero, benefits, story, details, gallery, reviews, offer, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              <h1>{rich(hero.title)}</h1>
              <div className="row">
                <div className="copy">
                  {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
                  <p className="lead">{rich(hero.text)}</p>
                  {hero.price && (
                    <p className="cost">
                      <b>{rich(hero.price)}</b>
                      {hero.price_note && <span>{rich(hero.price_note)}</span>}
                    </p>
                  )}
                  <Acts from={hero} />
                </div>
                <div className="frame">
                  <Picture image={hero.image} art={4} />
                </div>
              </div>
            </div>
          </section>
        )}
        {benefits && (
          <section className="sec" id="benefits">
            <div className="wrap">
              <Head title={benefits.title} text={benefits.text} />
              <ul className="gains">
                {benefits.items?.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
                    <div>
                      <h3>{rich(item.title)}</h3>
                      <p>{rich(item.text)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {story && (
          <section className="sec story on-secondary" id="story">
            <div className="wrap">
              <div className="txt">
                <h2>{rich(story.title)}</h2>
                <p>{rich(story.text)}</p>
              </div>
              <div className="frame">
                <Picture image={story.image} art={2} />
              </div>
            </div>
          </section>
        )}
        {details && (
          <section className="sec spec" id="details">
            <div className="wrap">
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
          <section className="sec on-primary" id="buy">
            <div className="wrap deal">
              <h2>{rich(offer.title)}</h2>
              <div className="low">
                <div className="txt">
                  {offer.text && <p className="lead">{rich(offer.text)}</p>}
                  <Points items={offer.points} />
                </div>
                <div className="pay">
                  <p className="cost">
                    <b>{rich(offer.price)}</b>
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
