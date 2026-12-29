import '@/fonts/big-shoulders.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, Nav, Picture, Points, Stars, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal, Seal, Ticker } from '@/components/visuals';

// Retro packaging: rays turn behind the product, the title is a label
export default function Sunburst({ content }) {
  const { hero, benefits, story, details, gallery, reviews, offer, faq, visuals } = content;
  return (
    <>
      <div className="on-secondary">
        <Nav content={content} />
        <section className="hero">
          <Backdrop name={visuals?.background || 'rays'} calm="left" />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              {hero.price && (
                <p className="cost">
                  <b>{rich(hero.price)}</b>
                  {hero.price_note && <span>{rich(hero.price_note)}</span>}
                </p>
              )}
              <Acts from={hero} />
            </div>
            <div className={hero.image ? 'pack' : 'pack drawn'}>
              <Picture image={hero.image} scene="still" />
              {hero.eyebrow && <Seal text={hero.eyebrow} ornament="star" />}
            </div>
          </div>
          <Divider kind="zigzag" to="var(--primary)" />
        </section>
      </div>
      <main id="main">
        <div className="band on-primary">
          <Ticker words={benefits.items.map(item => item.title)} ornament="burst" />
        </div>
        <section className="sec" id="benefits">
          <div className="wrap">
            <Head title={benefits.title} />
            <ul className="gains">
              {benefits.items.map((item, i) => (
                <Reveal as="li" key={i}>
                  <span className="medal">
                    <Ornament name="burst" motion="spin" />
                    <Icon name={item.icon} />
                  </span>
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
        {story && (
          <section className="sec story on-primary" id="story">
            <div className="wrap">
              <div className="frame">
                <Picture image={story.image} scene="hills" lazy />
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
            <div className="wrap">
              <div className="label">
                <h2>{rich(details.title)}</h2>
                {details.text && <p>{rich(details.text)}</p>}
                <dl>
                  {details.items.map((item, i) => (
                    <div key={i}>
                      <dt>{rich(item.label)}</dt>
                      <dd>{rich(item.value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        )}
        {gallery && (
          <section className="shelf" id="gallery">
            <div className="wrap">
              {gallery.title && <Head title={gallery.title} />}
              <div className="shots">
                {gallery.items.map((item, i) => (
                  <figure key={i}>
                    <div className="frame">
                      <Picture image={item.image} scene={['plants', 'city', 'home', 'desk'][i % 4]} lazy />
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
              <Head title={reviews.title} />
              <ul className="revs">
                {reviews.items.map((item, i) => (
                  <li key={i}>
                    <Stars rating={item.rating} />
                    <p>{rich(item.text)}</p>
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
        <section className="sec deal on-secondary" id="buy">
          <Backdrop name="rays" calm="center" />
          <div className="wrap">
            <h2>{rich(offer.title)}</h2>
            {offer.text && <p className="lead">{rich(offer.text)}</p>}
            <p className="cost">
              <b>{rich(offer.price)}</b>
              {offer.old_price && <s>{rich(offer.old_price)}</s>}
            </p>
            <Points items={offer.points} />
            <Acts from={offer} />
          </div>
        </section>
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
