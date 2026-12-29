import '@/fonts/syne.css';
import '@/fonts/manrope.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, Nav, Picture, Points, Stars, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal } from '@/components/visuals';

// Calm water: waves move under the product, images sit in round windows
export default function Tide({ content }) {
  const { hero, benefits, story, details, gallery, reviews, offer, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'waves'} />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
              {hero.price && (
                <p className="cost">
                  <b>{rich(hero.price)}</b>
                  {hero.price_note && <span>{rich(hero.price_note)}</span>}
                </p>
              )}
            </div>
            <div className="port">
              <div className="frame">
                <Picture image={hero.image} scene="still" />
              </div>
              <Ornament name="drop" motion="float" className="d1" />
              <Ornament name="drop" motion="float" className="d2" />
            </div>
          </div>
        </section>
        <section className="sec gains on-primary" id="benefits">
          <div className="wrap">
            <Head title={benefits.title} />
            <ul>
              {benefits.items.map((item, i) => (
                <li key={i}>
                  <Icon name={item.icon} />
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                </li>
              ))}
            </ul>
          </div>
          <Divider kind="wave" />
        </section>
        {story && (
          <section className="sec" id="story">
            <div className="wrap story">
              <div className="txt">
                <h2>{rich(story.title)}</h2>
                <p>{rich(story.text)}</p>
              </div>
              <Reveal className="frame">
                <Picture image={story.image} scene="plants" lazy />
              </Reveal>
            </div>
          </section>
        )}
        {gallery && (
          <section id="gallery">
            <div className="wrap">
              {gallery.title && <Head title={gallery.title} />}
              <div className="shots">
                {gallery.items.map((item, i) => (
                  <figure key={i}>
                    <div className="frame">
                      <Picture image={item.image} scene={['hills', 'home', 'plants', 'still'][i % 4]} lazy />
                    </div>
                    {item.caption && <figcaption>{rich(item.caption)}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
        {details && (
          <section className="sec" id="details">
            <div className="wrap facts">
              <Head title={details.title} text={details.text} />
              <dl>
                {details.items.map((item, i) => (
                  <div key={i}>
                    <dt>{rich(item.label)}</dt>
                    <dd>{rich(item.value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}
        {reviews && (
          <section className="sec said on-secondary" id="reviews">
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
        {faq && (
          <section className="sec" id="faq">
            <div className="wrap faqs">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        <section className="deal on-deep" id="buy">
          <Backdrop name="waves" />
          <div className="wrap">
            <div className="txt">
              <h2>{rich(offer.title)}</h2>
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
        </section>
      </main>
      <Foot content={content} />
    </>
  );
}
