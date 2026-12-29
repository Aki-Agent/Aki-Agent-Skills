import '@/fonts/fredoka.css';
import './style.css';
import { Acts, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, Points, Stars, Ways, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal, Seal } from '@/components/visuals';

// Street parade: rounded letters, blobs, scallops and a rotating stamp
export default function Parade({ content }) {
  const { hero, trust, services, how, about, reviews, faq, contact, form, visuals } = content;
  return (
    <>
      <div className="on-secondary">
        <Nav content={content} />
        <section className="hero">
          <Backdrop name={visuals?.background || 'confetti'} calm="left" />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <div className="spot">
              <div className="frame">
                <Picture image={hero.image} scene="paws" />
              </div>
              {hero.eyebrow && <Seal text={hero.eyebrow} ornament="flower" />}
            </div>
          </div>
          <Divider kind="scallop" />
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
            <ul className="toys">
              {services.items.map((item, i) => (
                <Reveal as="li" key={i}>
                  <span className="bubble">
                    <Ornament name={['blob', 'flower', 'burst', 'half'][i % 4]} />
                    <Icon name={item.icon} />
                  </span>
                  <h3>{rich(item.title)}</h3>
                  <p>{rich(item.text)}</p>
                  {item.price && <b className="tag">{rich(item.price)}</b>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
        {how && (
          <section className="sec how on-primary" id="how">
            <Divider kind="scallop" />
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
              <div className="txt">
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
              <div className="spot">
                <div className="frame">
                  <Picture image={about.image} scene="home" lazy />
                </div>
                <Ornament name="squiggle" motion="float" className="deco" />
              </div>
            </div>
          </section>
        )}
        {reviews && (
          <section className="said" id="reviews">
            <div className="wrap">
              <Head title={reviews.title} />
              <ul className="revs">
                {reviews.items.map((item, i) => (
                  <li key={i}>
                    <div className="say">
                      <Stars rating={item.rating} />
                      <p>{rich(item.text)}</p>
                    </div>
                    <b>{rich(item.author)}</b>
                    {item.role && <span className="note">{rich(item.role)}</span>}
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
        <section className="sec call on-secondary" id="contact">
          <Backdrop name="confetti" calm="center" />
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
