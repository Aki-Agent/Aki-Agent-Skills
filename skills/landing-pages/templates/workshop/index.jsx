import '@/fonts/archivo.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, Points, Stars, Ways, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Heavy wide lettering on a flat color field, photo cut into the corner, services as a price list
export default function Workshop({ content }) {
  const { hero, trust, services, how, about, reviews, faq, contact, form, visuals } = content;
  return (
    <>
      <div className="top on-primary">
        <Nav content={content} />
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
              <div className="frame">
                <Picture image={hero.image} art={6} />
              </div>
            </div>
          </section>
        )}
      </div>
      <main id="main">
        {trust && (
          <div className="trust on-deep">
            <ul className="wrap">
              {trust.items?.map((item, i) => (
                <li key={i}>
                  <b>{rich(item.value)}</b>
                  <span>{rich(item.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {services && (
          <section className="sec" id="services">
            <div className="wrap">
              <Head title={services.title} text={services.text} />
              <ul className="jobs">
                {services.items?.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                    {item.price && <b>{rich(item.price)}</b>}
                  </li>
                ))}
              </ul>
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
        {about && (
          <section className="sec" id="about">
            <div className="wrap about">
              <div className="frame">
                <Picture image={about.image} art={3} />
              </div>
              <div className="txt">
                <h2>{rich(about.title)}</h2>
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
                {about.name && (
                  <p className="sign">
                    <b>{rich(about.name)}</b>
                    {about.role && <span className="note">{rich(about.role)}</span>}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
        {reviews && (
          <section className="sec" id="reviews" style={{ paddingTop: 0 }}>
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
        {faq && (
          <section className="sec" id="faq" style={{ paddingTop: 0 }}>
            <div className="wrap ask">
              <Head title={faq.title} text={faq.text} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        {contact && (
          <section className="sec on-deep" id="contact">
            <div className="wrap call">
              <div className="txt">
                <h2>{rich(contact.title)}</h2>
                {contact.text && <p className="lead">{rich(contact.text)}</p>}
                <Ways contact={contact} />
              </div>
              {form && <LeadForm form={form} ui={content.ui} />}
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
