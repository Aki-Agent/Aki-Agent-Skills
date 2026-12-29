import '@/fonts/figtree.css';
import './style.css';
import { Acts, Face, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, Points, Stars, Ways, rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// Calm and rounded: portrait in an arch, wide white space, services as soft panels, form beside the contact details
export default function Practice({ content }) {
  const { hero, trust, services, how, about, reviews, faq, contact, form, visuals } = content;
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
              <div className="arch">
                <div className="frame">
                  <Picture image={hero.image} art={1} />
                </div>
              </div>
            </div>
          </section>
        )}
        {trust && (
          <div className="wrap">
            <ul className="trust">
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
              <ul className="svc">
                {services.items?.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
                    <div>
                      <h3>{rich(item.title)}</h3>
                      <p>{rich(item.text)}</p>
                      {item.price && <b>{rich(item.price)}</b>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {how && (
          <section className="sec how on-deep" id="how">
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
                <Picture image={about.image} art={5} />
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
          <section id="reviews">
            <div className="wrap">
              <Head title={reviews.title} text={reviews.text} />
              <ul className="revs">
                {reviews.items?.map((item, i) => (
                  <li key={i}>
                    <div>
                      <Stars rating={item.rating} />
                      <p>{rich(item.text)}</p>
                    </div>
                    <footer>
                      <Face person={item} />
                      <div>
                        <b>{rich(item.author)}</b>
                        {item.role && <span className="note">{rich(item.role)}</span>}
                      </div>
                    </footer>
                  </li>
                ))}
              </ul>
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
        {contact && (
          <section className="sec end" id="contact">
            <div className="wrap">
              <div className="call">
                <div className="txt">
                  <h2>{rich(contact.title)}</h2>
                  {contact.text && <p className="lead">{rich(contact.text)}</p>}
                  <Ways contact={contact} />
                </div>
                {form && <LeadForm form={form} ui={content.ui} />}
              </div>
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
