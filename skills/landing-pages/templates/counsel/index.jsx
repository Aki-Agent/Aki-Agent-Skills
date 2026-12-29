import '@/fonts/fraunces.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, LeadForm, Nav, Picture, Points, Ways, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Letter-like and restrained: large serif, a deep first screen without decoration, text set in columns with thin rules
export default function Counsel({ content }) {
  const { hero, trust, services, how, about, reviews, faq, contact, form, visuals } = content;
  return (
    <>
      <div className="on-deep">
        <Nav content={content} />
        {hero && (
          <section className="hero">
            <Backdrop name={visuals?.background} />
            <div className="wrap">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <div className="side">
                <p className="lead">{rich(hero.text)}</p>
                <Acts from={hero} />
              </div>
              {hero.image && (
                <div className="photo">
                  <Picture image={hero.image} />
                </div>
              )}
            </div>
          </section>
        )}
      </div>
      <main id="main">
        {trust && (
          <ul className="wrap trust">
            {trust.items?.map((item, i) => (
              <li key={i}>
                <b>{rich(item.value)}</b>
                <span>{rich(item.label)}</span>
              </li>
            ))}
          </ul>
        )}
        {services && (
          <section className="sec" id="services">
            <div className="wrap duo">
              <Head title={services.title} text={services.text} />
              <ul className="areas">
                {services.items?.map((item, i) => (
                  <li key={i}>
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
          <section className="sec about" id="about">
            <div className="wrap duo">
              <div>
                <h2>{rich(about.title)}</h2>
                {about.image && (
                  <div className="frame">
                    <Picture image={about.image} />
                  </div>
                )}
              </div>
              <div className="txt">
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
          <section className="sec on-secondary" id="reviews">
            <div className="wrap">
              <Head title={reviews.title} text={reviews.text} />
              <ul className="revs">
                {reviews.items?.map((item, i) => (
                  <li key={i}>
                    <blockquote>{rich(item.text)}</blockquote>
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
            <div className="wrap duo">
              <Head title={faq.title} text={faq.text} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        {contact && (
          <section className="sec on-deep" id="contact">
            <div className="wrap duo call">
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
