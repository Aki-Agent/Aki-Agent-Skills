import '@/fonts/instrument-serif.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, Points, Stars, Ways, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal } from '@/components/visuals';

// A map: contour lines drift behind the title, sections meet in soft curves
export default function Terrain({ content }) {
  const { hero, trust, services, how, about, reviews, faq, contact, form, visuals } = content;
  return (
    <>
      <div className="on-deep">
        <Nav content={content} />
        <section className="hero">
          <Backdrop name={visuals?.background || 'contours'} calm="left" />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <div className="frame">
              <Picture image={hero.image} scene="hills" />
            </div>
          </div>
          <Divider kind="wave" />
        </section>
      </div>
      <main id="main">
        {trust && (
          <ul className="wrap trust">
            {trust.items.map((item, i) => (
              <li key={i}>
                <b>{rich(item.value)}</b>
                <span>{rich(item.label)}</span>
              </li>
            ))}
          </ul>
        )}
        <section className="sec" id="services">
          <div className="wrap">
            <Head title={services.title} text={services.text} />
            <ul className="plots">
              {services.items.map((item, i) => (
                <Reveal as="li" key={i}>
                  <Icon name={item.icon} />
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                  {item.price && <b>{rich(item.price)}</b>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
        {how && (
          <section className="sec how on-secondary" id="how">
            <Divider kind="wave" flip />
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
        {about && (
          <section className="sec" id="about">
            <div className="wrap about">
              <div className="frame">
                <Picture image={about.image} scene="plants" lazy />
              </div>
              <div className="txt">
                <Ornament name="leaf" motion="sway" />
                <h2>{rich(about.title)}</h2>
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
                {about.name && (
                  <p>
                    <b>{rich(about.name)}</b>
                    {about.role && <span className="note">{rich(about.role)}</span>}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
        {reviews && (
          <section className="sec said" id="reviews">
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
            <div className="wrap ask">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        <section className="sec call on-deep" id="contact">
          <Backdrop name="contours" calm="center" />
          <div className="wrap">
            <div className="txt">
              <h2>{rich(contact.title)}</h2>
              {contact.text && <p className="lead">{rich(contact.text)}</p>}
              <Ways contact={contact} />
            </div>
            <LeadForm form={form} ui={content.ui} />
          </div>
        </section>
      </main>
      <Foot content={content} />
    </>
  );
}
