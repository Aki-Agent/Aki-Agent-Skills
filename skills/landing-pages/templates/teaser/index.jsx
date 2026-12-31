import '@/fonts/archivo.css';
import '@/fonts/manrope.css';
import './style.css';
import { Countdown, Tilt } from '@/components/client';
import { Face, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, rich } from '@/components/ui';
import { Backdrop, Reveal, Seal, Ticker, Words } from '@/components/visuals';

const SCENES = ['still', 'lens', 'frames', 'parcel'];

// Street poster: the title takes the whole width, the form sits on a dark block next to the box
export default function Teaser({ content }) {
  const { hero, opens, form, peek, perks, steps, maker, faq, final, visuals } = content;
  return (
    <>
      <div className="on-primary">
        <Nav content={content} />
        <section className="hero">
          <Backdrop name={visuals?.background || 'halftone'} />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>
              <Words text={hero.title} />
            </h1>
            <div className="row">
              <div className="join on-deep" id="join">
                <p className="lead">{rich(hero.text)}</p>
                <LeadForm form={form} ui={content.ui} level={2} />
              </div>
              <Tilt className="box">
                <div className="frame">
                  <Picture image={hero.image} scene="parcel" />
                </div>
                <Seal text={opens?.label || hero.cta.label} ornament="eye" />
              </Tilt>
            </div>
          </div>
        </section>
      </div>
      <main id="main">
        {opens && (
          <section className="opens on-secondary">
            <div className="wrap">
              <h2>{rich(opens.label)}</h2>
              <Countdown to={opens.date} lang={content.lang} after={opens.after} />
            </div>
          </section>
        )}
        {peek && (
          <section className="sec" id="peek">
            <div className="wrap">
              <Head title={peek.title} text={peek.text} />
              <ul className="looks">
                {peek.items.map((item, i) => (
                  <li key={i}>
                    <Reveal effect="wipe" className="frame">
                      <Picture image={item.image} scene={SCENES[i % 4]} lazy />
                    </Reveal>
                    <div className="txt">
                      <h3>{rich(item.title)}</h3>
                      <p>{rich(item.text)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {perks && (
          <>
            <div className="on-primary band">
              <Ticker words={perks.items.map(item => item.title)} ornament="eye" />
            </div>
            <section className="sec gets" id="perks">
              <div className="wrap">
                <Head title={perks.title} />
                <ul>
                  {perks.items.map((item, i) => (
                    <Reveal as="li" key={i} order={i}>
                      <Icon name={item.icon} />
                      <h3>{rich(item.title)}</h3>
                      <p>{rich(item.text)}</p>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </section>
          </>
        )}
        {steps && (
          <section className="sec dates on-deep" id="steps">
            <div className="wrap">
              <Head title={steps.title} />
              <ol>
                {steps.items.map((item, i) => (
                  <li key={i}>
                    <p className="when">{rich(item.when)}</p>
                    <h3>{rich(item.title)}</h3>
                    {item.text && <p>{rich(item.text)}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
        {maker && (
          <section className="sec maker" id="maker">
            <div className="wrap">
              {maker.title && <h2>{rich(maker.title)}</h2>}
              <div className="txt">
                <p>{rich(maker.text)}</p>
                <div className="sign">
                  <Face person={maker} />
                  <p>
                    <b>{rich(maker.name)}</b>
                    {maker.role && <span className="note">{rich(maker.role)}</span>}
                  </p>
                </div>
              </div>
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
        {final && (
          <section className="sec end on-primary">
            <Backdrop name="halftone" />
            <div className="wrap">
              <h2>{rich(final.title)}</h2>
              {final.text && <p className="lead">{rich(final.text)}</p>}
              <a className="btn" href={final.cta.href}>
                {rich(final.cta.label)}
              </a>
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
